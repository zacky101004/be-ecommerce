const express = require('express');
const router = express.Router();
const { getDashboard, getSalesStats } = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

/**
 * Dashboard Routes
 * Base: /api/dashboard
 */

// GET /api/dashboard - Statistik umum (Staff & Owner)
router.get('/', authMiddleware, roleMiddleware('STAFF', 'OWNER'), getDashboard);

// GET /api/dashboard/sales - Statistik penjualan per bulan (Owner only)
router.get('/sales', authMiddleware, roleMiddleware('OWNER'), getSalesStats);

module.exports = router;
