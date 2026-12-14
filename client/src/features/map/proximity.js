import { distanceInMeters } from './distance.js'

export function findProfilesEnteringRadius(
  profiles,
  previousPosition,
  nextPosition,
  radius,
) {
  const enteringProfiles = []

  for (const profile of profiles) {
    const previousDistance = distanceInMeters(
      previousPosition,
      profile.coordinates,
    )
    const nextDistance = distanceInMeters(nextPosition, profile.coordinates)

    if (previousDistance > radius && nextDistance <= radius) {
      enteringProfiles.push({
        id: profile.id,
        distance: Math.round(nextDistance),
      })
    }
  }

  return enteringProfiles
}