const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName:  { type: String, required: true },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },
  dob:       { type: Date, required: true },
  gender:    { type: String, required: true },
  role: {
    type: String,
    enum: ['user', 'moderator', 'admin'],
    default: 'user',
  },
  requiresPasswordReset: { type: Boolean, default: false },
  tempPassword:          { type: String,  default: null },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.models.VideoUser || mongoose.model('VideoUser', userSchema);
