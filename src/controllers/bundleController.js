const prisma = require('../prisma/client');
const path = require('path');
const fs = require('fs');

/**
 * @desc    Get semua bundle
 * @route   GET /api/bundles
 * @access  Public (Guest bisa lihat)
 */
const getAllBundles = async (req, res) => {
  try {
    const { active } = req.query;
    const where = {};

    if (active !== undefined) {
      where.isActive = active === 'true';
    }

    const bundles = await prisma.bundle.findMany({
      where,
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      count: bundles.length,
      data: bundles,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get bundle by ID
 * @route   GET /api/bundles/:id
 * @access  Public
 */
const getBundleById = async (req, res) => {
  try {
    const bundle = await prisma.bundle.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!bundle) {
      return res.status(404).json({ success: false, message: 'Bundle tidak ditemukan' });
    }

    res.status(200).json({ success: true, data: bundle });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Buat bundle baru
 * @route   POST /api/bundles
 * @access  Private (OWNER only)
 *
 * Body:
 * {
 *   "name": "Paket Hemat",
 *   "description": "Bundle spesial",
 *   "price": 25000,
 *   "items": [
 *     { "productId": 1, "quantity": 2 },
 *     { "productId": 3, "quantity": 1 }
 *   ]
 * }
 */
const createBundle = async (req, res) => {
  try {
    const { name, description, price, items } = req.body;

    if (!name || !price) {
      return res.status(400).json({
        success: false,
        message: 'Nama dan harga bundle wajib diisi',
      });
    }

    let imagePath = null;
    if (req.file) {
      imagePath = req.file.filename;
    }

    const bundle = await prisma.bundle.create({
      data: {
        name,
        description: description || null,
        price: parseFloat(price),
        image: imagePath,
        items: items && items.length > 0
          ? {
              create: items.map((item) => ({
                productId: item.productId,
                quantity: item.quantity || 1,
              })),
            }
          : undefined,
      },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Bundle berhasil dibuat',
      data: bundle,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Update bundle
 * @route   PUT /api/bundles/:id
 * @access  Private (OWNER only)
 */
const updateBundle = async (req, res) => {
  try {
    const { name, description, price, isActive, items } = req.body;
    const bundleId = Number(req.params.id);

    const existingBundle = await prisma.bundle.findUnique({ where: { id: bundleId } });

    if (!existingBundle) {
      return res.status(404).json({ success: false, message: 'Bundle tidak ditemukan' });
    }

    let imagePath = existingBundle.image;
    if (req.file) {
      if (existingBundle.image) {
        const oldPath = path.join(process.env.UPLOAD_PATH || 'uploads/', existingBundle.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      imagePath = req.file.filename;
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (isActive !== undefined) updateData.isActive = isActive === 'true' || isActive === true;
    if (req.file) updateData.image = imagePath;

    // Jika ada items baru, hapus dulu lalu buat ulang
    if (items && items.length > 0) {
      await prisma.bundleItem.deleteMany({ where: { bundleId } });
      updateData.items = {
        create: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity || 1,
        })),
      };
    }

    const bundle = await prisma.bundle.update({
      where: { id: bundleId },
      data: updateData,
      include: {
        items: { include: { product: true } },
      },
    });

    res.status(200).json({ success: true, message: 'Bundle berhasil diupdate', data: bundle });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Hapus bundle
 * @route   DELETE /api/bundles/:id
 * @access  Private (OWNER only)
 */
const deleteBundle = async (req, res) => {
  try {
    const bundle = await prisma.bundle.findUnique({ where: { id: Number(req.params.id) } });

    if (!bundle) {
      return res.status(404).json({ success: false, message: 'Bundle tidak ditemukan' });
    }

    if (bundle.image) {
      const imagePath = path.join(process.env.UPLOAD_PATH || 'uploads/', bundle.image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    await prisma.bundle.delete({ where: { id: Number(req.params.id) } });

    res.status(200).json({ success: true, message: 'Bundle berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = { getAllBundles, getBundleById, createBundle, updateBundle, deleteBundle };
