import { useCallback, useEffect, useRef, useState } from 'react'
import { DEMO_DESTINATION, DEMO_START } from './data/demoRoute.js'
import { distanceInMeters } from './distance.js'
// Valhalla pedestrian route, IUS to Stup, 3.621 km (OpenStreetMap contributors).
import savedShape from './data/ius-stup.json'
import { decodePolyline6, loadDemoRoute } from './walking-route/valhalla.js'

const STEP_MS = 30
const PLAYBACK_POINTS = 121

function resampleRoute(route) {
  if (route.length < 2) return route

  const lengths = [0]
  for (let index = 1; index < route.length; index += 1) {
    lengths.push(lengths[index - 1] + distanceInMeters(route[index - 1], route[index]))
  }

  const totalLength = lengths.at(-1)
  if (totalLength <= 0) return route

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

export function useDemoRoute(enabled = true) {
  const [demoRoute, setDemoRoute] = useState([DEMO_START])
  const [routeStatus, setRouteStatus] = useState('loading')
  const [routeMessage, setRouteMessage] = useState('')
  const [demoStep, setDemoStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const request = useRef(null)
  const demoPosition = demoRoute[Math.min(demoStep, demoRoute.length - 1)]
  const isDemoFinished = routeStatus === 'ready' && demoStep >= demoRoute.length - 1

  const requestDemoRoute = useCallback(() => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    loadDemoRoute(DEMO_START, DEMO_DESTINATION, controller.signal)
      .catch(() => {
        if (request.current !== controller) return
        setRouteMessage('Using saved demo route.')
        return decodePolyline6(savedShape)
      })
      .then((route) => {
        if (request.current !== controller) return
        setDemoRoute(resampleRoute(route))
        setRouteStatus('ready')
      })
      .finally(() => {
        window.clearTimeout(timeout)
        if (request.current === controller) request.current = null
      })

    return controller
  }, [])

  function reloadDemoRoute() {
    setRouteStatus('loading')
    setRouteMessage('')
    resetRoute()
    requestDemoRoute()
  }

  useEffect(() => {
    if (!enabled) return
    const controller = requestDemoRoute()
    return () => {
      controller?.abort()
      if (request.current === controller) request.current = null
    }
  }, [enabled, requestDemoRoute])

  useEffect(() => {
    if (!isPlaying || routeStatus !== 'ready' || isDemoFinished) return

    const timer = window.setTimeout(() => {
      const nextStep = demoStep + 1
      setDemoStep(nextStep)

      if (nextStep >= demoRoute.length - 1) setIsPlaying(false)
    }, STEP_MS)

    return () => window.clearTimeout(timer)
  }, [demoRoute, demoStep, isDemoFinished, isPlaying, routeStatus])

  function toggleDemo() {
    if (routeStatus !== 'ready') return
    setIsPlaying((playing) => !playing)
  }

  function pauseDemo() {
    setIsPlaying(false)
  }

  function resetRoute() {
    setIsPlaying(false)
    setDemoStep(0)
  }

  let demoButtonLabel = demoStep === 0 ? 'Start route' : 'Resume'

  if (isPlaying) {
    demoButtonLabel = 'Pause'
  } else if (isDemoFinished) {
    demoButtonLabel = 'Route complete'
  }

  return {
    demoRoute,
    routeStatus,
    routeMessage,
    reloadDemoRoute,
    demoStep,
    demoPosition,
    isDemoFinished,
    isPlaying,
    demoButtonLabel,
    toggleDemo,
    pauseDemo,
    resetRoute,
  }
}
