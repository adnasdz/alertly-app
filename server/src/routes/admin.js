
const express = require('express');
const db = require('../db/connection');
const { requireAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed.'));
    }
    cb(null, true);
  },
});

const router = express.Router();

router.use(requireAdmin);

// Helpers for accepting both camelCase and snake_case fields
function getValue(body, ...keys) {
  for (const key of keys) {
    if (body[key] !== undefined) return body[key];
  }
  return undefined;
}

function toNumber(value, field) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw new Error(`${field} must be a valid number.`);
  }

  return number;
}

function normalizeProfile(body) {
  const coordinates = body.coordinates;

  const firstName = getValue(body, 'firstName', 'first_name');
  const lastName = getValue(body, 'lastName', 'last_name');

  const name = getValue(body, 'name') ||
    [firstName, lastName].filter(Boolean).join(' ');

  const latitudeValue = getValue(body, 'latitude') ??
    (Array.isArray(coordinates) ? coordinates[0] : undefined);

  const longitudeValue = getValue(body, 'longitude') ??
    (Array.isArray(coordinates) ? coordinates[1] : undefined);

  const profile = {
    name: typeof name === 'string' ? name.trim() : '',
    first_name: firstName ?? null,
    last_name: lastName ?? null,
    age: toNumber(body.age, 'age'),
    height_cm: toNumber(getValue(body, 'heightCm', 'height_cm'), 'heightCm'),
    weight_kg: toNumber(getValue(body, 'weightKg', 'weight_kg'), 'weightKg'),
    bio: getValue(body, 'bio', 'modusOperandi', 'modus_operandi') ?? null,
    modus_operandi: getValue(body, 'modusOperandi', 'modus_operandi', 'bio') ?? null,
    image_url: getValue(body, 'image_url', 'avatar') ?? null,
    avatar: getValue(body, 'avatar', 'image_url') ?? null,
    latitude: toNumber(latitudeValue, 'latitude'),
    longitude: toNumber(longitudeValue, 'longitude'),
    location: body.location ?? null,
    last_recorded_incident_date: getValue(
      body,
      'lastRecordedIncidentDate',
      'last_recorded_incident_date'
    ) ?? null,
    warning_category: getValue(body, 'warningCategory', 'warning_category') ?? null,
    risk_level: getValue(body, 'riskLevel', 'risk_level') ?? null,
    alert_status: getValue(body, 'alertStatus', 'alert_status') ?? null
  };

  if (!profile.name) {
    throw new Error('Profile name is required.');
  }

  if (profile.age !== null && profile.age < 0) {
    throw new Error('Age cannot be negative.');
  }

  if (profile.height_cm !== null && profile.height_cm <= 0) {
    throw new Error('Height must be greater than zero.');
  }

  if (profile.weight_kg !== null && profile.weight_kg <= 0) {
    throw new Error('Weight must be greater than zero.');
  }

  if (profile.latitude !== null &&
      (profile.latitude < -90 || profile.latitude > 90)) {
    throw new Error('Latitude must be between -90 and 90.');
  }

  if (profile.longitude !== null &&
      (profile.longitude < -180 || profile.longitude > 180)) {
    throw new Error('Longitude must be between -180 and 180.');
  }

  if (profile.risk_level &&
      !['low', 'medium', 'high'].includes(profile.risk_level)) {
    throw new Error('Risk level must be low, medium, or high.');
  }

  if (
    profile.last_recorded_incident_date &&
    !/^\d{4}-\d{2}-\d{2}$/.test(profile.last_recorded_incident_date)
  ) {
    throw new Error('Incident date must use YYYY-MM-DD format.');
  }

  return profile;
}
// UPLOAD PROFILE PHOTO
router.post('/upload-photo', upload.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select a photo.' });
  }

  res.status(201).json({
    message: 'Photo uploaded successfully.',
    imageUrl: `/uploads/${req.file.filename}`,
  });
});

