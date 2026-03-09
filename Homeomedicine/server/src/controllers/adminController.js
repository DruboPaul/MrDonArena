const prisma = require('../config/prisma');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const { sendTelegramNotification } = require('../utils/telegram');

// Get dashboard analytics
exports.getDashboard = async (req, res) => {
    try {
        const totalOrders = await prisma.order.count();
        const pendingOrders = await prisma.order.count({ where: { status: 'Pending' } });
        const totalDoctors = await prisma.user.count({ where: { role: 'USER' } });
        const activeDoctors = await prisma.user.count({ where: { role: 'USER', isActive: true } });

        // Calculate monthly revenue
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const monthlyRevenue = await prisma.order.aggregate({
            where: {
                createdAt: { gte: startOfMonth },
                status: { not: 'Cancelled' }
            },
            _sum: { totalAmount: true }
        });

        // Top medicines
        const topMedicines = await prisma.orderItem.groupBy({
            by: ['medicineId'],
            _sum: { quantity: true },
            orderBy: { _sum: { quantity: 'desc' } },
            take: 5
        });

        const topMedicineIds = topMedicines.map(m => m.medicineId);
        const medicines = await prisma.medicine.findMany({
            where: { id: { in: topMedicineIds } }
        });

        const topMedicinesData = topMedicines.map(tm => {
            const medicine = medicines.find(m => m.id === tm.medicineId);
            return {
                name: medicine?.name,
                quantity: tm._sum.quantity
            };
        });

        // Recent activity logs
        const recentLogs = await prisma.activityLog.findMany({
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: { name: true, email: true }
                }
            }
        });

        res.json({
            stats: {
                totalOrders,
                totalRevenue: monthlyRevenue._sum.totalAmount || 0,
                totalDoctors,
                pendingOrders
            },
            topMedicines: topMedicinesData,
            recentLogs
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
};

// Create a new doctor
exports.createDoctor = async (req, res) => {
    try {
        const { name, email, phone, password, qualifications, expertise, experience, bio, district, upazila } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }

        // Auto-generate email if not provided
        const doctorEmail = email || `doctor-${Date.now()}@auto.local`;

        // Check if email already exists (only if user provided one)
        if (email) {
            const existing = await prisma.user.findUnique({ where: { email } });
            if (existing) {
                return res.status(400).json({ error: 'Email already registered' });
            }
        }

        // Auto-generate password if not provided
        const rawPassword = password || Math.random().toString(36).slice(-10);
        const hashedPassword = await bcrypt.hash(rawPassword, 10);

        let photoUrl = null;
        if (req.file) {
            photoUrl = `/uploads/doctors/${req.file.filename}`;
        }

        const doctor = await prisma.user.create({
            data: {
                name,
                email: doctorEmail,
                phone: phone || null,
                password: hashedPassword,
                role: 'USER',
                qualifications: qualifications || null,
                expertise: expertise || null,
                experience: experience ? parseInt(experience) : null,
                bio: bio || null,
                district: district || null,
                upazila: upazila || null,
                photoUrl,
                isActive: true
            }
        });

        res.status(201).json({ message: 'Doctor created successfully', doctor: { id: doctor.id, name: doctor.name, email: doctor.email } });
    } catch (error) {
        console.error('Create doctor error:', error);
        res.status(500).json({ error: 'Failed to create doctor' });
    }
};

// Get all doctors
exports.getDoctors = async (req, res) => {
    try {
        const { page = 1, limit = 20, district, search } = req.query;

        const where = { role: 'USER' };

        if (district) {
            where.district = district;
        }

        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search } }
            ];
        }

        const doctors = await prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                district: true,
                upazila: true,
                expertise: true,
                qualifications: true,
                experience: true,
                photoUrl: true,
                bio: true,
                isActive: true,
                createdAt: true,
                _count: { select: { orders: true } }
            },
            orderBy: { createdAt: 'asc' },
            skip: (page - 1) * limit,
            take: parseInt(limit)
        });

        const total = await prisma.user.count({ where });

        res.json({
            doctors,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch doctors' });
    }
};

