const prisma = require('../config/prisma');
const PDFDocument = require('pdfkit');
const { logActivity } = require('../middleware/activityLogger');
const { sendTelegramNotification, sendTelegramPDF } = require('../utils/telegram');
const { sendEmailNotification } = require('../utils/email');

/**
 * Render Page 1: Customer Information
 */
function renderCustomerInfoPage(doc, order) {
    const pageW = 595.28; // A4 width
    const margin = 40;

    // Header
    doc.fontSize(22).font('Helvetica-Bold').text('B.S. Homeopathic Centre', margin, 40, { align: 'center', width: pageW - margin * 2 });
    doc.fontSize(9).font('Helvetica').text('320/37, Puran Godar, Shariatpur Upazila Market, Chattogram', { align: 'center', width: pageW - margin * 2 });
    doc.text('Mobile: 01883 333 660 | 01781 707 977', { align: 'center', width: pageW - margin * 2 });
    doc.moveDown(0.5);
    doc.moveTo(margin, doc.y).lineTo(pageW - margin, doc.y).strokeColor('#cccccc').stroke();
    doc.moveDown();

    // Invoice title
    doc.fontSize(16).font('Helvetica-Bold').text('ORDER INVOICE', margin, doc.y, { align: 'center', width: pageW - margin * 2 });
    doc.moveDown(1.5);

    // Two-column info layout
    const col1X = margin;
    const col2X = pageW / 2 + 20;
    let y = doc.y;

    const labelStyle = { font: 'Helvetica-Bold', size: 9, color: '#666666' };
    const valueStyle = { font: 'Helvetica-Bold', size: 11, color: '#000000' };

    const drawField = (label, value, x, yPos) => {
        doc.font(labelStyle.font).fontSize(labelStyle.size).fillColor(labelStyle.color);
        doc.text(label, x, yPos);
        doc.font(valueStyle.font).fontSize(valueStyle.size).fillColor(valueStyle.color);
        doc.text(value || 'N/A', x, yPos + 14, { width: (pageW / 2) - margin - 20 });
        return doc.y + 8;
    };

    // Left column
    y = drawField('ORDER NUMBER', order.orderNumber, col1X, y);
    y = drawField('DATE', new Date(order.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), col1X, y);
    y = drawField('TOTAL ITEMS', order.orderItems.length.toString(), col1X, y);
    y = drawField('TOTAL AMOUNT', `Tk ${order.totalAmount}`, col1X, y);

    // Right column — reset y
    let y2 = y - (y - (doc.y - 120)); // approximate matching start
    y2 = drawField('CUSTOMER NAME', order.fullName, col2X, 160);
    y2 = drawField('MOBILE', order.phone, col2X, y2);
    y2 = drawField('EMAIL', order.user?.email || 'N/A', col2X, y2);

    // Full width fields
    const maxY = Math.max(y, y2) + 10;
    doc.moveTo(margin, maxY).lineTo(pageW - margin, maxY).strokeColor('#eeeeee').stroke();

    let currentY = maxY + 15;
    currentY = drawField('SHIPPING ADDRESS', `${order.fullAddress || ''}, ${order.upazila || ''}, ${order.district || ''}, ${order.postalCode || ''}`, col1X, currentY);
    currentY = drawField('SHIPPING METHOD', order.deliveryMethod || 'Not specified', col1X, currentY);

    // Separator
    doc.moveTo(margin, currentY + 5).lineTo(pageW - margin, currentY + 5).strokeColor('#eeeeee').stroke();
    currentY += 20;

    // Quick items summary
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#333333');
    doc.text('MEDICINE LIST (Summary)', margin, currentY);
    currentY += 18;
    doc.font('Helvetica').fontSize(8).fillColor('#555555');
    order.orderItems.forEach((item, idx) => {
        if (currentY > 760) return; // Stop if near page end
        doc.text(`${idx + 1}. ${item.medicine.name} (${item.potency}) x${item.quantity} = Tk ${item.totalPrice}`, margin + 10, currentY, { width: pageW - margin * 2 - 10 });
        currentY += 13;
    });

    // Footer
    doc.font('Helvetica').fontSize(7).fillColor('#999999');
    doc.text('This is a computer-generated invoice from B.S. Homeopathic Centre.', margin, 790, { align: 'center', width: pageW - margin * 2 });
}

/**
 * Render Page 2+: Medicine list in 4-column × 43-row grid (0-margin A4)
 */
