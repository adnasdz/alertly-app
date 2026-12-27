const db = require('../db/connection');
const { getIdentityNumber } = require('../services/identityService');

// GET ALL USERS
function listUsers(req, res) {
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
}

function getUserIdentity(req, res) {
  res.set('Cache-Control', 'no-store');
  res.json({ identity_number: getIdentityNumber(req.params.id) });
}

module.exports = { listUsers, getUserIdentity };
