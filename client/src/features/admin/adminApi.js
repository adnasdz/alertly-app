/** Calls the admin API and returns its data. Throws an error with a readable message. */
export async function adminRequest(path, { body, ...options } = {}) {
  const isForm = body instanceof FormData
  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: 'include',
    headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
    body: body && !isForm ? JSON.stringify(body) : body,
  })

  // A stopped server answers with an empty page instead of JSON
  const data = await response.json().catch(() => ({ error: 'The server is not responding. Try again in a moment.' }))
  if (!response.ok) throw new Error(data.error || 'The request failed. Please try again.')

  return data
}
