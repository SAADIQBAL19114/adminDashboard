const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    default: 'Recording',
  },
  cloudinaryUrl: {
    type: String,
  },
  cloudinaryPublicId: {
    type: String,
  },
  duration: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VideoUser',
    required: true,
  },
  status: {
    type: String,
    default: 'success',
  },
  serverNotification: {
    type: String,
    default: 'Upload Successful',
  },
});

module.exports = mongoose.models.Video || mongoose.model('Video', videoSchema);
