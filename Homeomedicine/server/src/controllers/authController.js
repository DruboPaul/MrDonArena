const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { logActivity } = require('../middleware/activityLogger');
const { sendEmailNotification } = require('../utils/email');

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
};

// Login
exports.login = async (req, res) => {
    try {
        const { email, phone, password } = req.body;

        // Find user by email or phone
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: email || '' },
                    { phone: phone || '' }
                ]
            }
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check if account is locked
        if (user.lockedUntil && user.lockedUntil > new Date()) {
            return res.status(403).json({ error: 'Account locked. Please try again later.' });
        }

        // Verify password
        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) {
            // Increment login attempts
            const newAttempts = user.loginAttempts + 1;
            const updates = { loginAttempts: newAttempts };

            // Lock account after 5 failed attempts
            if (newAttempts >= 5) {
                updates.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
            }

            await prisma.user.update({
                where: { id: user.id },
                data: updates
            });

            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(403).json({ error: 'Account is suspended' });
        }

        // Reset login attempts on successful login
        await prisma.user.update({
            where: { id: user.id },
            data: { loginAttempts: 0, lockedUntil: null }
        });

        // Log activity
        await logActivity({
            userId: user.id,
            action: 'LOGIN',
            description: 'User logged in successfully',
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        // Generate token
        const token = generateToken(user);

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                expertise: user.expertise,
                qualifications: user.qualifications
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
};

// Register (for doctors - admin creates accounts)
exports.register = async (req, res) => {
    try {
        const { email, phone, password, name, district, upazila, address, expertise, qualifications, profession, whatsapp } = req.body;

        // Check if user already exists
        const existing = await prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { phone }
                ]
            }
        });

        if (existing) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                phone,
                password: hashedPassword,
                name,
                district,
                upazila,
                address,
                role: 'USER',
                profession,
                expertise,
                qualifications,
                whatsapp
            }
        });

        await logActivity({
            userId: user.id,
            action: 'REGISTER',
            description: 'New user registered',
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        const token = generateToken(user);

        res.status(201).json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                expertise: user.expertise,
                qualifications: user.qualifications
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
};

// Forgot password (generates reset token)
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            // Don't reveal if user exists
            return res.json({ message: 'If account exists, reset link will be sent' });
        }

        // Generate reset token
        const resetToken = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '10m' }
        );

        await prisma.user.update({
            where: { id: user.id },
            data: {
                resetToken,
                resetTokenExpiry: new Date(Date.now() + 10 * 60 * 1000)
            }
        });

        // Send reset email
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
        const resetLink = `${clientUrl}/reset-password?token=${resetToken}`;
        const emailHtml = `
            <h2>Password Reset Request</h2>
            <p>You requested a password reset for your B.S. Homeopathic Centre account.</p>
            <p>Click the link below to reset your password. This link will expire in 10 minutes.</p>
            <p><a href="${resetLink}" style="display:inline-block;padding:12px 24px;background:#16a34a;color:white;text-decoration:none;border-radius:8px;font-weight:bold;">Reset Password</a></p>
            <p style="color:#666;font-size:12px;">If you did not request this, please ignore this email.</p>
        `;
        sendEmailNotification('🔑 Password Reset', emailHtml, null, null, user.email)
            .catch(err => console.error('[Email] Reset email failed:', err.message));

        res.json({ message: 'If account exists, reset link will be sent' });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ error: 'Request failed' });
    }
};

// Reset password
exports.resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await prisma.user.findFirst({
            where: {
                id: decoded.userId,
                resetToken: token,
                resetTokenExpiry: { gt: new Date() }
            }
        });

        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired token' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetToken: null,
                resetTokenExpiry: null
            }
        });

        await logActivity({
            userId: user.id,
            action: 'PASSWORD_RESET',
            description: 'Password reset successfully',
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });

        res.json({ message: 'Password reset successful' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ error: 'Reset failed' });
    }
};

// Verify OTP (placeholder - integrate with SMS provider)
exports.verifyOTP = async (req, res) => {
    try {
        const { phone, otp } = req.body;

        // TODO: Implement OTP verification logic
        res.json({ message: 'OTP verification not yet implemented' });
    } catch (error) {
        res.status(500).json({ error: 'Verification failed' });
    }
};

// Get current user
exports.getMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                district: true,
                upazila: true,
                address: true,
                telegramChatId: true,
                expertise: true,
                qualifications: true
            }
        });

        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user' });
    }
};

// Update profile
exports.updateProfile = async (req, res) => {
    try {
        const { name, phone, district, upazila, address, telegramChatId, expertise, qualifications, age, gender } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (phone) updateData.phone = phone;
        if (district) updateData.district = district;
        if (upazila) updateData.upazila = upazila;
        if (address) updateData.address = address;
        if (telegramChatId) updateData.telegramChatId = telegramChatId;
        if (expertise) updateData.expertise = expertise;
        if (qualifications) updateData.qualifications = qualifications;
        if (age) updateData.age = parseInt(age);
        if (gender) updateData.gender = gender;

        // Handle photo upload
        if (req.file) {
            // Delete old photo if exists
            const existing = await prisma.user.findUnique({ where: { id: req.user.id }, select: { photoUrl: true } });
            if (existing?.photoUrl) {
                const fs = require('fs');
                const path = require('path');
                // Handle different potential paths (users vs doctors)
                const relativePath = existing.photoUrl.replace('/uploads/', '');
                const oldPath = path.join(__dirname, '../../uploads', relativePath);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            updateData.photoUrl = `/uploads/users/${req.file.filename}`;
        }

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data: updateData
        });

        res.json({ message: 'Profile updated', user });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Update failed' });
    }
};

// Change password
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await prisma.user.findUnique({
            where: { id: req.user.id }
        });

        const isValid = await bcrypt.compare(currentPassword, user.password);

        if (!isValid) {
            return res.status(401).json({ error: 'Current password incorrect' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: req.user.id },
            data: { password: hashedPassword }
        });

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Change failed' });
    }
};
