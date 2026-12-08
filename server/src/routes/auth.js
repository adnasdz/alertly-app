
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db/connection');

const router = express.Router();

// USER REGISTRATION
router.post('/register', (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        error: 'Name, email and password are required.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: 'Password must contain at least 8 characters.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = db.prepare(
      'SELECT id FROM users WHERE email = ?'
    ).get(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({
        error: 'Email is already registered.'
      });
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const result = db.prepare(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (?, ?, ?, 'user')
    `).run(name.trim(), normalizedEmail, passwordHash);

    const user = {
      id: result.lastInsertRowid,
      name: name.trim(),
      email: normalizedEmail,
      role: 'user'
    };

    req.session.user = user;

    return res.status(201).json({
      message: 'Registration successful.',
      user
    });
  } catch (error) {
    console.error('Registration error:', error);

    return res.status(500).json({
      error: 'Registration failed.'
    });
  }
});

// USER LOGIN
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = db.prepare(
      'SELECT * FROM users WHERE email = ?'
    ).get(normalizedEmail);

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({
        error: 'Invalid email or password.'
      });
    }

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    return res.json({
      message: 'Login successful.',
      user: req.session.user
    });
  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      error: 'Login failed.'
    });
  }
});

// USER LOGOUT
router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        error: 'Logout failed.'
      });
    }

    res.clearCookie('connect.sid');

    return res.json({
      message: 'Logout successful.'
    });
  });
});

// GET CURRENT USER
router.get('/me', (req, res) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      error: 'User is not logged in.'
    });
  }

  return res.json({
    user: req.session.user
  });
});

module.exports = router;
