const express = require('express');
const ActivityLog = require('../models/ActivityLog');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/logs — paginated activity log (admin only)
router.get('/', requireAdmin, async (req, res) => {
  try {
    const page   = Math.max(1, parseInt(req.query.page)  || 1);
    const limit  = Math.min(200, parseInt(req.query.limit) || 50);
    const action = req.query.action || '';
    const from   = req.query.from   || '';
    const to     = req.query.to     || '';

    const filter = {};
    if (action) filter.action = action;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to)   filter.createdAt.$lte = new Date(new Date(to).setHours(23, 59, 59, 999));
    }

    const total = await ActivityLog.countDocuments(filter);
    const logs  = await ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return res.json({ logs, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Logs fetch error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
