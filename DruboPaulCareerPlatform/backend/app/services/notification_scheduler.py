import logging
import asyncio
from datetime import datetime, timedelta, date
from sqlmodel import Session, select, or_
from app.db.session import engine
from app.models.academic import University
from app.models.job import Job
from app.models.models import User, SpecialReminder, NotificationLog
from app.services.email_bot import send_email
from app.services.whatsapp_bot import send_whatsapp_message
from app.services.telegram_bot import send_telegram_alert
from app.models.supervisor import Supervisor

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

async def check_all_reminders():
    """
    Core logic:
    1. Fetch users with reminders enabled
    2. Check Deadlines (Unis, Jobs) against Mandatory (3,2,1,0) + Custom days
    3. Check Special Reminders for today
    4. Send via enabled channels (Email, WhatsApp, Telegram)
    5. Deduplicate using NotificationLog
    """
    logger.info("⏳ Checking all notifications...")
    today = date.today()
    
    with Session(engine) as session:
        # 1. Fetch Users wanting reminders
        users = session.exec(select(User).where(User.reminders_enabled == True)).all()
        
        for user in users:
            try:
                # --- PARSE REMINDER SCHEDULE ---
                # Mandatory: 3, 2, 1, 0
                mandatory_days = {3, 2, 1, 0}
                
                # Custom: User defined (Supports ints for days, 'm1-12' for months, 'y2024+' for years)
                custom_days = set()
                special_tokens = set()
                if user.reminder_days:
                    tokens = [t.strip().lower() for t in user.reminder_days.split(",") if t.strip()]
                    for t in tokens:
                        if t.isdigit():
                            custom_days.add(int(t))
                        else:
                            special_tokens.add(t)
                
                # Merge schedules
                all_trigger_days = mandatory_days.union(custom_days)
                
                # --- CHECK GLOBAL CALENDAR ALERTS (1st of month/year) ---
                is_global_trigger = False
                global_trigger_name = ""
                
                if today.day == 1:
                    # Check month token (m1, m2...)
                    month_token = f"m{today.month}"
                    if month_token in special_tokens:
                        is_global_trigger = True
                        global_trigger_name = today.strftime("%B")
                    
                    # Check year token (y2026...)
                    year_token = f"y{today.year}"
                    if year_token in special_tokens:
                        is_global_trigger = True
                        global_trigger_name = f"Year {today.year}"

                # Max lookahead needed for DB query
                max_lookahead = max(all_trigger_days) if all_trigger_days else 3
                
                messages_to_send = []

                if is_global_trigger:
                    messages_to_send.append(f"🗓️ **{global_trigger_name} Global Roundup**\nChecking status for all active applications...")

                # --- CHECK UNIVERSITIES ---
                upcoming_unis = session.exec(select(University).where(
                    University.application_deadline >= str(today),
                    University.application_deadline <= str(today + timedelta(days=max_lookahead)),
                    University.user_id == user.id
                )).all()

                for u in upcoming_unis:
                    # Granular check: Is reminder enabled for this specific item?
                    if hasattr(u, 'reminders_enabled') and not u.reminders_enabled:
                        continue

                    deadline_date = datetime.strptime(u.application_deadline, "%Y-%m-%d").date()
                    days_left = (deadline_date - today).days
                    
                    # Schedule lookup: Use per-item schedule OR user global schedule
                    trigger_days = all_trigger_days
                    if hasattr(u, 'reminder_days') and u.reminder_days:
                        try:
                            # per-item custom schedule overrides user defaults but keeps mandatory 3,2,1,0
                            cust = {int(d.strip()) for d in u.reminder_days.split(",") if d.strip().isdigit()}
                            trigger_days = mandatory_days.union(cust)
                        except: pass

                    if days_left in trigger_days:
                        # Check duplication
                        if not _already_sent(session, user.id, "university", u.id, "deadline_alert"):
                            msg = f"🎓 **{u.name}** (Deadline: {u.application_deadline})\n⏳ {days_left} days left!"
                            if days_left == 0: msg = f"🚨 **{u.name}** DEADLINE IS TODAY! 🚨"
                            messages_to_send.append(msg)
                            _log_notification(session, user.id, "university", u.id, "deadline_alert")

                # --- CHECK JOBS ---
                upcoming_jobs = session.exec(select(Job).where(
                    Job.deadline >= today,
                    Job.deadline <= today + timedelta(days=max_lookahead),
                    Job.user_id == user.id
                )).all()

                for j in upcoming_jobs:
                    # Granular check: Is reminder enabled for this specific job?
                    if hasattr(j, 'reminders_enabled') and not j.reminders_enabled:
                        continue

                    days_left = (j.deadline - today).days
                    
                    # Schedule lookup: Use per-item schedule OR user global schedule
                    trigger_days = all_trigger_days
                    if hasattr(j, 'reminder_days') and j.reminder_days:
                        try:
                            cust = {int(d.strip()) for d in j.reminder_days.split(",") if d.strip().isdigit()}
                            trigger_days = mandatory_days.union(cust)
                        except: pass

                    if days_left in trigger_days:
                        if not _already_sent(session, user.id, "job", j.id, "deadline_alert"):
                            msg = f"💼 **{j.title}** @ {j.organization}\n⏳ {days_left} days left!"
                            if days_left == 0: msg = f"🚨 **{j.title}** DEADLINE IS TODAY! 🚨"
                            messages_to_send.append(msg)
                            _log_notification(session, user.id, "job", j.id, "deadline_alert")

                # --- CHECK SUPERVISORS (Follow-ups) ---
                upcoming_supervisors = session.exec(select(Supervisor).where(
                    Supervisor.follow_up_due_date >= today,
                    Supervisor.follow_up_due_date <= today + timedelta(days=max_lookahead),
                    Supervisor.user_id == user.id
                )).all()

                for s in upcoming_supervisors:
                    if hasattr(s, 'reminders_enabled') and not s.reminders_enabled:
                        continue

                    days_left = (s.follow_up_due_date - today).days
                    trigger_days = all_trigger_days
                    if hasattr(s, 'reminder_days') and s.reminder_days:
                        try:
                            cust = {int(d.strip()) for d in s.reminder_days.split(",") if d.strip().isdigit()}
                            trigger_days = mandatory_days.union(cust)
                        except: pass

                    if days_left in trigger_days:
                        if not _already_sent(session, user.id, "supervisor", s.id, "followup_alert"):
                            msg = f"📩 **Follow-up: {s.name}** ({s.university or ''})\n⏳ Due in {days_left} days!"
                            if days_left == 0: msg = f"🚨 **Follow-up: {s.name}** IS DUE TODAY! 🚨"
                            messages_to_send.append(msg)
                            _log_notification(session, user.id, "supervisor", s.id, "followup_alert")

                # --- CHECK SPECIAL REMINDERS ---
                special_reminders = session.exec(select(SpecialReminder).where(
                    SpecialReminder.user_id == user.id,
                    SpecialReminder.remind_date == today,
                    SpecialReminder.is_sent == False
                )).all()

                for s in special_reminders:
                    msg = f"📅 **Reminder:** {s.title}\n{s.note or ''}"
                    messages_to_send.append(msg)
                    s.is_sent = True
                    session.add(s)

                # --- SEND MESSAGES ---
                if messages_to_send:
                    # Apply Limit
                    if user.max_daily_alerts > 0:
                        messages_to_send = messages_to_send[:user.max_daily_alerts]
                    
                    # Prepare Bodies
                    platform_link = "http://localhost:3000/dashboard" # Should be dynamic in production
                    
                    # Email Formatting
                    email_body = ""
                    if user.email_alert_template:
                        # Template placeholders: {alerts}, {platform_link}
                        email_body = user.email_alert_template.replace("{alerts}", "\n\n".join(messages_to_send))
                        email_body = email_body.replace("{platform_link}", platform_link)
                    else:
                        email_body = "🚨 **CareerTracker Daily Alert** 🚨\n\n" + "\n\n".join(messages_to_send)
                    
                    # Telegram Formatting
                    telegram_body = ""
                    if user.telegram_alert_template:
                        telegram_body = user.telegram_alert_template.replace("{alerts}", "\n\n".join(messages_to_send))
                        telegram_body = telegram_body.replace("{platform_link}", platform_link)
                    else:
                        telegram_body = "🚨 **CareerTracker Daily Alert** 🚨\n\n" + "\n\n".join(messages_to_send)

                    # 1. Email
                    if user.email_notifications:
                        # 1. Primary config
                        target_email = user.alert_email or user.email
                        if target_email:
                            await send_email(target_email, "🚨 CareerTracker Deadline Alert", email_body, api_key=user.resend_api_key)
                        
                        # 2. Additional configs
                        if user.email_configs:
                            for config in user.email_configs:
                                ext_email = config.get("email")
                                ext_key = config.get("api_key")
                                if ext_email:
                                    await send_email(ext_email, "🚨 CareerTracker Deadline Alert (Multi)", email_body, api_key=ext_key)
                        
                        _log_notification(session, user.id, "summary", 0, "email")

                    # 2. WhatsApp
                    if user.whatsapp_notifications and user.whatsapp_phone:
                        # Fallback to standard body for Whatsapp for now
                        await send_whatsapp_message(user.whatsapp_phone, email_body)
                        _log_notification(session, user.id, "summary", 0, "whatsapp")

                    # 3. Telegram
                    if user.telegram_notifications and user.telegram_bot_token and user.telegram_chat_id:
                        await send_telegram_alert(user.id, telegram_body)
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
    # We query created_at >= today's date
    # Actually NotificationLog.sent_at is datetime
    # We want to check if there is a log for today
    
    # Ideally we'd store the specific 'deadline_date' triggering it, 
    # but simply checking 'did we send for this entity ID today' is sufficient 
    # to prevent hourly duplicate blasts.
    
    # Entity Type: "job", "university"
    # Channel: "deadline_alert" (generic for logic check)
    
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
    # Don't commit here, let the main loop commit to handle transaction atomicity if possible,
    # or just commit to be safe log is written.
    session.commit() 
