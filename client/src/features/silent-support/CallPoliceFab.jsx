import { Icon } from "../../components/ui/Icon";
import { POLICE_NUMBER } from "./constants";
import styles from "./CallPoliceFab.module.css";

/**
 * Always-visible call button, shown on phones only.
 * Wrapped in a labelled landmark so every piece of content on the page sits inside a region.
 */
export function CallPoliceFab() {
  return (
    <aside className={styles.fab} aria-label="Quick emergency call">
      <a className={styles.link} href={`tel:${POLICE_NUMBER}`} aria-label={`Call Police ${POLICE_NUMBER}`}>
        <Icon name="phone" />
        Call Police · {POLICE_NUMBER}
      </a>
    </aside>
  );
}
