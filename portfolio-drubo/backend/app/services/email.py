# Email service for sending password reset emails
import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional

async def send_reset_email(to_email: str, reset_token: str, frontend_url: str = None):
    if frontend_url is None:
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
    """
    Send password reset email with reset link
    
    Args:
        to_email: Recipient email address
        reset_token: Unique reset token
        frontend_url: Base URL of frontend (default: http://localhost:3000)
    """
    
    # Get SMTP configuration from environment
    smtp_host = os.getenv('SMTP_HOST', 'smtp.gmail.com')
    smtp_port = int(os.getenv('SMTP_PORT', '587'))
    smtp_email = os.getenv('SMTP_EMAIL')
    smtp_password = os.getenv('SMTP_PASSWORD')
    
    print(f"DEBUG: Attempting to send email to {to_email}")
    print(f"DEBUG: SMTP Config - Host: {smtp_host}, Port: {smtp_port}, User: {smtp_email}")

    if not smtp_email or not smtp_password:
        print("Warning: SMTP credentials not configured. Email not sent.")
        print(f"Reset token for {to_email}: {reset_token}")
        print(f"Reset URL: {frontend_url}/thedondrubo/reset-password?token={reset_token}")
        return
    
    # Create reset URL
    reset_url = f"{frontend_url}/reset-password?token={reset_token}"
    
    # Create email message
    msg = MIMEMultipart('alternative')
    msg['Subject'] = 'Password Reset Request - Portfolio Admin'
    msg['From'] = smtp_email
    msg['To'] = to_email
    
    # Plain text version
    text = f"""
Hello,

You requested to reset your password for the Portfolio Admin Dashboard.

Click the link below to reset your password:
{reset_url}

This link will expire in 1 hour.

If you didn't request this password reset, please ignore this email.
Your password will remain unchanged.

Best regards,
Portfolio Admin System
"""
    
    # HTML version
    html = f"""
<html>
  <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #3b82f6;">Password Reset Request</h2>
      <p>Hello,</p>
      <p>You requested to reset your password for the <strong>Portfolio Admin Dashboard</strong>.</p>
      <p>Click the button below to reset your password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="{reset_url}" 
           style="background: linear-gradient(to right, #3b82f6, #06b6d4); 
                  color: white; 
                  padding: 12px 30px; 
                  text-decoration: none; 
                  border-radius: 8px; 
                  display: inline-block;
                  font-weight: bold;">
          Reset Password
        </a>
      </div>
      <p><small style="color: #666;">Or copy and paste this link into your browser:<br>
      <a href="{reset_url}" style="color: #3b82f6;">{reset_url}</a></small></p>
      <p style="color: #666; font-size: 14px; margin-top: 30px;">
        <strong>Note:</strong> This link will expire in 1 hour.
      </p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
      <p style="color: #999; font-size: 12px;">
        If you didn't request this password reset, please ignore this email.
        Your password will remain unchanged.
      </p>
    </div>
  </body>
</html>
"""
    
    # Attach both versions
    part1 = MIMEText(text, 'plain')
    part2 = MIMEText(html, 'html')
    msg.attach(part1)
    msg.attach(part2)
    
    try:
        # Connect to SMTP server
        print(f"DEBUG: Connecting to {smtp_host}:{smtp_port}...")
        server = smtplib.SMTP(smtp_host, smtp_port)
        print("DEBUG: Connected. Starting TLS...")
        server.starttls()
        print("DEBUG: TLS started. Logging in...")
        server.login(smtp_email, smtp_password)
        print("DEBUG: Logged in successfully.")
        
        # Send email
        server.sendmail(smtp_email, to_email, msg.as_string())
        server.quit()
        
        print(f"Password reset email sent to {to_email}")
        
    except Exception as e:
        print(f"Failed to send email: {e}")
        # In development, print the reset link
        print(f"Reset URL: {reset_url}")
        raise Exception(f"Email sending failed: {e}")
