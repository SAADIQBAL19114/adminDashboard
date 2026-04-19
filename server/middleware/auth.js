const requireAuth = (req, res, next) => {
  if (!req.session?.userId) {
    return res.status(401).json({ message: 'Unauthorized: please log in' });
  }
  return next();
};

// moderator, admin, superadmin — can view survey responses
const requireModerator = (req, res, next) => {
  const allowed = ['moderator', 'admin', 'superadmin'];
  if (!req.session?.userId || !allowed.includes(req.session.role)) {
    return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
  }
  return next();
};

// admin, superadmin — can manage videos, export data
const requireAdmin = (req, res, next) => {
  const allowed = ['admin', 'superadmin'];
  if (!req.session?.userId || !allowed.includes(req.session.role)) {
    return res.status(403).json({ message: 'Forbidden: admin access required' });
  }
  return next();
};

// superadmin only — can manage user roles
const requireSuperAdmin = (req, res, next) => {
  if (!req.session?.userId || req.session.role !== 'superadmin') {
    return res.status(403).json({ message: 'Forbidden: superadmin access required' });
  }
  return next();
};

module.exports = { requireAuth, requireModerator, requireAdmin, requireSuperAdmin };
