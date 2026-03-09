from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlmodel import SQLModel, Session, select
from app.api import deps
from app.models.models import User
from app.models.batch import Batch, BatchCreate, BatchRead, BatchKey, BatchData, SyncLog, PlatformPayment
import csv
import io

router = APIRouter()

@router.post("/", response_model=BatchRead)
def create_batch(
    *,
    db: Session = Depends(deps.get_session),
    batch_in: BatchCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Create a new batch.
    """
    batch = Batch.model_validate(batch_in)
    batch.owner_id = current_user.id
    db.add(batch)
    db.commit()
    db.refresh(batch)
    return batch

@router.get("/", response_model=List[BatchRead])
def read_batches(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve batches owned by the current user.
    """
    batches = db.exec(select(Batch).where(Batch.owner_id == current_user.id).offset(skip).limit(limit)).all()
    return batches

@router.get("/{batch_id}", response_model=BatchRead)
def read_batch(
    batch_id: int,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get a single batch by ID.
    """
    batch = db.get(Batch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if batch.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return batch

@router.get("/{batch_id}/keys", response_model=List[BatchKey])
def read_batch_keys(
    batch_id: int,
    db: Session = Depends(deps.get_session),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    List all keys for a batch.
    """
    batch = db.get(Batch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if batch.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    keys = db.exec(select(BatchKey).where(BatchKey.batch_id == batch_id)).all()
    return keys

@router.post("/{batch_id}/keys", response_model=BatchKey)
def create_batch_key(
    *,
    db: Session = Depends(deps.get_session),
    batch_id: int,
    key_in: BatchKey, # We will use the model itself for input for now
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Generate a new sync key for a batch.
    """
    batch = db.get(Batch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if batch.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Ensure key string is unique is handled by DB constraint, but good to check or handle error
    # For MVP, we trust the input or random gen could be added here
    
    key_in.batch_id = batch_id
    db.add(key_in)
    db.commit()
    db.refresh(key_in)
    return key_in

@router.post("/{batch_id}/upload_csv")
async def upload_batch_data(
    *,
    db: Session = Depends(deps.get_session),
    batch_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Upload CSV data to a batch.
    CSV Format: student_id, email, name, ... (other columns are stored as JSON)
    """
    batch = db.get(Batch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if batch.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    content = await file.read()
    decoded = content.decode('utf-8')
    csv_reader = csv.DictReader(io.StringIO(decoded))
    
    records_count = 0
    for row in csv_reader:
        # Extract fixed fields
        status_id = row.pop('student_id', None)
        email = row.pop('email', None)
        name = row.pop('name', None)
        
        if not status_id and not email:
            continue # Skip invalid rows
            
        # Check if record exists to update or create
        # For simple MVP, just create new entries. 
        # In real app, would upsert based on batch_id + student_id
        
        batch_data = BatchData(
            batch_id=batch_id,
            student_id=status_id,
            email=email,
            name=name,
            data=row # Remaining fields go to JSON
        )
        db.add(batch_data)
        records_count += 1
        
    db.commit()
    return {"message": f"Successfully processed {records_count} records."}

@router.post("/connect/sync")
def sync_batch_data(
    *,
    db: Session = Depends(deps.get_session),
    key_string: str,
    student_identifier: str, # Could be ID or Email
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Sync data using a batch key.
    identifier: Student ID or Email to match in the batch data.
    """
    # 1. Validate Key
    key = db.exec(select(BatchKey).where(BatchKey.key_string == key_string)).first()
    if not key:
        raise HTTPException(status_code=404, detail="Invalid Batch Key")
        
    if not key.is_active:
         raise HTTPException(status_code=400, detail="This key is inactive")

    # 2. Check Payment (Monetization Logic)
    if key.price_bdt > 0:
        # Check if a completed payment exists for this user + key
        existing_payment = db.exec(
            select(PlatformPayment).where(
                PlatformPayment.user_id == current_user.id,
                PlatformPayment.key_id == key.id,
                PlatformPayment.status == "Completed"
            )
        ).first()
        if not existing_payment:
            raise HTTPException(
                status_code=402,
                detail=f"Payment of ৳{key.price_bdt} BDT required to sync this batch. Please complete payment first."
            )

    # 3. Fetch Matching Data
    # Match against student_id OR email
    statement = select(BatchData).where(
        BatchData.batch_id == key.batch_id,
        (BatchData.student_id == student_identifier) | (BatchData.email == student_identifier)
    )
    records = db.exec(statement).all()
    
    # 4. Log the sync
    log = SyncLog(key_id=key.id, user_id=current_user.id, records_fetched=len(records))
    db.add(log)
    db.commit()
    
    return {
        "batch_name": key.batch.name,
        "records": records
    }


# --- New Phase 8: Advanced Email & Batch Notifications ---
class EmailList(SQLModel):
    emails: List[str]

class BroadcastMessage(SQLModel):
    subject: str
    body: str

@router.post("/{batch_id}/emails")
def add_batch_emails(
    *,
    db: Session = Depends(deps.get_session),
    batch_id: int,
    email_list: EmailList,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Add a list of emails to a batch (creates empty BatchData records if not exist).
    """
    batch = db.get(Batch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if batch.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    added_count = 0
    for email in email_list.emails:
        email = email.strip()
        if not email: continue
        
        # Check if email already in batch
        exists = db.exec(select(BatchData).where(
            BatchData.batch_id == batch_id,
            BatchData.email == email
        )).first()
        
        if not exists:
            db.add(BatchData(batch_id=batch_id, email=email))
            added_count += 1
            
    db.commit()
    return {"message": f"Added {added_count} new emails to batch."}

@router.post("/{batch_id}/broadcast")
async def broadcast_batch_email(
    *,
    db: Session = Depends(deps.get_session),
    batch_id: int,
    message: BroadcastMessage,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Send an email to all active emails in this batch.
    """
    from app.services.email_bot import send_mock_email
    
    batch = db.get(Batch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if batch.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    # Get all batch members with email
    members = db.exec(select(BatchData).where(BatchData.batch_id == batch_id)).all()
    
    sent_count = 0
    for member in members:
        if member.email:
            # Personalize if name exists
            body = message.body.replace("{name}", member.name or "Student")
            await send_mock_email(member.email, message.subject, body)
            sent_count += 1
            
    return {"message": f"Broadcast queued for {sent_count} recipients."}

# --- Mock Payment for Batches ---
class BatchPaymentRequest(SQLModel):
    key_string: str

@router.post("/pay")
def pay_batch_key(
    *,
    db: Session = Depends(deps.get_session),
    payment_in: BatchPaymentRequest,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Mock payment for a batch key.
    """
    key = db.exec(select(BatchKey).where(BatchKey.key_string == payment_in.key_string)).first()
    if not key:
        raise HTTPException(status_code=404, detail="Batch Key not found")
        
    # Check if already paid
    existing = db.exec(select(PlatformPayment).where(
        PlatformPayment.user_id == current_user.id,
        PlatformPayment.key_id == key.id,
        PlatformPayment.status == "Completed"
    )).first()
    
    if existing:
        return {"message": "Already paid", "transaction_id": existing.transaction_id}
        
    import uuid
    transaction_id = str(uuid.uuid4())
    
    payment = PlatformPayment(
        user_id=current_user.id,
        key_id=key.id,
        amount_bdt=key.price_bdt,
        transaction_id=transaction_id,
        payment_method="Mock Wallet",
        status="Completed"
    )
    
    db.add(payment)
    db.commit()
    
    return {"message": "Payment successful", "transaction_id": transaction_id}
