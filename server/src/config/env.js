const path = require('path');
const dotenv = require('dotenv');

// The server, migrations and seeds all read the same .env file in the project root
dotenv.config({
  path: path.resolve(__dirname, '../../../.env'),
  quiet: true
});

const isProduction = process.env.NODE_ENV === 'production';

function getSecret(name) {
  if (process.env[name]) return process.env[name];

  if (isProduction) {
    throw new Error(`${name} must be set in production.`);
  }

  console.warn(`${name} is not set. Using a development-only value.`);
  return 'development-only-secret';
}

module.exports = {
  isProduction,
  getSessionSecret: () => getSecret('SESSION_SECRET'),
  getIdentitySecret: () => getSecret('IDENTITY_SECRET'),
  port: process.env.PORT || 3000,
  chatRetentionDays: Number(process.env.CHAT_RETENTION_DAYS) || 30
};
