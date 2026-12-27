
import { decodePolyline6, validateDemoRoute } from '../routeGeometry.js'
import { evaluateRoute, exclusionPolygon, pointsContaining } from './avoidance.js'

const DEMO_ENDPOINT = 'https://valhalla1.openstreetmap.de'
const clientId = import.meta.env.VITE_VALHALLA_CLIENT_ID?.trim() || 'alertly-student-prototype'

function configuredEndpoint() {
  try {
    const url = new URL(import.meta.env.VITE_VALHALLA_URL?.trim() || DEMO_ENDPOINT, window.location.origin)
    if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password && !url.search && !url.hash) {
      return url
    }
  } catch {
    return null
  }
  return null
}

const endpoint = configuredEndpoint()

function readTrip(trip) {
  const leg = trip?.legs?.[0]
  const summary = trip?.summary
  if (!leg?.shape || !Number.isFinite(summary?.time) ||
      !Number.isFinite(summary?.length)) {
    throw new Error('The routing service did not return a complete walking route.')
  }

  const coordinates = decodePolyline6(leg.shape)
  if (coordinates.length < 2) throw new Error('No walking route was found between these points.')

  return {
    coordinates,
    seconds: summary.time,
    kilometers: summary.length,
  }
}

async function requestRoutes(start, destination, signal, polygons = [], shortest = false) {
  signal.throwIfAborted()
  if (!endpoint) throw new Error('Walking routing is unavailable. The Valhalla URL needs to be configured.')
  const response = await fetch(`${endpoint.href.replace(/\/$/, '')}/route`, {
    method: 'POST',
    signal,
    credentials: 'omit',
    redirect: 'error',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-Client-Id': clientId },
    body: JSON.stringify({
      locations: [start, destination].map(([lat, lon]) => ({ lat, lon, radius: 50 })),
      costing: 'pedestrian',
      costing_options: { pedestrian: { use_ferry: 0, ...(shortest && { shortest }) } },
      units: 'kilometers',
      shape_format: 'polyline6',
      directions_type: 'none',
      alternates: 2,
      ...(polygons.length && { exclude_polygons: polygons }),
    }),
  })

  if (response.status === 429) throw new Error('The routing service is busy. Wait a moment before trying again.')
  const data = await response.json()
  signal.throwIfAborted()
  if (!response.ok) {
    if ([170, 171, 442].includes(data.error_code)) return []
    if (polygons.length && [167, 176].includes(data.error_code)) return []
    throw new Error('The routing service could not calculate this route. Try again in a moment.')
  }

  return [data.trip, ...(data.alternates ?? []).map(({ trip }) => trip)].map(readTrip)
}

export async function loadDemoRoute(start, destination, signal) {
  const routes = await requestRoutes(start, destination, signal)
  const route = routes.sort((first, second) => first.seconds - second.seconds)[0]
  if (!route || route.seconds <= 0 || route.kilometers <= 0) {
    throw new Error('Invalid IUS to Stup walking route.')
  }
  return validateDemoRoute(route.coordinates, start, destination)
}

export async function findWalkingRoute(start, destination, radius, signal, profiles = []) {
  const validProfiles = profiles.filter(
    ({ coordinates }) =>
      Array.isArray(coordinates) &&
      coordinates.length === 2 &&
      coordinates.every(Number.isFinite),
  )

  const startAreas = pointsContaining(start, validProfiles, radius)
  const destinationAreas = pointsContaining(destination, validProfiles, radius)

  const endpointIds = new Set(
    [...startAreas, ...destinationAreas].map(({ id }) => id),
  )

  const polygons = validProfiles
    .filter(({ id }) => !endpointIds.has(id))
    .map(({ coordinates }) => exclusionPolygon(coordinates, radius))

  const evaluate = (route) =>
    evaluateRoute(route, validProfiles, radius, startAreas, destinationAreas)

  const byDistance = (a, b) => a.kilometers - b.kilometers || a.seconds - b.seconds
  const unrestricted = (await requestRoutes(start, destination, signal, [], true)).map(evaluate)
  const shortest = unrestricted.sort(byDistance)[0]
  if (!shortest) return null

  // Endpoint areas cannot be avoided, so skip detours if already at that minimum.
  const constrained = shortest.areas.length > endpointIds.size && polygons.length
    ? (await requestRoutes(start, destination, signal, polygons)).map(evaluate)
    : []

  const avoiding = [...unrestricted, ...constrained].sort((a, b) =>
    a.areas.length - b.areas.length || byDistance(a, b),
  )[0]
  const identical = shortest === avoiding || (
    shortest.coordinates.length === avoiding.coordinates.length &&
    shortest.coordinates.every(([lat, lon], i) =>
      lat === avoiding.coordinates[i][0] && lon === avoiding.coordinates[i][1])
  )
  return { shortest, avoiding, identical, profileCount: validProfiles.length }
}
