const bcrypt = require('bcryptjs');
const db = require('../db/connection');
const { hashIdentityNumber, encryptIdentityNumber } = require('./identityService');

// A new session ID on sign-in prevents session fixation
function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      req.session.user = user;
      resolve();
    });
  });
}

// RECORD ANALYTICS EVENT
function recordAnalyticsEvent(userId, eventType) {
  try {
    db.prepare(`
      INSERT INTO analytics_events
      (user_id, event_type, event_data)
      VALUES (?, ?, ?)
    `).run(
      userId,
      eventType,
      JSON.stringify({})
    );
  } catch (error) {
    // Analytics failure should not interrupt authentication
    console.error('Could not record analytics event:', error);
  }
}

function registerUser({ first_name, last_name, identity_number, email, password }) {
  const normalizedFirstName = first_name.trim();
  const normalizedLastName = last_name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const identityHash = hashIdentityNumber(identity_number);

  const existingUser = db.prepare(
    'SELECT id FROM users WHERE email = ?'
  ).get(normalizedEmail);

  if (existingUser) return null;

  const passwordHash = bcrypt.hashSync(password, 10);

  const insertUser = db.transaction(() => {
    const identityRecord = db.prepare(`
      SELECT id
      FROM demo_identity_records
      WHERE first_name = ? COLLATE NOCASE
        AND last_name = ? COLLATE NOCASE
        AND identity_number_hash = ?
        AND used_by_user_id IS NULL
    `).get(
      normalizedFirstName,
      normalizedLastName,
      identityHash
    );

    if (!identityRecord) {
      const error = new Error('Identity verification failed.');
      error.status = 403;
      throw error;
    }

    const fullName =
      `${normalizedFirstName} ${normalizedLastName}`;

    const result = db.prepare(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (?, ?, ?, 'user')
    `).run(
      fullName,
      normalizedEmail,
      passwordHash
    );

    const updateIdentity = db.prepare(`
      UPDATE demo_identity_records
      SET used_by_user_id = ?,
          used_at = CURRENT_TIMESTAMP,
          identity_number_encrypted = ?
      WHERE id = ?
        AND used_by_user_id IS NULL
    `).run(
      result.lastInsertRowid,
      encryptIdentityNumber(identity_number),
      identityRecord.id
    );

    if (updateIdentity.changes !== 1) {
      throw new Error('Identity record could not be reserved.');
    }

    return {
      id: result.lastInsertRowid,
      name: fullName,
      email: normalizedEmail,
      role: 'user'
    };
  });

  return insertUser();
}

function authenticateUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = db.prepare(
    'SELECT * FROM users WHERE email = ?'
  ).get(normalizedEmail);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

module.exports = { registerUser, authenticateUser, startSession, recordAnalyticsEvent };
