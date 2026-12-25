
const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../db/connection');
const { sendWelcomeEmail } = require('../services/emailService')

const router = express.Router();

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

// HASH IDENTITY NUMBER
function hashIdentityNumber(identityNumber) {
  return crypto
    .createHash('sha256')
    .update(identityNumber.trim().toUpperCase())
    .digest('hex');
}

// USER REGISTRATION WITH IDENTITY VERIFICATION
router.post('/register', (req, res) => {
  try {
    const {
      first_name,
      last_name,
      identity_number,
      email,
      password
    } = req.body;

    if (
      typeof first_name !== 'string' ||
      typeof last_name !== 'string' ||
      typeof identity_number !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !first_name.trim() ||
      !last_name.trim() ||
      !identity_number.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: 'First name, last name, identity number, email and password are required.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: 'Password must contain at least 8 characters.'
      });
    }

    const normalizedFirstName = first_name.trim();
    const normalizedLastName = last_name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const identityHash = hashIdentityNumber(identity_number);

    const existingUser = db.prepare(
      'SELECT id FROM users WHERE email = ?'
    ).get(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({
        error: 'Email is already registered.'
      });
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const registerUser = db.transaction(() => {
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
            used_at = CURRENT_TIMESTAMP
        WHERE id = ?
          AND used_by_user_id IS NULL
      `).run(result.lastInsertRowid, identityRecord.id);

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

    const user = registerUser();

    req.session.user = user;

    // Record successful registration
    recordAnalyticsEvent(user.id, 'user_register');
    // Send welcome email without interrupting registration
sendWelcomeEmail(user).catch((error) => {
  console.error('Welcome email failed:', error.message)
})

    return res.status(201).json({
      message: 'Registration and identity verification successful.',
      user
    });

  } catch (error) {
    if (error.status === 403) {
      return res.status(403).json({
        error: 'Identity verification failed. Check your details or use an unused demo identity.'
      });
    }

    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({
        error: 'Email is already registered or identity record is already used.'
      });
    }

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

    // Record successful login
    recordAnalyticsEvent(user.id, 'user_login');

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

  // Save user information before destroying session
  const userId = req.session?.user?.id;

  // Record logout only for authenticated users
  if (userId) {
    recordAnalyticsEvent(userId, 'user_logout');
  }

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
