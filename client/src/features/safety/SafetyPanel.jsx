export default function SafetyPanel({ emergencyContact }) {
  return (
    <details className="safety-panel">
      <summary>Feeling Unsafe?</summary>

      <div className="safety-panel__content">
        <h2>Get Help</h2>

        <a className="safety-panel__call" href="tel:122">
          Call Police · 122
        </a>

        {emergencyContact ? (
          <p>
            <a href={`tel:${emergencyContact.phone}`}>
              Call {emergencyContact.name}
            </a>
            <br />
            {emergencyContact.phone}
          </p>
        ) : (
          <p>Add a trusted contact in Settings.</p>
        )}
      </div>
    </details>
  )
}