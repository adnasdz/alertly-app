import { useEffect, useState } from 'react'
import { CONTACT_STORAGE_KEY } from '../../storageKeys.js'

const contactKey = (userId) => `${CONTACT_STORAGE_KEY}:${userId}`

function readContact(userId) {
  if (userId === null) return null
  try {
    return JSON.parse(localStorage.getItem(contactKey(userId)))
  } catch {
    // Missing or unreadable contacts start empty.
    return null
  }
}

/** The trusted contact of one account. It is stored only on this device. */
export function useEmergencyContact(userId) {
  const [saved, setSaved] = useState({ userId: null, contact: null })
  if (saved.userId !== userId) setSaved({ userId, contact: readContact(userId) })

  useEffect(() => {
    try {
      // The old shared entry has no verifiable owner.
      localStorage.removeItem(CONTACT_STORAGE_KEY)
    } catch {
      // Storage may be disabled.
    }
  }, [])

  function saveContact(contact) {
    if (userId === null) return
    setSaved({ userId, contact })

    try {
      if (contact) localStorage.setItem(contactKey(userId), JSON.stringify(contact))
      else localStorage.removeItem(contactKey(userId))
    } catch {
      // The contact still applies for this session.
    }
  }

  return [saved.contact, saveContact]
}
