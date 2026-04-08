const jwt = require('jsonwebtoken');

/**
 * Middleware: Verifikasi JWT Token
 * - Ambil token dari header Authorization: Bearer <token>
 * - Verifikasi dan decode token
 * - Simpan data user ke req.user
 */
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Token tidak ditemukan',
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Token sudah kadaluarsa',
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Token tidak valid',
    });
  }
};

module.exports = authMiddleware;
