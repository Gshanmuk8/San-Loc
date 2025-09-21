const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

const router = express.Router();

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

// Validation middleware for profile update
const validateProfile = [
  body('age')
    .isInt({ min: 1, max: 120 })
    .withMessage('Age must be between 1 and 120'),
  body('fromLocation')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('From location must be between 2 and 100 characters'),
  body('toLocation')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('To location must be between 2 and 100 characters')
];

// POST /api/profile/update
router.post('/update', authenticateToken, validateProfile, async (req, res) => {
  try {
    console.log('Profile update request received:', req.body);
    console.log('User ID:', req.userId);
    
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { age, fromLocation, toLocation } = req.body;

    // Find and update user
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        age,
        fromLocation,
        toLocation,
        digitalIdCreated: true
      },
      { new: true }
    );

    console.log('Updated user:', user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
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
    console.error('Profile update error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during profile update'
    });
  }
});

// GET /api/profile/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    // Set no-cache headers to prevent stale data
    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    });
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('Sending fresh user data:', {
      id: user._id,
      name: user.name,
      email: user.email,
      age: user.age,
      fromLocation: user.fromLocation,
      toLocation: user.toLocation,
      digitalIdCreated: user.digitalIdCreated
    });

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
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;