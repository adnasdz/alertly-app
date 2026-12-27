const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

// Every run uses its own temporary database, never the real one
const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'alertly-test-'));
process.env.DATABASE_PATH = path.join(directory, 'test.sqlite');
process.env.SESSION_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';
process.env.RESEND_API_KEY = '';

const PASSWORD = 'correct-horse';
let server;
let url;
let db;

function createClient() {
  let cookie = '';

  return async function request(method, route, body) {
    const response = await fetch(url + route, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(cookie && { Cookie: cookie }),
      },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    });
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';')[0];
    return { status: response.status, body: await response.json() };
  };
}

const identities = new Map();

function getIdentity(number) {
  if (!identities.has(number)) {
    const { addIdentity } = require('../src/services/identityService');
    const last_name = `Person${number}`;
    identities.set(number, { first_name: 'Test', last_name, identity_number: addIdentity('Test', last_name) });
  }
  return identities.get(number);
}

async function register(number, role = 'user') {
  const { first_name, last_name, identity_number } = getIdentity(number);
  const email = `person${number}@example.com`;
  const client = createClient();

  const result = await client('POST', '/api/auth/register', {
    first_name, last_name, identity_number, email, password: PASSWORD,
  });
  assert.equal(result.status, 201, JSON.stringify(result.body));

  if (role === 'admin') {
    db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email);
    await client('POST', '/api/auth/login', { email, password: PASSWORD });
  }

  return client;
}

let user;
let otherUser;
let operator;
let otherOperator;

before(async () => {
  const app = require('../src/app');
  db = require('../src/db/connection');
  execFileSync(process.execPath, [path.join(__dirname, '../src/db/seed.js')], { env: process.env });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://127.0.0.1:${server.address().port}`;

  user = await register(0);
  otherUser = await register(1);
  operator = await register(2, 'admin');
  otherOperator = await register(3, 'admin');
});

after(() => {
  server.close();
  server.closeAllConnections();
  db.close();
  fs.rmSync(directory, { recursive: true, force: true });
});

test('malformed sign-in requests get a validation error', async () => {
  const guest = createClient();
  for (const body of [{}, { email: 5, password: [] }, { email: 'no-at-sign', password: 'x' }, '{broken', 'null']) {
    const result = await guest('POST', '/api/auth/login', body);
    assert.equal(result.status, 400, JSON.stringify(body));
    assert.ok(result.body.error);
  }
  assert.equal((await guest('POST', '/api/auth/login')).status, 400);
});

test('registration checks the email and password', async () => {
  const guest = createClient();
  const base = { first_name: 'A', last_name: 'B', identity_number: 'X', email: 'a@b.ba', password: PASSWORD };
  assert.equal((await guest('POST', '/api/auth/register', { ...base, email: 'wrong' })).status, 400);
  assert.equal((await guest('POST', '/api/auth/register', { ...base, password: 'short' })).status, 400);
  assert.equal((await guest('POST', '/api/auth/register', { ...base, password: 'x'.repeat(100) })).status, 400);
});

test('an identity number is private and works once', async () => {
  const guest = createClient();
  const { identity_number, ...name } = getIdentity(0);
  const account = { ...name, email: 'second@example.com', password: PASSWORD };
  assert.equal((await guest('POST', '/api/auth/register', { ...account, identity_number })).status, 403);
  const stored = db.prepare('SELECT * FROM demo_identity_records').all();
  assert.ok(!JSON.stringify(stored).includes(identity_number));
});

test('only an administrator can see an identity number', async () => {
  const { identity_number } = getIdentity(1);
  const { id } = db.prepare("SELECT id FROM users WHERE email = 'person1@example.com'").get();
  const route = `/api/admin/users/${id}/identity`;

  assert.equal((await operator('GET', route)).body.identity_number, identity_number);
  assert.equal((await otherUser('GET', route)).status, 403);
  assert.equal((await createClient()('GET', route)).status, 401);
  assert.equal((await operator('GET', '/api/admin/users/9999/identity')).body.identity_number, null);
  assert.ok(!JSON.stringify((await operator('GET', '/api/admin/users')).body).includes(identity_number));
});

