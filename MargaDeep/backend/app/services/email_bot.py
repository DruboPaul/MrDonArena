import logging
import requests
from typing import Optional
from app.core.config import settings

logger = logging.getLogger(__name__)

async def send_email(to_email: str, subject: str, body: str, html_content: Optional[str] = None):
    """
    Send an email via Resend API if configured, otherwise fall back to mock console printing.
    """
    sender = settings.SMTP_FROM or "MargaDeep <onboarding@resend.dev>"
    
    if settings.RESEND_API_KEY:
        try:
            url = "https://api.resend.com/emails"
            payload = {
                "from": sender,
                "to": [to_email],
                "subject": subject,
                "text": body,
            }
            if html_content:
                payload["html"] = html_content
            else:
                # Add basic styling to plain text
                payload["html"] = f"""
                <div style="font-family: sans-serif; background: #09090b; color: white; padding: 40px; border-radius: 20px;">
                    <h2 style="color: #3b82f6;">MargaDeep Alert</h2>
                    <p style="font-size: 16px; line-height: 1.6;">{body}</p>
                    <hr style="border: 0; border-top: 1px solid #27272a; margin: 30px 0;">
                    <p style="font-size: 12px; color: #71717a;">This is an automated notification from MargaDeep Career Navigation System.</p>
                </div>
                """

            headers = {
                "Authorization": f"Bearer {settings.RESEND_API_KEY}",
                "Content-Type": "application/json"
            }
            
            response = requests.post(url, json=payload, headers=headers)
            response.raise_for_status()
            logger.info(f"📧 [RESEND] Email sent to {to_email}: {subject}")
            
        except Exception as e:
            logger.error(f"❌ [RESEND] Failed to send email to {to_email}: {e}")
            _mock_print(to_email, subject, body)
    else:
        _mock_print(to_email, subject, body)

def _mock_print(to_email: str, subject: str, body: str):
    """Print email to console in a formatted block (development mode)."""
    print("\n" + "="*60)
    print(f"📧 [MOCK EMAIL SERVICE] SENDING TO: {to_email}")
    print(f"📝 SUBJECT: {subject}")
    print("-" * 60)
    print(body)
    print("="*60 + "\n")
