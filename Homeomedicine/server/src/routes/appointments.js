const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Public route to book an appointment
router.post('/', appointmentController.createAppointment);

// Admin routes - protected
router.get('/', authMiddleware, adminMiddleware, appointmentController.getAllAppointments);
router.put('/:id', authMiddleware, adminMiddleware, appointmentController.updateAppointment);
router.delete('/:id', authMiddleware, adminMiddleware, appointmentController.deleteAppointment);

module.exports = router;
