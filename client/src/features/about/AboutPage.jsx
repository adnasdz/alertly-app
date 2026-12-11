import { Button } from '../../components/ui/Button.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import styles from '../../styles/InformationPage.module.css'

const FEATURES = [
  {
    icon: 'pin',
    title: 'Explore proximity alerts',
    description: 'Follow a demo route through Sarajevo, change the alert radius and see when a fictional profile comes within range.',
  },
  {
    icon: 'shield',
    title: 'Recognise and respond',
    description: 'Learn what behaviour to pay attention to, how to check in and what to say if someone tells you they were harmed.',
  },
  {
    icon: 'message',
    title: 'Find support',
    description: 'Look up SOS lines and safety guides in Resources, or open Silent Support to explore the text-based support demo.',
  },
]

export default function AboutPage({ onOpenMap, onOpenEducation }) {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <h1>Stay informed.<br />Know where to find support.</h1>
          <p>
            Alertly is a student safety prototype for Sarajevo. Try an interactive map,
            learn how to respond to safety concerns and find support for yourself or someone else.
          </p>
          <div className={styles.actions}>
            <Button variant="primary" icon="pin" onClick={onOpenMap}>Explore the Map</Button>
            <Button onClick={onOpenEducation}>Browse Education</Button>
          </div>
        </div>

        <div className={styles.routeArt} aria-hidden="true">
          <span className={styles.river} />
          <span className={styles.route} />
          <span className={styles.routeStart} />
          <span className={styles.proximityRing} />
          <span className={styles.routePin}><Icon name="pin" size="1.65rem" /></span>
        </div>
      </header>

      <div className={styles.features}>
        {FEATURES.map(({ icon, title, description }) => (
          <section className={styles.feature} key={title}>
            <span className={styles.featureIcon}><Icon name={icon} /></span>
            <h2>{title}</h2>
            <p>{description}</p>
          </section>
        ))}
      </div>

      <p className={styles.prototypeNote}>
        <strong>Prototype notice.</strong> Profiles and alerts are simulated. Alertly does not
        monitor real incidents or automatically contact emergency services.
      </p>
    </main>
  )
}