test('sample identities are seeded as hashes only', () => {
  const samples = require('../src/db/seed-data/identity-records.json');
  const find = db.prepare('SELECT id FROM demo_identity_records WHERE identity_number_hash = ?');
  for (const sample of samples) {
    assert.deepEqual(Object.keys(sample), ['first_name', 'last_name', 'identity_number_hash']);
    assert.match(sample.identity_number_hash, /^[0-9a-f]{64}$/);
    assert.ok(find.get(sample.identity_number_hash));
  }
});

test('repeated failed sign-ins are blocked', async () => {
  const guest = createClient();
  const attempt = { email: 'nobody@example.com', password: 'wrong' };
  for (let index = 0; index < 10; index += 1) {
    assert.equal((await guest('POST', '/api/auth/login', attempt)).status, 401);
  }
  assert.equal((await guest('POST', '/api/auth/login', attempt)).status, 429);
});

test('a reset code changes the password once and ends other sessions', async (t) => {
  const email = 'person4@example.com';
  const signedIn = await register(4);
  const guest = createClient();
  const log = t.mock.method(console, 'log', () => {});
  const requestCode = async () => {
    assert.equal((await guest('POST', '/api/auth/password-reset/request', { email })).status, 200);
    return log.mock.calls.at(-1).arguments[0].match(/\d{6}$/)[0];
  };
  const confirm = (code, password = 'new-password') =>
    guest('POST', '/api/auth/password-reset/confirm', { email, code, password });

  const unknown = await guest('POST', '/api/auth/password-reset/request', { email: 'nobody@example.com' });
  assert.equal(unknown.status, 200);
  assert.equal(log.mock.callCount(), 0);

  const code = await requestCode();
  assert.notEqual(db.prepare('SELECT code_hash FROM password_resets').get().code_hash, code);
  assert.equal((await confirm(code, 'short')).status, 400);
  assert.equal((await confirm('wrong')).status, 400);
  assert.equal((await signedIn('GET', '/api/auth/me')).status, 200);
  assert.equal((await confirm(code)).status, 200);
  assert.equal((await guest('GET', '/api/auth/me')).status, 200);
  assert.equal((await signedIn('GET', '/api/auth/me')).status, 401);
  assert.equal((await confirm(code)).status, 400);
  assert.equal((await guest('POST', '/api/auth/login', { email, password: PASSWORD })).status, 401);
  assert.equal((await guest('POST', '/api/auth/login', { email, password: 'new-password' })).status, 200);

  const guessed = await requestCode();
  for (let index = 0; index < 5; index += 1) assert.equal((await confirm('wrong')).status, 400);
  assert.equal((await confirm(guessed)).status, 400);

  const expired = await requestCode();
  db.prepare('UPDATE password_resets SET expires_at = ?').run(Date.now() - 1);
  assert.equal((await confirm(expired)).status, 400);
  assert.equal((await guest('POST', '/api/auth/password-reset/request', { email })).status, 429);
});

test('private data needs an account', async () => {
  const guest = createClient();
  assert.equal((await guest('GET', '/api/profiles')).status, 401);
  assert.equal((await guest('POST', '/api/conversations')).status, 401);
  assert.equal((await user('GET', '/api/admin/profiles')).status, 403);
});

