const session = require('express-session');
const db = require('../db/connection');

const TOUCH_INTERVAL_MS = 10 * 60 * 1000;
const DEFAULT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const getQuery = db.prepare('SELECT data FROM sessions WHERE sid = ? AND expires_at > ?');
const setQuery = db.prepare(`
  INSERT INTO sessions (sid, data, expires_at) VALUES (?, ?, ?)
  ON CONFLICT(sid) DO UPDATE SET data = excluded.data, expires_at = excluded.expires_at
`);
const touchQuery = db.prepare('UPDATE sessions SET expires_at = ? WHERE sid = ? AND expires_at < ?');
const destroyQuery = db.prepare('DELETE FROM sessions WHERE sid = ?');

function expiryOf(data) {
  return Date.now() + (data.cookie?.originalMaxAge || DEFAULT_MAX_AGE_MS);
}

// Runs a query and passes its result to the callback in the form express-session expects
function run(callback, query) {
  let result;

  try {
    result = query();
  } catch (error) {
    return callback?.(error);
  }

  callback?.(null, result);
}

// Keeps login sessions in SQLite so they survive a server restart
class SqliteSessionStore extends session.Store {
  get(sid, callback) {
    run(callback, () => {
      const row = getQuery.get(sid, Date.now());
      return row ? JSON.parse(row.data) : null;
    });
  }

  set(sid, data, callback) {
    run(callback, () => {
      setQuery.run(sid, JSON.stringify(data), expiryOf(data));
    });
  }

  // Skips the write unless enough time has passed, because chats poll every two seconds
  touch(sid, data, callback) {
    run(callback, () => {
      const expiresAt = expiryOf(data);
      touchQuery.run(expiresAt, sid, expiresAt - TOUCH_INTERVAL_MS);
    });
  }

  destroy(sid, callback) {
    run(callback, () => {
      destroyQuery.run(sid);
    });
  }
}

function deleteExpiredSessions() {
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
}

function deleteUserSessions(userId) {
  db.prepare("DELETE FROM sessions WHERE json_extract(data, '$.user.id') = ?").run(userId);
}

module.exports = { SqliteSessionStore, deleteExpiredSessions, deleteUserSessions };
