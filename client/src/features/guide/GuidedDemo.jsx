import { Button } from '../../components/ui/Button.jsx'
import styles from './GuidedDemo.module.css'

/** First-visit tour. It moves on when the user really does the step in the app. */
export default function GuidedDemo({ step, page, mobile, alertRadius, hasAlerts, routeFinished, onNavigate, onKeepRadius, onClose }) {
  const onMap = page === 'Map'
  const openMap = !onMap && { label: 'Open the map', onClick: () => onNavigate('Map') }

  const alertText = routeFinished
    ? `No profile came within ${alertRadius} m. Choose 500 m or more, press Reset and start again.`
    : 'Let the route run until a profile enters your radius. Alerts must be on in Settings.'

  const steps = [
    {
      title: 'Choose your alert radius',
      text: mobile
        ? 'Open Route Controls on the map and pick how close a fictional profile may come.'
        : 'Pick how close a fictional profile may come, next to Start route.',
      action: openMap || { label: `Keep ${alertRadius} m`, onClick: onKeepRadius },
    },
    {
      title: 'Start the demo',
      text: 'Press Start route and watch the marker walk through Sarajevo.',
      action: openMap,
    },
    {
      title: 'Explore an alert',
      text: hasAlerts
        ? 'You got an alert. Open it from the Alerts page.'
        : alertText,
      action: hasAlerts ? page !== 'Alerts' && { label: 'Open Alerts', onClick: () => onNavigate('Alerts') } : openMap,
    },
    {
      title: 'Try Silent Support',
      text: 'See how to ask for help without speaking.',
      action: { label: 'Open Silent Support', onClick: () => onNavigate('Silent Support') },
    },
  ]
  const current = steps[step]

  return (
    <aside className={styles.guide} data-guide aria-label="Guided demo">
      <div className={styles.text} role="status">
        <strong>{current ? `${step + 1} of ${steps.length} · ${current.title}` : 'That’s the tour'}</strong>
        <p>{current ? current.text : 'Open Human Support and choose Try sample chat to practise. Nothing is sent.'}</p>
      </div>
      <div className={styles.actions}>
        {current?.action && <Button variant="primary" onClick={current.action.onClick}>{current.action.label}</Button>}
        <Button onClick={onClose}>{current ? 'Skip' : 'Finish'}</Button>
      </div>
    </aside>
  )
}