test('a chat is assigned to one operator and tracks delivery', async () => {
  assert.equal((await user('GET', '/api/support/availability')).body.operatorsAvailable, false);

  const created = (await user('POST', '/api/conversations')).body;
  assert.equal((await user('POST', '/api/conversations')).body.id, created.id);
  assert.equal((await user('GET', '/api/conversations/active')).body.conversation.id, created.id);
  assert.equal((await otherUser('GET', `/api/conversations/${created.id}`)).status, 403);

  const message = { text: 'Hello', clientId: 'retry-1' };
  const first = (await user('POST', `/api/conversations/${created.id}/messages`, message)).body;
  const retry = (await user('POST', `/api/conversations/${created.id}/messages`, message)).body;
  assert.equal(first.id, retry.id);

  await operator('GET', '/api/admin/conversations');
  await otherOperator('GET', '/api/admin/conversations');
  assert.equal((await user('GET', '/api/support/availability')).body.operatorsAvailable, true);

  const path = `/api/admin/conversations/${created.id}`;
  assert.equal((await operator('POST', `${path}/messages`, { text: 'Hi' })).status, 409);
  assert.equal((await operator('POST', `${path}/accept`)).status, 200);
  assert.equal((await otherOperator('POST', `${path}/accept`)).status, 409);
  assert.equal((await otherOperator('GET', path)).status, 403);
  assert.equal((await otherOperator('POST', `${path}/messages`, { text: 'Hi' })).status, 403);
  assert.equal((await otherOperator('POST', `${path}/end`)).status, 403);

  assert.equal((await user('GET', `/api/conversations/${created.id}`)).body.deliveredUpTo, 0);
  await operator('GET', path);
  assert.ok((await user('GET', `/api/conversations/${created.id}`)).body.deliveredUpTo >= first.id);

  assert.equal((await operator('POST', `${path}/messages`, { text: 'Hi' })).status, 201);
  assert.equal((await operator('POST', `${path}/end`)).status, 200);
  assert.equal((await user('GET', '/api/conversations/active')).body.conversation, null);
  assert.equal((await user('DELETE', '/api/conversations')).body.deleted, 1);
});

test('another operator can take over when the assigned one signs out', async () => {
  const { id } = (await user('POST', '/api/conversations')).body;
  await operator('POST', `/api/admin/conversations/${id}/accept`);
  await operator('POST', '/api/auth/logout');
  assert.equal((await otherOperator('POST', `/api/admin/conversations/${id}/accept`)).status, 200);
  await user('POST', `/api/conversations/${id}/end`);
  operator = createClient();
  await operator('POST', '/api/auth/login', { email: 'person2@example.com', password: PASSWORD });
});

test('signing out and going offline remove chats from the queue', async () => {
  const { id } = (await otherUser('POST', '/api/conversations')).body;
  await otherUser('POST', '/api/auth/logout');
  assert.equal(db.prepare('SELECT status FROM support_conversations WHERE id = ?').get(id).status, 'ended');

  const abandoned = (await user('POST', '/api/conversations')).body.id;
  db.prepare("UPDATE support_conversations SET user_seen_at = datetime('now', '-20 minutes') WHERE id = ?").run(abandoned);
  assert.equal((await user('GET', '/api/conversations/active')).body.conversation, null);
});

test('a removed admin role applies to the open session', async () => {
  const setRole = db.prepare('UPDATE users SET role = ? WHERE email = ?');
  setRole.run('user', 'person3@example.com');
  assert.equal((await otherOperator('GET', '/api/admin/users')).status, 403);
  assert.equal((await otherOperator('GET', '/api/auth/me')).body.user.role, 'user');
  setRole.run('admin', 'person3@example.com');
  assert.equal((await otherOperator('GET', '/api/admin/users')).status, 200);
});

test('invalid profile fields are explained', async () => {
  const base = { firstName: 'Test', lastName: 'Profile' };
  const invalid = [{ age: -1 }, { heightCm: 0 }, { latitude: 91 }, { longitude: 'east' }, { riskLevel: 'extreme' }, { lastRecordedIncidentDate: '1.1.2026' }];
  for (const field of invalid) {
    const result = await operator('POST', '/api/admin/profiles', { ...base, ...field });
    assert.equal(result.status, 400, JSON.stringify(field));
    assert.notEqual(result.body.error, 'Could not create profile.');
  }
  assert.equal((await operator('POST', '/api/admin/profiles', {})).status, 400);
});

