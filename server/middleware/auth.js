const requireAuth = (req, res, next) => {
  if (!req.session?.userId) {
    return res.status(401).json({ message: 'Unauthorized: please log in' });
  }
  return next();
};

// admin + moderator — can view survey responses and download CSV
const requireModerator = (req, res, next) => {
  const allowed = ['moderator', 'admin'];
  if (!req.session?.userId || !allowed.includes(req.session.role)) {
    return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
  }
  return next();
};

// admin only — full access (videos, user management, everything)
const requireAdmin = (req, res, next) => {
  if (!req.session?.userId || req.session.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden: admin access required' });
  }
  return next();
};

// user + admin can upload videos; moderator cannot
const requireVideoAccess = (req, res, next) => {
  if (!req.session?.userId) {
    return res.status(401).json({ message: 'Unauthorized: please log in' });
  }
  if (req.session.role === 'moderator') {
    return res.status(403).json({ message: 'Forbidden: moderators cannot upload videos' });
  }
  return next();
};

module.exports = { requireAuth, requireModerator, requireAdmin, requireVideoAccess };