function renderMedicineListPages(doc, order) {
    const pageW = 595.28;
    const pageH = 841.89;
    const cols = 4;
    const rowsPerPage = 43;
    const cellPadding = 2;
    const topMargin = 8;
    const colWidth = pageW / cols;
    const rowHeight = (pageH - topMargin * 2) / rowsPerPage;

    // Build flat list of items: "MedicineName M/Potency"
    const medicineEntries = [];
    order.orderItems.forEach(item => {
        for (let q = 0; q < item.quantity; q++) {
            medicineEntries.push(`${item.medicine.name} ${item.potency}`);
        }
    });

    // Sort alphabetically
    medicineEntries.sort((a, b) => a.localeCompare(b));

    const totalSlots = cols * rowsPerPage;
    const totalPages = Math.ceil(medicineEntries.length / totalSlots);

    for (let page = 0; page < Math.max(totalPages, 1); page++) {
        doc.addPage({ size: 'A4', margin: 0 });

        // Page header — tiny
        doc.font('Helvetica-Bold').fontSize(6).fillColor('#999999');
        doc.text(`B.S. Homeopathic Centre — Order ${order.orderNumber} — Page ${page + 2}`, 4, 1, { width: pageW - 8 });

        // Draw grid lines
        doc.strokeColor('#dddddd').lineWidth(0.5);

        // Vertical lines between columns
        for (let c = 1; c < cols; c++) {
            const x = c * colWidth;
            doc.moveTo(x, topMargin).lineTo(x, pageH - topMargin).stroke();
        }

        // Horizontal lines between rows
        for (let r = 0; r <= rowsPerPage; r++) {
            const y = topMargin + r * rowHeight;
            doc.moveTo(0, y).lineTo(pageW, y).stroke();
        }

        // Fill cells with medicine names
        doc.font('Helvetica').fontSize(7).fillColor('#000000');

        for (let row = 0; row < rowsPerPage; row++) {
            for (let col = 0; col < cols; col++) {
                const idx = page * totalSlots + row * cols + col;
                if (idx < medicineEntries.length) {
                    const x = col * colWidth + cellPadding;
                    const y = topMargin + row * rowHeight + cellPadding + 2;
                    doc.text(medicineEntries[idx], x, y, {
                        width: colWidth - cellPadding * 2,
                        height: rowHeight - cellPadding * 2,
                        ellipsis: true
                    });
                }
            }
        }
    }
}

/**
 * Generate order PDF as a buffer for notifications
 */
function generateOrderPDFBuffer(order) {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        const chunks = [];
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Page 1: Customer info
        renderCustomerInfoPage(doc, order);

        // Page 2+: Medicine list grid
        renderMedicineListPages(doc, order);

        doc.end();
    });
}

