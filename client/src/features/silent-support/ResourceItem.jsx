import { Button } from "../../components/ui/Button";
import { Eyebrow } from "../../components/ui/Eyebrow";
import styles from "./ResourceItem.module.css";

/** One row in the resources list: a call button, or a guide with expandable steps. */
export function ResourceItem({ resource, number }) {
  const { kindLabel, title, description, tel, ctaLabel, ariaLabel, steps } = resource;
  const hasSteps = !tel && Array.isArray(steps) && steps.length > 0;

  return (
    <li className={styles.item}>
      <span className={styles.number} aria-hidden="true">
        {String(number).padStart(2, "0")}
      </span>

      <div>
        <Eyebrow as="span">{kindLabel}</Eyebrow>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
        {hasSteps && (
          <details>
            <summary className={styles.summary}>Read the steps</summary>
            <ol className={styles.steps}>
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        )}
      </div>

      {tel && (
        <Button
          className={styles.action}
          variant="primary"
          icon="phone"
          href={`tel:${tel}`}
          aria-label={ariaLabel}
        >
          {ctaLabel}
        </Button>
      )}
    </li>
  );
}