// GET ALL USERS
router.get('/users', (req, res) => {
  try {
    const users = db.prepare(`
      SELECT id, name, email, role, created_at
      FROM users
      ORDER BY id DESC
    `).all();

    res.json({ count: users.length, users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Could not fetch users.' });
  }
});

// GET ALL PROFILES (INCLUDING UNPUBLISHED)
router.get('/profiles', (req, res) => {
  try {
    const profiles = db.prepare(`
      SELECT * FROM demo_profiles
      ORDER BY id DESC
    `).all();

    res.json({ count: profiles.length, profiles });
  } catch (error) {
    console.error('Error fetching profiles:', error);
    res.status(500).json({ error: 'Could not fetch profiles.' });
  }
});

// CREATE PROFILE
router.post('/profiles', (req, res) => {
  try {
    const profile = normalizeProfile(req.body);

    const result = db.prepare(`
      INSERT INTO demo_profiles (
        name, age, bio, image_url, latitude, longitude,
        first_name, last_name, height_cm, weight_kg, location,
        modus_operandi, last_recorded_incident_date, avatar,
        warning_category, risk_level, alert_status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      profile.name,
      profile.age,
      profile.bio,
      profile.image_url,
      profile.latitude,
      profile.longitude,
      profile.first_name,
      profile.last_name,
      profile.height_cm,
      profile.weight_kg,
      profile.location,
      profile.modus_operandi,
      profile.last_recorded_incident_date,
      profile.avatar,
      profile.warning_category,
      profile.risk_level,
      profile.alert_status
    );

    const profileId = Number(result.lastInsertRowid);
    const profileCode = `ALT-${String(profileId).padStart(3, '0')}`;

    db.prepare(`
      UPDATE demo_profiles
      SET profile_code = ?
      WHERE id = ?
    `).run(profileCode, profileId);

    const createdProfile = db.prepare(
      'SELECT * FROM demo_profiles WHERE id = ?'
    ).get(profileId);

    res.status(201).json({
      message: 'Fictional demo profile created successfully.',
      profile: createdProfile
    });
  } catch (error) {
    console.error('Error creating profile:', error);

    const isValidationError =
      error.message.includes('required') ||
      error.message.includes('must') ||
      error.message.includes('cannot') ||
      error.message.includes('greater');

    res.status(isValidationError ? 400 : 500).json({
      error: isValidationError ? error.message : 'Could not create profile.'
    });
  }
});

// UPDATE PROFILE
router.put('/profiles/:id', (req, res) => {
  try {
    const profileId = Number(req.params.id);

    if (!Number.isInteger(profileId) || profileId <= 0) {
      return res.status(400).json({ error: 'Invalid profile ID.' });
    }

    const existing = db.prepare(
      'SELECT * FROM demo_profiles WHERE id = ?'
    ).get(profileId);

    if (!existing) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    const profile = normalizeProfile(req.body);

    db.prepare(`
      UPDATE demo_profiles
      SET name = ?,
          age = ?,
          bio = ?,
          image_url = ?,
          latitude = ?,
          longitude = ?,
          first_name = ?,
          last_name = ?,
          height_cm = ?,
          weight_kg = ?,
          location = ?,
          modus_operandi = ?,
          last_recorded_incident_date = ?,
          avatar = ?,
          warning_category = ?,
          risk_level = ?,
          alert_status = ?
      WHERE id = ?
    `).run(
      profile.name,
      profile.age,
      profile.bio,
      profile.image_url,
      profile.latitude,
      profile.longitude,
      profile.first_name,
      profile.last_name,
      profile.height_cm,
      profile.weight_kg,
      profile.location,
      profile.modus_operandi,
      profile.last_recorded_incident_date,
      profile.avatar,
      profile.warning_category,
      profile.risk_level,
      profile.alert_status,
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

    const isValidationError =
      error.message.includes('required') ||
      error.message.includes('must') ||
      error.message.includes('cannot') ||
      error.message.includes('greater');

    res.status(isValidationError ? 400 : 500).json({
      error: isValidationError ? error.message : 'Could not update profile.'
    });
  }
});

// PUBLISH OR UNPUBLISH PROFILE
router.patch('/profiles/:id/publish', (req, res) => {
  try {
    const profileId = Number(req.params.id);
    const { published } = req.body;

    if (!Number.isInteger(profileId) || profileId <= 0) {
      return res.status(400).json({ error: 'Invalid profile ID.' });
    }

    if (typeof published !== 'boolean') {
      return res.status(400).json({
        error: 'published must be true or false.'
      });
    }

    const profile = db.prepare(
      'SELECT * FROM demo_profiles WHERE id = ?'
    ).get(profileId);

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    if (published) {
      const hasCoordinates =
        profile.latitude !== null &&
        profile.latitude !== undefined &&
        profile.longitude !== null &&
        profile.longitude !== undefined;

      if (
        !profile.profile_code ||
        !profile.first_name ||
        !profile.last_name ||
        !hasCoordinates ||
        !profile.location
      ) {
        return res.status(400).json({
          error: 'Profile needs a public ID, first name, last name, coordinates, and location before publishing.'
        });
      }
    }

    db.prepare(`
      UPDATE demo_profiles
      SET published = ?
      WHERE id = ?
    `).run(published ? 1 : 0, profileId);

    const updatedProfile = db.prepare(
      'SELECT * FROM demo_profiles WHERE id = ?'
    ).get(profileId);

    res.json({
      message: published
        ? 'Demo profile published successfully.'
        : 'Demo profile unpublished successfully.',
      profile: updatedProfile
    });
  } catch (error) {
    console.error('Error changing profile publication:', error);
    res.status(500).json({
      error: 'Could not change profile publication status.'
    });
  }
});

// DELETE PROFILE
router.delete('/profiles/:id', (req, res) => {
  try {
    const profileId = Number(req.params.id);

    if (!Number.isInteger(profileId) || profileId <= 0) {
      return res.status(400).json({ error: 'Invalid profile ID.' });
    }

    const result = db.prepare(
      'DELETE FROM demo_profiles WHERE id = ?'
    ).run(profileId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    res.json({ message: 'Demo profile deleted successfully.' });
  } catch (error) {
    console.error('Error deleting profile:', error);
    res.status(500).json({ error: 'Could not delete profile.' });
  }
});

module.exports = router;
