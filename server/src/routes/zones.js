
const express = require('express');
const db = require('../db/connection');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET ALL ZONES
router.get('/', requireAuth, (req, res) => {
  try {
    const zones = db.prepare(`
      SELECT * FROM demo_zones
      ORDER BY id ASC
    `).all();

    const formattedZones = zones.map((zone) => ({
      ...zone,
      polygon: JSON.parse(zone.polygon)
    }));

    res.json({
      count: formattedZones.length,
      zones: formattedZones
    });
  } catch (error) {
    console.error('Error fetching zones:', error);

    res.status(500).json({
      error: 'Could not fetch zones.'
    });
  }
});

// GET ZONE BY ID
router.get('/:id', requireAuth, (req, res) => {
  try {
    const zone = db.prepare(
      'SELECT * FROM demo_zones WHERE id = ?'
    ).get(req.params.id);

    if (!zone) {
      return res.status(404).json({
        error: 'Zone not found.'
      });
    }

    res.json({
      zone: {
        ...zone,
        polygon: JSON.parse(zone.polygon)
      }
    });
  } catch (error) {
    console.error('Error fetching zone:', error);

    res.status(500).json({
      error: 'Could not fetch zone.'
    });
  }
});

module.exports = router;
