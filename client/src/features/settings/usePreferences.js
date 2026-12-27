import { useState } from 'react'
import { prepareAlertSound, stopAlertSound } from '../alerts/alertSound.js'

export const ALERT_RADIUS_OPTIONS = [100, 250, 500, 1000]
// The closest profile on the demo route is about 270 m away, so a smaller default shows no alert.
const DEFAULT_ALERT_RADIUS = 500

const readTheme = (saved) => (saved === 'light' ? 'light' : 'dark')
const readTextSize = (saved) => (['small', 'large'].includes(saved) ? saved : 'default')
const readSwitch = (saved) => saved !== 'false'
const readRadius = (saved) =>
  ALERT_RADIUS_OPTIONS.includes(Number(saved)) ? Number(saved) : DEFAULT_ALERT_RADIUS

function useStoredSetting(key, read) {
  const [value, setValue] = useState(() => {
    try {
      return read(localStorage.getItem(key))
    } catch {
      return read(null)
    }
  })

  function save(next) {
    setValue(next)
    try {
      localStorage.setItem(key, String(next))
    } catch {
      // The setting still applies for this session.
    }
  }

  return [value, save]
}

/** Settings that belong to this device, not to an account. */
export function usePreferences() {
  const [theme, changeTheme] = useStoredSetting('alertly.theme', readTheme)
  const [textSize, changeTextSize] = useStoredSetting('alertly.textSize', readTextSize)
  const [alertRadius, changeAlertRadius] = useStoredSetting('alertly.alertRadius', readRadius)
  const [alertsEnabled, saveAlertsEnabled] = useStoredSetting('alertly.proximityAlertsEnabled', readSwitch)
  const [soundEnabled, saveSoundEnabled] = useStoredSetting('alertly.alertSoundEnabled', readSwitch)

  function changeAlertsEnabled(enabled) {
    if (!enabled) stopAlertSound()
    saveAlertsEnabled(enabled)
  }

  function changeSoundEnabled(enabled) {
    if (enabled) prepareAlertSound()
    else stopAlertSound()
    saveSoundEnabled(enabled)
  }

  return {
    theme, changeTheme,
    textSize, changeTextSize,
    alertRadius, changeAlertRadius,
    alertsEnabled, changeAlertsEnabled,
    soundEnabled, changeSoundEnabled,
  }
}
