import styles from "./StatusMessage.module.css";

/**
 * Screen-reader friendly status line.
 * The live region is ALWAYS in the DOM (empty), and only its content changes, which is what
 * makes assistive tech reliably announce the new message.
 * type: "good" (mint accent) | "bad" (burgundy accent) | undefined (neutral)
 */
export function StatusMessage({ message, type }) {
  const classes = [styles.message, type && styles[type]].filter(Boolean).join(" ");
  return (
    <div role="status" aria-live="polite">
      {message && <p className={classes}>{message}</p>}
    </div>
  );
}
