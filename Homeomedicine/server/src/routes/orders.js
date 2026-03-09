const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authMiddleware, optionalAuth } = require('../middleware/auth');

// Public/Optional routes
// Protected routes (Specific routes must come before parameterized routes like /:id)
router.get('/my-orders', authMiddleware, orderController.getMyOrders);

// Public/Optional routes
router.post('/', optionalAuth, orderController.createOrder);
router.get('/:id', optionalAuth, orderController.getOrderById);
router.get('/:id/pdf', optionalAuth, orderController.generatePDF);

module.exports = router;
