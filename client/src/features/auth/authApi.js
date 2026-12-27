const sessionPaths = new Set(['/me', '/login', '/register', '/password-reset/confirm'])

export async function authRequest(path, body, signal) {
  const response = await fetch('/api/auth' + path, {
    method: path === '/me' ? 'GET' : 'POST',
    credentials: 'include',
    signal,
    ...(body !== undefined && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  })
  if (path === '/me' && response.status === 401) return null

  const data = await response.json().catch(() => null)
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid server response. Please try again.')
  }
  if (!response.ok) {
    throw new Error(data.error || data.message || 'The request failed. Please try again.')
  }
  if (sessionPaths.has(path)) {
    const user = data.user
    if (!Number.isSafeInteger(user?.id) || user.id <= 0 || !['user', 'admin'].includes(user.role)) {
      throw new Error('Invalid user in server response. Please try again.')
    }
  }
  return data
}
