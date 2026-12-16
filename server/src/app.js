
const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load environment variables from the project root
dotenv.config({
  path: path.resolve(__dirname, '../../.env')
});

// Import API routes
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profiles');
const zoneRoutes = require('./routes/zones');
const adminRoutes = require('./routes/admin');
const analyticsRoutes = require('./routes/analytics');
const supportRoutes = require('./routes/support');

const app = express();
const uploadsDirectory = path.join(__dirname, '../public/uploads');

if (!fs.existsSync(uploadsDirectory)) {
  fs.mkdirSync(uploadsDirectory, { recursive: true });
}
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'development-secret-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    }
  })
);

// Static files
app.use(express.static(path.join(__dirname, '../public')));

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

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Alertly server is running on http://localhost:${PORT}`);
});

module.exports = app;
