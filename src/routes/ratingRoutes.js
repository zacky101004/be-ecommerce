const express = require('express');
const router = express.Router();
const { createRating, getAllRatings } = require('../controllers/ratingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

/**
 * Rating Routes
 * Base: /api/ratings
 */

// POST /api/ratings - Buat rating (Public, Guest setelah order selesai)
router.post('/', createRating);

// GET /api/ratings - Lihat semua rating (Staff & Owner)
router.get('/', authMiddleware, roleMiddleware('STAFF', 'OWNER'), getAllRatings);

module.exports = router;
