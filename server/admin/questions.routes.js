const express = require('express');
const fs = require('fs');
const { upload, uploadToCloudinary } = require('../utils/uploadHelper');
const Question = require('../models/Question');
const DemographicField = require('../models/DemographicField');
const { requireAdmin } = require('../middleware/auth');
const log = require('../utils/activityLogger');

const router = express.Router();

// ── Scenario Questions ────────────────────────────────────────────────────────

router.get('/', requireAdmin, async (_req, res) => {
  try {
    const questions = await Question.find().sort({ order: 1 });
    return res.json(questions);
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:qId', requireAdmin, async (req, res) => {
  try {
    const { label, choices } = req.body;
    const q = await Question.findOne({ qId: req.params.qId });
    if (!q) return res.status(404).json({ message: 'Question not found' });

    const changes = [];
    if (label !== undefined && label.trim() !== q.label) { q.label = label.trim(); changes.push('label'); }
    if (Array.isArray(choices) && choices.length >= 2) { q.choices = choices.map(c => c.trim()).filter(Boolean); changes.push('choices'); }

    await q.save();
    log({ action: 'update_question', req, details: `${req.params.qId}: updated ${changes.join(', ')}` });
    return res.json({ message: 'Question updated', question: q });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:qId/media', requireAdmin, upload.single('file'), async (req, res) => {
  const filePath = req.file?.path;
  try {
    const q = await Question.findOne({ qId: req.params.qId });
    if (!q) {
      if (filePath) try { fs.unlinkSync(filePath); } catch (_) {}
      return res.status(404).json({ message: 'Question not found' });
    }

    const mediaType = req.body.type;
    if (!['image', 'video'].includes(mediaType)) {
      if (filePath) try { fs.unlinkSync(filePath); } catch (_) {}
      return res.status(400).json({ message: 'type must be "image" or "video"' });
    }
    if (!filePath) return res.status(400).json({ message: 'No file received' });

    const result = await uploadToCloudinary(filePath, mediaType === 'video' ? 'video' : 'image');
    if (mediaType === 'image') { q.image = result.secure_url; }
    else { q.video = result.secure_url; q.videoDuration = Math.round(result.duration || 0) || null; }

    await q.save();
    log({ action: 'upload_media', req, details: `${req.params.qId}: ${mediaType} uploaded` });
    return res.json({ message: 'Media uploaded', url: result.secure_url, question: q });
  } catch (err) {
    if (filePath) try { fs.unlinkSync(filePath); } catch (_) {}
    console.error('Media upload error:', err);
    return res.status(500).json({ message: 'Upload failed' });
  }
});

router.delete('/:qId/media', requireAdmin, async (req, res) => {
  try {
    const { type } = req.body;
    const q = await Question.findOne({ qId: req.params.qId });
    if (!q) return res.status(404).json({ message: 'Question not found' });

    if (type === 'image') q.image = null;
    else if (type === 'video') { q.video = null; q.videoDuration = null; }
    else return res.status(400).json({ message: 'type must be "image" or "video"' });

    await q.save();
    log({ action: 'remove_media', req, details: `${req.params.qId}: ${type} removed` });
    return res.json({ message: 'Media removed', question: q });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// ── Demographic Fields ────────────────────────────────────────────────────────

router.get('/demographic', requireAdmin, async (_req, res) => {
  try {
    const fields = await DemographicField.find().sort({ order: 1 });
    return res.json(fields);
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.put('/demographic/:fieldId', requireAdmin, async (req, res) => {
  try {
    const { label, options } = req.body;
    const field = await DemographicField.findOne({ fieldId: req.params.fieldId });
    if (!field) return res.status(404).json({ message: 'Field not found' });

    const changes = [];
    if (label !== undefined && label.trim() !== field.label) { field.label = label.trim(); changes.push('label'); }
    if (Array.isArray(options) && field.type === 'select') {
      field.options = options.map(o => ({ value: o.value, label: o.label?.trim() || o.value }));
      changes.push('options');
    }

    await field.save();
    log({ action: 'update_demographic_field', req, details: `${req.params.fieldId}: updated ${changes.join(', ')}` });
    return res.json({ message: 'Field updated', field });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
