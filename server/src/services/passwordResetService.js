const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../db/connection');
const { deleteUserSessions } = require('../middleware/sessionStore');

const CODE_LIFETIME_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

// Returns the user and a new code, or null when no account uses this email
function createReset(email) {
  // Hashed before the lookup, so both cases take about the same time
  const code = String(crypto.randomInt(1_000_000)).padStart(6, '0');
  const codeHash = bcrypt.hashSync(code, 10);

  const user = db.prepare('SELECT id, name, email FROM users WHERE email = ?').get(email);
  if (!user) return null;

  db.prepare(`
    INSERT OR REPLACE INTO password_resets (user_id, code_hash, expires_at)
    VALUES (?, ?, ?)
  `).run(user.id, codeHash, Date.now() + CODE_LIFETIME_MS);

  return { user, code };
}

// Changes the password and signs the account out everywhere. Returns null for a wrong or expired code.
function resetPassword(email, code, password) {
  const reset = db.prepare(`
    SELECT r.code_hash, u.id, u.name, u.email, u.role
    FROM password_resets r
    JOIN users u ON u.id = r.user_id
    WHERE u.email = ? AND r.expires_at > ? AND r.attempts < ?
  `).get(email, Date.now(), MAX_ATTEMPTS);

  if (!reset) return null;

  const { code_hash: codeHash, ...user } = reset;
  db.prepare('UPDATE password_resets SET attempts = attempts + 1 WHERE user_id = ?').run(user.id);

  if (!bcrypt.compareSync(code, codeHash)) return null;

  const passwordHash = bcrypt.hashSync(password, 10);

  db.transaction(() => {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, user.id);
    db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(user.id);
    deleteUserSessions(user.id);
  })();

  return user;
}

function deleteExpiredResets() {
  db.prepare('DELETE FROM password_resets WHERE expires_at <= ?').run(Date.now());
}

module.exports = { createReset, resetPassword, deleteExpiredResets };
