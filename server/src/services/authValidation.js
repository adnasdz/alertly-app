const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_NAME_LENGTH = 60;
// bcrypt ignores everything after 72 bytes
const MAX_PASSWORD_BYTES = 72;

function getPasswordError(password) {
  if (password.length < 8) return 'Password must contain at least 8 characters.';
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) return 'Password is too long.';
  return null;
}

function isValidEmail(email) {
  return email.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(email);
}

function getRegistrationError({ first_name, last_name, identity_number, email, password }) {
  if (
    typeof first_name !== 'string' ||
    typeof last_name !== 'string' ||
    typeof identity_number !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !first_name.trim() ||
    !last_name.trim() ||
    !identity_number.trim() ||
    !email.trim() ||
    !password
  ) {
    return 'First name, last name, identity number, email and password are required.';
  }

  const passwordError = getPasswordError(password);
  if (passwordError) return passwordError;

  if (first_name.trim().length > MAX_NAME_LENGTH || last_name.trim().length > MAX_NAME_LENGTH) {
    return `Names can contain at most ${MAX_NAME_LENGTH} characters.`;
  }

  if (!isValidEmail(email.trim())) return 'Enter a valid email address.';
  return null;
}

function getLoginError({ email, password }) {
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password
  ) {
    return 'Email and password are required.';
  }

  if (!isValidEmail(email.trim())) return 'Enter a valid email address.';
  return null;
}

module.exports = { MAX_EMAIL_LENGTH, getPasswordError, isValidEmail, getRegistrationError, getLoginError };
