const express = require('express');
const db = require('../db/connection');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// EVENT TYPES THE FRONTEND CAN SEND
// Sign-in, sign-out and registration are recorded by the server itself.
//   alert_generated  a profile entered the user's alert radius
//   alert_view       the user opened that alert from the Alerts page
//   profile_view     the user opened profile details on the map
const allowedEventTypes = [
  'map_opened',
  'support_opened',
  'alert_generated',
  'alert_view',
  'profile_view'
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

    const eventCounts = Object.fromEntries(db.prepare(`
      SELECT event_type, COUNT(*) AS count
      FROM analytics_events
      GROUP BY event_type
    `).all().map((row) => [row.event_type, row.count]));

    const profileActivity = db.prepare(`
      SELECT
        json_extract(event_data, '$.profile_id') AS profile_id,
        SUM(event_type = 'alert_generated') AS alerts_generated,
        SUM(event_type = 'alert_view') AS alerts_viewed,
        SUM(event_type = 'profile_view') AS profile_views
      FROM analytics_events
      WHERE event_type IN ('alert_generated', 'alert_view', 'profile_view')
        AND json_extract(event_data, '$.profile_id') IS NOT NULL
      GROUP BY profile_id
      ORDER BY alerts_generated DESC, profile_views DESC
      LIMIT 10
    `).all();

    res.json({
      statistics: {
        totalUsers,
        totalProfiles,
        totalZones,
        totalEvents
      },
      eventCounts,
      profileActivity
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
      ORDER BY analytics_events.id DESC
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
