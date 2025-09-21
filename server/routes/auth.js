const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const emailService = require('../services/emailService');

const router = express.Router();

// Validation middleware
const validateSignup = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
];

const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '24h' });
};

// POST /api/auth/signup
router.post('/signup', validateSignup, async (req, res) => {
  try {
    console.log('📝 Signup attempt received:', req.body);
    
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, password } = req.body;
    console.log('👤 Creating user with:', { name, email });

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('⚠️ User already exists:', existingUser.email);
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password
    });

    console.log('💾 Saving user to database...');
    await user.save();
    console.log('✅ User saved successfully:', { id: user._id, email: user.email });

    // Generate JWT token
    const token = generateToken(user._id);

    // Send welcome email
    try {
      await emailService.sendWelcomeEmail(email, name);
    } catch (emailError) {
      console.error('Welcome email failed:', emailError);
      // Don't fail the signup if email fails
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Signup error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during signup',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/auth/login
router.post('/login', validateLogin, async (req, res) => {
  try {
    console.log('🔐 LOGIN DEBUG: Raw request body:', req.body);
    
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ LOGIN DEBUG: Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;
    console.log('📥 LOGIN DEBUG: Email after validation:', email);
    console.log('🔐 LOGIN DEBUG: Password provided (length):', password ? password.length : 0);

    // Log what we're actually searching for after normalization
    console.log('🔍 LOGIN DEBUG: Looking for user with email (normalized):', email);
    
    // Find user by email
    const user = await User.findOne({ email });
    console.log('📊 LOGIN DEBUG: Database query result:', user ? 'User found' : 'User not found');
    
    if (!user) {
      console.log('❌ LOGIN DEBUG: User not found with email:', email);
      // Let's also check if there are any users in the database at all
      const allUsers = await User.find({}, 'email name');
      console.log('📋 LOGIN DEBUG: All users in database:', allUsers);
      
      // Let's also try a case-insensitive search
      const caseInsensitiveUser = await User.findOne({ 
        email: { $regex: new RegExp(`^${email}$`, 'i') } 
      });
      console.log('🔄 LOGIN DEBUG: Case-insensitive search result:', caseInsensitiveUser ? 'User found' : 'User not found');
      
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('User found:', { id: user._id, name: user.name, email: user.email });

    // Check password
    const isPasswordCorrect = await user.comparePassword(password);
    console.log('Password check result:', isPasswordCorrect);
    
    if (!isPasswordCorrect) {
      console.log('Password incorrect for user:', email);
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = generateToken(user._id);
    console.log('Login successful for user:', email);

    // Send login confirmation email
    try {
      await emailService.sendLoginConfirmation(email, user.name);
    } catch (emailError) {
      console.error('Login confirmation email failed:', emailError);
      // Don't fail the login if email fails
    }

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        fromLocation: user.fromLocation,
        toLocation: user.toLocation,
        digitalIdCreated: user.digitalIdCreated
      }
    });

  } catch (error) {
    console.error('Login error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Password reset request endpoint
router.post('/reset-password-request', async (req, res) => {
  try {
    const { email } = req.body;
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'No account found with this email address'
      });
    }

    // In a real application, you would generate a reset token and send it via email
    // For now, we'll just log a message that they should check their email
    console.log(`Password reset requested for user: ${email}`);
    console.log('In a production environment, a password reset link would be sent to this email address');
    
    res.json({
      success: true,
      message: 'If an account exists with this email, a password reset link has been sent'
    });
  } catch (error) {
    console.error('Password reset request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password reset request'
    });
  }
});

// Password reset endpoint
router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    
    // Validate new password
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request'
      });
    }
    
    // Update password (this will be automatically hashed by the pre-save hook)
    user.password = newPassword;
    await user.save();
    
    console.log(`Password successfully reset for user: ${email}`);
    
    res.json({
      success: true,
      message: 'Password successfully reset. You can now log in with your new password.'
    });
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password reset'
    });
  }
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
    req.userId = decoded.userId;
    next();
  });
};

// GET /api/auth/me - Get current user info
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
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
        age: user.age,
        fromLocation: user.fromLocation,
        toLocation: user.toLocation,
        digitalIdCreated: user.digitalIdCreated
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;