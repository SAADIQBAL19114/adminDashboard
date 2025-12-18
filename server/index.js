const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcrypt');
const { Parser } = require('json2csv');
const Response = require('./models/Response');

const app = express();
const PORT = process.env.PORT || 5001;

// MongoDB connection
const MONGO_URI = 'mongodb://ppm:A761_h827-ah5@141.24.208.32:27027/ppm?authSource=admin';

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Middleware
app.use(cors({
  origin: 'http://localhost:8080',
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: 'pedestrian-survey-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Admin credentials (hardcoded for now - hash the password)
const ADMIN_USERNAME = 'qais';
const ADMIN_PASSWORD_HASH = bcrypt.hashSync('password7861212109', 10); // Change this password!

// Middleware to check admin authentication
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  return res.status(401).json({ message: 'Unauthorized' });
};

// Routes

// Submit survey response
app.post('/api/submit', async (req, res) => {
  try {
    const {
      email,
      residence,
      origin,
      gender,
      age,
      education,
      marital,
      children,
      employed,
      license,
      q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12
    } = req.body;

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Check for duplicate email
    const existingResponse = await Response.findOne({ email: email.toLowerCase() });
    if (existingResponse) {
      return res.status(400).json({ message: 'This email has already been used to submit a survey.' });
    }

    // Validate all required fields
    const requiredFields = [
      'residence', 'origin', 'gender', 'age', 'education',
      'marital', 'children', 'employed', 'license',
      'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12'
    ];

    for (const field of requiredFields) {
      if (!req.body[field]) {
        return res.status(400).json({ message: `Missing required field: ${field}` });
      }
    }

    // Create new response
    const newResponse = new Response({
      email: email.toLowerCase(),
      residence,
      origin,
      gender,
      age,
      education,
      marital,
      children,
      employed,
      license,
      q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12
    });

    await newResponse.save();
    res.status(201).json({ message: 'Survey submitted successfully' });
  } catch (error) {
    console.error('Error submitting survey:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Admin login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  if (username === ADMIN_USERNAME && bcrypt.compareSync(password, ADMIN_PASSWORD_HASH)) {
    req.session.isAdmin = true;
    res.json({ message: 'Login successful' });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// Admin logout
app.post('/api/admin/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Logout failed' });
    }
    res.json({ message: 'Logout successful' });
  });
});

// Get all responses (admin only)
app.get('/api/responses', isAuthenticated, async (req, res) => {
  try {
    const responses = await Response.find().sort({ createdAt: -1 });
    res.json(responses);
  } catch (error) {
    console.error('Error fetching responses:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Download CSV (admin only)
app.get('/api/download', isAuthenticated, async (req, res) => {
  try {
    const responses = await Response.find().lean();

    if (responses.length === 0) {
      return res.status(404).json({ message: 'No responses to download' });
    }

    const fields = [
      'email', 'residence', 'origin', 'gender', 'age', 'education',
      'marital', 'children', 'employed', 'license',
      'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12'
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(responses);

    res.header('Content-Type', 'text/csv');
    res.attachment('survey-responses.csv');
    res.send(csv);
  } catch (error) {
    console.error('Error generating CSV:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Public endpoint to check if an email is already used
app.post('/api/check-email', async (req, res) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string') {
      return res.status(400).json({ message: 'Email is required', exists: false });
    }
    const emailTrimmed = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailTrimmed)) {
      return res.status(400).json({ message: 'Invalid email format', exists: false });
    }
    const existing = await Response.findOne({ email: emailTrimmed }).lean();
    return res.json({ exists: Boolean(existing) });
  } catch (err) {
    console.error('Error checking email:', err);
    return res.status(500).json({ message: 'Internal server error', exists: false });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
