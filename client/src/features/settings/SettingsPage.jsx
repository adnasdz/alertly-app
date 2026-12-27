import { EmergencyContactManager } from './EmergencyContactManager.jsx'
import { PrivacyControls } from './PrivacyControls.jsx'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import alertSoundUrl from '../alerts/proximity-alert.mp3'
import './settings.css'

function SoundPreview() {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const player = audio.current
    return () => player.pause()
  }, [])

  function togglePreview() {
    const player = audio.current
    if (playing) {
      player.pause()
      player.currentTime = 0
      setPlaying(false)
      return
    }
    setFailed(false)
    setPlaying(true)
    player.play().catch(error => {
      if (error.name === 'AbortError') return
      setPlaying(false)
      setFailed(true)
    })
  }

  return (
    <div className="sound-preview">
      <audio ref={audio} preload="none" src={alertSoundUrl} onEnded={() => setPlaying(false)} />
      <Button icon="headset" onClick={togglePreview}>
        {playing ? 'Stop Preview' : 'Preview Alert Sound'}
      </Button>
      {failed && <p role="alert">Could not play the preview. Check your audio settings.</p>}
    </div>
  )
}

export default function SettingsPage({
  visible,
  textSize,
  onTextSizeChange,
  contact,
  onContactChange,
  alertRadius,
  radiusOptions,
  onRadiusChange,
  alertsEnabled,
  onAlertsEnabledChange,
  soundEnabled,
  onSoundEnabledChange,
  theme,
  onThemeChange,
  onOpenPrototype,
  onOpenPrivacy,
  onAccountDeleted,
  onReplayGuide,
}) {
  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <header className="settings-page__header">
        <h2 id="settings-title">Settings</h2>
        <p>Manage your emergency contact, alerts and appearance.</p>
      </header>

      <div className="settings-grid">
        <section
          className="settings-card settings-card--contact"
          aria-labelledby="emergency-contact-title"
        >
          <div className="settings-card__header">
            <h3 id="emergency-contact-title"><Icon name="user" />Emergency Contact</h3>
            <p>The person you can call from Feeling Unsafe? in one tap.</p>
          </div>

          <EmergencyContactManager contact={contact} onChange={onContactChange} />
        </section>

        <section
          className="settings-card settings-card--map"
          aria-labelledby="appearance-title"
        >
          <div className="settings-card__header">
            <h3 id="appearance-title"><Icon name="edit" />Appearance and Accessibility</h3>
            <p>Choose how Alertly and the map look.</p>
          </div>

          <div className="settings-field">
            <label htmlFor="settings-theme">Theme</label>
            <select
              id="settings-theme"
              value={theme}
              onChange={(event) => onThemeChange(event.target.value)}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>
          <div className="settings-field">
            <label htmlFor="settings-text-size">Text size</label>
            <select id="settings-text-size" value={textSize} onChange={event => onTextSizeChange(event.target.value)}>
              <option value="small">Small</option>
              <option value="default">Default</option>
              <option value="large">Large</option>
            </select>
            <p className="settings-sample">Preview · Plan your journey and find support.</p>
          </div>
        </section>

        <section
          className="settings-card settings-card--alerts"
          aria-labelledby="alert-preferences-title"
        >
          <div className="settings-card__header">
            <h3 id="alert-preferences-title"><Icon name="siren" />Alerts and Sound</h3>
            <p id="proximity-alerts-hint">
              Show an alert when your location enters the selected radius. Visual proximity feedback remains on the map when alerts are off.
            </p>
          </div>

          <label className="settings-toggle">
            <span>Proximity alerts</span>
            <input
              type="checkbox"
              role="switch"
              checked={alertsEnabled}
              aria-describedby="proximity-alerts-hint"
              onChange={(event) => onAlertsEnabledChange(event.target.checked)}
            />
          </label>
          <label className="settings-toggle">
            <span>Alert sound</span>
            <input
              type="checkbox"
              role="switch"
              checked={soundEnabled}
              aria-describedby="alert-sound-hint"
              onChange={(event) => onSoundEnabledChange(event.target.checked)}
            />
          </label>
          <p id="alert-sound-hint" className="settings-field__hint">
            Turn this off to get silent, visual alerts only.
          </p>
          {visible && <SoundPreview />}
        </section>

        <section
          className="settings-card settings-card--map"
          aria-labelledby="map-preferences-title"
        >
          <div className="settings-card__header">
            <h3 id="map-preferences-title"><Icon name="pin" />Map Preferences</h3>
            <p>Choose when proximity alerts appear.</p>
          </div>

          <div className="settings-field">
            <label htmlFor="settings-alert-radius">Alert radius</label>
            <select
              id="settings-alert-radius"
              value={alertRadius}
              onChange={onRadiusChange}
              aria-describedby="settings-radius-hint"
            >
              {radiusOptions.map((radius) => (
                <option key={radius} value={radius}>
                  {radius.toLocaleString('en-GB')} m
                </option>
              ))}
            </select>

            <p id="settings-radius-hint" className="settings-field__hint">
              Changes apply immediately on the map.
            </p>
          </div>
        </section>
        <section className="settings-card settings-card--prototype" aria-labelledby="settings-prototype-title">
          <div className="settings-card__header">
            <h3 id="settings-prototype-title"><Icon name="shield" />Prototype Information</h3>
            <p>Alertly is a student project. Profiles and alerts are fictional. It cannot contact emergency services for you.</p>
          </div>
          <Button aria-haspopup="dialog" onClick={onOpenPrototype}>View safety notice</Button>
          <Button onClick={onReplayGuide}>Replay guided demo</Button>
        </section>
        <section className="settings-card settings-card--privacy" aria-labelledby="settings-privacy-title">
          <div className="settings-card__header">
            <h3 id="settings-privacy-title"><Icon name="shield" />Data and Privacy</h3>
            <p>See what is stored, and delete it. Finished chats are also deleted automatically.</p>
          </div>
          <PrivacyControls onOpenPrivacy={onOpenPrivacy} onAccountDeleted={onAccountDeleted} />
        </section>
      </div>
    </section>
  )
}