test('demo profiles are described as fictional convictions', async () => {
  const { profiles } = (await user('GET', '/api/profiles')).body;
  assert.equal(profiles.length, 12);
  for (const { modusOperandi } of profiles) assert.match(modusOperandi, /^Fictional person with an invented conviction for .+ No real person/);
});

test('old chats are deleted after the retention period', () => {
  const { deleteOldConversations } = require('../src/services/supportService');
  const before = db.prepare('SELECT COUNT(*) AS count FROM support_conversations').get().count;
  assert.equal(deleteOldConversations(30), 0);
  db.prepare("UPDATE support_conversations SET updated_at = datetime('now', '-31 days')").run();
  assert.equal(deleteOldConversations(30), before);
});

test('a published profile keeps its required fields and records history', async () => {
  const complete = { firstName: 'Test', lastName: 'Profile', location: 'Centar', latitude: 43.85, longitude: 18.41 };
  const { id } = (await operator('POST', '/api/admin/profiles', { ...complete, location: ' ' })).body.profile;
  const path = `/api/admin/profiles/${id}`;

  assert.equal((await operator('PATCH', `${path}/publish`, { published: true })).status, 400);
  assert.equal((await operator('PUT', path, complete)).status, 200);
  assert.equal((await operator('PATCH', `${path}/publish`, { published: true })).status, 200);

  const rejected = await operator('PUT', path, { ...complete, location: '' });
  assert.equal(rejected.status, 400);
  assert.match(rejected.body.error, /location/);
  assert.equal((await operator('PUT', path, { ...complete, latitude: null })).status, 400);

  const { history } = (await operator('GET', `${path}/history`)).body;
  assert.deepEqual(history.map((entry) => entry.action), ['published', 'updated', 'created']);
  assert.deepEqual(history[1].changes, [{ field: 'location', from: null, to: 'Centar' }]);
});

test('analytics separates alerts generated, alerts viewed and profile views', async () => {
  const send = (event_type) => user('POST', '/api/analytics/events', { event_type, event_data: { profile_id: 'ALT-010' } });
  for (const type of ['alert_generated', 'alert_generated', 'alert_view', 'profile_view']) {
    assert.equal((await send(type)).status, 201);
  }
  assert.equal((await send('user_login')).status, 400);

  const { eventCounts, profileActivity } = (await operator('GET', '/api/analytics/summary')).body;
  assert.equal(eventCounts.alert_generated, 2);
  assert.deepEqual(profileActivity[0], {
    profile_id: 'ALT-010', alerts_generated: 2, alerts_viewed: 1, profile_views: 1,
  });
});

test('rejected photo uploads answer with JSON', async () => {
  const login = await fetch(`${url}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'person2@example.com', password: PASSWORD }),
  });
  const form = new FormData();
  form.append('photo', new Blob(['<svg/>'], { type: 'image/svg+xml' }), 'x.svg');
  const response = await fetch(`${url}/api/admin/upload-photo`, {
    method: 'POST', body: form, headers: { Cookie: login.headers.get('set-cookie').split(';')[0] },
  });
  assert.equal(response.status, 400);
  assert.ok((await response.json()).error);
});

test('deleting an account removes its data and sessions', async () => {
  await user('POST', '/api/conversations');
  assert.equal((await user('DELETE', '/api/auth/account', { password: 'wrong' })).status, 400);
  assert.equal((await operator('DELETE', '/api/auth/account', { password: PASSWORD })).status, 403);
  assert.equal((await user('DELETE', '/api/auth/account', { password: PASSWORD })).status, 200);
  assert.equal((await user('GET', '/api/auth/me')).status, 401);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM users WHERE email = 'person0@example.com'").get().count, 0);
  const { last_name } = getIdentity(0);
  const record = db.prepare('SELECT * FROM demo_identity_records WHERE last_name = ?').get(last_name);
  assert.equal(record.identity_number_encrypted, null);
  user = await register(0);
  assert.equal((await user('GET', '/api/auth/me')).status, 200);
});
