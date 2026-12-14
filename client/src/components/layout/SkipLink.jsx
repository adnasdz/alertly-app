import styles from "./SkipLink.module.css";

/** First focusable element on the page: lets keyboard users jump past the header. */
export function SkipLink({ targetId = "main" }) {
  return (
    <a className={styles.skip} href={`#${targetId}`}>
      Skip to main content
    </a>
  );
}
