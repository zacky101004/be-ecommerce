const prisma = require('../prisma/client');

/**
 * @desc    Get statistik dashboard
 * @route   GET /api/dashboard
 * @access  Private (OWNER & STAFF)
 */
const getDashboard = async (req, res) => {
  try {
    // Ambil semua statistik secara paralel
    const [
      totalProducts,
      totalOrders,
      totalReports,
      totalStaff,
      recentOrders,
      ordersByStatus,
      ordersByMethod,
      totalRevenue,
      averageRating,
      lowStockProducts,
    ] = await Promise.all([
      // Total produk
      prisma.product.count(),

      // Total order
      prisma.order.count(),

      // Total laporan
      prisma.report.count(),

      // Total staff
      prisma.user.count({ where: { role: 'STAFF' } }),

      // 5 order terbaru
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          items: { include: { product: { select: { name: true } } } },
        },
      }),

      // Order berdasarkan status
      prisma.order.groupBy({
        by: ['status'],
        _count: { id: true },
      }),

      // Order berdasarkan metode
      prisma.order.groupBy({
        by: ['method'],
        _count: { id: true },
      }),

      // Total pendapatan dari order DONE
      prisma.order.aggregate({
        where: { status: 'DONE' },
        _sum: { totalPrice: true },
      }),

      // Rata-rata rating
      prisma.rating.aggregate({
        _avg: { score: true },
        _count: { id: true },
      }),

      // Produk dengan stok rendah (< 5)
      prisma.product.findMany({
        where: { stock: { lt: 5 } },
        select: { id: true, name: true, stock: true },
        orderBy: { stock: 'asc' },
      }),
    ]);

    // Format ordersByStatus menjadi object
    const statusStats = {};
    ordersByStatus.forEach((s) => {
      statusStats[s.status] = s._count.id;
    });

    const methodStats = {};
    ordersByMethod.forEach((m) => {
      methodStats[m.method] = m._count.id;
    });

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalProducts,
          totalOrders,
          totalReports,
          totalStaff,
          totalRevenue: totalRevenue._sum.totalPrice || 0,
          averageRating: averageRating._avg.score
            ? parseFloat(averageRating._avg.score.toFixed(1))
            : 0,
          totalRatings: averageRating._count.id,
        },
        ordersByStatus: statusStats,
        ordersByMethod: methodStats,
        recentOrders,
        lowStockProducts,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get statistik penjualan per bulan
 * @route   GET /api/dashboard/sales
 * @access  Private (OWNER only)
 */
const getSalesStats = async (req, res) => {
  try {
    const { year } = req.query;
    const targetYear = parseInt(year) || new Date().getFullYear();

    // Ambil semua order DONE di tahun tertentu
    const orders = await prisma.order.findMany({
      where: {
        status: 'DONE',
        createdAt: {
          gte: new Date(`${targetYear}-01-01`),
          lte: new Date(`${targetYear}-12-31`),
        },
      },
      select: {
        totalPrice: true,
        createdAt: true,
        method: true,
      },
    });

    // Group by bulan
    const monthlyData = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      monthName: new Date(0, i).toLocaleString('id-ID', { month: 'long' }),
      totalOrders: 0,
      totalRevenue: 0,
      gofoodOrders: 0,
      whatsappOrders: 0,
    }));

    orders.forEach((order) => {
      const month = new Date(order.createdAt).getMonth(); // 0-indexed
      monthlyData[month].totalOrders += 1;
      monthlyData[month].totalRevenue += order.totalPrice;
      if (order.method === 'GOFOOD') monthlyData[month].gofoodOrders += 1;
      if (order.method === 'WHATSAPP') monthlyData[month].whatsappOrders += 1;
    });

    res.status(200).json({
      success: true,
      year: targetYear,
      data: monthlyData,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = { getDashboard, getSalesStats };
