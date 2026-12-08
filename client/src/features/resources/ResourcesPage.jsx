import './resources.css'

export default function ResourcesPage({ onOpenSettings }) {
  return (
    <section className="settings-page resources-page" aria-labelledby="resources-title">
      <header className="settings-page__header">
        <h2 id="resources-title">Resources</h2>
        <p>Find emergency assistance and support in Sarajevo.</p>
      </header>

      <div className="settings-grid">
        <section className="settings-card settings-card--contact">
          <div className="settings-card__header">
            <h3>Police</h3>
            <p>Call the police if you are in immediate danger.</p>
          </div>

          <a className="resources-action" href="tel:122">
            Call 122
          </a>
        </section>

        <section className="settings-card settings-card--alerts">
          <div className="settings-card__header">
            <h3>Domestic Violence SOS Line</h3>
            <p>
              A 24-hour support line operated by Foundation of Local Democracy.
              You can call anonymously.
            </p>
          </div>

          <div className="resources-actions">
            <a className="resources-action" href="tel:+38733222000">
              Call 033 222 000
            </a>
            <a className="resources-source" href="https://fld.ba/bs/servisi/sos">
              About the SOS line
            </a>
          </div>
        </section>

        <section className="settings-card settings-card--map">
          <div className="settings-card__header">
            <h3>Trusted Contact</h3>
            <p>
              Save someone you trust in Settings so you can find their number
              quickly in Feeling Unsafe?
            </p>
          </div>

          <button className="resources-action" type="button" onClick={onOpenSettings}>
            Open Settings
          </button>
        </section>
      </div>
    </section>
  )
}