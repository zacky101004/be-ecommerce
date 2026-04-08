/**
 * Middleware: Role-Based Access Control
 * - Memastikan user memiliki role yang dibutuhkan
 * - Harus dipakai SETELAH authMiddleware
 *
 * Usage:
 * router.get('/route', authMiddleware, roleMiddleware('OWNER'), controller)
 * router.get('/route', authMiddleware, roleMiddleware('STAFF', 'OWNER'), controller)
 */
const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Silakan login terlebih dahulu',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Fitur ini hanya untuk ${roles.join(' atau ')}`,
      });
    }

    next();
  };
};

module.exports = roleMiddleware;
