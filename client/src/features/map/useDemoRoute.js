import { useEffect, useState } from 'react'
import { DEMO_ROUTE } from './data/demoRoute.js'

const STEP_MS = 100
const LAST_STEP = DEMO_ROUTE.length - 1

export function useDemoRoute(onStep) {
  const [demoStep, setDemoStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const demoPosition = DEMO_ROUTE[demoStep]
  const isDemoFinished = demoStep === LAST_STEP

  useEffect(() => {
    if (!isPlaying || isDemoFinished) return

    const timer = window.setTimeout(() => {
      const nextStep = demoStep + 1
      onStep(demoPosition, DEMO_ROUTE[nextStep])
      setDemoStep(nextStep)

      if (nextStep === LAST_STEP) {
        setIsPlaying(false)
      }
    }, STEP_MS)

    return () => window.clearTimeout(timer)
  }, [demoStep, demoPosition, isDemoFinished, isPlaying, onStep])

  function toggleDemo() {
    setIsPlaying((playing) => !playing)
  }

  function resetRoute() {
    setIsPlaying(false)
    setDemoStep(0)
  }

  let demoButtonLabel = demoStep === 0 ? 'Start demo' : 'Resume'

  if (isPlaying) {
    demoButtonLabel = 'Pause'
  } else if (isDemoFinished) {
    demoButtonLabel = 'Demo complete'
  }

  return {
    demoStep,
    demoPosition,
    isDemoFinished,
    isPlaying,
    demoButtonLabel,
    toggleDemo,
    resetRoute,
  }
}
