const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

/**
 * User Routes
 * Base: /api/users
 * Semua endpoint ini hanya untuk OWNER
 */

// GET /api/users - Get semua user/staff
router.get('/', authMiddleware, roleMiddleware('OWNER'), getAllUsers);

// GET /api/users/:id - Get user by ID
router.get('/:id', authMiddleware, roleMiddleware('OWNER'), getUserById);

// POST /api/users - Buat user/staff baru
router.post('/', authMiddleware, roleMiddleware('OWNER'), createUser);

// PUT /api/users/:id - Update user/staff
router.put('/:id', authMiddleware, roleMiddleware('OWNER'), updateUser);

// DELETE /api/users/:id - Hapus user/staff
router.delete('/:id', authMiddleware, roleMiddleware('OWNER'), deleteUser);

module.exports = router;
