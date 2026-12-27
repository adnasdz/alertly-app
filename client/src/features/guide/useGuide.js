import { useState } from 'react'
import { GUIDE_STORAGE_KEY } from '../../storageKeys.js'

const STEPS = { radius: 0, start: 1, alert: 2, support: 3 }
const guideKey = (userId) => `${GUIDE_STORAGE_KEY}:${userId}`

function firstStep(userId) {
  if (userId === null) return null
  try {
    return localStorage.getItem(guideKey(userId)) === 'true' ? null : 0
  } catch {
    return null
  }
}

/** Progress of the first-visit tour. The step is null when the tour is closed. */
export function useGuide(userId) {
  const [guide, setGuide] = useState({ userId: null, step: null })
  if (guide.userId !== userId) setGuide({ userId, step: firstStep(userId) })

  const setStep = (step) => setGuide((current) => ({ ...current, step }))

  function completeGuideStep(name) {
    setGuide((current) =>
      current.step === STEPS[name] ? { ...current, step: current.step + 1 } : current)
  }

  function closeGuide() {
    setStep(null)
    try {
      localStorage.setItem(guideKey(userId), 'true')
    } catch {
      // The guide may show again next time.
    }
  }

  return { guideStep: guide.step, completeGuideStep, closeGuide, replayGuide: () => setStep(0) }
}
