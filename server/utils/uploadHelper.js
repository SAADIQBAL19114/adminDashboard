const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { cloudinary } = require('../video/utils/cloudinaryConfig');

const uploadDir = path.resolve(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.bin';
    cb(null, `question-${Date.now()}${ext}`);
  },
});

const ALLOWED_MIMES = new Set(['image/png', 'image/jpeg', 'video/mp4']);

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIMES.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PNG, JPEG, and MP4 files are allowed'));
  }
};

const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 }, fileFilter });

const uploadToCloudinary = (filePath, resourceType) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      filePath,
      { resource_type: resourceType, folder: 'survey-questions' },
      (err, result) => {
        try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (_) {}
        if (err) reject(err);
        else resolve(result);
      },
    );
  });

module.exports = { upload, uploadToCloudinary };