// Get all registered users (USER role, excluding doctor profiles)
exports.getUsers = async (req, res) => {
    try {
        const { page = 1, limit = 20, search } = req.query;

        // Exclude doctor profiles (those with expertise or qualifications)
        const where = {
            role: 'USER',
            AND: [
                { OR: [{ expertise: null }, { expertise: '' }] },
                { OR: [{ qualifications: null }, { qualifications: '' }] }
            ]
        };

        if (search) {
            where.AND.push({
                OR: [
                    { name: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                    { phone: { contains: search } },
                    { profession: { contains: search, mode: 'insensitive' } }
                ]
            });
        }

        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                profession: true,
                district: true,
                upazila: true,
                isActive: true,
                createdAt: true,
                _count: { select: { orders: true } }
            },
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * parseInt(limit),
            take: parseInt(limit)
        });

        const total = await prisma.user.count({ where });

        res.json({
            users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};

// Delete a registered user
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.findUnique({ where: { id } });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        if (user.role === 'ADMIN') {
            return res.status(403).json({ error: 'Cannot delete admin accounts from here' });
        }

        await prisma.user.delete({ where: { id } });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
};

// Update doctor status (activate/suspend)
exports.updateDoctorStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        const doctor = await prisma.user.update({
            where: { id },
            data: { isActive }
        });

        res.json({ message: 'Status updated', doctor });
    } catch (error) {
        res.status(500).json({ error: 'Update failed' });
    }
};

// Delete doctor
exports.deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.user.delete({ where: { id } });

        res.json({ message: 'Doctor deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Delete failed' });
    }
};

// Update doctor profile (with optional photo)
exports.updateDoctorProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, qualifications, expertise, experience, bio, district, upazila } = req.body;

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (qualifications !== undefined) updateData.qualifications = qualifications;
        if (expertise !== undefined) updateData.expertise = expertise;
        if (experience !== undefined) updateData.experience = experience ? parseInt(experience) : null;
        if (bio !== undefined) updateData.bio = bio;
        if (district !== undefined) updateData.district = district;
        if (upazila !== undefined) updateData.upazila = upazila;

        // Handle photo upload
        if (req.file) {
            // Delete old photo if exists
            const existing = await prisma.user.findUnique({ where: { id }, select: { photoUrl: true } });
            if (existing?.photoUrl) {
                const oldPath = path.join(__dirname, '../../uploads', existing.photoUrl.replace('/uploads/', ''));
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            updateData.photoUrl = `/uploads/doctors/${req.file.filename}`;
        }

        const doctor = await prisma.user.update({
            where: { id },
            data: updateData,
            select: {
                id: true, name: true, email: true, phone: true,
                district: true, upazila: true, expertise: true,
                qualifications: true, experience: true, photoUrl: true,
                bio: true, isActive: true
            }
        });

        res.json({ message: 'Profile updated', doctor });
    } catch (error) {
        console.error('Update doctor profile error:', error);
        res.status(500).json({ error: 'Update failed' });
    }
};

// --- Gallery Management ---

// Get all gallery photos
exports.getGallery = async (req, res) => {
    try {
        const { category } = req.query;
        const where = {};
        if (category) where.category = category;

        const photos = await prisma.galleryPhoto.findMany({
            where,
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }]
        });

        res.json(photos);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch gallery' });
    }
};

// Add gallery photo
exports.addGalleryPhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Image is required' });
        }

        const { title, description, category } = req.body;

        // Removed strict validation for title/category to allow bulk uploads
        // If not provided, we'll use defaults

        const photo = await prisma.galleryPhoto.create({
            data: {
                title: title || 'Gallery Photo',
                description: description || null,
                category: category || 'General',
                imageUrl: `/uploads/gallery/${req.file.filename}`,
                sortOrder: 0
            }
        });

        res.status(201).json(photo);
    } catch (error) {
        console.error('Add gallery photo error:', error);
        res.status(500).json({ error: 'Failed to add photo' });
    }
};

// Update gallery photo
exports.updateGalleryPhoto = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, sortOrder, isActive } = req.body;

        const updateData = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (category !== undefined) updateData.category = category;
        if (sortOrder !== undefined) updateData.sortOrder = parseInt(sortOrder);
        if (isActive !== undefined) updateData.isActive = isActive === 'true' || isActive === true;

        // Handle image re-upload
        if (req.file) {
            const existing = await prisma.galleryPhoto.findUnique({ where: { id }, select: { imageUrl: true } });
            if (existing?.imageUrl) {
                const oldPath = path.join(__dirname, '../../uploads', existing.imageUrl.replace('/uploads/', ''));
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            updateData.imageUrl = `/uploads/gallery/${req.file.filename}`;
        }

        const photo = await prisma.galleryPhoto.update({
            where: { id },
            data: updateData
        });

        res.json({ message: 'Photo updated', photo });
    } catch (error) {
        console.error('Update gallery photo error:', error);
        res.status(500).json({ error: 'Update failed' });
    }
};

