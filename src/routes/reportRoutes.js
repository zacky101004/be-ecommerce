const express = require('express');
const router = express.Router();
const {
  getAllReports,
  getReportById,
  createReport,
  updateReport,
  deleteReport,
} = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

/**
 * Report Routes
 * Base: /api/reports
 */

// GET /api/reports - Get semua laporan
router.get('/', authMiddleware, roleMiddleware('STAFF', 'OWNER'), getAllReports);

// GET /api/reports/:id - Get laporan by ID
router.get('/:id', authMiddleware, roleMiddleware('STAFF', 'OWNER'), getReportById);

// POST /api/reports - Buat laporan baru (Staff & Owner)
router.post('/', authMiddleware, roleMiddleware('STAFF', 'OWNER'), createReport);

// PUT /api/reports/:id - Update laporan (Staff & Owner, hanya milik sendiri untuk Staff)
router.put('/:id', authMiddleware, roleMiddleware('STAFF', 'OWNER'), updateReport);

// DELETE /api/reports/:id - Hapus laporan (Owner only)
router.delete('/:id', authMiddleware, roleMiddleware('OWNER'), deleteReport);

module.exports = router;
