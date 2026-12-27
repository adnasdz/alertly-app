import { useEffect, useMemo, useRef, useState } from 'react'
import { trackEvent } from '../../analytics.js'
import { distanceInMeters } from '../map/distance.js'
import { playAlertSound } from './alertSound.js'

function hasValidCoordinates(profile) {
  return (
    Array.isArray(profile.coordinates) &&
    profile.coordinates.length === 2 &&
    profile.coordinates.every(Number.isFinite)
  )
}

/**
 * Compares the demo position with every profile and records an alert when one enters the radius.
 * A profile that stays inside does not repeat its alert. Leaving and coming back does.
 */
export function useProximityAlerts({ profiles, position, demoStep, isPlaying, alertRadius, alertsEnabled, audible }) {
  const [alertHistory, setAlertHistory] = useState([])
  const tracker = useRef(null)

  const visibleProfiles = useMemo(() => profiles
    .filter(hasValidCoordinates)
    .map((profile) => ({ profile, distance: distanceInMeters(position, profile.coordinates) }))
    .sort((first, second) => first.distance - second.distance), [profiles, position])

  const currentProximity = useMemo(() => visibleProfiles
    .filter(({ distance }) => distance <= alertRadius)
    .map(({ profile, distance }) => ({
      id: profile.id,
      name: [profile.firstName, profile.lastName].filter(Boolean).join(' '),
      distance: Math.round(distance),
    })), [visibleProfiles, alertRadius])

  useEffect(() => {
    const nearbyIds = new Set(currentProximity.map(({ id }) => id))
    const previous = tracker.current
    const demoActive = isPlaying || demoStep > 0
    const justStarted = isPlaying && demoStep === 0 && !previous?.isPlaying
    const justEnabled = alertsEnabled && previous && !previous.alertsEnabled

    if (demoActive && alertsEnabled) {
      const entered = currentProximity.filter(({ id }) =>
        justStarted || justEnabled || !previous?.nearbyIds.has(id),
      )

      if (entered.length > 0) {
        if (audible) playAlertSound()
        entered.forEach(({ id, distance }) =>
          trackEvent('alert_generated', { profile_id: id, distance_m: distance, radius_m: alertRadius }))

        const createdAt = new Date().toISOString()
        setAlertHistory((history) => [
          ...entered.map((alert, index) => ({
            ...alert,
            eventId: history.length + index + 1,
            createdAt,
            radius: alertRadius,
          })),
          ...history,
        ])
      }
    }

    tracker.current = { nearbyIds, alertsEnabled, isPlaying }
  }, [alertRadius, alertsEnabled, audible, currentProximity, demoStep, isPlaying])

  return { visibleProfiles, currentProximity, alertHistory, clearAlerts: () => setAlertHistory([]) }
}
