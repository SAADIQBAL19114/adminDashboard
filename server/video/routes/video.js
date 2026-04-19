const express = require('express');
const { Parser } = require('json2csv');
const Video = require('../models/Video');
const {
  handleGetAllVideos,
  handleSaveVideoRecording,
  handleDeleteVideo,
  handleClientLog,
} = require('../controllers/video');
const { upload } = require('../utils/cloudinaryConfig');
const { requireAuth, requireModerator } = require('../../middleware/auth');

const router = express.Router();

// Any logged-in user can upload and log
router.post('/',    requireAuth, upload.single('video'), handleSaveVideoRecording);
router.post('/log', handleClientLog); // client error logging — no auth needed

// Moderator+ can view and delete videos
router.get('/',    requireModerator, handleGetAllVideos);
router.delete('/:id', requireModerator, handleDeleteVideo);

router.get('/export-csv', requireModerator, async (_req, res) => {
  try {
    const videos = await Video.find({})
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .lean();

    if (!videos || videos.length === 0) {
      return res.status(404).json({ message: 'Database is empty. No videos to export.' });
    }

    const csvData = videos.map((v) => ({
      _id: v._id,
      status: v.status || 'unknown',
      serverNotification: v.serverNotification || 'N/A',
      cloudinaryUrl: v.cloudinaryUrl || 'N/A',
      duration: v.duration,
      createdAt: v.createdAt,
      createdBy: v.userId ? `${v.userId.firstName} ${v.userId.lastName}` : 'Unknown User',
      email: v.userId ? v.userId.email : 'N/A',
      userId: v.userId ? v.userId._id.toString() : 'N/A',
    }));

    const fields = ['_id', 'status', 'serverNotification', 'cloudinaryUrl', 'duration', 'createdAt', 'createdBy', 'email', 'userId'];
    const parser = new Parser({ fields });
    const csv = parser.parse(csvData);

    res.header('Content-Type', 'text/csv');
    res.attachment(`video_report_${Date.now()}.csv`);
    return res.status(200).send(csv);
  } catch (err) {
    console.error('CSV Export Error:', err);
    return res.status(500).json({ message: 'Server error during CSV generation.' });
  }
});

module.exports = router;
