import logging
import requests
from datetime import datetime
from typing import Optional
from app.core.config import settings

# Trigger redeploy for premium email design
logger = logging.getLogger(__name__)

async def send_email(to_email: str, subject: str, body: str, html_content: Optional[str] = None, api_key: Optional[str] = None):
    """
    Send an email via Resend API if configured, otherwise fall back to mock console printing.
    """
    sender = settings.SMTP_FROM or "MargaDeep Support <onboarding@resend.dev>"
    
    # Priority: 1. Function argument, 2. Settings (env var)
    active_api_key = api_key or settings.RESEND_API_KEY
    
    if active_api_key:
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
                # Premium Professional Email Template
                payload["html"] = f"""
                <div style="background-color: #f4f4f5; padding: 40px 10px; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); border: 1px solid #e4e4e7;">
                        <!-- Header -->
                        <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 30px; text-align: center;">
                            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.025em;">MargaDeep Bot</h1>
                            <p style="color: #bfdbfe; margin: 5px 0 0 0; font-size: 14px;">Career Navigation System</p>
                        </div>
                        
                        <!-- Body -->
                        <div style="padding: 40px 30px; line-height: 1.6; color: #18181b;">
                            <div style="display: inline-block; padding: 6px 12px; background-color: #eff6ff; border-radius: 20px; color: #2563eb; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 20px;">
                                System Notification
                            </div>
                            <h2 style="margin: 0 0 15px 0; font-size: 20px; font-weight: 600; color: #09090b;">{subject}</h2>
                            <p style="margin: 0; font-size: 16px;">{body}</p>
                            
                            <div style="margin-top: 35px; padding-top: 25px; border-top: 1px solid #f4f4f5;">
                                <a href="{settings.FRONTEND_URL}/dashboard" style="display: inline-block; background-color: #09090b; color: #ffffff; padding: 12px 24px; border-radius: 8px; font-size: 14px; font-weight: 600; text-decoration: none; transition: opacity 0.2s;">
                                    View Dashboard
                                </a>
                            </div>
                        </div>
                        
                        <!-- Footer -->
                        <div style="background-color: #fafafa; padding: 25px 30px; text-align: center; border-top: 1px solid #f4f4f5;">
                            <p style="color: #71717a; font-size: 12px; margin: 0;">
                                This is an automated alert based on your pursuit of professional excellence.<br>
                                &copy; {datetime.now().year} MargaDeep. All rights reserved.
                            </p>
                        </div>
                    </div>
                </div>
                """

            headers = {
                "Authorization": f"Bearer {active_api_key}",
                "Content-Type": "application/json"
            }
            
            response = requests.post(url, json=payload, headers=headers)
            response.raise_for_status()
            logger.info(f"📧 [RESEND] Email sent to {to_email}: {subject}")
            
        except requests.HTTPError as e:
            try:
                error_json = response.json()
                error_detail = error_json.get("message", response.text)
            except:
                error_detail = response.text
            logger.error(f"❌ [RESEND] Failed to send email to {to_email}: {error_detail}")
            raise Exception(f"Resend error: {error_detail}")
        except Exception as e:
            logger.error(f"❌ [RESEND] Failed to send email to {to_email}: {e}")
            raise e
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
