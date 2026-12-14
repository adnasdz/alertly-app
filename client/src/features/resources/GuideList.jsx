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

export function GuideList() {
  return GUIDE_GROUPS.map(({ title, guides }) => (
    <section key={title} className={styles.group}>
      <h3 className={styles.heading}>{title}</h3>
      <ul className={styles.grid}>
        {guides.map((guide) => (
          <GuideCard key={guide.id} {...guide} />
        ))}
      </ul>
    </section>
  ));
}
