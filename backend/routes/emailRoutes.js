const express = require('express');
const router = express.Router();
const {
  sendVerificationEmail,
  verifyEmail,
  forgotPassword,
  resetPassword
} = require('../controllers/emailController');
const { protect } = require('../middleware/auth');

router.post('/send-verification', protect, sendVerificationEmail);
router.post('/verify/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

module.exports = router;