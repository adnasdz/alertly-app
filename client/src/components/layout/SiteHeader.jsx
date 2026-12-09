import { Eyebrow } from "../ui/Eyebrow";
import styles from "./SiteHeader.module.css";

/** Sticky "capsule" header with the Alertly wordmark. */
export function SiteHeader({ pageName }) {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        ALERTLY
        <span className={styles.dot} aria-hidden="true" />
      </div>
      <Eyebrow as="span">{pageName}</Eyebrow>
    </header>
  );
}
