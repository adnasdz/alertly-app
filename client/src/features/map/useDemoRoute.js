import { useCallback, useEffect, useRef, useState } from 'react'
import { DEMO_DESTINATION, DEMO_START } from './data/demoRoute.js'
import { distanceInMeters } from './distance.js'
import { loadDemoRoute } from './walking-route/valhalla.js'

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
  const [routeStatus, setRouteStatus] = useState(enabled ? 'loading' : 'idle')
  const [routeMessage, setRouteMessage] = useState('')
  const [demoStep, setDemoStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const request = useRef(null)
  const demoPosition = demoRoute[Math.min(demoStep, demoRoute.length - 1)]
  const isDemoFinished = routeStatus === 'ready' && demoStep >= demoRoute.length - 1

  const reloadDemoRoute = useCallback(() => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setRouteStatus('loading')
    setRouteMessage('')
    setIsPlaying(false)
    setDemoStep(0)

    const timeout = window.setTimeout(() => controller.abort(), 20000)
    loadDemoRoute(DEMO_START, DEMO_DESTINATION, controller.signal)
      .then((route) => {
        if (controller.signal.aborted) throw new Error('The walkable demo route request timed out.')
        setDemoRoute(resampleRoute(route))
        setRouteStatus('ready')
      })
      .catch((error) => {
        if (request.current !== controller) return
        if (controller.signal.aborted) {
          setRouteMessage('The walkable demo route request timed out. Check your connection and retry.')
        } else {
          setRouteMessage(error.message || 'Could not load the walkable demo route. Check your connection and retry.')
        }
        setRouteStatus('error')
      })
      .finally(() => {
        window.clearTimeout(timeout)
        if (request.current === controller) request.current = null
      })

    return controller
  }, [])

  useEffect(() => {
    if (!enabled) return
    const controller = reloadDemoRoute()
    return () => {
      controller?.abort()
      if (request.current === controller) request.current = null
    }
  }, [enabled, reloadDemoRoute])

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
