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
router.post('/profile-setup', verifyToken, upload.single('profilePhoto'), authController.profileSetup);

export default router;