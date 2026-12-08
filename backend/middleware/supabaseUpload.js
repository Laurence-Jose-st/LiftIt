import { createClient } from '@supabase/supabase-js';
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

// Initialize Supabase client with service role key for server-side uploads
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not configured');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Generate a unique filename: timestamp + random ID + original extension
const generateFilename = (originalFilename) => {
  const timestamp = Date.now();
  const randomId = crypto.randomBytes(8).toString('hex');
  const ext = originalFilename.split('.').pop().toLowerCase();
  return `${timestamp}-${randomId}.${ext}`;
};

// Upload middleware for Supabase Storage
export const uploadToSupabase = async (req, res, next) => {
  try {
    console.log('Supabase upload middleware called');

    // If no file is present, skip upload
    if (!req.file) {
      console.log('No file present, skipping upload');
      return next();
    }

    const file = req.file;

    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.',
        code: 'INVALID_FILE_TYPE'
      });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return res.status(413).json({
        success: false,
        error: 'File too large. Maximum size is 2MB.',
        code: 'FILE_TOO_LARGE'
      });
    }

    // Generate unique filename
    const filename = generateFilename(file.originalname);
    const filePath = `avatars/${filename}`;

    console.log('Uploading to Supabase Storage:', filePath);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      });

    if (error) {
      console.error('Supabase upload error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to upload file to storage.',
        code: 'UPLOAD_FAILED',
        details: error.message
      });
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    console.log('Upload successful, public URL:', publicUrl);

    // Attach the public URL to req for use in controller
    req.avatarUrl = publicUrl;
    req.originalFilename = file.originalname;
    req.generatedFilename = filename;

    next();
  } catch (error) {
    console.error('Upload middleware error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process upload.',
      code: 'UPLOAD_ERROR'
    });
  }
};

// Error handling middleware (kept for compatibility with existing setup)
export const handleUploadError = (err, req, res, next) => {
  if (err) {
    return res.status(400).json({
      success: false,
      error: err.message,
      code: 'UPLOAD_ERROR'
    });
  }
  next();
};
