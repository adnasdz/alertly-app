import { useState } from 'react'

export default function SettingsPage({ contact, onSave }) {
  const [name, setName] = useState(contact?.name ?? '')
  const [phone, setPhone] = useState(contact?.phone ?? '')
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    const cleanName = name.trim()
    const cleanPhone = phone.trim().replace(/[\s()-]/g, '')

    if (!cleanName) {
      setMessage('Enter a contact name.')
      return
    }

    if (!/^\+?\d{7,15}$/.test(cleanPhone)) {
      setMessage('Enter a phone number with 7 to 15 digits.')
      return
    }

    try {
      onSave({ name: cleanName, phone: cleanPhone })
      setMessage('Emergency contact saved.')
    } catch {
      setMessage('Your browser could not save the contact.')
    }
  }

  function removeContact() {
    try {
      onSave(null)
      setName('')
      setPhone('')
      setMessage('Emergency contact removed.')
    } catch {
      setMessage('Your browser could not remove the contact.')
    }
  }

  return (
    <details className="alerts-history">
      <summary>Settings</summary>

      <h2>Emergency Contact</h2>
      <form onSubmit={handleSubmit}>
        <p>
          <label>
            Contact name{' '}
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
        </p>

        <p>
          <label>
            Phone number{' '}
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
          </label>
        </p>

        <button type="submit">Save contact</button>

        {contact && (
          <button type="button" onClick={removeContact}>
            Remove contact
          </button>
        )}

        <p role="status">{message}</p>
      </form>
    </details>
  )
}