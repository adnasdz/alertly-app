import { useState } from 'react'
import { adminRequest } from './adminApi.js'

/** Keeps a user's ID card number hidden until the administrator asks for it. */
export default function IdentityNumber({ user }) {
  const [number, setNumber] = useState(null)
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function toggle() {
    if (number) {
      setNumber(null)
      return
    }

    setIsLoading(true)
    setMessage('')
    try {
      const { identity_number } = await adminRequest(`/admin/users/${user.id}/identity`)
      setNumber(identity_number)
      if (!identity_number) setMessage('Not available')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <span role="status">{number || message}</span>{' '}
      <button
        type="button"
        disabled={isLoading}
        onClick={toggle}
        aria-label={`${number ? 'Hide' : 'Show'} ID card number of ${user.name}`}
      >
        {number ? 'Hide' : 'Show'}
      </button>
    </>
  )
}
