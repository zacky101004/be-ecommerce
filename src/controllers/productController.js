const prisma = require('../prisma/client');
const path = require('path');
const fs = require('fs');

/**
 * @desc    Get semua produk (dengan filter & search)
 * @route   GET /api/products
 * @access  Public (Guest bisa lihat)
 */
const getAllProducts = async (req, res) => {
  try {
    const { search, available } = req.query;

    const where = {};

    // Filter by name
    if (search) {
      where.name = {
        contains: search,
      };
    }

    // Filter by ketersediaan
    if (available !== undefined) {
      where.isAvailable = available === 'true';
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

/**
 * @desc    Get satu produk by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: Number(req.params.id) },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

/**
 * @desc    Buat produk baru
 * @route   POST /api/products
 * @access  Private (OWNER only)
 */
const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock } = req.body;

    if (!name || !price) {
      return res.status(400).json({
        success: false,
        message: 'Nama dan harga produk wajib diisi',
      });
    }

    // Handle upload image
    let imagePath = null;
    if (req.file) {
      imagePath = req.file.filename;
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: description || null,
        price: parseFloat(price),
        stock: parseInt(stock) || 0,
        image: imagePath,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Produk berhasil dibuat',
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

/**
 * @desc    Update produk (stok & foto bisa dilakukan staff)
 * @route   PUT /api/products/:id
 * @access  Private (STAFF & OWNER)
 */
const updateProduct = async (req, res) => {
  try {
    const { name, description, price, stock, isAvailable } = req.body;
    const productId = Number(req.params.id);

    // Cek produk ada
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan',
      });
    }

    // Handle upload image baru
    let imagePath = existingProduct.image;
    if (req.file) {
      // Hapus gambar lama jika ada
      if (existingProduct.image) {
        const oldImagePath = path.join(process.env.UPLOAD_PATH || 'uploads/', existingProduct.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      imagePath = req.file.filename;
    }

    // Buat data update (hanya field yang dikirim)
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (stock !== undefined) updateData.stock = parseInt(stock);
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable === 'true' || isAvailable === true;
    if (req.file) updateData.image = imagePath;

    const product = await prisma.product.update({
      where: { id: productId },
      data: updateData,
    });

    res.status(200).json({
      success: true,
      message: 'Produk berhasil diupdate',
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

/**
 * @desc    Update stok produk saja (khusus staff)
 * @route   PATCH /api/products/:id/stock
 * @access  Private (STAFF & OWNER)
 */
const updateStock = async (req, res) => {
  try {
    const { stock } = req.body;
    const productId = Number(req.params.id);

    if (stock === undefined || stock === null) {
      return res.status(400).json({
        success: false,
        message: 'Nilai stok wajib diisi',
      });
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data: { stock: parseInt(stock) },
    });

    res.status(200).json({
      success: true,
      message: 'Stok berhasil diupdate',
      data: product,
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Hapus produk
 * @route   DELETE /api/products/:id
 * @access  Private (OWNER only)
 */
const deleteProduct = async (req, res) => {
  try {
    const productId = Number(req.params.id);

    const product = await prisma.product.findUnique({ where: { id: productId } });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }

    // Hapus gambar jika ada
    if (product.image) {
      const imagePath = path.join(process.env.UPLOAD_PATH || 'uploads/', product.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await prisma.product.delete({ where: { id: productId } });

    res.status(200).json({
      success: true,
      message: 'Produk berhasil dihapus',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, updateStock, deleteProduct };
