const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcrypt');
const { Parser } = require('json2csv');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const Response = require('./models/Response');
const User = require('./video/models/User');
const videoRoutes = require('./video/routes/video');
const videoUserRoutes = require('./video/routes/user');
const adminRoutes = require('./admin/admin.routes');
const { requireModerator } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5001;
const frontendDistPath = path.resolve(__dirname, '..', 'dist');

global.activeUploads = 0;
global.MAX_CONCURRENT_UPLOADS = 5;

// ── MongoDB ──────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://ppm:A761_h827-ah5@141.24.208.32:27027/ppm?authSource=admin';

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('✅ MongoDB connected successfully');
    await seedSuperAdmin();
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ── Seed super-admin from env ─────────────────────────────────────────────────
async function seedSuperAdmin() {
  const email    = process.env.SUPER_ADMIN_EMAIL;
  const password = process.env.SUPER_ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn('⚠️  SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD not set — skipping seed');
    return;
  }

  const existing = await User.findOne({ role: 'superadmin' });
  if (existing) {
    console.log(`✅ Super-admin already exists: ${existing.email}`);
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  await User.create({
    firstName: process.env.SUPER_ADMIN_FIRST_NAME || 'Super',
    lastName:  process.env.SUPER_ADMIN_LAST_NAME  || 'Admin',
    email:     email.trim().toLowerCase(),
    password:  hash,
    role:      'superadmin',
    dob:       new Date('1990-01-01'),
    gender:    'prefernot',
  });

  console.log(`✅ Super-admin seeded: ${email}`);
}

// ── CORS ──────────────────────────────────────────────────────────────────────
const normalizeOrigin = (origin) => origin.replace(/\/+$/, '');

const envAllowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map(o => normalizeOrigin(o.trim())).filter(Boolean)
  : [];

const defaultAllowedOrigins = [
  'http://localhost:8080',
  'http://localhost:5173',
  'http://localhost:5001',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5001',
];

const allowedOrigins = envAllowedOrigins.length > 0 ? envAllowedOrigins : defaultAllowedOrigins;

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(normalizeOrigin(origin))) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'pedestrian-survey-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));

// ── Admin routes (/api/admin/*) ───────────────────────────────────────────────
app.use('/api/admin', adminRoutes);

// ── Survey: submit ────────────────────────────────────────────────────────────
app.post('/api/submit', async (req, res) => {
  try {
    const {
      email, residence, origin, gender, age, education,
      marital, children, employed, license,
      q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12,
    } = req.body;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const existingResponse = await Response.findOne({ email: email.toLowerCase() });
    if (existingResponse) {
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

    const newResponse = new Response({
      email: email.toLowerCase(),
      residence, origin, gender, age, education,
      marital, children, employed, license,
      q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12,
    });

    await newResponse.save();
    return res.status(201).json({ message: 'Survey submitted successfully' });
  } catch (error) {
    console.error('Error submitting survey:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// ── Survey: public email check ────────────────────────────────────────────────
app.post('/api/check-email', async (req, res) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string') return res.status(400).json({ message: 'Email is required', exists: false });
    const emailTrimmed = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailTrimmed)) return res.status(400).json({ message: 'Invalid email format', exists: false });
    const existing = await Response.findOne({ email: emailTrimmed }).lean();
    return res.json({ exists: Boolean(existing) });
  } catch (err) {
    console.error('Error checking email:', err);
    return res.status(500).json({ message: 'Internal server error', exists: false });
  }
});

// ── Survey: public aggregate stats (Thank You page) ───────────────────────────
app.get('/api/responses/stats', async (_req, res) => {
  try {
    const responses = await Response.find({}, {
      q1: 1, q2: 1, q3: 1, q4: 1, q5: 1, q6: 1,
      q7: 1, q8: 1, q9: 1, q10: 1, q11: 1, q12: 1, _id: 0,
    }).lean();

    const questionKeys = Array.from({ length: 12 }, (_, i) => `q${i + 1}`);
    const makeBucket = () => ({ Cross: 0, Wait: 0, Walk: 0, Look: 0 });
    const byQuestion = questionKeys.reduce((acc, key) => { acc[key] = makeBucket(); return acc; }, {});

    for (const response of responses) {
      for (const key of questionKeys) {
        const value = response[key];
        if (value && byQuestion[key][value] !== undefined) byQuestion[key][value] += 1;
      }
    }

    return res.json({ totalResponses: responses.length, byQuestion });
  } catch (error) {
    console.error('Error fetching response stats:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// ── Survey: all responses — moderator+ only ───────────────────────────────────
app.get('/api/responses', requireModerator, async (req, res) => {
  try {
    const responses = await Response.find().sort({ createdAt: -1 });
    return res.json(responses);
  } catch (error) {
    console.error('Error fetching responses:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// ── Survey: CSV download — moderator+ only ────────────────────────────────────
app.get('/api/download', requireModerator, async (req, res) => {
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

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'OK', message: 'Server is running' }));

// ── Video routes ──────────────────────────────────────────────────────────────
app.use('/api/video/videos', videoRoutes);
app.use('/api/video/users',  videoUserRoutes);
app.get('/api/video/server-status', (_req, res) => res.json({ status: 'available' }));

// ── Serve frontend (production) ───────────────────────────────────────────────
app.use(express.static(frontendDistPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  return res.sendFile(path.join(frontendDistPath, 'index.html'));
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
