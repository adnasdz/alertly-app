const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const env = require('./config/env');

// Update the database before any module prepares its queries
require('./db/migrate')();

const { SqliteSessionStore, deleteExpiredSessions } = require('./middleware/sessionStore');
const { deleteExpiredResets } = require('./services/passwordResetService');
const { deleteOldConversations } = require('./services/supportService');

// Import API routes
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profiles');
const zoneRoutes = require('./routes/zones');
const adminRoutes = require('./routes/admin');
const analyticsRoutes = require('./routes/analytics');
const supportRoutes = require('./routes/support');

const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

const app = express();
const uploadsDirectory = path.join(__dirname, '../public/uploads');
const clientDirectory = path.join(__dirname, '../../client/dist');
const servesClient = env.isProduction && fs.existsSync(path.join(clientDirectory, 'index.html'));

if (!fs.existsSync(uploadsDirectory)) {
  fs.mkdirSync(uploadsDirectory, { recursive: true });
}

app.disable('x-powered-by');

// The hosting provider ends HTTPS and forwards requests to this server
if (env.isProduction) app.set('trust proxy', 1);

// Middleware
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });
  next();
});

app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
  if (typeof req.body !== 'object' || req.body === null) req.body = {};
  next();
});

// Static files
app.use(express.static(path.join(__dirname, '../public')));
if (servesClient) app.use(express.static(clientDirectory));

// Session configuration
app.use(
  '/api',
  session({
    store: new SqliteSessionStore(),
    secret: env.getSessionSecret(),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: env.isProduction,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    }
  })
);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/zones', zoneRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api', supportRoutes);

// Home route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Alertly API!',
    status: 'Server is running.'
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found.'
  });
});

// Always answer errors as JSON, including malformed requests and rejected uploads
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'The photo must be smaller than 5 MB.' });
  }

  const status = error.status || error.statusCode || (error.name === 'MulterError' ? 400 : 500);

  if (status >= 500) {
    console.error('Unexpected error:', error);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }

  res.status(status).json({
    error: error.type === 'entity.parse.failed' ? 'The request is not valid JSON.' : error.message
  });
});

function cleanUp() {
  deleteExpiredSessions();
  deleteExpiredResets();
  deleteOldConversations(env.chatRetentionDays);
}

// Start server, unless a test has imported the app
if (require.main === module) {
  cleanUp();
  setInterval(cleanUp, CLEANUP_INTERVAL_MS).unref();

  app.listen(env.port, () => {
    console.log(`Alertly server is running on http://localhost:${env.port}`);
  });
}

module.exports = app;
