/**
 * Interactive Telegram Bot
 * Supports commands: /help, /orders, /pending, /today, /order_<id>
 * Uses long-polling (no webhook/server needed)
 */

const prisma = require('../config/prisma');
const PDFDocument = require('pdfkit');

const TELEGRAM_API = 'https://api.telegram.org/bot';
let lastUpdateId = 0;
let pollingInterval = null;

function getToken() {
    return process.env.TELEGRAM_BOT_TOKEN;
}

async function getAllowedChatIds() {
    let ids = process.env.TELEGRAM_CHAT_IDS
        ? process.env.TELEGRAM_CHAT_IDS.split(',').map(id => id.trim()).filter(Boolean)
        : [];

    try {
        const adminIdsSetting = await prisma.systemSettings.findUnique({ where: { key: 'adminTelegramIds' } });
        if (adminIdsSetting?.value) {
            const dbIds = adminIdsSetting.value.split(',').map(id => id.trim()).filter(Boolean);
            ids = [...new Set([...ids, ...dbIds])];
        }
    } catch (error) {
        console.error('[TelegramBot] Error fetching IDs from DB:', error.message);
    }
    return ids;
}

/**
 * Send a reply to a specific chat
 */
async function sendReply(chatId, text) {
    const token = getToken();
    if (!token) return;

    try {
        await fetch(`${TELEGRAM_API}${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text,
                parse_mode: 'HTML'
            })
        });
    } catch (error) {
        console.error('[TelegramBot] Reply error:', error.message);
    }
}

/**
 * Generate order PDF as a buffer
 */
function generateOrderPDFBuffer(order) {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50 });
        const chunks = [];

        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Header
        doc.fontSize(20).text('B.S. Homeopathic Centre', { align: 'center' });
        doc.fontSize(10).text('Order Invoice', { align: 'center' });
        doc.moveDown();

        // Order info
        doc.fontSize(12).text(`Order: ${order.orderNumber}`);
        doc.fontSize(10).text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`);
        doc.text(`Customer: ${order.fullName}`);
        doc.text(`Phone: ${order.phone}`);
        doc.text(`Address: ${order.fullAddress}, ${order.district}`);
        doc.text(`Delivery: ${order.deliveryMethod}`);
        doc.text(`Status: ${order.status}`);
        doc.moveDown();

        // Items
        doc.fontSize(10).text('Items:', { underline: true });
        doc.moveDown(0.5);

        order.orderItems.forEach((item, idx) => {
            doc.text(`${idx + 1}. ${item.medicine.name} | ${item.potency} | Qty: ${item.quantity} | ৳${item.totalPrice}`);
        });

        doc.moveDown();
        doc.fontSize(12).text(`Total: ৳${order.totalAmount}`, { align: 'right' });

        doc.end();
    });
}

/**
 * Send PDF to a chat
 */
async function sendPDFToChat(chatId, pdfBuffer, filename, caption) {
    const token = getToken();
    if (!token) return;

    try {
        const formData = new FormData();
        formData.append('chat_id', chatId);
        formData.append('document', new Blob([pdfBuffer], { type: 'application/pdf' }), filename);
        if (caption) {
            formData.append('caption', caption);
            formData.append('parse_mode', 'HTML');
        }

        await fetch(`${TELEGRAM_API}${token}/sendDocument`, {
            method: 'POST',
            body: formData
        });
    } catch (error) {
        console.error('[TelegramBot] PDF send error:', error.message);
    }
}

/**
 * Handle incoming commands
 */
