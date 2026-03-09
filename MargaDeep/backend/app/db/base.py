# Import all the models, so that Base has them before being
# imported by Alembic or used by init_db
from app.models.academic import University, Professor
from app.models.job import Job
from app.models.note import Note
