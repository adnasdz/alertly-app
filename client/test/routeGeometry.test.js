import test from 'node:test'
import assert from 'node:assert/strict'
import savedShape from '../src/features/map/data/ius-stup.json' with { type: 'json' }
import { DEMO_START, DEMO_DESTINATION } from '../src/features/map/data/demoRoute.js'
import { distanceInMeters } from '../src/features/map/distance.js'
import { decodePolyline6, resampleRoute, validateDemoRoute } from '../src/features/map/routeGeometry.js'
import { evaluateRoute } from '../src/features/map/walking-route/avoidance.js'

test('saved IUS to Stup walk produces 121 continuous playback positions', () => {
  const points = decodePolyline6(savedShape)
  validateDemoRoute(points, DEMO_START, DEMO_DESTINATION)
  const steps = resampleRoute(points)
  assert.equal(steps.length, 121)
  assert.deepEqual(steps[0], points[0])
  assert.deepEqual(steps.at(-1), points.at(-1))
  steps.slice(1).forEach((point, i) => assert.ok(distanceInMeters(steps[i], point) < 32))
})

test('rejects malformed polyline, invalid coordinates, wrong endpoints and gaps', () => {
  for (const shape of [null, '', '?', '_', '!!']) assert.throws(() => decodePolyline6(shape))
  const points = decodePolyline6(savedShape)
  const validate = route => validateDemoRoute(route, DEMO_START, DEMO_DESTINATION)
  assert.throws(() => validate(points.toReversed()))
  assert.throws(() => validate([DEMO_START, [NaN, 18], DEMO_DESTINATION]))
  assert.throws(() => validate([DEMO_START, points[1], DEMO_DESTINATION]))
})

test('distance uses meters and is symmetric', () => {
  const a = [0, 0]
  const b = [0, 1]
  assert.equal(distanceInMeters(a, a), 0)
  assert.ok(Math.abs(distanceInMeters(a, b) - 111195) < 1)
  assert.equal(distanceInMeters(a, b), distanceInMeters(b, a))
})

test('a segment crossing a profile radius counts even with both ends outside', () => {
  const profile = { id: 1, coordinates: [0, 0] }
  const other = { id: 2, coordinates: [1, 1] }
  const route = { coordinates: [[0, -0.002], [0, 0.002]] }
  const result = evaluateRoute(route, [profile, other], 50, [], [])
  assert.deepEqual(result.areas, [profile])
  assert.equal(result.crossings.length, 1)
})
