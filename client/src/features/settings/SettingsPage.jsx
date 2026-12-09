import { useState } from 'react'
import './settings.css'

export default function SettingsPage({
  contact,
  onSave,
  alertRadius,
  radiusOptions,
  onRadiusChange,
  alertsEnabled,
onAlertsEnabledChange,
theme,
onThemeChange,
}) {
  const [name, setName] = useState(contact?.name ?? '')
  const [phone, setPhone] = useState(contact?.phone ?? '')
  const [feedback, setFeedback] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()

    const cleanName = name.trim()
    const cleanPhone = phone.trim().replace(/[\s()-]/g, '')

    if (!cleanName) {
      setFeedback({ type: 'error', text: 'Enter a contact name.' })
      return
    }

    if (!/^\+?\d{7,15}$/.test(cleanPhone)) {
      setFeedback({
        type: 'error',
        text: 'Enter a phone number with 7 to 15 digits.',
      })
      return
    }

    try {
      onSave({ name: cleanName, phone: cleanPhone })
      setName(cleanName)
      setPhone(cleanPhone)
      setFeedback({ type: 'success', text: 'Emergency contact saved.' })
    } catch {
      setFeedback({
        type: 'error',
        text: 'Your browser could not save the contact.',
      })
    }
  }

  function removeContact() {
    try {
      onSave(null)
      setName('')
      setPhone('')
      setFeedback({ type: 'success', text: 'Emergency contact removed.' })
    } catch {
      setFeedback({
        type: 'error',
        text: 'Your browser could not remove the contact.',
      })
    }
  }

  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <header className="settings-page__header">
        <h2 id="settings-title">Settings</h2>
        <p>Manage your alert radius and trusted contact.</p>
      </header>

      <div className="settings-grid">

<section
  className="settings-card settings-card--map"
  aria-labelledby="appearance-title"
>
  <div className="settings-card__header">
    <h3 id="appearance-title">Appearance</h3>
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
</section>

        <section
          className="settings-card settings-card--contact"
          aria-labelledby="emergency-contact-title"
        >
          <div className="settings-card__header">
            <h3 id="emergency-contact-title">Emergency Contact</h3>
          </div>

          <form className="settings-form" onSubmit={handleSubmit}>
            <div className="settings-field">
              <label htmlFor="settings-contact-name">Contact name</label>
              <input
                id="settings-contact-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setFeedback(null)
                }}
                required
              />
            </div>

            <div className="settings-field">
              <label htmlFor="settings-contact-phone">Phone number</label>
              <input
                id="settings-contact-phone"
                type="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value)
                  setFeedback(null)
                }}
                required
              />
            </div>

            <div className="settings-actions">
              <button type="submit" className="settings-button--primary">
                Save contact
              </button>

              {contact && (
                <button type="button" onClick={removeContact}>
                  Remove
                </button>
              )}
            </div>

            <p
              className="settings-feedback"
              data-type={feedback?.type}
              role="status"
            >
              {feedback?.text}
            </p>
          </form>
        </section>

        <section
  className="settings-card settings-card--alerts"
  aria-labelledby="alert-preferences-title"
>
  <div className="settings-card__header">
    <h3 id="alert-preferences-title">Alert Preferences</h3>
    <p id="proximity-alerts-hint">
      Show an alert when your demo location enters the selected radius.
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
</section>

        <section
          className="settings-card settings-card--map"
          aria-labelledby="map-preferences-title"
        >
          <div className="settings-card__header">
            <h3 id="map-preferences-title">Map Preferences</h3>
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

      </div>
    </section>
  )
}