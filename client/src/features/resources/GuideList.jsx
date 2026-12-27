import { Icon } from "../../components/ui/Icon";
import { GUIDE_GROUPS } from "./resourcesData.js";
import styles from "./GuideList.module.css";

function GuideCard({ title, description, steps }) {
  return (
    <li>
      <details className={styles.card}>
        <summary className={styles.summary}>
          <span className={styles.text}>
            <strong>{title}</strong>
            <span>{description}</span>
          </span>
          <span className={styles.chevron}>
            <Icon name="chevron" />
          </span>
        </summary>

        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </details>
    </li>
  );
}

export function GuideList({ ids }) {
  if (ids) {
    const guides = GUIDE_GROUPS.flatMap(group => group.guides);
    return (
      <ul className={styles.grid}>
        {ids.map(id => <GuideCard key={id} {...guides.find(guide => guide.id === id)} />)}
      </ul>
    );
  }
  return (
    <>
      <p className={styles.note}>
        General guidance written by the Alertly student team. It has not been reviewed by safety professionals.
      </p>
      {GUIDE_GROUPS.map(({ title, guides }) => (
        <section key={title} className={styles.group}>
          <h3 className={styles.heading}>{title}</h3>
          <ul className={styles.grid}>
            {guides.map((guide) => (
              <GuideCard key={guide.id} {...guide} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
