const express = require('express');
const { Parser } = require('json2csv');
const Response = require('../models/Response');
const Question = require('../models/Question');
const DemographicField = require('../models/DemographicField');
const { requireModerator, requireAdmin } = require('../middleware/auth');
const log = require('../utils/activityLogger');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/submit', async (req, res) => {
  try {
    const { email } = req.body;
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const existing = await Response.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'This email has already been used to submit a survey.' });
    }

    const requiredFields = [
      'residence', 'origin', 'gender', 'age', 'education',
      'marital', 'children', 'employed', 'license',
      'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12',
    ];
    for (const field of requiredFields) {
      if (!req.body[field]) return res.status(400).json({ message: `Missing required field: ${field}` });
    }

    const {
      residence, origin, gender, age, education,
      marital, children, employed, license,
      q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12,
    } = req.body;

    await new Response({
      email: email.toLowerCase(),
      residence, origin, gender, age, education,
      marital, children, employed, license,
      q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12,
    }).save();

    return res.status(201).json({ message: 'Survey submitted successfully' });
  } catch (error) {
    console.error('Error submitting survey:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/check-email', async (req, res) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string') return res.status(400).json({ message: 'Email is required', exists: false });
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmed)) return res.status(400).json({ message: 'Invalid email format', exists: false });
    const existing = await Response.findOne({ email: trimmed }).lean();
    return res.json({ exists: Boolean(existing) });
  } catch (err) {
    console.error('Error checking email:', err);
    return res.status(500).json({ message: 'Internal server error', exists: false });
  }
});

router.get('/responses/stats', async (_req, res) => {
  try {
    const responses = await Response.find(
      {},
      { q1:1, q2:1, q3:1, q4:1, q5:1, q6:1, q7:1, q8:1, q9:1, q10:1, q11:1, q12:1, _id:0 },
    ).lean();

    const questionKeys = Array.from({ length: 12 }, (_, i) => `q${i + 1}`);
    const makeBucket = () => ({ Cross: 0, Wait: 0, Walk: 0, Look: 0 });
    const byQuestion = questionKeys.reduce((acc, key) => { acc[key] = makeBucket(); return acc; }, {});

    for (const r of responses) {
      for (const key of questionKeys) {
        const val = r[key];
        if (val && byQuestion[key][val] !== undefined) byQuestion[key][val] += 1;
      }
    }
    return res.json({ totalResponses: responses.length, byQuestion });
  } catch (error) {
    console.error('Error fetching response stats:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/responses', requireModerator, async (_req, res) => {
  try {
    const responses = await Response.find().sort({ createdAt: -1 });
    return res.json(responses);
  } catch (error) {
    console.error('Error fetching responses:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/download', requireModerator, async (_req, res) => {
  try {
    const responses = await Response.find().lean();
    if (responses.length === 0) return res.status(404).json({ message: 'No responses to download' });

    const fields = [
      'email', 'residence', 'origin', 'gender', 'age', 'education',
      'marital', 'children', 'employed', 'license',
      'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12',
    ];
    const csv = new Parser({ fields }).parse(responses);
    res.header('Content-Type', 'text/csv');
    res.attachment('survey-responses.csv');
    return res.send(csv);
  } catch (error) {
    console.error('Error generating CSV:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/demographic-fields', async (_req, res) => {
  try {
    const fields = await DemographicField.find().sort({ order: 1 }).lean();
    return res.json(fields);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/questions', async (_req, res) => {
  try {
    const questions = await Question.find().sort({ order: 1 }).lean();
    return res.json(questions);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/responses/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await Response.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Response not found' });
    log({ action: 'delete_response', req, details: `deleted response ${req.params.id}` });
    return res.json({ message: 'Response deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/responses', requireAdmin, async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'ids array is required' });
    }
    const result = await Response.deleteMany({ _id: { $in: ids } });
    log({ action: 'bulk_delete_responses', req, details: `deleted ${result.deletedCount} responses` });
    return res.json({ message: `Deleted ${result.deletedCount} response(s)` });
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
