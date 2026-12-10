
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

// GET ALL DEMO PROFILES (ADMIN)
router.get('/profiles', (req, res) => {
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

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        error: 'Profile name is required.'
      });
    }

    const numericValues = { age, latitude, longitude };

    for (const [field, value] of Object.entries(numericValues)) {
      if (value !== undefined && value !== null && value !== '') {
        if (!Number.isFinite(Number(value))) {
          return res.status(400).json({
            error: `${field} must be a valid number.`
          });
        }
      }
    }

    if (age !== undefined && age !== null && age !== '') {
      if (Number(age) < 0) {
        return res.status(400).json({
          error: 'Age cannot be negative.'
        });
      }
    }

    if (latitude !== undefined && latitude !== null && latitude !== '') {
      if (Number(latitude) < -90 || Number(latitude) > 90) {
        return res.status(400).json({
          error: 'Latitude must be between -90 and 90.'
        });
      }
    }

    if (longitude !== undefined && longitude !== null && longitude !== '') {
      if (Number(longitude) < -180 || Number(longitude) > 180) {
        return res.status(400).json({
          error: 'Longitude must be between -180 and 180.'
        });
      }
    }

    const result = db.prepare(`
      INSERT INTO demo_profiles
      (name, age, bio, image_url, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      name.trim(),
      age === undefined || age === '' ? null : age ?? null,
      bio ?? null,
      image_url ?? null,
      latitude === undefined || latitude === '' ? null : latitude ?? null,
      longitude === undefined || longitude === '' ? null : longitude ?? null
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

// UPDATE DEMO PROFILE
router.put('/profiles/:id', (req, res) => {
  try {
    const profileId = Number(req.params.id);

    if (!Number.isInteger(profileId) || profileId <= 0) {
      return res.status(400).json({
        error: 'Invalid profile ID.'
      });
    }

    const {
      name,
      age,
      bio,
      image_url,
      latitude,
      longitude
    } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        error: 'Profile name is required.'
      });
    }

    const numericValues = { age, latitude, longitude };

    for (const [field, value] of Object.entries(numericValues)) {
      if (value !== undefined && value !== null && value !== '') {
        if (!Number.isFinite(Number(value))) {
          return res.status(400).json({
            error: `${field} must be a valid number.`
          });
        }
      }
    }

    if (age !== undefined && age !== null && age !== '') {
      if (Number(age) < 0) {
        return res.status(400).json({
          error: 'Age cannot be negative.'
        });
      }
    }

    if (latitude !== undefined && latitude !== null && latitude !== '') {
      if (Number(latitude) < -90 || Number(latitude) > 90) {
        return res.status(400).json({
          error: 'Latitude must be between -90 and 90.'
        });
      }
    }

    if (longitude !== undefined && longitude !== null && longitude !== '') {
      if (Number(longitude) < -180 || Number(longitude) > 180) {
        return res.status(400).json({
          error: 'Longitude must be between -180 and 180.'
        });
      }
    }

    const existingProfile = db.prepare(
      'SELECT id FROM demo_profiles WHERE id = ?'
    ).get(profileId);

    if (!existingProfile) {
      return res.status(404).json({
        error: 'Profile not found.'
      });
    }

    db.prepare(`
      UPDATE demo_profiles
      SET name = ?,
          age = ?,
          bio = ?,
          image_url = ?,
          latitude = ?,
          longitude = ?
      WHERE id = ?
    `).run(
      name.trim(),
      age === undefined || age === '' ? null : age ?? null,
      bio ?? null,
      image_url ?? null,
      latitude === undefined || latitude === '' ? null : latitude ?? null,
      longitude === undefined || longitude === '' ? null : longitude ?? null,
      profileId
    );

    const updatedProfile = db.prepare(
      'SELECT * FROM demo_profiles WHERE id = ?'
    ).get(profileId);

    res.json({
      message: 'Demo profile updated successfully.',
      profile: updatedProfile
    });
  } catch (error) {
    console.error('Error updating profile:', error);

    res.status(500).json({
      error: 'Could not update profile.'
    });
  }
});

// DELETE DEMO PROFILE
router.delete('/profiles/:id', (req, res) => {
  try {
    const profileId = Number(req.params.id);

    if (!Number.isInteger(profileId) || profileId <= 0) {
      return res.status(400).json({
        error: 'Invalid profile ID.'
      });
    }

    const result = db.prepare(
      'DELETE FROM demo_profiles WHERE id = ?'
    ).run(profileId);

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Profile not found.'
      });
    }

    res.json({
      message: 'Demo profile deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting profile:', error);

    res.status(500).json({
      error: 'Could not delete profile.'
    });
  }
});

module.exports = router;
