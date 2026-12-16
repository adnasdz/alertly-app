
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('./connection');

// Read fictional identity records
const records = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, 'seed-data', 'identity-records.json'),
    'utf8'
  )
);

// Hash identity number before storing it
function hashIdentityNumber(identityNumber) {
  return crypto
    .createHash('sha256')
    .update(identityNumber.trim().toUpperCase())
    .digest('hex');
}

// Prepare database query
const insertIdentity = db.prepare(`
  INSERT OR IGNORE INTO demo_identity_records
  (first_name, last_name, identity_number_hash)
  VALUES (?, ?, ?)
`);

// Insert records in a transaction
const seedIdentities = db.transaction(() => {
  let inserted = 0;

  for (const record of records) {
    const result = insertIdentity.run(
      record.first_name.trim(),
      record.last_name.trim(),
      hashIdentityNumber(record.identity_number)
    );

    inserted += result.changes;
  }

  return inserted;
});

try {
  const inserted = seedIdentities();

  console.log(`${inserted} fictional identity records inserted.`);
  console.log('Identity seeding completed successfully!');
} catch (error) {
  console.error('Error while seeding identities:', error);
  process.exitCode = 1;
} finally {
  db.close();
}
