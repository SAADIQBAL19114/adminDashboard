const normalizeOrigin = (o) => o.replace(/\/+$/, '');

const envOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map(o => normalizeOrigin(o.trim())).filter(Boolean)
  : [];

const defaultOrigins = [
  'http://localhost:8080',
  'http://localhost:5173',
  'http://localhost:5001',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5001',
];

const allowedOrigins = envOrigins.length > 0 ? envOrigins : defaultOrigins;

module.exports = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(normalizeOrigin(origin))) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
};
