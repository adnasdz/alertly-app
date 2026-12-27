const { addIdentity } = require('../services/identityService');

// Usage: npm run add-identity -- Lejla Demo
const [firstName, lastName] = process.argv.slice(2).map((name) => name.trim());

if (!firstName || !lastName) {
  console.error('Add a first and last name: npm run add-identity -- Lejla Demo');
  process.exitCode = 1;
} else {
  console.log(`Identity number for ${firstName} ${lastName}: ${addIdentity(firstName, lastName)}`);
  console.log('Save it now. Only a hash is stored, so it cannot be shown again.');
}