// Delete gallery photo
exports.deleteGalleryPhoto = async (req, res) => {
    try {
        const { id } = req.params;

        const photo = await prisma.galleryPhoto.findUnique({ where: { id } });
        if (photo?.imageUrl) {
            const filePath = path.join(__dirname, '../../uploads', photo.imageUrl.replace('/uploads/', ''));
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }

        await prisma.galleryPhoto.delete({ where: { id } });

        res.json({ message: 'Photo deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Delete failed' });
    }
};

// Get all orders (admin view)
exports.getAllOrders = async (req, res) => {
    try {
        const { page = 1, limit = 20, status, district } = req.query;

        const where = {};

        if (status) {
            where.status = status;
        }

        if (district) {
            where.district = district;
        }

        const orders = await prisma.order.findMany({
            where,
            include: {
                user: {
                    select: { name: true, email: true, phone: true }
                },
                orderItems: {
                    include: { medicine: true }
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
        console.error('Failed to fetch orders:', error);
        res.status(500).json({ error: 'Failed to fetch orders', details: error.message });
    }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const order = await prisma.order.update({
            where: { id },
            data: { status },
            include: {
                user: { select: { name: true, telegramChatId: true } }
            }
        });

        // Send notification to doctor via Telegram if they have a chat ID
        if (order.user?.telegramChatId) {
            const statusEmojis = {
                'Pending': '⏳', 'Processing': '⚙️', 'Shipped': '🚚',
                'Delivered': '✅', 'Cancelled': '❌'
            };
            const emoji = statusEmojis[status] || '📋';
            const msg = `${emoji} <b>Order Update</b>\n\n` +
                `🆔 <b>${order.orderNumber}</b>\n` +
                `📦 Status: <b>${status}</b>\n\n` +
                `Your order status has been updated.`;
            sendTelegramNotification(msg)
                .catch(err => console.error('[Notification] Doctor status update:', err.message));
        }

        res.json({ message: 'Status updated', order });
    } catch (error) {
        res.status(500).json({ error: 'Update failed' });
    }
};

// Update shipping information
exports.updateShippingInfo = async (req, res) => {
    try {
        const { id } = req.params;
        const { courierName, trackingNumber, trackingUrl, dispatchNote } = req.body;

        const order = await prisma.order.update({
            where: { id },
            data: {
                courierName,
                trackingNumber,
                trackingUrl,
                dispatchNote,
                status: 'Shipped'
            },
            include: {
                user: { select: { name: true, telegramChatId: true } }
            }
        });

        // Send notification to doctor via Telegram if they have a chat ID
        if (order.user?.telegramChatId) {
            const msg = `🚚 <b>Order Shipped!</b>\n\n` +
                `🆔 <b>${order.orderNumber}</b>\n` +
                `📦 Courier: <b>${courierName || 'N/A'}</b>\n` +
                `🔢 Tracking: <b>${trackingNumber || 'N/A'}</b>\n` +
                (trackingUrl ? `🔗 <a href="${trackingUrl}">Track Shipment</a>\n` : '') +
                (dispatchNote ? `📝 Note: ${dispatchNote}\n` : '') +
                `\nYour order is on its way!`;
            sendTelegramNotification(msg)
                .catch(err => console.error('[Notification] Doctor shipping update:', err.message));
        }

        res.json({ message: 'Shipping info updated', order });
    } catch (error) {
        res.status(500).json({ error: 'Update failed' });
    }
};

// Get activity logs
exports.getActivityLogs = async (req, res) => {
    try {
        const { page = 1, limit = 50, userId, action } = req.query;

        const where = {};

        if (userId) {
            where.userId = userId;
        }

        if (action) {
            where.action = { contains: action, mode: 'insensitive' };
        }

        const logs = await prisma.activityLog.findMany({
            where,
            include: {
                user: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: parseInt(limit)
        });

        const total = await prisma.activityLog.count({ where });

        res.json({
            logs,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch activity logs' });
    }
};

// Get system settings
exports.getSettings = async (req, res) => {
    try {
        const settings = await prisma.systemSettings.findMany();

        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.key] = s.value;
        });

        res.json(settingsObj);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
};

// Update system settings
exports.updateSettings = async (req, res) => {
    try {
        const updates = req.body; // Object with {key: value}

        for (const [key, value] of Object.entries(updates)) {
            // Special handling for telegram IDs - ensure stored as comma separated string
            let storeValue = String(value);
            if (key === 'adminTelegramIds' && Array.isArray(value)) {
                storeValue = value.join(',');
            }

            await prisma.systemSettings.upsert({
                where: { key },
                update: { value: storeValue },
                create: { key, value: storeValue }
            });
        }

        res.json({ message: 'Settings updated' });
    } catch (error) {
        res.status(500).json({ error: 'Update failed' });
    }
};

// --- Multi-Admin Management ---

// Get all admin users
exports.getAdmins = async (req, res) => {
    try {
        const admins = await prisma.user.findMany({
            where: { role: 'ADMIN' },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                adminEmail: true,
                messenger: true,
                whatsapp: true,
                telegramBotId: true,
                telegramChatId: true,
                createdAt: true,
                isActive: true
            },
            orderBy: { createdAt: 'asc' }
        });
        res.json(admins);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch admins' });
    }
};

// Create new admin (uses shared admin password from SystemSettings)
exports.createAdmin = async (req, res) => {
    try {
        const { name, email, phone, adminEmail, messenger, whatsapp, telegramBotId } = req.body;

        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        // Check duplicates
        const existing = await prisma.user.findFirst({
            where: {
                OR: [
                    ...(email ? [{ email }] : []),
                    ...(phone ? [{ phone }] : [])
                ]
            }
        });

        if (existing) {
            return res.status(400).json({ error: 'User with this email or phone already exists' });
        }

        // Get shared admin password from SystemSettings
        const sharedPasswordSetting = await prisma.systemSettings.findUnique({
            where: { key: 'admin_shared_password' }
        });

        if (!sharedPasswordSetting || !sharedPasswordSetting.value) {
            return res.status(400).json({ error: 'Shared admin password not set. Please set admin password first.' });
        }

        // The shared password is already hashed in SystemSettings
        const admin = await prisma.user.create({
            data: {
                name,
                email,
                phone: phone || null,
                password: sharedPasswordSetting.value,
                role: 'ADMIN',
                isActive: true,
                adminEmail: adminEmail || null,
                messenger: messenger || null,
                whatsapp: whatsapp || null,
                telegramBotId: telegramBotId || null
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                adminEmail: true,
                messenger: true,
                whatsapp: true,
                telegramBotId: true,
                createdAt: true
            }
        });

        res.status(201).json(admin);
    } catch (error) {
        console.error('Create admin error:', error);
        res.status(500).json({ error: 'Failed to create admin' });
    }
};

// Delete admin (Protected)
exports.deleteAdmin = async (req, res) => {
    try {
        const { id } = req.params;

        const adminToDelete = await prisma.user.findUnique({ where: { id } });

        if (!adminToDelete) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        // Prevent deleting super admin
        if (adminToDelete.email === 'drubo.paul.research@gmail.com') {
            return res.status(403).json({ error: 'Cannot delete the super admin account' });
        }

        await prisma.user.delete({ where: { id } });

        res.json({ message: 'Admin deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Delete failed' });
    }
};

// Update admin notification channels
exports.updateAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone, adminEmail, messenger, whatsapp, telegramBotId } = req.body;

        const adminUser = await prisma.user.findUnique({ where: { id } });
        if (!adminUser || adminUser.role !== 'ADMIN') {
            return res.status(404).json({ error: 'Admin not found' });
        }

        // Check if email/phone conflict with another user
        if (email && email !== adminUser.email) {
            const emailExists = await prisma.user.findUnique({ where: { email } });
            if (emailExists) return res.status(400).json({ error: 'Email already in use' });
        }
        if (phone && phone !== adminUser.phone) {
            const phoneExists = await prisma.user.findUnique({ where: { phone } });
            if (phoneExists) return res.status(400).json({ error: 'Phone already in use' });
        }

        const updated = await prisma.user.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(email && { email }),
                ...(phone !== undefined && { phone: phone || null }),
                ...(adminEmail !== undefined && { adminEmail: adminEmail || null }),
                ...(messenger !== undefined && { messenger: messenger || null }),
                ...(whatsapp !== undefined && { whatsapp: whatsapp || null }),
                ...(telegramBotId !== undefined && { telegramBotId: telegramBotId || null })
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                adminEmail: true,
                messenger: true,
                whatsapp: true,
                telegramBotId: true
            }
        });

        res.json(updated);
    } catch (error) {
        console.error('Update admin error:', error);
        res.status(500).json({ error: 'Failed to update admin' });
    }
};

