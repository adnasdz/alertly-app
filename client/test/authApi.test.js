import test from 'node:test'
import assert from 'node:assert/strict'
import { authRequest } from '../src/features/auth/authApi.js'

test('login sends JSON with session credentials', async t => {
  const user = { id: 1, role: 'user' }
  const body = { email: 'test@example.com', password: 'sample' }
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/auth/login')
    assert.equal(options.method, 'POST')
    assert.equal(options.credentials, 'include')
    assert.equal(options.headers['Content-Type'], 'application/json')
    assert.deepEqual(JSON.parse(options.body), body)
    return Response.json({ user })
  })
  assert.deepEqual(await authRequest('/login', body), { user })
})

test('only a session check treats 401 as signed out', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ error: 'Denied' }, { status: 401 }))
  assert.equal(await authRequest('/me'), null)
  await assert.rejects(authRequest('/login', {}), /Denied/)
})

test('malformed successful responses cannot start a session', async t => {
  const bodies = ['<html>', '{', 'null', '{}', '{"user":{"id":0,"role":"user"}}']
  t.mock.method(globalThis, 'fetch', async () => new Response(bodies.shift()))
  while (bodies.length) await assert.rejects(authRequest('/me'), /Invalid/)
})
