const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

/**
 * Order Routes
 * Base: /api/orders
 */

// POST /api/orders - Buat order baru (Public, Guest)
router.post('/', createOrder);

// GET /api/orders - Get semua order (Staff & Owner)
router.get('/', authMiddleware, roleMiddleware('STAFF', 'OWNER'), getAllOrders);

// GET /api/orders/:id - Get order by ID (Staff & Owner)
router.get('/:id', authMiddleware, roleMiddleware('STAFF', 'OWNER'), getOrderById);

// PATCH /api/orders/:id/status - Update status order (Staff & Owner)
router.patch('/:id/status', authMiddleware, roleMiddleware('STAFF', 'OWNER'), updateOrderStatus);

// DELETE /api/orders/:id - Hapus order (Owner only)
router.delete('/:id', authMiddleware, roleMiddleware('OWNER'), deleteOrder);

module.exports = router;