async function handleCommand(chatId, text) {
    const allowedIds = await getAllowedChatIds();

    // Security: only respond to allowed chat IDs
    if (allowedIds.length > 0 && !allowedIds.includes(String(chatId))) {
        await sendReply(chatId, '⛔ Unauthorized. Your Chat ID is not registered.');
        return;
    }

    const command = text.trim().toLowerCase();

    // /help
    if (command === '/help' || command === '/start') {
        await sendReply(chatId,
            `🏥 <b>B.S. Homeopathic Centre Bot</b>\n\n` +
            `Available commands:\n\n` +
            `/orders — Recent orders (last 10)\n` +
            `/pending — Pending appointments\n` +
            `/today — Today's activity\n` +
            `/order_[number] — Order details + PDF\n` +
            `/stats — Quick statistics\n` +
            `/help — Show this message\n\n` +
            `Example: /order_ORD-1234567890-1`
        );
        return;
    }

    // /orders
    if (command === '/orders') {
        try {
            const orders = await prisma.order.findMany({
                orderBy: { createdAt: 'desc' },
                take: 10,
                include: { orderItems: true }
            });

            if (orders.length === 0) {
                await sendReply(chatId, '📦 No orders found.');
                return;
            }

            let msg = `📦 <b>Recent Orders (${orders.length})</b>\n\n`;
            orders.forEach((o, idx) => {
                const date = new Date(o.createdAt).toLocaleDateString();
                msg += `${idx + 1}. <b>${o.orderNumber}</b>\n`;
                msg += `   👤 ${o.fullName} | ৳${o.totalAmount}\n`;
                msg += `   📌 ${o.status} | ${date}\n\n`;
            });
            msg += `Use /order_[number] for details`;

            await sendReply(chatId, msg);
        } catch (error) {
            await sendReply(chatId, '❌ Error fetching orders.');
        }
        return;
    }

    // /pending
    if (command === '/pending') {
        try {
            const appointments = await prisma.appointment.findMany({
                where: { status: 'Pending' },
                orderBy: { createdAt: 'desc' },
                take: 10
            });

            if (appointments.length === 0) {
                await sendReply(chatId, '📋 No pending appointments.');
                return;
            }

            let msg = `📋 <b>Pending Appointments (${appointments.length})</b>\n\n`;
            appointments.forEach((a, idx) => {
                const date = new Date(a.createdAt).toLocaleDateString();
                msg += `${idx + 1}. <b>${a.patientName}</b>\n`;
                msg += `   📞 ${a.patientPhone}\n`;
                msg += `   💬 ${a.preferredMethod} | ${date}\n`;
                if (a.symptoms) msg += `   🩺 ${a.symptoms.substring(0, 50)}...\n`;
                msg += `\n`;
            });

            await sendReply(chatId, msg);
        } catch (error) {
            await sendReply(chatId, '❌ Error fetching appointments.');
        }
        return;
    }

    // /today
    if (command === '/today') {
        try {
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);

            const [todayOrders, todayAppointments, todayLogs] = await Promise.all([
                prisma.order.count({ where: { createdAt: { gte: startOfDay } } }),
                prisma.appointment.count({ where: { createdAt: { gte: startOfDay } } }),
                prisma.activityLog.count({ where: { createdAt: { gte: startOfDay } } })
            ]);

            const totalRevenue = await prisma.order.aggregate({
                where: { createdAt: { gte: startOfDay } },
                _sum: { totalAmount: true }
            });

            const msg =
                `📊 <b>Today's Activity</b>\n\n` +
                `📦 Orders: <b>${todayOrders}</b>\n` +
                `💰 Revenue: <b>৳${totalRevenue._sum.totalAmount || 0}</b>\n` +
                `📋 Appointments: <b>${todayAppointments}</b>\n` +
                `📝 Activities: <b>${todayLogs}</b>`;

            await sendReply(chatId, msg);
        } catch (error) {
            await sendReply(chatId, '❌ Error fetching today\'s data.');
        }
        return;
    }

    // /stats
    if (command === '/stats') {
        try {
            const [totalOrders, totalDoctors, pendingOrders, totalMedicines] = await Promise.all([
                prisma.order.count(),
                prisma.user.count({ where: { role: 'USER' } }),
                prisma.order.count({ where: { status: 'Pending' } }),
                prisma.medicine.count()
            ]);

            const revenue = await prisma.order.aggregate({ _sum: { totalAmount: true } });

            const msg =
                `📈 <b>System Statistics</b>\n\n` +
                `📦 Total Orders: <b>${totalOrders}</b>\n` +
                `💰 Total Revenue: <b>৳${revenue._sum.totalAmount || 0}</b>\n` +
                `👥 Users: <b>${totalDoctors}</b>\n` +
                `⏳ Pending Orders: <b>${pendingOrders}</b>\n` +
                `💊 Medicines: <b>${totalMedicines}</b>`;

            await sendReply(chatId, msg);
        } catch (error) {
            await sendReply(chatId, '❌ Error fetching stats.');
        }
        return;
    }

    // /order_<orderNumber>
    if (command.startsWith('/order_')) {
        const orderNumber = text.trim().substring(7); // Remove '/order_'
        try {
            const order = await prisma.order.findFirst({
                where: { orderNumber: { contains: orderNumber, mode: 'insensitive' } },
                include: {
                    orderItems: { include: { medicine: true } },
                    user: true
                }
            });

            if (!order) {
                await sendReply(chatId, `❌ Order "${orderNumber}" not found.`);
                return;
            }

            let msg =
                `📦 <b>Order: ${order.orderNumber}</b>\n\n` +
                `👤 ${order.fullName}\n` +
                `📞 ${order.phone}\n` +
                `📍 ${order.fullAddress}, ${order.district}\n` +
                `🚚 ${order.deliveryMethod}\n` +
                `📌 Status: <b>${order.status}</b>\n\n` +
                `<b>Items:</b>\n`;

            order.orderItems.forEach((item, idx) => {
                msg += `  ${idx + 1}. ${item.medicine.name} (${item.potency}) x${item.quantity} = ৳${item.totalPrice}\n`;
            });

            msg += `\n💰 <b>Total: ৳${order.totalAmount}</b>`;

            await sendReply(chatId, msg);

            // Send PDF
            const pdfBuffer = await generateOrderPDFBuffer(order);
            await sendPDFToChat(chatId, pdfBuffer, `invoice-${order.orderNumber}.pdf`, `📄 Invoice for ${order.orderNumber}`);

        } catch (error) {
            console.error('[TelegramBot] Order lookup error:', error);
            await sendReply(chatId, '❌ Error looking up order.');
        }
        return;
    }

    // Unknown command
    await sendReply(chatId, `❓ Unknown command. Type /help to see available commands.`);
}

