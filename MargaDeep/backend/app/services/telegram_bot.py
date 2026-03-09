from telegram import Bot
import logging
import asyncio
from datetime import datetime, timedelta, date
from sqlmodel import Session, select
from app.db.session import engine
from app.models.academic import University
from app.models.job import Job
from app.models.models import User, AdminSettings

# Enable logging
logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)

async def send_telegram_alert(user_id: int, message: str):
    """
    Send a Telegram message using the USER'S own bot token.
    """
    with Session(engine) as session:
        user = session.get(User, user_id)
        
        if not user or not user.telegram_bot_token or not user.telegram_chat_id:
            # print(f"⚠️ User {user_id} has no Telegram bot configured. Skipping.")
            return

        try:
            # Initialize bot with USER'S token
            bot = Bot(token=user.telegram_bot_token)
            await bot.send_message(chat_id=user.telegram_chat_id, text=message, parse_mode='Markdown')
            logging.info(f"✅ Telegram alert sent to User {user_id}")
        except Exception as e:
            logging.error(f"❌ Failed to send Telegram alert to User {user_id}: {e}")

async def send_telegram_alert(user_id: int, message: str):
    """
    Send a Telegram message using the USER'S own bot token.
    """
    with Session(engine) as session:
        user = session.get(User, user_id)
        
        if not user or not user.telegram_bot_token or not user.telegram_chat_id:
            # print(f"⚠️ User {user_id} has no Telegram bot configured. Skipping.")
            return

        try:
            # Initialize bot with USER'S token
            bot = Bot(token=user.telegram_bot_token)
            await bot.send_message(chat_id=user.telegram_chat_id, text=message, parse_mode='Markdown')
            logging.info(f"✅ Telegram alert sent to User {user_id}")
        except Exception as e:
            logging.error(f"❌ Failed to send Telegram alert to User {user_id}: {e}")
