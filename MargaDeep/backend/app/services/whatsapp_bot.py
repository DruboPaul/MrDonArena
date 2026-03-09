import logging
import requests
from typing import Optional
from app.core.config import settings

logger = logging.getLogger(__name__)

async def send_whatsapp_message(to_phone: str, message_body: str):
    """
    Send a WhatsApp message via Meta Cloud API.
    
    Args:
        to_phone: Recipient phone number in E.164 format (e.g., "15550001234")
        message_body: Text content of the message
    """
    
    # Check if credentials are set
    if settings.WHATSAPP_PHONE_NUMBER_ID and settings.WHATSAPP_ACCESS_TOKEN:
        try:
            url = f"https://graph.facebook.com/v21.0/{settings.WHATSAPP_PHONE_NUMBER_ID}/messages"
            headers = {
                "Authorization": f"Bearer {settings.WHATSAPP_ACCESS_TOKEN}",
                "Content-Type": "application/json"
            }
            
            # WhatsApp Cloud API payload structure for text messages
            payload = {
                "messaging_product": "whatsapp",
                "to": to_phone,
                "type": "text",
                "text": {
                    "body": message_body
                }
            }
            
            response = requests.post(url, json=payload, headers=headers)
            response.raise_for_status()
            logger.info(f"📱 [WHATSAPP] Message sent to {to_phone}")
            return True
            
        except Exception as e:
            logger.error(f"❌ [WHATSAPP] Failed to send to {to_phone}: {e}")
            _mock_print(to_phone, message_body)
            return False
            
    else:
        # Fallback to Mock
        _mock_print(to_phone, message_body)
        return True

def _mock_print(to_phone: str, body: str):
    """Print WhatsApp message to console (development mode)."""
    print("\n" + "="*60)
    print(f"📱 [MOCK WHATSAPP SERVICE] SENDING TO: {to_phone}")
    print(f"📝 MESSAGE: {body}")
    print("-" * 60)
    print("="*60 + "\n")
