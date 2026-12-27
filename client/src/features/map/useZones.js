import { useEffect, useState } from 'react'

/** Loads the demo zones the first time they are shown. */
export function useZones(shown) {
  const [zones, setZones] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!shown || zones) return undefined
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch('/api/zones', { credentials: 'include', signal: controller.signal })
        if (!response.ok) throw new Error('Request failed')
        const data = await response.json()
        // The database keeps longitude first. Leaflet needs latitude first.
        setZones(data.zones.map(({ polygon, ...zone }) => ({
          ...zone,
          points: polygon.map(([longitude, latitude]) => [latitude, longitude]),
        })))
        setError('')
      } catch {
        if (!controller.signal.aborted) setError('Demo zones could not be loaded. Turn them off and on to try again.')
      }
    }

    load()
    return () => controller.abort()
  }, [shown, zones])

  return { zones: shown && zones ? zones : [], error: shown ? error : '' }
}
