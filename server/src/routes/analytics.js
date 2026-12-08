
const express = require('express');
const db = require('../db/connection');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// ALL ANALYTICS ROUTES REQUIRE ADMIN ACCESS
router.use(requireAdmin);

// GET DASHBOARD STATISTICS
router.get('/summary', (req, res) => {
  try {
    const totalUsers = db.prepare(
      'SELECT COUNT(*) AS count FROM users'
    ).get().count;

    const totalProfiles = db.prepare(
      'SELECT COUNT(*) AS count FROM demo_profiles'
    ).get().count;

    const totalZones = db.prepare(
      'SELECT COUNT(*) AS count FROM demo_zones'
    ).get().count;

    const totalEvents = db.prepare(
      'SELECT COUNT(*) AS count FROM analytics_events'
    ).get().count;

    res.json({
      statistics: {
        totalUsers,
        totalProfiles,
        totalZones,
        totalEvents
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);

    res.status(500).json({
      error: 'Could not fetch analytics.'
    });
  }
});

// GET RECENT ANALYTICS EVENTS
router.get('/events', (req, res) => {
  try {
    const events = db.prepare(`
      SELECT
        analytics_events.id,
        analytics_events.event_type,
        analytics_events.event_data,
        analytics_events.created_at,
        users.name AS user_name
      FROM analytics_events
      LEFT JOIN users ON analytics_events.user_id = users.id
      ORDER BY analytics_events.created_at DESC
      LIMIT 50
    `).all();

    res.json({
      count: events.length,
      events
    });
  } catch (error) {
    console.error('Analytics events error:', error);

    res.status(500).json({
      error: 'Could not fetch analytics events.'
    });
  }
});

module.exports = router;
