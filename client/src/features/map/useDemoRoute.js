import { useCallback, useEffect, useRef, useState } from 'react'
import { DEMO_DESTINATION, DEMO_START } from './data/demoRoute.js'
import { decodePolyline6, resampleRoute, validateDemoRoute } from './routeGeometry.js'
// Valhalla pedestrian route, IUS to Stup, 3.621 km (OpenStreetMap contributors).
import savedShape from './data/ius-stup.json'
import { loadDemoRoute } from './walking-route/valhalla.js'

const STEP_MS = 45

export function useDemoRoute(enabled = true) {
  const [demoRoute, setDemoRoute] = useState([DEMO_START])
  const [routeStatus, setRouteStatus] = useState('loading')
  const [routeMessage, setRouteMessage] = useState('')
  const [demoStep, setDemoStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const request = useRef(null)
  const demoPosition = demoRoute[Math.min(demoStep, demoRoute.length - 1)]
  const isDemoFinished = routeStatus === 'ready' && demoStep >= demoRoute.length - 1

  function clearDemoRoute() {
    request.current?.abort()
    request.current = null
    resetRoute()
    setDemoRoute([DEMO_START])
    setRouteStatus('loading')
    setRouteMessage('')
  }

  const requestDemoRoute = useCallback(() => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    return loadDemoRoute(DEMO_START, DEMO_DESTINATION, controller.signal)
      .catch(() => {
        // A timeout uses the recording. A superseded request must leave state alone.
        if (request.current !== controller) return
        const route = validateDemoRoute(decodePolyline6(savedShape), DEMO_START, DEMO_DESTINATION)
        setRouteMessage('Using saved demo route.')
        return route
      })
      .then(route => {
        if (request.current !== controller) return
        setDemoRoute(resampleRoute(route))
        setRouteStatus('ready')
      })
      .catch(() => {
        if (request.current !== controller) return
        setRouteMessage('Could not load a valid IUS to Stup route. Please try again.')
        setRouteStatus('error')
      })
      .finally(() => {
        window.clearTimeout(timeout)
        if (request.current === controller) request.current = null
      })
  }, [])

  function reloadDemoRoute() {
    if (!enabled) return
    clearDemoRoute()
    return requestDemoRoute()
  }

  useEffect(() => {
    if (!enabled) return
    requestDemoRoute()
    return () => {
      request.current?.abort()
      request.current = null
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
    clearDemoRoute,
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
