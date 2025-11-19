const express = require('express');
const User = require('../models/User');
const { apiKeyAuth } = require('../middleware/auth');

const router = express.Router();

// Gunakan API Key auth untuk semua routes
router.use(apiKeyAuth);

// Register user
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role, fullName } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });
    
    if (existingUser) {
      return res.status(400).json({
        error: 'User with this email or username already exists'
      });
    }
    
    // Create new user
    const user = new User({
      username,
      email,
      password, // Note: In production, hash this password!
      role,
      profile: { fullName }
    });
    
    await user.save();
    
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        fullName: user.profile.fullName
      }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Login user (simplified - without JWT for now)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await User.findOne({ username });
    
    if (!user || user.password !== password) {
      return res.status(401).json({
        error: 'Invalid credentials'
      });
    }
    
    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        fullName: user.profile.fullName
      }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all users (for testing)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 }); // Exclude password
    res.json(users);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;