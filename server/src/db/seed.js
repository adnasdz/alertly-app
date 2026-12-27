const fs = require('fs');
const path = require('path');
const db = require('./connection');

// Demo profiles are created by the migrations
function readSeedData(file) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed-data', file), 'utf8'));
}

const zones = readSeedData('zones.json');
const identities = readSeedData('identity-records.json');

// The file holds only hashes. The numbers themselves are shared privately in the team.
const seedIdentities = db.transaction(() => {
  const insertIdentity = db.prepare(`
    INSERT OR IGNORE INTO demo_identity_records (first_name, last_name, identity_number_hash)
    VALUES (@first_name, @last_name, @identity_number_hash)
  `);

  const added = identities.filter((identity) => insertIdentity.run(identity).changes > 0);
  console.log(`${added.length} demo identities inserted.`);
});

const seedZones = db.transaction(() => {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM demo_zones').get();

  if (count > 0) {
    console.log('Zones already exist. Skipping.');
    return;
  }

  const insertZone = db.prepare(`
    INSERT INTO demo_zones (name, description, polygon, risk_level)
    VALUES (?, ?, ?, ?)
  `);

  for (const zone of zones) {
    insertZone.run(
      zone.name,
      zone.description ?? null,
      JSON.stringify(zone.polygon),
      zone.risk_level ?? 'low'
    );
  }

  console.log(`${zones.length} zones inserted.`);
});

try {
  seedIdentities();
  seedZones();
  console.log('Database seeding completed successfully!');
} catch (error) {
  console.error('Error while seeding database. Did you run the migrations first?', error);
  process.exitCode = 1;
} finally {
  db.close();
}
