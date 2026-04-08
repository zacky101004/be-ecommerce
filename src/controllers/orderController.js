const prisma = require('../prisma/client');

/**
 * @desc    Get semua order (untuk Owner/Staff)
 * @route   GET /api/orders
 * @access  Private (STAFF & OWNER)
 */
const getAllOrders = async (req, res) => {
  try {
    const { status, method } = req.query;

    const where = {};
    if (status) where.status = status;
    if (method) where.method = method;

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        rating: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get order by ID
 * @route   GET /api/orders/:id
 * @access  Private (STAFF & OWNER)
 */
const getOrderById = async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        items: {
          include: { product: true },
        },
        rating: true,
      },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Buat order baru (Guest)
 * @route   POST /api/orders
 * @access  Public (Guest)
 *
 * Body:
 * {
 *   "guestName": "Budi",
 *   "guestPhone": "08123456789",
 *   "method": "GOFOOD" | "WHATSAPP",
 *   "note": "Tanpa bawang",
 *   "items": [
 *     { "productId": 1, "quantity": 2 }
 *   ]
 * }
 */
const createOrder = async (req, res) => {
  try {
    const { guestName, guestPhone, method, note, items } = req.body;

    // Validasi
    if (!guestName || !method) {
      return res.status(400).json({
        success: false,
        message: 'Nama dan metode order wajib diisi',
      });
    }

    if (!['GOFOOD', 'WHATSAPP'].includes(method)) {
      return res.status(400).json({
        success: false,
        message: 'Metode order tidak valid. Pilih GOFOOD atau WHATSAPP',
      });
    }

    // Kalau ada items, hitung total harga
    let totalPrice = 0;
    let orderItems = [];

    if (items && items.length > 0) {
      // Ambil harga dari database
      for (const item of items) {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          return res.status(404).json({
            success: false,
            message: `Produk dengan ID ${item.productId} tidak ditemukan`,
          });
        }

        if (!product.isAvailable || product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Stok produk "${product.name}" tidak mencukupi`,
          });
        }

        totalPrice += product.price * item.quantity;
        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          price: product.price,
        });
      }
    }

    // Buat order + item dalam satu transaksi
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          guestName,
          guestPhone: guestPhone || null,
          method,
          note: note || null,
          totalPrice,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: { product: true },
          },
        },
      });

      // Kurangi stok untuk setiap item
      for (const item of orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return newOrder;
    });

    // Siapkan redirect URL
    const redirectUrl = method === 'GOFOOD'
      ? process.env.GOFOOD_LINK
      : process.env.WHATSAPP_LINK;

    res.status(201).json({
      success: true,
      message: 'Order berhasil dibuat',
      data: {
        order,
        redirectUrl, // Frontend redirect ke sini
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Update status order
 * @route   PATCH /api/orders/:id/status
 * @access  Private (STAFF & OWNER)
 */
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['PENDING', 'PROCESSING', 'DONE', 'CANCELLED'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status tidak valid. Pilih: ${validStatuses.join(', ')}`,
      });
    }

    const order = await prisma.order.update({
      where: { id: Number(req.params.id) },
      data: { status },
    });

    res.status(200).json({
      success: true,
      message: 'Status order berhasil diupdate',
      data: order,
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Hapus order
 * @route   DELETE /api/orders/:id
 * @access  Private (OWNER only)
 */
const deleteOrder = async (req, res) => {
  try {
    await prisma.order.delete({
      where: { id: Number(req.params.id) },
    });

    res.status(200).json({ success: true, message: 'Order berhasil dihapus' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = { getAllOrders, getOrderById, createOrder, updateOrderStatus, deleteOrder };
