import { useCallback, useEffect, useRef, useState } from 'react'

import { authRequest } from './authApi.js'

/** The signed-in user and the published profiles that only signed-in users can load. */
export function useSession() {
  const [currentUser, setCurrentUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [profiles, setProfiles] = useState([])
  const [profilesLoading, setProfilesLoading] = useState(false)
  const [profileError, setProfileError] = useState('')

  const sessionRequest = useRef(null)
  const profileRequest = useRef(null)

  const loadProfiles = useCallback(async () => {
    profileRequest.current?.abort()
    const controller = new AbortController()
    profileRequest.current = controller
    setProfilesLoading(true)
    setProfileError('')

    try {
      const response = await fetch('/api/profiles', { credentials: 'include', signal: controller.signal })
      const data = await response.json()
      if (profileRequest.current !== controller) return

      if (!response.ok) throw new Error(data.error || 'Could not load profiles.')

      setProfiles(Array.isArray(data.profiles) ? data.profiles : [])
    } catch (error) {
      if (profileRequest.current !== controller) return
      setProfiles([])
      setProfileError(error.message || 'Unable to load profiles.')
    } finally {
      if (profileRequest.current === controller) {
        profileRequest.current = null
        setProfilesLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    sessionRequest.current = controller

    async function checkSession() {
      try {
        const data = await authRequest('/me', undefined, controller.signal)
        if (!data || controller.signal.aborted) return
        setCurrentUser(data.user)
        await loadProfiles()
      } catch (error) {
        if (!controller.signal.aborted) setAuthError(error.message || 'Unable to connect to the server.')
      } finally {
        if (!controller.signal.aborted) setAuthLoading(false)
      }
    }

    checkSession()

    return () => {
      controller.abort()
      profileRequest.current?.abort()
      profileRequest.current = null
    }
  }, [loadProfiles])

  async function startSession(user) {
    sessionRequest.current?.abort()
    setAuthLoading(false)
    setProfiles([])
    setCurrentUser(user)
    setAuthError('')
    await loadProfiles()
  }

  function clearSession() {
    sessionRequest.current?.abort()
    profileRequest.current?.abort()
    profileRequest.current = null
    setAuthLoading(false)
    setAuthError('')
    setProfilesLoading(false)
    setProfileError('')
    setCurrentUser(null)
    setProfiles([])
  }

  /** Resolves to true when the server has ended the session. */
  async function requestLogout() {
    if (logoutLoading) return false

    setLogoutLoading(true)
    setAuthError('')

    try {
      await authRequest('/logout')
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
