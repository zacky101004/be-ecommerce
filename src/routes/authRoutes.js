const express = require('express');
const router = express.Router();
const { login, register, getMe, changePassword } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

/**
 * Auth Routes
 * Base: /api/auth
 */

// POST /api/auth/login - Login (Public)
router.post('/login', login);

// POST /api/auth/register - Buat user baru (hanya Owner)
router.post('/register', authMiddleware, roleMiddleware('OWNER'), register);

// GET /api/auth/me - Lihat profil sendiri
router.get('/me', authMiddleware, getMe);

// PUT /api/auth/change-password - Ganti password
router.put('/change-password', authMiddleware, changePassword);

module.exports = router;
