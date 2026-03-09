import logging
import asyncio
from datetime import datetime, timedelta, date
from sqlmodel import Session, select, or_
from app.db.session import engine
from app.models.academic import University
from app.models.job import Job
from app.models.models import User, SpecialReminder, NotificationLog
from app.models.message_template import MessageTemplate, DEFAULT_TEMPLATES
from app.services.email_bot import send_email
from app.services.whatsapp_bot import send_whatsapp_message
from app.services.telegram_bot import send_telegram_alert

# Inherit logger config
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def start_notification_scheduler():
    """
    Unified notification scheduler.
    Runs every hour to check for upcoming deadlines and special reminders.
    """
    logger.info("🚀 Notification Scheduler Started (Unified: Email + WhatsApp + Telegram)")
    
    # Initial run immediately on startup
    await check_all_reminders()
    
    while True:
        # Run every hour
        await asyncio.sleep(3600)
        await check_all_reminders()


def _get_user_template(session, user_id: int, category: str) -> dict:
    """Get user's message template for a category, or use defaults."""
    template = session.exec(
        select(MessageTemplate).where(
            MessageTemplate.user_id == user_id,
            MessageTemplate.category == category
        )
    ).first()
    
    if template:
        return {"subject": template.subject, "body": template.body}
    
    # Fall back to defaults
    return DEFAULT_TEMPLATES.get(category, DEFAULT_TEMPLATES["custom"])


def _render_template(template: dict, variables: dict) -> dict:
    """Replace {{variable}} placeholders in template subject and body."""
    subject = template["subject"]
    body = template["body"]
    
    for key, value in variables.items():
        placeholder = "{{" + key + "}}"
        subject = subject.replace(placeholder, str(value))
        body = body.replace(placeholder, str(value))
    
    return {"subject": subject, "body": body}


