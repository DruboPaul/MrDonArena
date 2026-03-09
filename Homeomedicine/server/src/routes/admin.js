const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { uploadDoctorPhoto, uploadGalleryImage } = require('../middleware/upload');

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// Dashboard analytics
router.get('/dashboard', adminController.getDashboard);

// Doctor management
router.get('/doctors', adminController.getDoctors);
router.post('/doctors', uploadDoctorPhoto, adminController.createDoctor);
router.put('/doctors/:id/status', adminController.updateDoctorStatus);
router.put('/doctors/:id/profile', uploadDoctorPhoto, adminController.updateDoctorProfile);
router.delete('/doctors/:id', adminController.deleteDoctor);

// User management
router.get('/users', adminController.getUsers);
router.delete('/users/:id', adminController.deleteUser);

// Gallery management
router.get('/gallery', adminController.getGallery);
router.post('/gallery', uploadGalleryImage, adminController.addGalleryPhoto);
router.put('/gallery/:id', uploadGalleryImage, adminController.updateGalleryPhoto);
router.delete('/gallery/:id', adminController.deleteGalleryPhoto);

// Order management
router.get('/orders', adminController.getAllOrders);
router.put('/orders/:id/status', adminController.updateOrderStatus);
router.put('/orders/:id/shipping', adminController.updateShippingInfo);

// Activity logs
router.get('/activity-logs', adminController.getActivityLogs);

// Order analytics
router.get('/order-analytics', adminController.getOrderAnalytics);

// System settings
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

// Admin Management
router.get('/admins', adminController.getAdmins);
router.post('/admins', adminController.createAdmin);
router.put('/admins/:id', adminController.updateAdmin);
router.delete('/admins/:id', adminController.deleteAdmin);
router.post('/admins/set-password', adminController.setAdminPassword);

module.exports = router;
