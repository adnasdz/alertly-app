import styles from "./Eyebrow.module.css";

/** Small uppercase label. tone="strong" uses the primary text colour (for use on the burgundy banner). */
export function Eyebrow({ as: Tag = "p", tone = "muted", className, children }) {
  const classes = [styles.eyebrow, tone === "strong" && styles.strong, className]
    .filter(Boolean)
    .join(" ");
  return <Tag className={classes}>{children}</Tag>;
}
