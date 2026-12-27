import { useCallback, useEffect, useState } from 'react'

/** The signed-in user and the published profiles that only signed-in users can load. */
export function useSession() {
  const [currentUser, setCurrentUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [profiles, setProfiles] = useState([])
  const [profilesLoading, setProfilesLoading] = useState(false)
  const [profileError, setProfileError] = useState('')

  const loadProfiles = useCallback(async () => {
    setProfilesLoading(true)
    setProfileError('')

    try {
      const response = await fetch('/api/profiles', { credentials: 'include' })
      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Could not load profiles.')

      setProfiles(Array.isArray(data.profiles) ? data.profiles : [])
    } catch (error) {
      setProfiles([])
      setProfileError(error.message || 'Unable to load profiles.')
    } finally {
      setProfilesLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function checkSession() {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' })

        if (response.status >= 500) throw new Error('The server is not responding. Try again in a moment.')
        if (response.status === 401 || cancelled) return

        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Could not verify your session.')
        if (cancelled) return

        setCurrentUser(data.user)
        await loadProfiles()
      } catch (error) {
        if (!cancelled) setAuthError(error.message || 'Unable to connect to the server.')
      } finally {
        if (!cancelled) setAuthLoading(false)
      }
    }

    checkSession()

    return () => {
      cancelled = true
    }
  }, [loadProfiles])

  async function startSession(user) {
    setCurrentUser(user)
    setAuthError('')
    await loadProfiles()
  }

  function clearSession() {
    setCurrentUser(null)
    setProfiles([])
  }

  /** Resolves to true when the server has ended the session. */
  async function requestLogout() {
    if (logoutLoading) return false

    setLogoutLoading(true)
    setAuthError('')

    try {
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
      if (!response.ok) throw new Error('Could not sign out. Please try again.')
      return true
    } catch (error) {
      setAuthError(error.message || 'Unable to log out.')
      return false
    } finally {
      setLogoutLoading(false)
    }
  }

  return {
    currentUser, authLoading, authError, setAuthError, startSession, clearSession,
    requestLogout, logoutLoading, profiles, profilesLoading, profileError, loadProfiles,
  }
}
