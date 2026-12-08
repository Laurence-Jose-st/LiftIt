import multer from 'multer';

// Configure multer to store files in memory (not disk)
// This is required for Supabase Storage uploads
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB
  }
});

export const uploadAvatar = upload.single('avatar');
