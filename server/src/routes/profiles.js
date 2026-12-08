
const express = require('express');
const db = require('../db/connection');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET ALL PROFILES
router.get('/', requireAuth, (req, res) => {
  try {
    const profiles = db.prepare(`
      SELECT * FROM demo_profiles
      ORDER BY id DESC
    `).all();

    res.json({
      count: profiles.length,
      profiles
    });
  } catch (error) {
    console.error('Error fetching profiles:', error);

    res.status(500).json({
      error: 'Could not fetch profiles.'
    });
  }
});

// GET PROFILE BY ID
router.get('/:id', requireAuth, (req, res) => {
  try {
    const profile = db.prepare(
      'SELECT * FROM demo_profiles WHERE id = ?'
    ).get(req.params.id);

    if (!profile) {
      return res.status(404).json({
        error: 'Profile not found.'
      });
    }

    res.json({ profile });
  } catch (error) {
    console.error('Error fetching profile:', error);

    res.status(500).json({
      error: 'Could not fetch profile.'
    });
  }
});

module.exports = router;
