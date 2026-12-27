import { useLayoutEffect, useRef } from 'react'
import { Button } from './ui/Button.jsx'
import { HELPLINES, PRIMARY_HELPLINE } from '../features/resources/resourcesData.js'
import './prototype.css'

export default function PrototypeDialog({ theme, onContinue }) {
  const dialogRef = useRef(null)
  const titleRef = useRef(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    titleRef.current.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="prototype-dialog"
      data-theme={theme}
      aria-labelledby="prototype-title"
      aria-describedby="prototype-intro"
      onCancel={(event) => event.preventDefault()}
    >
      <h2 id="prototype-title" ref={titleRef} tabIndex={-1}>Welcome to Alertly</h2>
      <em>Student project</em>
      <p id="prototype-intro">
        Alertly is a student project exploring how technology could support personal safety.
        Before continuing, please note:
      </p>
      <ul>
        <li><strong>Example data:</strong> Map profiles, their convictions and risk scenarios are fictional. They do not represent real offenders or verified threats.</li>
        <li><strong>Not an emergency service:</strong> Alertly is not connected to the police or emergency institutions.</li>
        <li><strong>Your safety comes first:</strong> Do not rely solely on Alertly in an emergency. Contact the appropriate emergency services.</li>
      </ul>
      <details>
        <summary>Emergency contacts (BiH)</summary>
        {[...HELPLINES, PRIMARY_HELPLINE].map(({ name, region, number, tel }) => (
          <a key={tel} href={`tel:${tel}`}>{name} ({region}) — {number}</a>
        ))}
      </details>
      <Button variant="primary" fullWidth onClick={onContinue}>I understand, continue</Button>
    </dialog>
  )
}
