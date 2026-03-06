const fs = require('fs');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');
const ffprobeStatic = require('ffprobe-static');
const Video = require('../models/Video');
const { uploadToCloudinary } = require('../utils/cloudinaryConfig');

ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobeStatic.path);

const logEvent = async (userId, status, message, duration = 0) => {
  try {
    if (!userId) return;

    const logEntry = new Video({
      userId,
      status,
      serverNotification: message,
      duration,
    });

    await logEntry.save();
  } catch (err) {
    console.error('Could not write video log to DB:', err);
  }
};

const checkVideoIntegrity = (filePath) =>
  new Promise((resolve, reject) => {
    ffmpeg(filePath).ffprobe((err, metadata) => {
      if (err) {
        reject(new Error('ffprobe: File is corrupted or not a valid video'));
        return;
      }

      const videoStream = metadata.streams.find((s) => s.codec_type === 'video');
      if (!videoStream) {
        reject(new Error('File has no video stream (audio only or empty)'));
        return;
      }

      const { width, height } = videoStream;
      const duration = metadata.format.duration;

      if (width > 4096 || height > 2160) {
        reject(new Error('Video resolution too large (max 4K)'));
        return;
      }
      if (duration > 1800) {
        reject(new Error('Video too large (duration > 30 mins)'));
        return;
      }

      resolve(metadata);
    });
  });

const handleSaveVideoRecording = async (req, res) => {
  const { userId, duration, expectedSize } = req.body;
  const filePath = req.file ? req.file.path : null;

  try {
    if (!req.file) {
      const msg = 'File rejected: No video file received';
      await logEvent(userId, 'failed', msg);
      return res.status(400).json({ message: msg });
    }

    if (global.activeUploads >= global.MAX_CONCURRENT_UPLOADS) {
      const msg = 'Server is busy. Try again later.';
      await logEvent(userId, 'failed', msg);
      if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(503).json({ message: msg });
    }

    global.activeUploads += 1;

    if (expectedSize) {
      const receivedSize = req.file.size;
      const expectedSizeInt = parseInt(expectedSize, 10);
      if (Math.abs(receivedSize - expectedSizeInt) > 100) {
        throw new Error('Data packet loss: File size mismatch');
      }
    }

    await checkVideoIntegrity(filePath);
    const result = await uploadToCloudinary(filePath);

    const successMsg = 'File Uploaded Successfully';
    const newVideo = new Video({
      userId,
      cloudinaryUrl: result.secure_url,
      cloudinaryPublicId: result.public_id,
      duration: duration || result.duration,
      status: 'success',
      serverNotification: successMsg,
    });

    await newVideo.save();

    return res.status(200).json({
      message: successMsg,
      video: newVideo,
    });
  } catch (error) {
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (_e) {}
    }

    let msg = error.message || 'Upload failed';
    if (msg.includes('ffprobe') || msg.includes('Invalid data found')) {
      msg = 'ffprobe: File rejected: Corrupt or Invalid File';
    }
    if (error.code === 'ENOSPC') {
      msg = 'Server storage is full';
    }

    await logEvent(userId, 'failed', msg);

    if (error.code === 'CLOUDINARY_NOT_CONFIGURED') {
      return res.status(500).json({ message: msg });
    }

    return res.status(400).json({ message: msg });
  } finally {
    if (global.activeUploads > 0) global.activeUploads -= 1;
  }
};

const handleClientLog = async (req, res) => {
  try {
    const { userId, message, timestamp } = req.body;
    const logEntry = new Video({
      userId,
      status: 'failed',
      serverNotification: `[Client Report] ${message}`,
      duration: 0,
      createdAt: timestamp || new Date(),
    });

    await logEntry.save();
    return res.status(200).json({ message: 'Log synced' });
  } catch (error) {
    console.error('Log Sync Error:', error);
    return res.status(500).json({ message: 'Failed to sync log' });
  }
};

const handleGetAllVideos = async (_req, res) => {
  try {
    const videos = await Video.find({ status: 'success' })
      .populate('userId', 'firstName lastName')
      .sort({ createdAt: -1 });
    return res.status(200).json(videos);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch videos' });
  }
};

const handleDeleteVideo = async (req, res) => {
  try {
    const { id } = req.params;
    await Video.findByIdAndDelete(id);
    return res.status(200).json({ message: 'Video deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete video' });
  }
};

module.exports = {
  handleGetAllVideos,
  handleSaveVideoRecording,
  handleDeleteVideo,
  handleClientLog,
};
