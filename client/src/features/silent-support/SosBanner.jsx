import { useId } from "react";
import { Eyebrow } from "../../components/ui/Eyebrow";
import { Icon } from "../../components/ui/Icon";
import { POLICE_NUMBER } from "./constants";
import styles from "./SosBanner.module.css";

/** The big burgundy "Feeling Unsafe?" block with the one-tap police call. */
export function SosBanner() {
  const headingId = useId();
  return (
    <section className={styles.sos} aria-labelledby={headingId}>
      <div>
        <Eyebrow tone="strong" className={styles.live}>
          <span className={styles.liveDot} aria-hidden="true" />
          Help is available
        </Eyebrow>
        <h2 className={styles.title} id={headingId}>
          Feeling Unsafe?
        </h2>
        <p className={styles.lead}>Call the police now. Just say where you are. That’s enough.</p>
      </div>
      <div>
        <div className={styles.number} aria-hidden="true">
          {POLICE_NUMBER}
        </div>
        <a
          className={styles.call}
          href={`tel:${POLICE_NUMBER}`}
          aria-label={`Call Police, emergency number ${POLICE_NUMBER}`}
        >
          <span>Call Police</span>
          <Icon name="phone" size="1.6rem" />
        </a>
      </div>
    </section>
  );
}
