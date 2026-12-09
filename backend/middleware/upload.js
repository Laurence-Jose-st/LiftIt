import multer from 'multer';
import path from 'path';
import crypto from 'crypto';

// Use memory storage for cloud upload (Supabase Storage)
// This stores files in memory buffer instead of local disk
const storage = multer.memoryStorage();

// File filter - validate file type
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, JPG, PNG, GIF, and WEBP images are allowed.'), false);
  }
};

// Configure multer with size limit (2MB)
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB limit
  },
  fileFilter: fileFilter
});

// Helper function to generate a unique filename
export const generateUniqueFilename = (originalName, userId) => {
  const timestamp = Date.now();
  const randomString = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(originalName);
  return `avatars/${userId}-${timestamp}-${randomString}${ext}`;
};

export default upload;
