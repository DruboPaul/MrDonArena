const express = require('express');
const router = express.Router();
const prisma = require('../config/prisma');

// Public: Get active doctors (safe fields only)
router.get('/public', async (req, res) => {
    try {
        const doctors = await prisma.user.findMany({
            where: {
                role: 'USER',
                isActive: true
            },
            select: {
                id: true,
                name: true,
                expertise: true,
                qualifications: true,
                experience: true,
                photoUrl: true,
                bio: true,
                district: true,
                upazila: true,
                createdAt: true
            },
            orderBy: { createdAt: 'asc' }
        });

        res.json(doctors);
    } catch (error) {
        console.error('Get public doctors error:', error);
        res.status(500).json({ error: 'Failed to fetch doctors' });
    }
});

// Public: Get active gallery photos
router.get('/gallery', async (req, res) => {
    try {
        const { category } = req.query;
        const where = { isActive: true };
        if (category) where.category = category;

        const photos = await prisma.galleryPhoto.findMany({
            where,
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }]
        });

        res.json(photos);
    } catch (error) {
        console.error('Get public gallery error:', error);
        res.status(500).json({ error: 'Failed to fetch gallery' });
    }
});

module.exports = router;
