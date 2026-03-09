const prisma = require('../config/prisma');
const { logActivity } = require('../middleware/activityLogger');
const { sendTelegramNotification } = require('../utils/telegram');
const { sendEmailNotification } = require('../utils/email');

// Create appointment (Public)
exports.createAppointment = async (req, res) => {
    try {
        const {
            patientName,
            patientPhone,
            patientAge,
            patientGender,
            symptoms,
            preferredMethod
        } = req.body;

        if (!patientName || !patientPhone) {
            return res.status(400).json({ error: 'Name and phone are required' });
        }

        const appointment = await prisma.appointment.create({
            data: {
                patientName,
                patientPhone,
                patientAge: patientAge ? parseInt(patientAge) : null,
                patientGender,
                symptoms,
                preferredMethod: preferredMethod || 'WhatsApp',
                status: 'Pending'
            }
        });

        await logActivity({
            action: 'APPOINTMENT_CREATED',
            entity: 'Appointment',
            entityId: appointment.id,
            description: `New appointment booked by ${patientName} (${patientPhone})`,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        // Fire-and-forget notifications
        const telegramMsg =
            `📋 <b>New Appointment Booked!</b>\n\n` +
            `👤 Patient: <b>${patientName}</b>\n` +
            `📞 Phone: ${patientPhone}\n` +
            `${patientAge ? `🎂 Age: ${patientAge}\n` : ''}` +
            `${patientGender ? `⚧ Gender: ${patientGender}\n` : ''}` +
            `💬 Method: ${preferredMethod || 'WhatsApp'}\n` +
            `${symptoms ? `🩺 Symptoms: ${symptoms}\n` : ''}` +
            `\n⏰ ${new Date().toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })}`;

        const emailHtml = `
            <h2>🏥 New Appointment Booked</h2>
            <table style="border-collapse:collapse;width:100%">
                <tr><td style="padding:8px;border:1px solid #ddd"><b>Patient</b></td><td style="padding:8px;border:1px solid #ddd">${patientName}</td></tr>
                <tr><td style="padding:8px;border:1px solid #ddd"><b>Phone</b></td><td style="padding:8px;border:1px solid #ddd">${patientPhone}</td></tr>
                ${patientAge ? `<tr><td style="padding:8px;border:1px solid #ddd"><b>Age</b></td><td style="padding:8px;border:1px solid #ddd">${patientAge}</td></tr>` : ''}
                ${patientGender ? `<tr><td style="padding:8px;border:1px solid #ddd"><b>Gender</b></td><td style="padding:8px;border:1px solid #ddd">${patientGender}</td></tr>` : ''}
                <tr><td style="padding:8px;border:1px solid #ddd"><b>Method</b></td><td style="padding:8px;border:1px solid #ddd">${preferredMethod || 'WhatsApp'}</td></tr>
                ${symptoms ? `<tr><td style="padding:8px;border:1px solid #ddd"><b>Symptoms</b></td><td style="padding:8px;border:1px solid #ddd">${symptoms}</td></tr>` : ''}
            </table>`;

        sendTelegramNotification(telegramMsg).catch(err => console.error('[Notification] Telegram:', err.message));
        sendEmailNotification('🏥 New Appointment Booked', emailHtml).catch(err => console.error('[Notification] Email:', err.message));

        res.status(201).json(appointment);
    } catch (error) {
        console.error('Create appointment error:', error);
        res.status(500).json({ error: 'Failed to book appointment' });
    }
};

// Get all appointments (Admin)
exports.getAllAppointments = async (req, res) => {
    try {
        const { status, page = 1, limit = 50 } = req.query;

        const where = {};
        if (status) where.status = status;

        const appointments = await prisma.appointment.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            skip: (parseInt(page) - 1) * parseInt(limit),
            take: parseInt(limit)
        });

        const total = await prisma.appointment.count({ where });

        res.json({
            appointments,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
};

// Update appointment status (Admin)
exports.updateAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminNotes } = req.body;

        const appointment = await prisma.appointment.update({
            where: { id },
            data: {
                status,
                adminNotes
            }
        });

        await logActivity({
            userId: req.user.id,
            action: 'APPOINTMENT_UPDATED',
            entity: 'Appointment',
            entityId: id,
            description: `Appointment for ${appointment.patientName} updated to ${status}`,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        res.json(appointment);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update appointment' });
    }
};

// Delete appointment (Admin)
exports.deleteAppointment = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.appointment.delete({
            where: { id }
        });

        await logActivity({
            userId: req.user.id,
            action: 'APPOINTMENT_DELETED',
            entity: 'Appointment',
            entityId: id,
            description: `Appointment ${id} deleted by admin`,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        res.json({ message: 'Appointment deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete appointment' });
    }
};
