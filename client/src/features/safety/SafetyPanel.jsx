export default function SafetyPanel() {
  return (
    <details className="safety-panel">
      <summary>Feeling Unsafe?</summary>

      <div className="safety-panel__content">
        <h2>Get Help</h2>

        <a className="safety-panel__call" href="tel:122">
          Call Police · 122
        </a>

        <p>Emergency contact: No contact saved.</p>
      </div>
    </details>
  )
}