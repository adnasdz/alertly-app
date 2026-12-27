import { useEffect, useEffectEvent } from 'react'

/**
 * Lets the browser's Back and Forward buttons move between pages.
 * The address never changes, so page names such as Silent Support stay out of the browser history.
 */
export function usePageHistory(home, onMove) {
  const move = useEffectEvent((event) => onMove(event.state?.page ?? home))

  useEffect(() => {
    window.history.replaceState({ page: home }, '')
    const handleMove = (event) => move(event)
    window.addEventListener('popstate', handleMove)
    return () => window.removeEventListener('popstate', handleMove)
  }, [home])
}

export function rememberPage(page) {
  window.history.pushState({ page }, '')
}
