import { useId } from "react";
import { Eyebrow } from "./Eyebrow";
import styles from "./Card.module.css";

/** Dark navy card with an eyebrow + h2 heading. The section is labelled by its heading. */
export function Card({ eyebrow, title, children }) {
  const headingId = useId();
  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <div className={styles.head}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className={styles.title} id={headingId}>
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}
