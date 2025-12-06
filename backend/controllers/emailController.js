const User = require('../models/User');
const Token = require('../models/Token');
const EmailService = require('../services/emailService');
const crypto = require('crypto');

// @desc    Send verification email
// @route   POST /api/email/send-verification
// @access  Private
exports.sendVerificationEmail = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified'
      });
    }

    // Delete any existing verification tokens
    await Token.deleteMany({
      userId: user._id,
      type: 'email-verification'
    });

    // Create new verification token
    const token = EmailService.generateToken();
    await Token.create({
      userId: user._id,
      token,
      type: 'email-verification'
    });

    // Send verification email
    await EmailService.sendVerificationEmail(user, token);

    res.json({
      success: true,
      message: 'Verification email sent successfully'
    });
  } catch (error) {
    console.error('Send verification email error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Verify email
// @route   POST /api/email/verify/:token
// @access  Public
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const tokenDoc = await Token.findOne({
      token,
      type: 'email-verification',
      used: false,
      expiresAt: { $gt: new Date() }
    });

    if (!tokenDoc) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token'
      });
    }

    const user = await User.findById(tokenDoc.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified'
      });
    }

    // Mark user as verified
    user.isVerified = true;
    await user.save();

    // Mark token as used
    tokenDoc.used = true;
    await tokenDoc.save();

    // Send welcome email
    await EmailService.sendWelcomeEmail(user);

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Request password reset
// @route   POST /api/email/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found with this email'
      });
    }

    // Delete any existing password reset tokens
    await Token.deleteMany({
      userId: user._id,
      type: 'password-reset'
    });

    // Create password reset token (expires in 1 hour)
    const token = EmailService.generateToken();
    await Token.create({
      userId: user._id,
      token,
      type: 'password-reset',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    });

    // Send password reset email
    await EmailService.sendPasswordResetEmail(user, token);

    res.json({
      success: true,
      message: 'Password reset email sent successfully'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reset password
// @route   POST /api/email/reset-password/:token
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const tokenDoc = await Token.findOne({
      token,
      type: 'password-reset',
      used: false,
      expiresAt: { $gt: new Date() }
    });

    if (!tokenDoc) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    const user = await User.findById(tokenDoc.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update password
    user.password = password;
    await user.save();

    // Mark token as used
    tokenDoc.used = true;
    await tokenDoc.save();

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};