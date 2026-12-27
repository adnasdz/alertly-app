const crypto = require('crypto');
const db = require('../db/connection');
const { getIdentitySecret } = require('../config/env');

const encryptionKey = crypto.scryptSync(getIdentitySecret(), 'alertly-identity-number', 32);

// Without 0, O, 1, I and L, which are easy to mix up
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function hashIdentityNumber(identityNumber) {
  return crypto
    .createHash('sha256')
    .update(identityNumber.trim().toUpperCase())
    .digest('hex');
}

function encryptIdentityNumber(identityNumber) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey, iv);
  const encrypted = Buffer.concat([cipher.update(identityNumber.trim().toUpperCase(), 'utf8'), cipher.final()]);

  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString('base64')).join('.');
}

function decryptIdentityNumber(value) {
  const [iv, tag, encrypted] = value.split('.').map((part) => Buffer.from(part, 'base64'));
  const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey, iv, { authTagLength: 16 });
  decipher.setAuthTag(tag);

  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}

// Null for accounts without a saved number, or when IDENTITY_SECRET has changed
function getIdentityNumber(userId) {
  const record = db.prepare(`
    SELECT identity_number_encrypted FROM demo_identity_records WHERE used_by_user_id = ?
  `).get(userId);

  if (!record?.identity_number_encrypted) return null;

  try {
    return decryptIdentityNumber(record.identity_number_encrypted);
  } catch {
    console.error('An identity number could not be decrypted. Check IDENTITY_SECRET.');
    return null;
  }
}

function createIdentityNumber() {
  const group = () => Array.from({ length: 4 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');
  return `${group()}-${group()}-${group()}`;
}

// Returns the number once. Until someone registers with it, only its hash is stored.
function addIdentity(firstName, lastName) {
  const identityNumber = createIdentityNumber();

  db.prepare(`
    INSERT INTO demo_identity_records (first_name, last_name, identity_number_hash)
    VALUES (?, ?, ?)
  `).run(firstName, lastName, hashIdentityNumber(identityNumber));

  return identityNumber;
}

module.exports = { hashIdentityNumber, encryptIdentityNumber, getIdentityNumber, addIdentity };
