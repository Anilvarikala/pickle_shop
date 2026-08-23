const express = require('express');
const router = express.Router();
const {
    addOrderItems,
    getOrders,
    updateOrderToDelivered,
    getMyOrders
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, addOrderItems)
    .get(protect, admin, getOrders);

router.route('/myorders').get(protect, getMyOrders);

router.route('/:id/deliver').put(protect, admin, updateOrderToDelivered);

module.exports = router;
