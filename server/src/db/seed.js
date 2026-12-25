
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('./connection');

// Folder containing seed data
const seedDataDir = path.join(__dirname, 'seed-data');

// Read JSON files
const profiles = JSON.parse(
  fs.readFileSync(path.join(seedDataDir, 'profiles.json'), 'utf8')
);

const zones = JSON.parse(
  fs.readFileSync(path.join(seedDataDir, 'zones.json'), 'utf8')
);

const identities = JSON.parse(
  fs.readFileSync(path.join(seedDataDir, 'identity-records.json'), 'utf8')
);

// Hash identity number exactly as in auth.js
function hashIdentityNumber(identityNumber) {
  return crypto
    .createHash('sha256')
    .update(identityNumber.trim().toUpperCase())
    .digest('hex');
}

// Insert profiles only if the table is empty
const insertProfiles = db.prepare(`
  INSERT INTO demo_profiles
  (name, age, bio, image_url, latitude, longitude)
  VALUES (?, ?, ?, ?, ?, ?)
`);

// Insert zones only if the table is empty
const insertZones = db.prepare(`
  INSERT INTO demo_zones
  (name, description, polygon, risk_level)
  VALUES (?, ?, ?, ?)
`);

// Insert identities only if they do not already exist
const insertIdentity = db.prepare(`
  INSERT OR IGNORE INTO demo_identity_records
  (first_name, last_name, identity_number_hash)
  VALUES (?, ?, ?)
`);

const seedDatabase = db.transaction(() => {
  const profileCount = db.prepare(
    'SELECT COUNT(*) AS count FROM demo_profiles'
  ).get().count;

  if (profileCount === 0) {
    for (const profile of profiles) {
      insertProfiles.run(
        profile.name,
        profile.age ?? null,
        profile.bio ?? null,
        profile.image_url ?? null,
        profile.latitude ?? null,
        profile.longitude ?? null
      );
    }

    console.log(`${profiles.length} profiles inserted.`);
  } else {
    console.log('Profiles already exist. Skipping.');
  }

  const zoneCount = db.prepare(
    'SELECT COUNT(*) AS count FROM demo_zones'
  ).get().count;

  if (zoneCount === 0) {
    for (const zone of zones) {
      insertZones.run(
        zone.name,
        zone.description ?? null,
        JSON.stringify(zone.polygon),
        zone.risk_level ?? 'low'
      );
    }

    console.log(`${zones.length} zones inserted.`);
  } else {
    console.log('Zones already exist. Skipping.');
  }

  let identitiesInserted = 0;

  for (const identity of identities) {
    const result = insertIdentity.run(
      identity.first_name.trim(),
      identity.last_name.trim(),
      hashIdentityNumber(identity.identity_number)
    );

    identitiesInserted += result.changes;
  }

  const identityCount = db.prepare(
    'SELECT COUNT(*) AS count FROM demo_identity_records'
  ).get().count;

  console.log(`${identitiesInserted} new demo identities inserted.`);
  console.log(`${identityCount} demo identities currently in database.`);
});

try {
  seedDatabase();
  console.log('Database seeding completed successfully!');
} catch (error) {
  console.error('Error while seeding database:', error);
  process.exitCode = 1;
} finally {
  db.close();
}
