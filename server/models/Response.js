const mongoose = require('mongoose');

const ResponseSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    lowercase: true 
  },
  residence: { type: String, required: true },
  origin: { type: String, required: true },
  gender: { type: String, required: true },
  age: { type: String, required: true },
  education: { type: String, required: true },
  marital: { type: String, required: true },
  children: { type: String, required: true },
  employed: { type: String, required: true },
  license: { type: String, required: true },
  q1: { type: String, required: true },
  q2: { type: String, required: true },
  q3: { type: String, required: true },
  q4: { type: String, required: true },
  q5: { type: String, required: true },
  q6: { type: String, required: true },
  q7: { type: String, required: true },
  q8: { type: String, required: true },
  q9: { type: String, required: true },
  q10: { type: String, required: true },
  q11: { type: String, required: true },
  q12: { type: String, required: true }
});

module.exports = mongoose.model('Response', ResponseSchema, 'ppm');