/**
 * Poll for new messages
 */
async function pollUpdates() {
    const token = getToken();
    if (!token) return;

    try {
        const response = await fetch(
            `${TELEGRAM_API}${token}/getUpdates?offset=${lastUpdateId + 1}&timeout=30`,
            { signal: AbortSignal.timeout(35000) }
        );
        const data = await response.json();

        if (data.ok && data.result.length > 0) {
            for (const update of data.result) {
                lastUpdateId = update.update_id;
                if (update.message && update.message.text) {
                    await handleCommand(update.message.chat.id, update.message.text);
                }
            }
        }
    } catch (error) {
        if (error.name !== 'TimeoutError' && error.name !== 'AbortError') {
            console.error('[TelegramBot] Polling error:', error.message);
        }
    }
}

/**
 * Start the bot polling loop
 */
function startTelegramBot() {
    const token = getToken();
    if (!token || token === 'your-bot-token') {
        console.log('[TelegramBot] Not started: no valid bot token configured');
        return;
    }

    console.log('🤖 Telegram Bot started (polling mode)');

    // Poll continuously
    const poll = async () => {
        while (true) {
            await pollUpdates();
        }
    };

    poll().catch(err => console.error('[TelegramBot] Fatal error:', err));
}

/**
 * Stop the bot
 */
function stopTelegramBot() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
        console.log('[TelegramBot] Stopped');
    }
}

module.exports = { startTelegramBot, stopTelegramBot };
