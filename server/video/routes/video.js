const express = require('express');
const { handleGetAllVideos, handleSaveVideoRecording, handleDeleteVideo, handleClientLog } = require('../controllers/video');
const { exportVideosCsv } = require('../services/csvExport');
const { upload } = require('../utils/cloudinaryConfig');
const { requireVideoAccess, requireAdmin } = require('../../middleware/auth');

const router = express.Router();

router.post('/',           requireVideoAccess, upload.single('video'), handleSaveVideoRecording);
router.post('/log',        handleClientLog);
router.get('/',            requireAdmin, handleGetAllVideos);
router.delete('/:id',      requireAdmin, handleDeleteVideo);
router.get('/export-csv',  requireAdmin, exportVideosCsv);

module.exports = router;
