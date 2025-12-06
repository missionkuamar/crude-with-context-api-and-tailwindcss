const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { generateTokens } = require('../utils/generateToken');
const SocialAuthService = require('../services/socialAuthService');

const Token = require('../models/Token');
// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        console.log('Registration attempt:', req.body);

        const { name, email, password } = req.body;

        // Validate input
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password
        });

        console.log('User created:', user);

        // Generate token
        const token = EmailService.generateToken();
        await Token.create({
            userId: user._id,
            token,
            type: 'email-verification'
        });

        // Send verification email
        await EmailService.sendVerificationEmail(user, token);
        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Registration error:', error);

        // Handle specific errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error during registration',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate token
          // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id);

    // Save refresh token to database
    await Token.create({
      userId: user._id,
      token: refreshToken,
      type: 'refresh',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

       // Set refresh token as HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified
      }
    });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};


// Add refresh token endpoint
exports.refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'No refresh token provided'
      });
    }

    // Find refresh token in database
    const tokenDoc = await Token.findOne({
      token: refreshToken,
      type: 'refresh',
      used: false,
      expiresAt: { $gt: new Date() }
    });

    if (!tokenDoc) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token'
      });
    }

    // Generate new access token
    const { accessToken } = generateTokens(tokenDoc.userId);

    res.json({
      success: true,
      accessToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Add logout function
exports.logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      // Delete refresh token from database
      await Token.deleteOne({
        token: refreshToken,
        type: 'refresh'
      });

      // Clear refresh token cookie
      res.clearCookie('refreshToken');
    }

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};



// @desc    Google OAuth
// @route   POST /api/auth/google
// @access  Public
exports.googleAuth = async (req, res) => {
  try {
    const { code } = req.body;
    const result = await SocialAuthService.googleAuth(code);
    res.json(result);
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Facebook OAuth
// @route   POST /api/auth/facebook
// @access  Public
exports.facebookAuth = async (req, res) => {
  try {
    const { code } = req.body;
    const result = await SocialAuthService.facebookAuth(code);
    res.json(result);
  } catch (error) {
    console.error('Facebook auth error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    GitHub OAuth
// @route   POST /api/auth/github
// @access  Public
exports.githubAuth = async (req, res) => {
  try {
    const { code } = req.body;
    const result = await SocialAuthService.githubAuth(code);
    res.json(result);
  } catch (error) {
    console.error('GitHub auth error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Disconnect social account
// @route   DELETE /api/auth/social/:provider
// @access  Private
exports.disconnectSocial = async (req, res) => {
  try {
    const { provider } = req.params;
    const result = await SocialAuthService.disconnectSocialAccount(req.user.id, provider);
    res.json(result);
  } catch (error) {
    console.error('Disconnect social error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get connected social accounts
// @route   GET /api/auth/social/accounts
// @access  Private
exports.getSocialAccounts = async (req, res) => {
  try {
    const accounts = await SocialAuthService.getConnectedAccounts(req.user.id);
    res.json({
      success: true,
      accounts
    });
  } catch (error) {
    console.error('Get social accounts error:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};