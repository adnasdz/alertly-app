// Everything a profile needs before users can see it
function getMissingPublicationFields(profile) {
  const isBlank = (value) => value === null || value === undefined || !String(value).trim();

  return [
    ['first name', profile.first_name],
    ['last name', profile.last_name],
    ['location', profile.location],
    ['latitude', profile.latitude],
    ['longitude', profile.longitude]
  ].filter(([, value]) => isBlank(value)).map(([label]) => label);
}

function validationError(message) {
  return Object.assign(new Error(message), { status: 400 });
}

// Helpers for accepting both camelCase and snake_case fields
function getValue(body, ...keys) {
  for (const key of keys) {
    if (body[key] !== undefined) return body[key];
  }
  return undefined;
}

function toNumber(value, field) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw validationError(`${field} must be a valid number.`);
  }

  return number;
}

function normalizeProfile(body) {
  const coordinates = body.coordinates;

  const firstName = getValue(body, 'firstName', 'first_name');
  const lastName = getValue(body, 'lastName', 'last_name');

  const name = getValue(body, 'name') ||
    [firstName, lastName].filter(Boolean).join(' ');

  const latitudeValue = getValue(body, 'latitude') ??
    (Array.isArray(coordinates) ? coordinates[0] : undefined);

  const longitudeValue = getValue(body, 'longitude') ??
    (Array.isArray(coordinates) ? coordinates[1] : undefined);

  const profile = {
    name: typeof name === 'string' ? name.trim() : '',
    first_name: firstName ?? null,
    last_name: lastName ?? null,
    age: toNumber(body.age, 'age'),
    height_cm: toNumber(getValue(body, 'heightCm', 'height_cm'), 'heightCm'),
    weight_kg: toNumber(getValue(body, 'weightKg', 'weight_kg'), 'weightKg'),
    modus_operandi: getValue(body, 'modusOperandi', 'modus_operandi') ?? null,
    avatar: body.avatar ?? null,
    latitude: toNumber(latitudeValue, 'latitude'),
    longitude: toNumber(longitudeValue, 'longitude'),
    location: String(body.location ?? '').trim() || null,
    last_recorded_incident_date: getValue(
      body,
      'lastRecordedIncidentDate',
      'last_recorded_incident_date'
    ) ?? null,
    warning_category: getValue(body, 'warningCategory', 'warning_category') ?? null,
    risk_level: getValue(body, 'riskLevel', 'risk_level') ?? null,
    alert_status: getValue(body, 'alertStatus', 'alert_status') ?? null
  };

  if (!profile.name) {
    throw validationError('Profile name is required.');
  }

  if (profile.age !== null && profile.age < 0) {
    throw validationError('Age cannot be negative.');
  }

  if (profile.height_cm !== null && profile.height_cm <= 0) {
    throw validationError('Height must be greater than zero.');
  }

  if (profile.weight_kg !== null && profile.weight_kg <= 0) {
    throw validationError('Weight must be greater than zero.');
  }

  if (profile.latitude !== null &&
      (profile.latitude < -90 || profile.latitude > 90)) {
    throw validationError('Latitude must be between -90 and 90.');
  }

  if (profile.longitude !== null &&
      (profile.longitude < -180 || profile.longitude > 180)) {
    throw validationError('Longitude must be between -180 and 180.');
  }

  if (profile.risk_level &&
      !['low', 'medium', 'high'].includes(profile.risk_level)) {
    throw validationError('Risk level must be low, medium, or high.');
  }

  if (
    profile.last_recorded_incident_date &&
    !/^\d{4}-\d{2}-\d{2}$/.test(profile.last_recorded_incident_date)
  ) {
    throw validationError('Incident date must use YYYY-MM-DD format.');
  }

  return profile;
}

module.exports = { normalizeProfile, getMissingPublicationFields };
