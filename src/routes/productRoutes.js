const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  updateStock,
  deleteProduct,
} = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

/**
 * Product Routes
 * Base: /api/products
 */

// GET /api/products - Get semua produk (Public, Guest bisa akses)
router.get('/', getAllProducts);

// GET /api/products/:id - Get produk by ID (Public)
router.get('/:id', getProductById);

// POST /api/products - Buat produk baru (Owner only, dengan upload gambar)
router.post('/', authMiddleware, roleMiddleware('OWNER'), upload.single('image'), createProduct);

// PUT /api/products/:id - Update produk (Staff & Owner, dengan upload gambar)
router.put('/:id', authMiddleware, roleMiddleware('STAFF', 'OWNER'), upload.single('image'), updateProduct);

// PATCH /api/products/:id/stock - Update stok saja (Staff & Owner)
router.patch('/:id/stock', authMiddleware, roleMiddleware('STAFF', 'OWNER'), updateStock);

// DELETE /api/products/:id - Hapus produk (Owner only)
router.delete('/:id', authMiddleware, roleMiddleware('OWNER'), deleteProduct);

module.exports = router;
