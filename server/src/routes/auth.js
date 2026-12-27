const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db/connection');
const { isProduction } = require('../config/env');
const rateLimit = require('../middleware/rateLimit');
const { requireAuth } = require('../middleware/auth');
const { deleteUserSessions } = require('../middleware/sessionStore');
const { isEmailConfigured, sendWelcomeEmail, sendPasswordResetEmail } = require('../services/emailService');
const { hashIdentityNumber, encryptIdentityNumber } = require('../services/identityService');
const { createReset, resetPassword } = require('../services/passwordResetService');
const support = require('../services/supportService');

const router = express.Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_NAME_LENGTH = 60;
// bcrypt ignores everything after 72 bytes
const MAX_PASSWORD_BYTES = 72;
const FIFTEEN_MINUTES = 15 * 60 * 1000;

const loginLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 10,
  failuresOnly: true,
  getKey: (req) => `${req.ip}:${String(req.body.email).trim().toLowerCase().slice(0, MAX_EMAIL_LENGTH)}`,
  message: 'Too many failed sign-in attempts. Please try again in 15 minutes.'
});

const loginAddressLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 100,
  failuresOnly: true,
  message: 'Too many failed sign-in attempts. Please try again in 15 minutes.'
});

const registerLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 20,
  message: 'Too many registration attempts. Please try again in 15 minutes.'
});

const deleteLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 10,
  failuresOnly: true,
  message: 'Too many attempts. Please try again in 15 minutes.'
});

// Counted per email across all addresses, so nobody can keep requesting codes to guess one
const resetRequestLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 3,
  getKey: (req) => String(req.body.email).trim().toLowerCase().slice(0, MAX_EMAIL_LENGTH),
  message: 'Too many reset codes requested. Please try again in 15 minutes.'
});

const resetAddressLimit = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 20,
  message: 'Too many reset attempts. Please try again in 15 minutes.'
});

function getPasswordError(password) {
  if (password.length < 8) return 'Password must contain at least 8 characters.';
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) return 'Password is too long.';
  return null;
}

function isValidEmail(email) {
  return email.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(email);
}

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

// USER REGISTRATION WITH IDENTITY VERIFICATION
router.post('/register', registerLimit, async (req, res) => {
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

    const passwordError = getPasswordError(password);
    if (passwordError) return res.status(400).json({ error: passwordError });

    if (first_name.trim().length > MAX_NAME_LENGTH || last_name.trim().length > MAX_NAME_LENGTH) {
      return res.status(400).json({
        error: `Names can contain at most ${MAX_NAME_LENGTH} characters.`
      });
    }

    if (!isValidEmail(email.trim())) {
      return res.status(400).json({
        error: 'Enter a valid email address.'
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

    const user = registerUser();

    await startSession(req, user);

    // Record successful registration
    recordAnalyticsEvent(user.id, 'user_register');
    // Send welcome email without interrupting registration
    sendWelcomeEmail(user).catch((error) => {
      console.error('Welcome email failed:', error.message);
    });

    return res.status(201).json({
      message: 'Registration and identity verification successful.',
      user
    });

  } catch (error) {
    if (error.status === 403) {
      return res.status(403).json({
        error: 'Identity verification failed. Check your name and identity number. Each number works once.'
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
router.post('/login', loginAddressLimit, loginLimit, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: 'Email and password are required.'
      });
    }

    if (!isValidEmail(email.trim())) {
      return res.status(400).json({
        error: 'Enter a valid email address.'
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

    await startSession(req, {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    });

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

// REQUEST A PASSWORD RESET CODE
router.post('/password-reset/request', resetAddressLimit, resetRequestLimit, (req, res) => {
  const { email } = req.body;

  if (typeof email !== 'string' || !isValidEmail(email.trim())) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }

  if (isProduction && !isEmailConfigured()) {
    return res.status(503).json({ error: 'Password reset is not available right now.' });
  }

  try {
    const reset = createReset(email.trim().toLowerCase());

    if (reset && isEmailConfigured()) {
      sendPasswordResetEmail(reset.user, reset.code).catch((error) => {
        console.error('Password reset email failed:', error.message);
      });
    } else if (reset) {
      console.log(`Emails are off. Password reset code for ${reset.user.email}: ${reset.code}`);
    }

    // The same answer for unknown emails, so this form does not reveal who has an account
    return res.json({ message: 'If this email has an account, a reset code was sent.' });
  } catch (error) {
    console.error('Password reset request error:', error);
    return res.status(500).json({ error: 'Could not send a reset code.' });
  }
});

// SET A NEW PASSWORD WITH THE CODE
router.post('/password-reset/confirm', resetAddressLimit, async (req, res) => {
  const { email, code, password } = req.body;

  if (typeof email !== 'string' || typeof code !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email, code and new password are required.' });
  }

  const passwordError = getPasswordError(password);
  if (passwordError) return res.status(400).json({ error: passwordError });

  try {
    const user = resetPassword(email.trim().toLowerCase(), code.trim(), password);

    if (!user) {
      return res.status(400).json({ error: 'The code is wrong or has expired. Check it or request a new one.' });
    }

    await startSession(req, user);
    recordAnalyticsEvent(user.id, 'user_login');

    return res.json({ message: 'Password changed.', user });
  } catch (error) {
    console.error('Password reset error:', error);
    return res.status(500).json({ error: 'Could not change the password.' });
  }
});

// USER LOGOUT
router.post('/logout', (req, res) => {

  // Save user information before destroying session
  const userId = req.session?.user?.id;

  // Record logout only for authenticated users
  if (userId) {
    recordAnalyticsEvent(userId, 'user_logout');
    support.endUserConversations(userId);
    support.markOperatorOffline(userId);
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

// DELETE OWN ACCOUNT AND EVERYTHING STORED WITH IT
router.delete('/account', requireAuth, deleteLimit, (req, res) => {
  const { id, role } = req.session.user;
  const { password } = req.body;

  if (role === 'admin') {
    return res.status(403).json({
      error: 'Administrator accounts cannot be deleted here.'
    });
  }

  try {
    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(id);

    if (typeof password !== 'string' || !user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(400).json({ error: 'The password is not correct.' });
    }

    db.transaction(() => {
      db.prepare('DELETE FROM support_conversations WHERE user_id = ?').run(id);
      db.prepare('DELETE FROM analytics_events WHERE user_id = ?').run(id);
      db.prepare(`
        UPDATE demo_identity_records
        SET used_at = NULL, identity_number_encrypted = NULL
        WHERE used_by_user_id = ?
      `).run(id);
      db.prepare('DELETE FROM users WHERE id = ?').run(id);
      deleteUserSessions(id);
    })();

    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      res.json({ message: 'Your account and its data were deleted.' });
    });
  } catch (error) {
    console.error('Account deletion error:', error);
    res.status(500).json({ error: 'Could not delete the account.' });
  }
});

// GET CURRENT USER
router.get('/me', requireAuth, (req, res) => {
  return res.json({
    user: req.session.user
  });
});

module.exports = router;
