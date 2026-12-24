
const express = require('express');
const db = require('../db/connection');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// ALLOWED ANALYTICS EVENT TYPES
const allowedEventTypes = [
  'profile_view',
  'zone_view',
  'map_opened',
  'support_opened',
  'alert_view',
  'user_login',
  'user_logout',
  'user_register'
];

// CREATE ANALYTICS EVENT (AUTHENTICATED USERS)
router.post('/events', requireAuth, (req, res) => {
  try {
    const { event_type, event_data } = req.body;

    // Validate event type
    if (
      typeof event_type !== 'string' ||
      !allowedEventTypes.includes(event_type)
    ) {
      return res.status(400).json({
        error: 'Invalid analytics event type.'
      });
    }

    // Validate optional event data
    if (
      event_data !== undefined &&
      (
        event_data === null ||
        typeof event_data !== 'object' ||
        Array.isArray(event_data)
      )
    ) {
      return res.status(400).json({
        error: 'Event data must be a JSON object.'
      });
    }

    const serializedData = event_data === undefined
      ? null
      : JSON.stringify(event_data);

    if (serializedData && serializedData.length > 2000) {
      return res.status(400).json({
        error: 'Event data is too large.'
      });
    }

    // Save event with authenticated user's ID
    const result = db.prepare(`
      INSERT INTO analytics_events
      (user_id, event_type, event_data)
      VALUES (?, ?, ?)
    `).run(
      req.session.user.id,
      event_type,
      serializedData
    );

    return res.status(201).json({
      message: 'Analytics event recorded successfully.',
      event: {
        id: result.lastInsertRowid,
        user_id: req.session.user.id,
        event_type,
        event_data: event_data ?? null
      }
    });

  } catch (error) {
    console.error('Analytics tracking error:', error);

    return res.status(500).json({
      error: 'Could not record analytics event.'
    });
  }
});

// ALL REMAINING ANALYTICS ROUTES REQUIRE ADMIN ACCESS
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
    users.name AS user_name,
    users.email AS user_email
  FROM analytics_events
  LEFT JOIN users ON analytics_events.user_id = users.id
  ORDER BY analytics_events.created_at DESC
  LIMIT 100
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
