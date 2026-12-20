const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getAllOrders, updateOrderStatus, getOrderStatus, getOrderById } = require('../controllers/orderController');
const { protect, staffOrAdmin } = require('../middleware/authMiddleware');

// Authenticated user's own orders (must come before /:id)
router.get('/mine', protect, getMyOrders);

// Public order payment status check and order details
router.get('/:id/status', getOrderStatus);
router.get('/:id', getOrderById);

router.use(protect);
router.get('/', staffOrAdmin, getAllOrders);
router.patch('/:id/status', staffOrAdmin, updateOrderStatus);
router.post('/', createOrder);

module.exports = router;