async def check_all_reminders():
    """
    Core logic:
    1. Fetch users with reminders enabled
    2. Check Deadlines (Unis, Jobs) against Mandatory (3,2,1,0) + Custom days
    3. Check user alert_categories to filter which types to check
    4. Use user's message templates for formatting
    5. Check Special Reminders for today (with time support)
    6. Send via enabled channels (Email, WhatsApp, Telegram)
    7. Deduplicate using NotificationLog
    """
    logger.info("⏳ Checking all notifications...")
    today = date.today()
    now = datetime.utcnow()
    
    with Session(engine) as session:
        # 1. Fetch Users wanting reminders
        users = session.exec(select(User).where(User.reminders_enabled == True)).all()
        
        for user in users:
            try:
                # --- PARSE REMINDER SCHEDULE ---
                # Mandatory: 3, 2, 1, 0
                mandatory_days = {3, 2, 1, 0}
                
                # Custom: User defined
                custom_days = set()
                if user.reminder_days:
                    try:
                        custom_days = {int(d.strip()) for d in user.reminder_days.split(",") if d.strip().isdigit()}
                    except:
                        pass
                
                # Merge schedules
                all_trigger_days = mandatory_days.union(custom_days)
                
                # Max lookahead needed for DB query
                max_lookahead = max(all_trigger_days) if all_trigger_days else 3
                
                # Get user's alert categories
                alert_cats = getattr(user, 'alert_categories', None) or {"phd": True, "job": True, "project": True}
                
                messages_to_send = []
                email_subjects = []

                # --- CHECK UNIVERSITIES (PhD) ---
                if alert_cats.get("phd", True):
                    upcoming_unis = session.exec(select(University).where(
                        University.application_deadline >= str(today),
                        University.application_deadline <= str(today + timedelta(days=max_lookahead)),
                        University.user_id == user.id
                    )).all()

                    phd_template = _get_user_template(session, user.id, "phd")

                    for u in upcoming_unis:
                        deadline_date = datetime.strptime(u.application_deadline, "%Y-%m-%d").date()
                        days_left = (deadline_date - today).days
                        
                        if days_left in all_trigger_days:
                            # Check duplication
                            if not _already_sent(session, user.id, "university", u.id, "deadline_alert"):
                                rendered = _render_template(phd_template, {
                                    "title": u.name,
                                    "deadline": u.application_deadline,
                                    "days_left": str(days_left),
                                    "organization": "",
                                })
                                if days_left == 0:
                                    msg = f"🚨 **{u.name}** DEADLINE IS TODAY! 🚨"
                                else:
                                    msg = rendered["body"]
                                messages_to_send.append(msg)
                                email_subjects.append(rendered["subject"])
                                _log_notification(session, user.id, "university", u.id, "deadline_alert")

                # --- CHECK JOBS ---
                if alert_cats.get("job", True):
                    upcoming_jobs = session.exec(select(Job).where(
                        Job.deadline >= now,
                        Job.deadline <= now + timedelta(days=max_lookahead),
                        Job.user_id == user.id
                    )).all()

                    job_template = _get_user_template(session, user.id, "job")

                    for j in upcoming_jobs:
                        days_left = (j.deadline.date() - today).days if j.deadline else 999
                        
                        if days_left in all_trigger_days:
                            if not _already_sent(session, user.id, "job", j.id, "deadline_alert"):
                                rendered = _render_template(job_template, {
                                    "title": j.title,
                                    "deadline": str(j.deadline),
                                    "days_left": str(days_left),
                                    "organization": j.organization,
                                })
                                if days_left == 0:
                                    msg = f"🚨 **{j.title}** DEADLINE IS TODAY! 🚨"
                                else:
                                    msg = rendered["body"]
                                messages_to_send.append(msg)
                                email_subjects.append(rendered["subject"])
                                _log_notification(session, user.id, "job", j.id, "deadline_alert")

                # --- CHECK SPECIAL REMINDERS ---
                special_reminders = session.exec(select(SpecialReminder).where(
                    SpecialReminder.user_id == user.id,
                    SpecialReminder.remind_date == today,
                    SpecialReminder.is_sent == False
                )).all()

                custom_template = _get_user_template(session, user.id, "custom")

                for s in special_reminders:
                    # Check time if set
                    if s.remind_time:
                        try:
                            remind_hour, remind_min = map(int, s.remind_time.split(":"))
                            if now.hour < remind_hour or (now.hour == remind_hour and now.minute < remind_min):
                                continue  # Not time yet
                        except:
                            pass  # Invalid time format, send anyway
                    
                    if s.custom_message:
                        msg = s.custom_message
                    else:
                        rendered = _render_template(custom_template, {
                            "title": s.title,
                            "deadline": str(s.remind_date),
                            "days_left": "0",
                            "organization": "",
                        })
                        msg = rendered["body"]
                    
                    messages_to_send.append(msg)
                    email_subjects.append(f"🔔 Reminder: {s.title}")
                    s.is_sent = True
                    session.add(s)

                # --- SEND MESSAGES ---
                if messages_to_send:
                    full_body = "🚨 **MargaDeep Daily Alert** 🚨\n\n" + "\n\n".join(messages_to_send)
                    subject = email_subjects[0] if email_subjects else "🚨 MargaDeep Deadline Alert"
                    
                    # 1. Email
                    if user.email_notifications:
                        await send_email(user.email, subject, full_body)
                        _log_notification(session, user.id, "summary", 0, "email")

                    # 2. WhatsApp
                    if user.whatsapp_notifications and user.whatsapp_phone:
                        await send_whatsapp_message(user.whatsapp_phone, full_body)
                        _log_notification(session, user.id, "summary", 0, "whatsapp")

                    # 3. Telegram
                    if user.telegram_notifications and user.telegram_bot_token and user.telegram_chat_id:
                        await send_telegram_alert(user.id, full_body)
                        _log_notification(session, user.id, "summary", 0, "telegram")
                    
                    user.last_alert_sent = datetime.utcnow()
                    session.add(user)
                    session.commit()
            
            except Exception as e:
                logger.error(f"Error processing notifications for user {user.id}: {e}")
                session.rollback()

def _already_sent(session, user_id, entity_type, entity_id, channel_suffix):
    """
    Check if we already sent a notification for this entity TODAY.
    """
    today_start = datetime.utcnow().date()
    
    log = session.exec(select(NotificationLog).where(
        NotificationLog.user_id == user_id,
        NotificationLog.entity_type == entity_type,
        NotificationLog.entity_id == entity_id,
        NotificationLog.sent_at >= datetime.combine(today_start, datetime.min.time())
    )).first()
    
    return log is not None

def _log_notification(session, user_id, entity_type, entity_id, channel):
    log = NotificationLog(
        user_id=user_id,
        entity_type=entity_type,
        entity_id=entity_id,
        channel=channel,
        sent_at=datetime.utcnow()
    )
    session.add(log)
    session.commit() 
