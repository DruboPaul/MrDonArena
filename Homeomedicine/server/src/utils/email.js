/**
 * Email Notification Utility
 * Sends HTML emails with optional PDF attachments via SMTP
 */

const nodemailer = require('nodemailer');

function createTransporter() {
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = parseInt(process.env.SMTP_PORT || '587');
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!user || !pass) {
        return null;
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass }
    });
}

/**
 * Send an email notification
 * @param {string} subject - Email subject
 * @param {string} html - HTML body
 * @param {Buffer} pdfBuffer - Optional PDF attachment
 * @param {string} pdfFilename - Optional PDF filename
 * @param {string} recipientEmail - Optional recipient email (defaults to ADMIN_EMAIL)
 */
async function sendEmailNotification(subject, html, pdfBuffer, pdfFilename, recipientEmail) {
    const transporter = createTransporter();
    if (!transporter) {
        console.log('[Email] Skipping: no SMTP credentials configured');
        return;
    }

    const toEmail = recipientEmail || process.env.ADMIN_EMAIL;
    if (!toEmail) {
        console.log('[Email] Skipping: no recipient email configured');
        return;
    }

    const mailOptions = {
        from: `"B.S. Homeopathic Centre" <${process.env.SMTP_USER}>`,
        to: toEmail,
        subject,
        html
    };

    if (pdfBuffer && pdfFilename) {
        mailOptions.attachments = [{
            filename: pdfFilename,
            content: pdfBuffer,
            contentType: 'application/pdf'
        }];
    }

    try {
        await transporter.sendMail(mailOptions);
        console.log(`[Email] Sent: ${subject} → ${toEmail}`);
    } catch (error) {
        console.error('[Email] Send failed:', error.message);
    }
}

module.exports = { sendEmailNotification };
