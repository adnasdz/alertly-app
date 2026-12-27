import { distanceInMeters } from './distance.js'

export function decodePolyline6(shape) {
  if (typeof shape !== 'string' || !shape.length) throw new Error('Invalid route geometry')
  const coordinates = []
  let index = 0
  let latitude = 0
  let longitude = 0

  function readDelta() {
    let value = 0
    for (let shift = 0; index < shape.length && shift < 35; shift += 5) {
      const byte = shape.charCodeAt(index++) - 63
      if (byte < 0 || byte > 63) break
      value += (byte & 31) * 2 ** shift
      if (byte < 32) return value % 2 ? -(value + 1) / 2 : value / 2
    }
    throw new Error('Invalid route geometry')
  }

  while (index < shape.length) {
    latitude += readDelta()
    longitude += readDelta()
    if (Math.abs(latitude) > 90e6 || Math.abs(longitude) > 180e6) throw new Error('Invalid route coordinates')
    coordinates.push([latitude / 1e6, longitude / 1e6])
  }
  return coordinates
}

function validPoint(point) {
  return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite) &&
    Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180
}

export function validateDemoRoute(points, start, destination) {
  if (!Array.isArray(points) || points.length < 3 || !points.every(validPoint) ||
      !validPoint(start) || !validPoint(destination) ||
      distanceInMeters(start, points[0]) > 50 ||
      distanceInMeters(destination, points.at(-1)) > 50 ||
      points.some((point, i) => i && distanceInMeters(points[i - 1], point) > 500)) {
    throw new Error('Invalid IUS to Stup walking route.')
  }
  return points
}

const PLAYBACK_POINTS = 121

export function resampleRoute(route) {
  if (!Array.isArray(route) || route.length < 2 || !route.every(validPoint)) throw new Error('Invalid route geometry')

  const lengths = [0]
  for (let index = 1; index < route.length; index += 1) {
    lengths.push(lengths[index - 1] + distanceInMeters(route[index - 1], route[index]))
  }

  const totalLength = lengths.at(-1)
  if (totalLength <= 0) throw new Error('Empty route')

  let segment = 1
  return Array.from({ length: PLAYBACK_POINTS }, (_, index) => {
    const target = totalLength * index / (PLAYBACK_POINTS - 1)
    while (segment < lengths.length - 1 && lengths[segment] < target) segment += 1

    const segmentLength = lengths[segment] - lengths[segment - 1]
    const fraction = segmentLength === 0 ? 0 : (target - lengths[segment - 1]) / segmentLength
    return [
      route[segment - 1][0] + (route[segment][0] - route[segment - 1][0]) * fraction,
      route[segment - 1][1] + (route[segment][1] - route[segment - 1][1]) * fraction,
    ]
  })
}
