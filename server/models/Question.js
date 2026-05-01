const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  qId:           { type: String, required: true, unique: true }, // q1–q12
  order:         { type: Number, required: true },
  label:         { type: String, required: true },
  image:         { type: String, default: null },
  video:         { type: String, default: null },
  videoDuration: { type: Number, default: null },
  choices:       { type: [String], required: true },
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);
