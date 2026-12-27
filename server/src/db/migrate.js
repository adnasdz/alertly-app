const fs = require('fs');
const path = require('path');
const db = require('./connection');

const migrationsDir = path.join(__dirname, 'migrations');

function runMigrations() {
  // Keep track of migrations that have already been executed
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const migrationFiles = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const checkMigration = db.prepare(
    'SELECT filename FROM schema_migrations WHERE filename = ?'
  );

  const recordMigration = db.prepare(
    'INSERT INTO schema_migrations (filename) VALUES (?)'
  );

  for (const file of migrationFiles) {
    const alreadyApplied = checkMigration.get(file);

    if (alreadyApplied) {
      continue;
    }

    const sql = fs.readFileSync(
      path.join(migrationsDir, file),
      'utf8'
    );

    const applyMigration = db.transaction(() => {
      db.exec(sql);
      recordMigration.run(file);
    });

    applyMigration();

    console.log(`Migration completed: ${file}`);
  }
}

if (require.main === module) {
  runMigrations();
  console.log('All migrations completed successfully!');
}

module.exports = runMigrations;
