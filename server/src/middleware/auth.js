const db = require('../db/connection');

const findUser = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?');

// Reads the user again on every request, so a changed role or deleted account applies at once
function loadUser(req) {
  const id = req.session?.user?.id;
  const user = id ? findUser.get(id) : undefined;

  if (user) req.session.user = user;
  return user;
}

function requireAuth(req, res, next) {
  if (!loadUser(req)) {
    return res.status(401).json({
      error: 'Authentication required.'
    });
  }

  next();
}

function requireAdmin(req, res, next) {
  const user = loadUser(req);

  if (!user) {
    return res.status(401).json({
      error: 'Authentication required.'
    });
  }

  if (user.role !== 'admin') {
    return res.status(403).json({
      error: 'Admin access required.'
    });
  }

  next();
}

module.exports = {
  requireAuth,
  requireAdmin
};
