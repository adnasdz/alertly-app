import { distanceInMeters } from '../distance.js'

const METERS_PER_DEGREE = 6_371_000 * Math.PI / 180
const SIDES = 24

function metersPerLongitudeDegree(latitude) {
  return METERS_PER_DEGREE * Math.cos(latitude * Math.PI / 180)
}

export function exclusionPolygon([latitude, longitude], radius) {
  // Circumscribe the circle so the polygon also covers the area between vertices.
  const vertexRadius = (radius + 1) / Math.cos(Math.PI / SIDES)
  return Array.from({ length: SIDES }, (_, index) => {
    const angle = 2 * Math.PI * index / SIDES
    return [
      longitude + vertexRadius * Math.cos(angle) / metersPerLongitudeDegree(latitude),
      latitude + vertexRadius * Math.sin(angle) / METERS_PER_DEGREE,
    ]
  })
}

function interpolate(from, to, fraction) {
  return from.map((value, axis) => value + fraction * (to[axis] - value))
}

export function segmentInCircle(from, to, [latitude, longitude], radius) {
  const xScale = metersPerLongitudeDegree(latitude)
  const x = (from[1] - longitude) * xScale
  const y = (from[0] - latitude) * METERS_PER_DEGREE
  const dx = (to[1] - from[1]) * xScale
  const dy = (to[0] - from[0]) * METERS_PER_DEGREE
  const lengthSquared = dx * dx + dy * dy
  const offset = x * x + y * y - radius * radius
  if (lengthSquared === 0) return offset <= 0 ? [from, to] : null

  const projection = x * dx + y * dy
  const discriminant = projection * projection - lengthSquared * offset
  if (discriminant < 0) return null

  const root = Math.sqrt(discriminant)
  const enter = Math.max(0, (-projection - root) / lengthSquared)
  const exit = Math.min(1, (-projection + root) / lengthSquared)
  return enter <= exit ? [interpolate(from, to, enter), interpolate(from, to, exit)] : null
}

export function pointsContaining(position, profiles, radius) {
  return profiles.filter(({ coordinates }) => distanceInMeters(position, coordinates) <= radius)
}

export function evaluateRoute(route, profiles, radius, startAreas, destinationAreas) {
  const areas = new Map([...startAreas, ...destinationAreas].map((profile) => [profile.id, profile]))
  const crossings = []

  for (const profile of profiles) {
    for (let i = 1; i < route.coordinates.length; i += 1) {
      const crossing = segmentInCircle(route.coordinates[i - 1], route.coordinates[i], profile.coordinates, radius)
      if (!crossing) continue
      crossings.push(crossing)
      areas.set(profile.id, profile)
    }
  }

  return { ...route, areas: [...areas.values()], crossings, startAreas, destinationAreas, radius }
}
