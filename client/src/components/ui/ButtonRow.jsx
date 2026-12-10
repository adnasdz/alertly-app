import styles from "./ButtonRow.module.css";

/** A wrapping row of buttons with consistent spacing. */
export function ButtonRow({ children }) {
  return <div className={styles.row}>{children}</div>;
}
