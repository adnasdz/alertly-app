import { useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { CHECKLIST_STORAGE_KEY } from '../../storageKeys.js'
import styles from '../../styles/InformationPage.module.css'

const items = [
  ['contact', 'Choose a trusted person and save their number.'],
  ['numbers', 'Learn local emergency numbers, including 122 for police in BiH.'],
  ['route', 'Plan my journey and an alternative way home.'],
  ['checkin', 'Agree on a check-in time and what to do if I miss it.'],
  ['code', 'Choose a code word for asking someone I trust for help.'],
  ['phone', 'Charge my phone before I leave.'],
]

export default function SafetyChecklist({ userId }) {
  const key = `${CHECKLIST_STORAGE_KEY}:${userId}`
  const [warning, setWarning] = useState(false)
  const [checked, setChecked] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      return items.filter(([id]) => Array.isArray(saved) && saved.includes(id)).map(([id]) => id)
    } catch {
      return []
    }
  })

  function update(next) {
    setChecked(next)
    try {
      if (next.length) localStorage.setItem(key, JSON.stringify(next))
      else localStorage.removeItem(key)
      setWarning(false)
    } catch {
      setWarning(true)
    }
  }

  return (
    <section className={styles.checklist} aria-labelledby="checklist-heading">
      <h2 id="checklist-heading">My Personal Safety Checklist</h2>
      <div className={styles.progress}>
        <progress value={checked.length} max={items.length} aria-label="Checklist progress" />
        <span role="status">{checked.length} of {items.length} complete</span>
      </div>
      <div className={styles.items}>
        {items.map(([id, label]) => (
          <label key={id}>
            <input type="checkbox" checked={checked.includes(id)}
              onChange={event => update(event.target.checked
                ? [...checked, id] : checked.filter(item => item !== id))} />
            {label}
          </label>
        ))}
      </div>
      {warning && <p role="alert">Progress could not be saved on this device.</p>}
      <Button disabled={!checked.length} onClick={() => update([])}>Reset checklist</Button>
    </section>
  )
}
