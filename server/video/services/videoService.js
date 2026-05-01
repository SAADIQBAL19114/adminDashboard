const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');
const ffprobeStatic = require('ffprobe-static');
const Video = require('../models/Video');

ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobeStatic.path);

const logVideoEvent = async (userId, status, message, duration = 0) => {
  try {
    if (!userId) return;
    await new Video({ userId, status, serverNotification: message, duration }).save();
  } catch (err) {
    console.error('Could not write video log to DB:', err);
  }
};

const checkVideoIntegrity = (filePath) =>
  new Promise((resolve, reject) => {
    ffmpeg(filePath).ffprobe((err, metadata) => {
      if (err) { reject(new Error('ffprobe: File is corrupted or not a valid video')); return; }

      const videoStream = metadata.streams.find(s => s.codec_type === 'video');
      if (!videoStream) { reject(new Error('File has no video stream (audio only or empty)')); return; }

      const { width, height } = videoStream;
      const duration = metadata.format.duration;

      if (width > 4096 || height > 2160) { reject(new Error('Video resolution too large (max 4K)')); return; }
      if (duration > 1800) { reject(new Error('Video too large (duration > 30 mins)')); return; }

      resolve(metadata);
    });
  });

module.exports = { logVideoEvent, checkVideoIntegrity };
