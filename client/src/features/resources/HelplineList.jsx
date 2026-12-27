import { Button } from '../../components/ui/Button.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import { HELPLINES, HELPLINES_CHECKED, PRIMARY_HELPLINE, YOUTH_LINE } from './resourcesData.js'
import { POLICE_NUMBER } from '../safety/constants.js'
import styles from './HelplineList.module.css'

const services = [PRIMARY_HELPLINE, ...HELPLINES, YOUTH_LINE]

function ServiceCard({ service }) {
  const { name, region, icon, description, number, tel, hours, source, sourceLabel = 'Source', schedule, network, alternate } = service
  return (
    <li className={styles.match}>
      <div className={styles.matchHead}>
        <Icon name={icon} />
        <div>
          <h3>{name}</h3>
          <p>{region}</p>
        </div>
      </div>
      <p>{description}</p>
      <p className={styles.hours}><Icon name="clock" />{hours}</p>
      <div className={styles.links}>
        <a href={source} target="_blank" rel="noreferrer">{sourceLabel}</a>
        {schedule && <a href={schedule} target="_blank" rel="noreferrer">Hours (PDF)</a>}
      </div>
      <Button icon="phone" href={`tel:${tel}`} aria-label={`Call ${name}, ${region}, ${number}`}>
        Call {number}{network && ` (${network})`}
      </Button>
      {alternate && (
        <>
          <p>Other networks · call charges apply</p>
          <Button icon="phone" href={`tel:${alternate.tel}`}>Call {alternate.number}</Button>
        </>
      )}
    </li>
  )
}

function MatchedServices({ numbers }) {
  const visible = [...new Set(Array.isArray(numbers) ? numbers : [])]
    .map(number => services.find(service => service?.tel && service.tel === number))
    .filter(Boolean)

  if (!visible.length) return <p role="status">No matching services found. Try another selection.</p>

  return (
    <ul className={styles.matches}>
      {visible.map(service => <ServiceCard key={service.tel} service={service} />)}
    </ul>
  )
}

function FeaturedHelpline({ name, region, number, tel, description, hours, source }) {
  return (
    <article className={styles.featured}>
      <div>
        <p className={styles.featuredRegion}>
          <Icon name="pin" />
          {region}
        </p>
        <h3 className={styles.featuredName}>{name}</h3>
        <p className={styles.featuredDescription}>{description}</p>
        <ul className={styles.tags}>
          {[hours, "You can call anonymously", "Safe House placement"].map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <a className={styles.featuredSource} href={source} target="_blank" rel="noreferrer">Source</a>
      </div>

      <a className={styles.featuredCall} href={`tel:${tel}`} aria-label={`Call ${name}, ${number}`}>
        <span className={styles.featuredCallIcon}>
          <Icon name="phone" size="1.5rem" />
        </span>
        <span>
          <small>Tap to call</small>
          <strong>{number}</strong>
        </span>
      </a>
    </article>
  );
}

function HelplineCard({ name, region, number, tel, icon, description, hours, source, sourceLabel = 'Source', network, alternate, schedule }) {
  return (
    <li className={styles.card}>
      <div className={styles.cardHead}>
        <span className={styles.cardIcon}>
          <Icon name={icon} />
        </span>
        <div>
          <h4 className={styles.cardName}>{name}</h4>
          <p className={styles.cardRegion}>{region}</p>
        </div>
      </div>

      <p className={styles.cardNumber}>{number}</p>
      <p className={styles.cardDescription}>{description}</p>

      <p className={styles.cardRegion}>{hours}{network && ` · ${network}`}</p>
      <div className={styles.links}>
        <a href={source} target="_blank" rel="noreferrer">{sourceLabel}</a>
        {schedule && <a href={schedule} target="_blank" rel="noreferrer">Hours (PDF)</a>}
      </div>
      {alternate && (
        <p className={styles.cardRegion}>
          Other networks (charges apply): <a className={styles.alternate} href={`tel:${alternate.tel}`}>{alternate.number}</a>
        </p>
      )}
      <a className={styles.cardCall} href={`tel:${tel}`} aria-label={`Call ${name} ${number}, ${region}`}>
        <Icon name="phone" />
        Call {number}
      </a>
    </li>
  );
}

export function HelplineList({ numbers }) {
  if (numbers) return <MatchedServices numbers={numbers} />

  return (
    <>
      <FeaturedHelpline {...PRIMARY_HELPLINE} />

      <h3 className={styles.heading}>Other emergency numbers</h3>
      <ul className={styles.grid}>
        {HELPLINES.map((helpline) => (
          <HelplineCard key={helpline.tel} {...helpline} />
        ))}
      </ul>
      <h3 className={styles.heading}>Youth and family support</h3>
      <ul className={styles.grid}>
        <HelplineCard {...YOUTH_LINE} />
      </ul>
      <p className={styles.checked}>
        Numbers last checked against their sources on {HELPLINES_CHECKED}. We did not make test calls.
        Numbers can change, so call {POLICE_NUMBER} if a line does not answer and you are in danger.
      </p>
    </>
  );
}
