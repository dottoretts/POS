const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Hardcoded admin credentials
const ADMIN_CREDENTIALS = {
  username: 'dottore@admin',
  password: 'Ammar@Admin'
};

// Login route
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Check against hardcoded credentials
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      return res.json({
        success: true,
        message: 'Login successful',
        user: {
          username: ADMIN_CREDENTIALS.username
        }
      });
    }

    res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Check auth status
router.get('/check', (req, res) => {
  res.json({ authenticated: true });
});

module.exports = router;