import { Button } from "../../components/ui/Button";
import styles from "./ChatPanel.module.css";

/** Shared chat frame: status on the left, the Hide screen button and other actions on the right. */
export function ChatPanel({ status, actions, onHide, expanded, children }) {
  return (
    <div className={styles.chat} data-conversation={expanded}>
      <div className={styles.bar}>
        {status}
        <div className={styles.actions}>
          <Button onClick={onHide}>Hide screen</Button>
          {actions}
        </div>
      </div>
      {children}
    </div>
  );
}