// Set shared admin password (super admin only)
exports.setAdminPassword = async (req, res) => {
    try {
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Only super admin can set this
        const requestingUser = await prisma.user.findUnique({ where: { id: req.user.id } });
        if (!requestingUser || requestingUser.email !== 'drubo.paul.research@gmail.com') {
            return res.status(403).json({ error: 'Only super admin can set admin password' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Store in SystemSettings
        await prisma.systemSettings.upsert({
            where: { key: 'admin_shared_password' },
            update: { value: hashedPassword },
            create: { key: 'admin_shared_password', value: hashedPassword }
        });

        // Update ALL existing admin accounts with this new password
        await prisma.user.updateMany({
            where: { role: 'ADMIN' },
            data: { password: hashedPassword }
        });

        res.json({ message: 'Admin password updated for all admin accounts' });
    } catch (error) {
        console.error('Set admin password error:', error);
        res.status(500).json({ error: 'Failed to set admin password' });
    }
};

// --- Order Analytics ---

// Get order analytics with time period filter
exports.getOrderAnalytics = async (req, res) => {
    try {
        const { period = 'month' } = req.query; // today, week, month, year, all

        // Calculate date range
        const now = new Date();
        let startDate;
        switch (period) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now);
                startDate.setDate(now.getDate() - 6);
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            case 'all':
                startDate = null;
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        }

        const dateFilter = startDate ? { createdAt: { gte: startDate } } : {};
        const activeDateFilter = startDate
            ? { createdAt: { gte: startDate }, status: { not: 'Cancelled' } }
            : { status: { not: 'Cancelled' } };

        // Aggregate stats
        const [totalOrders, completedOrders, cancelledOrders, revenueAgg] = await Promise.all([
            prisma.order.count({ where: dateFilter }),
            prisma.order.count({ where: { ...dateFilter, status: 'Delivered' } }),
            prisma.order.count({ where: { ...dateFilter, status: 'Cancelled' } }),
            prisma.order.aggregate({
                where: activeDateFilter,
                _sum: { totalAmount: true }
            })
        ]);

        const totalRevenue = revenueAgg._sum.totalAmount || 0;
        const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

        // Get orders for chart data
        const orders = await prisma.order.findMany({
            where: activeDateFilter,
            select: { createdAt: true, totalAmount: true },
            orderBy: { createdAt: 'asc' }
        });

        // Build chart data based on period
        let chartData = [];

        if (period === 'today') {
            for (let h = 0; h <= now.getHours(); h++) {
                const hourOrders = orders.filter(o => new Date(o.createdAt).getHours() === h);
                chartData.push({
                    label: `${h}:00`,
                    revenue: hourOrders.reduce((sum, o) => sum + o.totalAmount, 0),
                    orders: hourOrders.length
                });
            }
        } else if (period === 'week') {
            for (let d = 6; d >= 0; d--) {
                const day = new Date(now);
                day.setDate(now.getDate() - d);
                const dayStr = day.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
                const dayOrders = orders.filter(o => {
                    const od = new Date(o.createdAt);
                    return od.getDate() === day.getDate() && od.getMonth() === day.getMonth();
                });
                chartData.push({
                    label: dayStr,
                    revenue: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0),
                    orders: dayOrders.length
                });
            }
        } else if (period === 'month') {
            const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            const lastDay = Math.min(daysInMonth, now.getDate());
            for (let d = 1; d <= lastDay; d++) {
                const dayOrders = orders.filter(o => new Date(o.createdAt).getDate() === d);
                chartData.push({
                    label: `${d}`,
                    revenue: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0),
                    orders: dayOrders.length
                });
            }
        } else if (period === 'year') {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const lastMonth = now.getMonth();
            for (let m = 0; m <= lastMonth; m++) {
                const monthOrders = orders.filter(o => new Date(o.createdAt).getMonth() === m);
                chartData.push({
                    label: months[m],
                    revenue: monthOrders.reduce((sum, o) => sum + o.totalAmount, 0),
                    orders: monthOrders.length
                });
            }
        } else {
            const monthMap = {};
            orders.forEach(o => {
                const d = new Date(o.createdAt);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                if (!monthMap[key]) monthMap[key] = { revenue: 0, orders: 0 };
                monthMap[key].revenue += o.totalAmount;
                monthMap[key].orders++;
            });
            chartData = Object.entries(monthMap).sort().map(([key, val]) => {
                const [yr, mo] = key.split('-');
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                return { label: `${months[parseInt(mo) - 1]} ${yr}`, ...val };
            });
        }

        res.json({
            totalOrders,
            totalRevenue,
            avgOrderValue,
            completedOrders,
            cancelledOrders,
            chartData
        });
    } catch (error) {
        console.error('Order analytics error:', error);
        res.status(500).json({ error: 'Failed to fetch order analytics' });
    }
};
