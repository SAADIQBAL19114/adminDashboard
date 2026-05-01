const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  value: { type: String, required: true }, // fixed — stored in DB responses, do not change
  label: { type: String, required: true }, // editable display label
}, { _id: false });

const demographicFieldSchema = new mongoose.Schema({
  fieldId: { type: String, required: true, unique: true }, // e.g. 'gender'
  order:   { type: Number, required: true },
  label:   { type: String, required: true }, // question/field label shown to user
  type:    { type: String, enum: ['text', 'country', 'select'], required: true },
  options: { type: [optionSchema], default: [] }, // empty for text/country fields
}, { timestamps: true });

module.exports = mongoose.model('DemographicField', demographicFieldSchema);
