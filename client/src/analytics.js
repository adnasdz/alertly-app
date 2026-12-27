/** Records one user action for the admin overview. A failure never interrupts the user. */
export function trackEvent(type, data = {}) {
  fetch('/api/analytics/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ event_type: type, event_data: data }),
  }).catch((error) => console.error('Could not record activity:', error))
}
