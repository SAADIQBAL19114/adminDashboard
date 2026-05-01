const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  action:      { type: String, required: true },
  actorId:     { type: String, default: null },
  actorEmail:  { type: String, default: null },
  actorRole:   { type: String, default: null },
  details:     { type: String, default: '' },
  ip:          { type: String, default: null },
  createdAt:   { type: Date, default: Date.now },
});

// TTL index: auto-delete logs older than 1 year
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
