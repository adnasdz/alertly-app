const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db/connection');
const { isProduction } = require('../config/env');
const rateLimit = require('../middleware/rateLimit');
const { requireAuth } = require('../middleware/auth');
const { deleteUserSessions } = require('../middleware/sessionStore');
const { isEmailConfigured, sendWelcomeEmail, sendPasswordResetEmail } = require('../services/emailService');
const { MAX_EMAIL_LENGTH, getPasswordError, isValidEmail, getRegistrationError, getLoginError } = require('../services/authValidation');
const { registerUser, authenticateUser, startSession, recordAnalyticsEvent } = require('../services/authService');
const { createReset, resetPassword } = require('../services/passwordResetService');
const support = require('../services/supportService');

const router = express.Router();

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

// USER REGISTRATION WITH IDENTITY VERIFICATION
router.post('/register', registerLimit, async (req, res) => {
  try {
    const error = getRegistrationError(req.body);
    if (error) return res.status(400).json({ error });

    const user = registerUser(req.body);
    if (!user) {
      return res.status(409).json({
        error: 'Email is already registered.'
      });
    }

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
    const error = getLoginError(req.body);
    if (error) return res.status(400).json({ error });

    const user = authenticateUser(req.body.email, req.body.password);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password.'
      });
    }

    await startSession(req, user);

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
