const db = require('../db/connection');
const { normalizeProfile, getMissingPublicationFields } = require('../services/profileValidation');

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

// GET ALL PROFILES (INCLUDING UNPUBLISHED)
function listProfiles(req, res) {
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
}

// CREATE PROFILE
function createProfile(req, res) {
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
}

// UPDATE PROFILE
function updateProfile(req, res) {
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
}

// PUBLISH OR UNPUBLISH PROFILE
function publishProfile(req, res) {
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
}

// GET PROFILE CHANGE HISTORY
function getProfileHistory(req, res) {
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
}

// DELETE PROFILE
function deleteProfile(req, res) {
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
}

module.exports = { listProfiles, createProfile, updateProfile, publishProfile, getProfileHistory, deleteProfile };
