import multer from 'multer';
import path from 'path';
import crypto from 'crypto';

// Allowed file types (images only)
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
];

// Maximum file size: 2MB
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB in bytes

// Generate a unique filename: timestamp + random ID + original extension
const generateFilename = (originalFilename) => {
  const timestamp = Date.now();
  const randomId = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(originalFilename).toLowerCase();
  return `${timestamp}-${randomId}${ext}`;
};

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars');
  },
  filename: (req, file, cb) => {
    const generatedName = generateFilename(file.originalname);
    cb(null, generatedName);
  }
});

// File filter for type validation (only validate if file is present)
const fileFilter = (req, file, cb) => {
  if (!file) {
    // No file present - allow (optional upload)
    cb(null, true);
    return;
  }
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
  }
};

// Multer configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE
  }
});

// Error handling middleware for multer errors
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        error: 'File too large. Maximum size is 2MB.',
        code: 'FILE_TOO_LARGE'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: 'Unexpected file field.',
        code: 'UNEXPECTED_FILE'
      });
    }
    return res.status(400).json({
      success: false,
      error: err.message,
      code: 'UPLOAD_ERROR'
    });
  }

  if (err) {
    return res.status(400).json({
      success: false,
      error: err.message,
      code: 'UPLOAD_ERROR'
    });
  }

  next();
};

// Export single file upload middleware for avatar (optional)
export const uploadAvatar = (req, res, next) => {
  console.log('Upload middleware called');
  console.log('Content-Type:', req.headers['content-type']);
  console.log('Has body:', !!req.body);
  upload.single('avatar')(req, res, (err) => {
    if (err) {
      console.log('Upload error:', err);
      return next(err);
    }
    console.log('Upload successful, file:', req.file);
    next();
  });
};
