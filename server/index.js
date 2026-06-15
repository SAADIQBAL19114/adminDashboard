const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const corsOptions       = require('./config/cors');
const { runSeeds }      = require('./seeds');
const surveyRoutes      = require('./routes/survey.routes');
const adminRoutes       = require('./admin/admin.routes');
const questionAdminRoutes = require('./admin/questions.routes');
const logsRoutes        = require('./admin/logs.routes');
const videoRoutes       = require('./video/routes/video');
const videoUserRoutes   = require('./video/routes/user');

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5001;
const frontendDistPath = path.resolve(__dirname, '..', 'dist');

global.activeUploads = 0;
global.MAX_CONCURRENT_UPLOADS = 5;

// ── MongoDB ───────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://ppm:A761_h827-ah5@141.24.208.32:27027/ppm?authSource=admin';

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('✅ MongoDB connected successfully');
    await runSeeds();
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors(corsOptions));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'pedestrian-survey-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
  },
}));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api',                  surveyRoutes);
app.use('/api/admin',            adminRoutes);
app.use('/api/admin/questions',  questionAdminRoutes);
app.use('/api/admin/logs',       logsRoutes);
app.use('/api/video/videos',     videoRoutes);
app.use('/api/video/users',      videoUserRoutes);

app.get('/api/health',  (_req, res) => res.json({ status: 'OK', message: 'Server is running' }));
app.get('/api/config',  (_req, res) => res.json({ adminEmail: process.env.ADMIN_EMAIL || '' }));
app.get('/api/video/server-status', (_req, res) => res.json({ status: 'available' }));

// ── Serve frontend (production) ───────────────────────────────────────────────
app.use(express.static(frontendDistPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  return res.sendFile(path.join(frontendDistPath, 'index.html'));
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
