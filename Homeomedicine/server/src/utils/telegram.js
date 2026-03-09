/**
 * Telegram Notification Utility
 * Sends messages and PDFs to multiple Telegram chat IDs
 */

const TELEGRAM_API = 'https://api.telegram.org/bot';

const prisma = require('../config/prisma');

async function getConfig() {
    const token = process.env.TELEGRAM_BOT_TOKEN;

    // Get IDs from ENV
    let chatIds = process.env.TELEGRAM_CHAT_IDS
        ? process.env.TELEGRAM_CHAT_IDS.split(',').map(id => id.trim()).filter(Boolean)
        : [];

    // Get IDs from DB
    try {
        const adminIdsSetting = await prisma.systemSettings.findUnique({ where: { key: 'adminTelegramIds' } });
        if (adminIdsSetting?.value) {
            const dbIds = adminIdsSetting.value.split(',').map(id => id.trim()).filter(Boolean);
            chatIds = [...new Set([...chatIds, ...dbIds])]; // Merge unique IDs
        }
    } catch (error) {
        console.error('[Telegram] Error fetching IDs from DB:', error.message);
    }

    return { token, chatIds };
}

/**
 * Send a text message to all configured Telegram chat IDs
 */
async function sendTelegramNotification(message) {
    const { token, chatIds } = await getConfig();
    if (!token || chatIds.length === 0) {
        console.log('[Telegram] Skipping: no bot token or chat IDs configured');
        return;
    }

    const url = `${TELEGRAM_API}${token}/sendMessage`;

    for (const chatId of chatIds) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: chatId,
                    text: message,
                    parse_mode: 'HTML'
                })
            });
            const data = await response.json();
            if (!data.ok) {
                console.error(`[Telegram] Failed to send to ${chatId}:`, data.description);
            }
        } catch (error) {
            console.error(`[Telegram] Error sending to ${chatId}:`, error.message);
        }
    }
}

/**
 * Send a PDF document to all configured Telegram chat IDs
 */
async function sendTelegramPDF(pdfBuffer, filename, caption) {
    const { token, chatIds } = await getConfig();
    if (!token || chatIds.length === 0) return;

    const url = `${TELEGRAM_API}${token}/sendDocument`;

    for (const chatId of chatIds) {
        try {
            const formData = new FormData();
            formData.append('chat_id', chatId);
            formData.append('document', new Blob([pdfBuffer], { type: 'application/pdf' }), filename);
            if (caption) {
                formData.append('caption', caption);
                formData.append('parse_mode', 'HTML');
            }

            const response = await fetch(url, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            if (!data.ok) {
                console.error(`[Telegram] Failed to send PDF to ${chatId}:`, data.description);
            }
        } catch (error) {
            console.error(`[Telegram] Error sending PDF to ${chatId}:`, error.message);
        }
    }
}

module.exports = { sendTelegramNotification, sendTelegramPDF };