// Create order
exports.createOrder = async (req, res) => {
    try {
        const {
            items, // Array of {medicineId, potency, quantity}
            deliveryInfo, // {fullName, phone, district, upazila, postOffice, postalCode, fullAddress, deliveryMethod}
            age, // Optional demographic
            gender, // Optional demographic
            email, // Optional
            password // Optional - user-set password for auto-created account
        } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ error: 'No items in order' });
        }

        let currentUserId = req.user?.id || null;

        // Auto-Account Creation Logic
        if (!currentUserId && deliveryInfo.phone) {
            // Check if user exists by phone
            let user = await prisma.user.findUnique({
                where: { phone: deliveryInfo.phone }
            });

            if (!user) {
                // Create new user
                const bcrypt = require('bcrypt');
                // Use user-set password if provided, otherwise default to phone number
                const accountPassword = password || deliveryInfo.phone;
                const hashedPassword = await bcrypt.hash(accountPassword, 10);

                user = await prisma.user.create({
                    data: {
                        phone: deliveryInfo.phone,
                        password: hashedPassword,
                        name: deliveryInfo.fullName,
                        role: 'USER', // Default role
                        district: deliveryInfo.district,
                        upazila: deliveryInfo.upazila,
                        postOffice: deliveryInfo.postOffice,
                        postalCode: deliveryInfo.postalCode,
                        address: deliveryInfo.fullAddress,
                        email: email || null, // Optional
                        age: age ? parseInt(age) : null,
                        gender: gender || null
                    }
                });
            } else {
                // Update demographics if provided and not present
                if ((age || gender) && (!user.age || !user.gender)) {
                    await prisma.user.update({
                        where: { id: user.id },
                        data: {
                            age: age ? parseInt(age) : user.age,
                            gender: gender || user.gender
                        }
                    });
                }
            }
            currentUserId = user.id;
        }

        // Get potency pricing
        const potencyPricing = await prisma.potencyPricing.findMany();
        const pricingMap = {};
        potencyPricing.forEach(p => {
            pricingMap[p.potency] = p.price;
        });

        // Calculate order total and prepare order items
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const price = pricingMap[item.potency];
            if (!price) {
                return res.status(400).json({ error: `Invalid potency: ${item.potency}` });
            }

            const itemTotal = price * item.quantity;
            totalAmount += itemTotal;

            orderItems.push({
                medicineId: item.medicineId,
                potency: item.potency,
                quantity: item.quantity,
                priceEach: price,
                totalPrice: itemTotal
            });
        }

        // Generate order number
        const orderCount = await prisma.order.count();
        const year = new Date().getFullYear();
        const orderNumber = `BS-${year}-${String(orderCount + 1).padStart(6, '0')}`; // professional serial

        // Create order with items
        const order = await prisma.order.create({
            data: {
                orderNumber,
                userId: currentUserId,
                totalAmount,
                ...deliveryInfo,
                orderItems: {
                    create: orderItems
                }
            },
            include: {
                orderItems: {
                    include: {
                        medicine: true
                    }
                },
                user: true
            }
        });

        await logActivity({
            userId: currentUserId,
            action: 'ORDER_PLACED',
            entity: 'Order',
            entityId: order.id,
            description: `Order ${orderNumber} placed for ৳${totalAmount}${!req.user ? ' (Auto-Created Account)' : ''}`,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        // Fire-and-forget notifications
        const itemsList = order.orderItems.map((item, idx) =>
            `  ${idx + 1}. ${item.medicine.name} (${item.potency}) x${item.quantity} = ৳${item.totalPrice}`
        ).join('\n');

        const telegramMsg =
            `📦 <b>New Order Received!</b>\n\n` +
            `🆔 <b>${order.orderNumber}</b>\n` +
            `👤 ${order.fullName} (${age ? age + 'y' : ''}${gender ? ', ' + gender : ''})\n` +
            `📞 ${order.phone}\n` +
            `📍 ${order.fullAddress}, ${order.district}\n` +
            `🚚 <b>${order.deliveryMethod}</b>\n\n` +
            `<b>Items:</b>\n${itemsList}\n\n` +
            `💰 <b>Total Bill: ৳${order.totalAmount}</b>\n` +
            `⏰ ${new Date().toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })}`;

        // Send Telegram notification (util broadcasts to all configured chat IDs)
        sendTelegramNotification(telegramMsg).catch(err => console.error('[Notification] Telegram:', err.message));

        // Generate PDF and send via Telegram + Email
        generateOrderPDFBuffer(order)
            .then(async pdfBuffer => {
                sendTelegramPDF(pdfBuffer, `invoice-${order.orderNumber}.pdf`, `📄 Invoice: ${order.orderNumber}`)
                    .catch(err => console.error('[Notification] Telegram PDF:', err.message));

                const emailHtml = `<h2>Order Confirmation</h2><p>Order <b>${order.orderNumber}</b> has been placed successfully.</p><p>Total: ৳${order.totalAmount}</p><p>Please find the invoice attached.</p>`;

                // Send to customer email
                const targetEmail = email || order.user?.email;
                if (targetEmail) {
                    sendEmailNotification('📦 New Order: ' + order.orderNumber, emailHtml, pdfBuffer, `invoice-${order.orderNumber}.pdf`, targetEmail)
                        .catch(err => console.error('[Notification] Customer Email:', err.message));
                }

                // Send to admin-configured notification emails
                try {
                    const adminEmailSetting = await prisma.systemSettings.findUnique({ where: { key: 'adminNotificationEmails' } });
                    if (adminEmailSetting?.value) {
                        const adminEmails = adminEmailSetting.value.split(',').map(e => e.trim()).filter(Boolean);
                        const adminHtml = `<h2>📦 New Order Received</h2><p>Order <b>${order.orderNumber}</b> | Customer: ${order.fullName} | Phone: ${order.phone}</p><p>Total: ৳${order.totalAmount} | Items: ${order.orderItems.length}</p><p>Delivery: ${order.deliveryMethod} to ${order.district}</p><p>Invoice attached.</p>`;
                        for (const adminEmail of adminEmails) {
                            sendEmailNotification('📦 Admin Copy: ' + order.orderNumber, adminHtml, pdfBuffer, `invoice-${order.orderNumber}.pdf`, adminEmail)
                                .catch(err => console.error(`[Notification] Admin Email (${adminEmail}):`, err.message));
                        }
                    }
                } catch (err) {
                    console.error('[Notification] Admin email lookup:', err.message);
                }
            })
            .catch(err => console.error('[Notification] PDF generation:', err.message));

        res.status(201).json({ order, userId: currentUserId, isNewAccount: !req.user && !currentUserId });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
};


exports.getMyOrders = async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;

        const where = {
            userId: req.user.id
        };

        if (status) {
            where.status = status;
        }

        const orders = await prisma.order.findMany({
            where,
            include: {
                orderItems: {
                    include: {
                        medicine: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: parseInt(limit)
        });

        const total = await prisma.order.count({ where });

        res.json({
            orders,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await prisma.order.findFirst({
            where: { id },
            include: {
                orderItems: {
                    include: {
                        medicine: true
                    }
                },
                user: true
            }
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
};

exports.generatePDF = async (req, res) => {
    try {
        const { id } = req.params;

        const order = await prisma.order.findFirst({
            where: { id },
            include: {
                orderItems: {
                    include: {
                        medicine: true
                    }
                },
                user: true
            }
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const doc = new PDFDocument({ margin: 40, size: 'A4' });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=invoice-${order.orderNumber}.pdf`);

        doc.pipe(res);

        // Page 1: Customer info
        renderCustomerInfoPage(doc, order);

        // Page 2+: Medicine list grid (4 columns × 43 rows)
        renderMedicineListPages(doc, order);

        doc.end();
    } catch (error) {
        console.error('PDF generation error:', error);
        res.status(500).json({ error: 'Failed to generate PDF' });
    }
};
