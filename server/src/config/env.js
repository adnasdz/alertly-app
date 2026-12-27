const path = require('path');
const dotenv = require('dotenv');

// The server, migrations and seeds all read the same .env file in the project root
dotenv.config({
  path: path.resolve(__dirname, '../../../.env'),
  quiet: true
});

const isProduction = process.env.NODE_ENV === 'production';

function getSessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;

  if (isProduction) {
    throw new Error('SESSION_SECRET must be set in production.');
  }

  console.warn('SESSION_SECRET is not set. Using a development-only value.');
  return 'development-only-secret';
}

module.exports = {
  isProduction,
  getSessionSecret,
  port: process.env.PORT || 3000,
  chatRetentionDays: Number(process.env.CHAT_RETENTION_DAYS) || 30
};
