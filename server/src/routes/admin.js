const express = require('express');
const db = require('../db/connection');
const { requireAdmin } = require('../middleware/auth');
const { getIdentityNumber } = require('../services/identityService');
const multer = require('multer');
const path = require('path');

// The extension comes from this list, never from the uploaded file name
const PHOTO_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${PHOTO_EXTENSIONS[file.mimetype]}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (!PHOTO_EXTENSIONS[file.mimetype]) {
      return cb(Object.assign(new Error('Use a JPG, PNG, WebP or GIF image.'), { status: 400 }));
    }
    cb(null, true);
  },
});

const router = express.Router();

router.use(requireAdmin);

// Columns an admin can write. The names match the object from normalizeProfile.
const PROFILE_COLUMNS = [
  'name', 'age', 'latitude', 'longitude',
  'first_name', 'last_name', 'height_cm', 'weight_kg', 'location',
  'modus_operandi', 'last_recorded_incident_date', 'avatar',
  'warning_category', 'risk_level', 'alert_status'
];

// Fields shown in the change history
const TRACKED_FIELDS = [
  'first_name', 'last_name', 'age', 'height_cm', 'weight_kg', 'location',
  'latitude', 'longitude', 'modus_operandi', 'last_recorded_incident_date',
  'avatar', 'warning_category', 'risk_level', 'alert_status'
];

function recordProfileChange(req, profile, action, changes = []) {
  db.prepare(`
    INSERT INTO profile_changes
    (profile_id, profile_code, admin_id, admin_name, action, changes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    profile.id,
    profile.profile_code,
    req.session.user.id,
    req.session.user.name,
    action,
    JSON.stringify(changes)
  );
}

function findChanges(before, after) {
  return TRACKED_FIELDS
    .filter((field) => (before[field] ?? '') !== (after[field] ?? ''))
    .map((field) => ({ field, from: before[field], to: after[field] }));
}

// Everything a profile needs before users can see it
function getMissingPublicationFields(profile) {
  const isBlank = (value) => value === null || value === undefined || !String(value).trim();

  return [
    ['first name', profile.first_name],
    ['last name', profile.last_name],
    ['location', profile.location],
    ['latitude', profile.latitude],
    ['longitude', profile.longitude]
  ].filter(([, value]) => isBlank(value)).map(([label]) => label);
}

function validationError(message) {
  return Object.assign(new Error(message), { status: 400 });
}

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
    throw validationError(`${field} must be a valid number.`);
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
    modus_operandi: getValue(body, 'modusOperandi', 'modus_operandi') ?? null,
    avatar: body.avatar ?? null,
    latitude: toNumber(latitudeValue, 'latitude'),
    longitude: toNumber(longitudeValue, 'longitude'),
    location: String(body.location ?? '').trim() || null,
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
    throw validationError('Profile name is required.');
  }

  if (profile.age !== null && profile.age < 0) {
    throw validationError('Age cannot be negative.');
  }

  if (profile.height_cm !== null && profile.height_cm <= 0) {
    throw validationError('Height must be greater than zero.');
  }

  if (profile.weight_kg !== null && profile.weight_kg <= 0) {
    throw validationError('Weight must be greater than zero.');
  }

  if (profile.latitude !== null &&
      (profile.latitude < -90 || profile.latitude > 90)) {
    throw validationError('Latitude must be between -90 and 90.');
  }

  if (profile.longitude !== null &&
      (profile.longitude < -180 || profile.longitude > 180)) {
    throw validationError('Longitude must be between -180 and 180.');
  }

  if (profile.risk_level &&
      !['low', 'medium', 'high'].includes(profile.risk_level)) {
    throw validationError('Risk level must be low, medium, or high.');
  }

  if (
    profile.last_recorded_incident_date &&
    !/^\d{4}-\d{2}-\d{2}$/.test(profile.last_recorded_incident_date)
  ) {
    throw validationError('Incident date must use YYYY-MM-DD format.');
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

router.get('/users/:id/identity', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ identity_number: getIdentityNumber(req.params.id) });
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
      INSERT INTO demo_profiles (${PROFILE_COLUMNS.join(', ')})
      VALUES (${PROFILE_COLUMNS.map((column) => `@${column}`).join(', ')})
    `).run(profile);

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

    recordProfileChange(req, createdProfile, 'created');

    res.status(201).json({
      message: 'Fictional demo profile created successfully.',
      profile: createdProfile
    });
  } catch (error) {
    if (error.status === 400) return res.status(400).json({ error: error.message });

    console.error('Error creating profile:', error);
    res.status(500).json({ error: 'Could not create profile.' });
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
    const missing = existing.published ? getMissingPublicationFields(profile) : [];

    if (missing.length > 0) {
      return res.status(400).json({
        error: `A published profile needs: ${missing.join(', ')}. Fill them in or unpublish the profile first.`
      });
    }

    db.prepare(`
      UPDATE demo_profiles
      SET ${PROFILE_COLUMNS.map((column) => `${column} = @${column}`).join(', ')}
      WHERE id = @id
    `).run({ ...profile, id: profileId });

    const updatedProfile = db.prepare(
      'SELECT * FROM demo_profiles WHERE id = ?'
    ).get(profileId);

    const changes = findChanges(existing, updatedProfile);
    if (changes.length > 0) recordProfileChange(req, updatedProfile, 'updated', changes);

    res.json({
      message: 'Demo profile updated successfully.',
      profile: updatedProfile
    });
  } catch (error) {
    if (error.status === 400) return res.status(400).json({ error: error.message });

    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Could not update profile.' });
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
      const missing = getMissingPublicationFields(profile);

      if (missing.length > 0) {
        return res.status(400).json({
          error: `Before publishing, this profile needs: ${missing.join(', ')}.`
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

    if (Boolean(profile.published) !== published) {
      recordProfileChange(req, updatedProfile, published ? 'published' : 'unpublished');
    }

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

// GET PROFILE CHANGE HISTORY
router.get('/profiles/:id/history', (req, res) => {
  const history = db.prepare(`
    SELECT id, admin_name, action, changes, created_at
    FROM profile_changes
    WHERE profile_id = ?
    ORDER BY id DESC
    LIMIT 50
  `).all(req.params.id);

  res.json({
    history: history.map((entry) => ({ ...entry, changes: JSON.parse(entry.changes) }))
  });
});

// DELETE PROFILE
router.delete('/profiles/:id', (req, res) => {
  try {
    const profileId = Number(req.params.id);

    if (!Number.isInteger(profileId) || profileId <= 0) {
      return res.status(400).json({ error: 'Invalid profile ID.' });
    }

    const profile = db.prepare(
      'SELECT * FROM demo_profiles WHERE id = ?'
    ).get(profileId);

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    db.prepare('DELETE FROM demo_profiles WHERE id = ?').run(profileId);
    recordProfileChange(req, profile, 'deleted');

    res.json({ message: 'Demo profile deleted successfully.' });
  } catch (error) {
    console.error('Error deleting profile:', error);
    res.status(500).json({ error: 'Could not delete profile.' });
  }
});

module.exports = router;
