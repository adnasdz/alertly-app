import { useLayoutEffect, useRef, useState } from 'react'

export function useMapViewport(isVisible, mobile, demo) {
  const { demoRoute, demoPosition, routeStatus: demoRouteStatus } = demo
  const mapRef = useRef(null)
  const pageRef = useRef(null)
  const [resetViewRequest, setResetViewRequest] = useState(0)

  useLayoutEffect(() => {
    if (!isVisible || mobile) return
    const page = pageRef.current
    const header = page.closest('.alertly-page').querySelector('.alertly-header')
    const mark = header.querySelector('.alertly-mark')
    const safety = header.querySelector('.safety-panel summary')
    const rail = page.querySelector('.map-view-controls')
    const toolbar = page.querySelector('.demo-toolbar')

    function alignControls() {
      const bounds = page.getBoundingClientRect()
      page.style.setProperty('--header-height', header.offsetHeight + 'px')
      page.style.setProperty('--map-left', mark.getBoundingClientRect().left - bounds.left + 'px')
      page.style.setProperty('--map-right', bounds.right - safety.getBoundingClientRect().right + 'px')
      page.style.setProperty('--rail-width', rail.getBoundingClientRect().width + 'px')
      page.style.setProperty('--toolbar-width', toolbar.getBoundingClientRect().width + 'px')
    }

    alignControls()
    const observer = new ResizeObserver(alignControls)
    for (const element of [page, header, mark, safety, rail, toolbar]) observer.observe(element)
    return () => observer.disconnect()
  }, [isVisible, mobile])

  function showRoute() {
    const map = mapRef.current
    if (!map || demoRoute.length < 2 || demoRouteStatus !== 'ready') return
    map.stop()
    map.invalidateSize({ pan: false })
    requestAnimationFrame(() => {
      map.invalidateSize({ pan: false })
      map.fitBounds(demoRoute, {
        padding: [64, 64],
        maxZoom: 15,
        animate: true,
        duration: 0.4,
      })
    })
  }

  function recenterDemo() {
    const map = mapRef.current
    if (!map) return
    map.stop()
    map.invalidateSize({ pan: false })
    requestAnimationFrame(() => {
      map.invalidateSize({ pan: false })
      map.panTo(demoPosition, { animate: true, duration: 0.35 })
    })
  }

  return {
    mapRef, pageRef, showRoute, recenterDemo, resetViewRequest,
    resetView: () => setResetViewRequest(request => request + 1),
  }
}
