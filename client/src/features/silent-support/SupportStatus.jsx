import styles from "./SupportStatus.module.css";

function describe(status, operator, liveConfigured) {
  switch (status) {
    case "connecting":
      return { tone: "pending", text: "Connecting…" };
    case "waiting":
      return { tone: "pending", text: "Waiting for an operator" };
    case "connected":
      return { tone: "online", text: `Connected with ${operator?.name ?? "an operator"}` };
    case "ended":
      return { tone: "offline", text: "Conversation ended" };
    case "error":
      return { tone: "offline", text: "Connection lost" };
    default:
      return liveConfigured
        ? { tone: "offline", text: "Not connected" }
        : { tone: "offline", text: "Live operators not connected" };
  }
}

/** Honest connection state: only shows "connected" when the service says an operator joined. */
export function SupportStatus({ mode, status, operator, liveConfigured }) {
  const { tone, text } = describe(status, operator, liveConfigured);

  return (
    <p className={styles.status} role="status">
      <span className={styles.dot} data-tone={tone} aria-hidden="true" />
      <span>{text}</span>
      {mode === "demo" && <span className={styles.demo}>Simulated</span>}
    </p>
  );
}
