const express = require('express');
const router = express.Router();
const {
  getAllBundles,
  getBundleById,
  createBundle,
  updateBundle,
  deleteBundle,
} = require('../controllers/bundleController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

/**
 * Bundle Routes
 * Base: /api/bundles
 */

// GET /api/bundles - Get semua bundle (Public)
router.get('/', getAllBundles);

// GET /api/bundles/:id - Get bundle by ID (Public)
router.get('/:id', getBundleById);

// POST /api/bundles - Buat bundle (Owner only)
router.post('/', authMiddleware, roleMiddleware('OWNER'), upload.single('image'), createBundle);

// PUT /api/bundles/:id - Update bundle (Owner only)
router.put('/:id', authMiddleware, roleMiddleware('OWNER'), upload.single('image'), updateBundle);

// DELETE /api/bundles/:id - Hapus bundle (Owner only)
router.delete('/:id', authMiddleware, roleMiddleware('OWNER'), deleteBundle);

module.exports = router;
