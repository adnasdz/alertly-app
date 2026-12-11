import { Icon } from "../../components/ui/Icon";
import { HELPLINES, PRIMARY_HELPLINE } from "./resourcesData.js";
import styles from "./HelplineList.module.css";

function FeaturedHelpline({ name, region, number, tel, description, tags }) {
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
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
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

function HelplineCard({ name, region, number, tel, icon, description }) {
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

      <a className={styles.cardCall} href={`tel:${tel}`} aria-label={`Call ${name} ${number}, ${region}`}>
        <Icon name="phone" />
        Call {number}
      </a>
    </li>
  );
}

export function HelplineList() {
  return (
    <>
      <FeaturedHelpline {...PRIMARY_HELPLINE} />

      <h3 className={styles.heading}>Other emergency numbers</h3>
      <ul className={styles.grid}>
        {HELPLINES.map((helpline) => (
          <HelplineCard key={helpline.tel} {...helpline} />
        ))}
      </ul>
    </>
  );
}
