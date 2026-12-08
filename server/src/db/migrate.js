
const fs = require('fs');
const path = require('path');
const db = require('./connection');

// Folder containing SQL migration files
const migrationsDir = path.join(__dirname, 'migrations');

// Get all SQL files and sort them by name
const migrationFiles = fs
  .readdirSync(migrationsDir)
  .filter((file) => file.endsWith('.sql'))
  .sort();

// Execute each migration
for (const file of migrationFiles) {
  const sql = fs.readFileSync(
    path.join(migrationsDir, file),
    'utf8'
  );

  db.exec(sql);
  console.log(`Migration completed: ${file}`);
}

console.log('All migrations completed successfully!');
