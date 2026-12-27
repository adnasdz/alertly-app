import { useEffect, useState } from 'react'
import { formatDate } from './formatDate.js'

const ACTIONS = {
  created: 'Created',
  updated: 'Edited',
  published: 'Published',
  unpublished: 'Unpublished',
  deleted: 'Deleted',
}

const FIELDS = { avatar: 'photo', modus_operandi: 'description' }

const show = (value) => (value === null || value === undefined || value === '' ? 'empty' : String(value))

export default function ProfileHistory({ profileId, published }) {
  const [history, setHistory] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true

    fetch(`/api/admin/profiles/${profileId}/history`, { credentials: 'include' })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error())))
      .then((data) => current && setHistory(data.history))
      .catch(() => current && setError('Could not load the change history.'))

    return () => {
      current = false
    }
  }, [profileId, published])

  return (
    <div className="admin-profile-description">
      <h3>Change history</h3>
      {error && <p role="alert">{error}</p>}
      {!history && !error && <p role="status">Loading history...</p>}
      {history?.length === 0 && <p>No changes recorded yet. Changes are saved from now on.</p>}
      {history?.length > 0 && (
        <ol className="admin-history">
          {history.map(({ id, action, admin_name: admin, created_at: createdAt, changes }) => (
            <li key={id}>
              <strong>{ACTIONS[action] ?? action}</strong> by {admin || 'a former admin'} · {formatDate(createdAt)}
              {changes.length > 0 && (
                <ul>
                  {changes.map(({ field, from, to }) => (
                    <li key={field}>{FIELDS[field] ?? field.replaceAll('_', ' ')}: {show(from)} → {show(to)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
