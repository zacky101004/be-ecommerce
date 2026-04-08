const prisma = require('../prisma/client');

/**
 * @desc    Buat rating untuk order
 * @route   POST /api/ratings
 * @access  Public (Guest)
 *
 * Body:
 * {
 *   "orderId": 1,
 *   "score": 5,
 *   "comment": "Makanannya enak!"
 * }
 */
const createRating = async (req, res) => {
  try {
    const { orderId, score, comment } = req.body;

    if (!orderId || !score) {
      return res.status(400).json({
        success: false,
        message: 'orderId dan score wajib diisi',
      });
    }

    if (score < 1 || score > 5) {
      return res.status(400).json({
        success: false,
        message: 'Score harus antara 1 sampai 5',
      });
    }

    // Cek order ada
    const order = await prisma.order.findUnique({ where: { id: Number(orderId) } });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });
    }

    // Cek sudah pernah rating belum
    const existingRating = await prisma.rating.findUnique({ where: { orderId: Number(orderId) } });
    if (existingRating) {
      return res.status(409).json({ success: false, message: 'Order ini sudah diberi rating' });
    }

    // Cek order sudah selesai
    if (order.status !== 'DONE') {
      return res.status(400).json({
        success: false,
        message: 'Hanya order yang sudah selesai yang bisa diberi rating',
      });
    }

    const rating = await prisma.rating.create({
      data: {
        orderId: Number(orderId),
        score: Number(score),
        comment: comment || null,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Terima kasih! Rating berhasil dikirim',
      data: rating,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get semua rating
 * @route   GET /api/ratings
 * @access  Private (OWNER & STAFF)
 */
const getAllRatings = async (req, res) => {
  try {
    const ratings = await prisma.rating.findMany({
      include: {
        order: {
          select: { id: true, guestName: true, method: true, totalPrice: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Hitung rata-rata score
    const avgScore = ratings.length > 0
      ? (ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length).toFixed(1)
      : 0;

    res.status(200).json({
      success: true,
      count: ratings.length,
      averageScore: parseFloat(avgScore),
      data: ratings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = { createRating, getAllRatings };
