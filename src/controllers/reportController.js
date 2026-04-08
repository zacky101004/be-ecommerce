const prisma = require('../prisma/client');

/**
 * @desc    Get semua laporan (Owner bisa lihat semua, Staff hanya miliknya)
 * @route   GET /api/reports
 * @access  Private (STAFF & OWNER)
 */
const getAllReports = async (req, res) => {
  try {
    const { type } = req.query;
    const where = {};

    // Staff hanya bisa lihat laporannya sendiri
    if (req.user.role === 'STAFF') {
      where.userId = req.user.id;
    }

    if (type) where.type = type;

    const reports = await prisma.report.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get satu laporan by ID
 * @route   GET /api/reports/:id
 * @access  Private (STAFF & OWNER)
 */
const getReportById = async (req, res) => {
  try {
    const report = await prisma.report.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan' });
    }

    // Staff hanya bisa lihat laporannya sendiri
    if (req.user.role === 'STAFF' && report.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Tidak ada akses ke laporan ini' });
    }

    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Buat laporan baru
 * @route   POST /api/reports
 * @access  Private (STAFF & OWNER)
 */
const createReport = async (req, res) => {
  try {
    const { title, content, type } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Judul dan isi laporan wajib diisi',
      });
    }

    const validTypes = ['DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM'];
    const reportType = type && validTypes.includes(type) ? type : 'DAILY';

    const report = await prisma.report.create({
      data: {
        title,
        content,
        type: reportType,
        userId: req.user.id,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Laporan berhasil dibuat dan terkirim ke Owner',
      data: report,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Update laporan (hanya milik sendiri)
 * @route   PUT /api/reports/:id
 * @access  Private (STAFF & OWNER)
 */
const updateReport = async (req, res) => {
  try {
    const { title, content, type } = req.body;
    const reportId = Number(req.params.id);

    const report = await prisma.report.findUnique({ where: { id: reportId } });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan' });
    }

    // Hanya pemilik atau owner yang bisa update
    if (req.user.role === 'STAFF' && report.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Tidak ada akses untuk mengubah laporan ini' });
    }

    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: {
        title: title || report.title,
        content: content || report.content,
        type: type || report.type,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    res.status(200).json({ success: true, message: 'Laporan berhasil diupdate', data: updatedReport });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Hapus laporan
 * @route   DELETE /api/reports/:id
 * @access  Private (OWNER only)
 */
const deleteReport = async (req, res) => {
  try {
    await prisma.report.delete({ where: { id: Number(req.params.id) } });
    res.status(200).json({ success: true, message: 'Laporan berhasil dihapus' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = { getAllReports, getReportById, createReport, updateReport, deleteReport };
