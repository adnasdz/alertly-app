require('../config/env');
const Database = require('better-sqlite3');
const path = require('path');

// Determine the database file location
const dbPath = path.resolve(
  __dirname,
  '../../../',
  process.env.DATABASE_PATH || 'server/src/db/alertly.sqlite'
);

// Create or open the database
const db = new Database(dbPath);

// Enable foreign key constraints
db.pragma('foreign_keys = ON');

module.exports = db;
