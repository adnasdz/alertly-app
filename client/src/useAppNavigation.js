import { useEffect, useState } from 'react'
import { stopAlertSound } from './features/alerts/alertSound.js'
import { useDemoRoute } from './features/map/useDemoRoute.js'
import { trackEvent } from './analytics.js'
import { rememberPage, usePageHistory } from './usePageHistory.js'

const HOME_PAGE = 'About'
export const PAGES = [HOME_PAGE, 'Map', 'Alerts', 'Resources', 'Education', 'Silent Support', 'Settings']

export function useAppNavigation(currentUser, discreet, completeGuideStep) {
  const [activePage, setActivePage] = useState(HOME_PAGE)
  const [mapTool, setMapTool] = useState(null)
  const [hasOpenedMap, setHasOpenedMap] = useState(false)
  const [sosFocusRequest, setSosFocusRequest] = useState(0)
  const [supportView, setSupportView] = useState('menu')

  const demo = useDemoRoute(hasOpenedMap)
  const { isPlaying, pauseDemo } = demo

  useEffect(() => {
    if ((activePage !== 'Map' || discreet) && isPlaying) {
      pauseDemo()
      stopAlertSound()
    }
  }, [activePage, discreet, isPlaying, pauseDemo])

  function openSosLines() {
    navigate('Resources')
    setSosFocusRequest((request) => request + 1)
  }

  function showPage(page, tool = null) {
    setMapTool(tool)
    if (page === 'Map') {
      setHasOpenedMap(true)
      if (activePage !== 'Map') trackEvent('map_opened')
    }
    if (page !== 'Map' && isPlaying) {
      pauseDemo()
      stopAlertSound()
    }
    if (page === 'Silent Support') {
      setSupportView('menu')
      completeGuideStep('support')
    }
    setActivePage(page)
  }

  function navigate(page, tool) {
    if (page !== activePage) rememberPage(page)
    showPage(page, tool)
  }

  usePageHistory(HOME_PAGE, (page) => {
    if (!currentUser || currentUser.role === 'admin') return
    showPage(PAGES.includes(page) || page === 'Privacy' ? page : HOME_PAGE)
  })

  function resetNavigation() {
    setActivePage(HOME_PAGE)
    setHasOpenedMap(false)
    stopAlertSound()
    demo.clearDemoRoute()
  }

  return {
    activePage, navigate, mapTool, hasOpenedMap, demo, openSosLines, sosFocusRequest,
    supportView, setSupportView, resetNavigation,
    returnHome: () => setActivePage(HOME_PAGE),
    returnToSupport: () => setActivePage('Silent Support'),
  }
}
