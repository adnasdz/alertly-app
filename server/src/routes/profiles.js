
const express = require('express');
const db = require('../db/connection');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Convert database profile into Adna's frontend format
function formatProfile(profile) {
  return {
    id: profile.profile_code,
    firstName: profile.first_name,
    lastName: profile.last_name,
    age: profile.age,
    heightCm: profile.height_cm,
    weightKg: profile.weight_kg,
    coordinates:
      profile.latitude !== null && profile.longitude !== null
        ? [profile.latitude, profile.longitude]
        : null,
    location: profile.location,
    modusOperandi: profile.modus_operandi,
    lastRecordedIncidentDate: profile.last_recorded_incident_date,
    avatar: profile.avatar || profile.image_url
  };
}

// GET ALL PUBLISHED PROFILES
router.get('/', requireAuth, (req, res) => {
  try {
    const profiles = db.prepare(`
      SELECT *
      FROM demo_profiles
      WHERE published = 1
      ORDER BY id DESC
    `).all();

    res.json({
      count: profiles.length,
      profiles: profiles.map(formatProfile)
    });
  } catch (error) {
    console.error('Error fetching profiles:', error);

    res.status(500).json({
      error: 'Could not fetch profiles.'
    });
  }
});

// GET ONE PUBLISHED PROFILE BY PUBLIC ID
router.get('/:id', requireAuth, (req, res) => {
  try {
    const profile = db.prepare(`
      SELECT *
      FROM demo_profiles
      WHERE profile_code = ?
        AND published = 1
    `).get(req.params.id);

    if (!profile) {
      return res.status(404).json({
        error: 'Profile not found.'
      });
    }

    res.json({
      profile: formatProfile(profile)
    });
  } catch (error) {
    console.error('Error fetching profile:', error);

    res.status(500).json({
      error: 'Could not fetch profile.'
    });
  }
});

module.exports = router;
