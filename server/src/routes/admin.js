
const express = require('express');
const db = require('../db/connection');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// ALL ADMIN ROUTES REQUIRE ADMIN ACCESS
router.use(requireAdmin);

// GET ALL USERS
router.get('/users', (req, res) => {
  try {
    const users = db.prepare(`
      SELECT id, name, email, role, created_at
      FROM users
      ORDER BY id DESC
    `).all();

    res.json({
      count: users.length,
      users
    });
  } catch (error) {
    console.error('Error fetching users:', error);

    res.status(500).json({
      error: 'Could not fetch users.'
    });
  }
});

// ADD DEMO PROFILE
router.post('/profiles', (req, res) => {
  try {
    const {
      name,
      age,
      bio,
      image_url,
      latitude,
      longitude
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        error: 'Profile name is required.'
      });
    }

    const result = db.prepare(`
      INSERT INTO demo_profiles
      (name, age, bio, image_url, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      name.trim(),
      age ?? null,
      bio ?? null,
      image_url ?? null,
      latitude ?? null,
      longitude ?? null
    );

    const profile = db.prepare(
      'SELECT * FROM demo_profiles WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json({
      message: 'Demo profile created successfully.',
      profile
    });
  } catch (error) {
    console.error('Error creating profile:', error);

    res.status(500).json({
      error: 'Could not create profile.'
    });
  }
});

module.exports = router;
