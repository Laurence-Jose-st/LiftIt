import express from 'express';
import { authController } from '../controllers/authController.js';
import { verifyToken } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post('/validate-email', authController.validateEmail);
router.post('/request-verification', authController.requestVerification);
router.post('/verify-email', authController.verifyEmail);
router.get('/me', verifyToken, authController.getMe);
router.put('/profile', verifyToken, authController.updateProfile);

// Profile Setup (Screen 2) - Requires JWT and handles file upload
// Wrapped in error handler to catch Multer errors and return JSON instead of HTML
router.post('/profile-setup', verifyToken, (req, res, next) => {
  upload.single('profilePhoto')(req, res, (err) => {
    if (err) {
      // Multer errors - return JSON instead of HTML
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          error: 'File too large. Maximum file size is 2MB.',
          code: 'FILE_TOO_LARGE',
        });
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({
          success: false,
          error: 'Unexpected file field. Please upload a file with the correct field name.',
          code: 'UNEXPECTED_FILE',
        });
      }
      if (err.message && err.message.includes('Invalid file type')) {
        return res.status(415).json({
          success: false,
          error: err.message,
          code: 'INVALID_FILE_TYPE',
        });
      }
      // Other errors
      return res.status(400).json({
        success: false,
        error: err.message || 'File upload failed',
        code: 'UPLOAD_ERROR',
      });
    }
    // No error, proceed to controller
    next();
  });
}, authController.profileSetup);

export default router;