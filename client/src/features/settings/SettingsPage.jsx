import { EmergencyContactManager } from './EmergencyContactManager.jsx'
import { ShareLocationSettings } from './ShareLocationSettings.jsx'
import './settings.css'

export default function SettingsPage({
  contact,
  onContactChange,
  supportLocationSharing,
  onSupportLocationSharingChange,
  alertRadius,
  radiusOptions,
  onRadiusChange,
  alertsEnabled,
  onAlertsEnabledChange,
  theme,
  onThemeChange,
}) {
  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <header className="settings-page__header">
        <h2 id="settings-title">Settings</h2>
        <p>Manage your emergency contact, location sharing, alerts and appearance.</p>
      </header>

      <div className="settings-grid">
        <section
          className="settings-card settings-card--contact"
          aria-labelledby="emergency-contact-title"
        >
          <div className="settings-card__header">
            <h3 id="emergency-contact-title">Emergency Contact</h3>
            <p>The person you can call from Feeling Unsafe? in one tap.</p>
          </div>

          <EmergencyContactManager contact={contact} onChange={onContactChange} />
        </section>

        <section
          className="settings-card settings-card--map"
          aria-labelledby="share-location-title"
        >
          <div className="settings-card__header">
            <h3 id="share-location-title">Share My Location</h3>
            <p>Control location access and create a link you can send to someone you trust.</p>
          </div>

          <ShareLocationSettings
            supportSharing={supportLocationSharing}
            onSupportSharingChange={onSupportLocationSharingChange}
          />
        </section>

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
