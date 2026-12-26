import { useLayoutEffect, useRef, useState } from 'react'
import { isInSarajevo } from '../data/sarajevoLandmarks.js'
import { findWalkingRoute } from './valhalla.js'

export function useWalkingRoute(isVisible, radius, profiles = [], profilesStatus = 'ready')  {
  const [open, setOpen] = useState(false)
  const [start, setStart] = useState(null)
  const [destination, setDestination] = useState(null)
  const [picking, setPicking] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [selection, setSelection] = useState('shortest')
  const [result, setResult] = useState(null)
  const [previousScope, setPreviousScope] = useState({ isVisible, radius, profilesStatus })
  const request = useRef(null)

  if (
    previousScope.isVisible !== isVisible ||
    previousScope.radius !== radius ||
    previousScope.profilesStatus !== profilesStatus
  ) {
    setPreviousScope({ isVisible, radius, profilesStatus })
    setLoading(false)
    setResult(null)
    setMessage(profilesStatus === 'error'
      ? 'Published profiles could not be loaded. Retry before calculating a route.'
      : '')
    if (!isVisible) {
      setOpen(false)
      setPicking(null)
      setDestination(null)
      setStart(null)
    }
  }

  useLayoutEffect(() => () => {
    request.current?.abort()
    request.current = null
  }, [isVisible, radius, profilesStatus])

  function cancelRoute() {
    request.current?.abort()
    request.current = null
    setLoading(false)
    setResult(null)
    setMessage('')
  }

  function close() {
    setOpen(false)
    resetPoints()
  }

  function resetPoints() {
    cancelRoute()
    setPicking(null)
    setStart(null)
    setDestination(null)
  }

  function swapPoints() {
    if (!start || !destination) return
    cancelRoute()
    setStart(destination)
    setDestination(start)
  }

  function selectPoint(point, place) {
    if (place && !isInSarajevo(place.coordinates)) {
      setMessage('Choose a point within Sarajevo.')
      return
    }
    cancelRoute()
    setPicking(null)
    if (point === 'start') setStart(place)
    else setDestination(place)
  }

  async function findRoute() {
    if (request.current || !start || !destination || profilesStatus !== 'ready') return

    const controller = new AbortController()
    request.current = controller
    const timeout = setTimeout(() => controller.abort(), 20000)
    setLoading(true)
    setMessage('')
    setResult(null)
    try {
      const route = await findWalkingRoute(
        start.coordinates, destination.coordinates, radius, controller.signal, profiles,
      )
      if (request.current !== controller) return
      if (route) {
        setSelection(route.identical ? 'shortest' : 'avoiding')
        setResult(route)
      } else setMessage('No walking route was found. Try selecting a nearby destination on a street or path.')
    } catch (error) {
      if (request.current !== controller) return
      if (controller.signal.aborted) setMessage('The routing request timed out. Try again.')
      else setMessage(error instanceof TypeError || error instanceof SyntaxError
        ? 'Could not reach the routing service. Check your connection and try again.'
        : error.message)
    } finally {
      clearTimeout(timeout)
      if (request.current === controller) {
        request.current = null
        setLoading(false)
      }
    }
  }

  return {
    open, setOpen, close, start, destination, selectPoint, picking, setPicking,
    selection, setSelection, resetPoints, swapPoints, loading, findRoute, message, result, profilesStatus,
  }
}
