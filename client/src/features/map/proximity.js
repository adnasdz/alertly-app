
import { distanceInMeters } from './distance.js'

export function findProfilesEnteringRadius(
  profiles,
  previousPosition,
  nextPosition,
  radius,
) {
  const enteringProfiles = []

  for (const profile of profiles) {
    // Skip profiles without valid coordinates.
    if (
      !Array.isArray(profile.coordinates) ||
      profile.coordinates.length !== 2 ||
      !profile.coordinates.every(Number.isFinite)
    ) {
      continue
    }

    const previousDistance = distanceInMeters(
      previousPosition,
      profile.coordinates,
    )

    const nextDistance = distanceInMeters(
      nextPosition,
      profile.coordinates,
    )

    if (previousDistance > radius && nextDistance <= radius) {
      enteringProfiles.push({
        id: profile.id,
        distance: Math.round(nextDistance),
      })
    }
  }

  return enteringProfiles
}
