const ActivityLog = require('../models/ActivityLog');

const log = ({ action, req, details = '' }) => {
  ActivityLog.create({
    action,
    actorId:    req?.session?.userId  || null,
    actorEmail: req?.session?.email   || null,
    actorRole:  req?.session?.role    || null,
    details:    typeof details === 'object' ? JSON.stringify(details) : String(details),
    ip:         req?.headers?.['x-forwarded-for'] || req?.ip || null,
  }).catch(err => console.error('ActivityLog write error:', err));
};

module.exports = log;
