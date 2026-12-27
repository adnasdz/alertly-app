import { Button } from "../../components/ui/Button";
import styles from "./ChatPanel.module.css";

/** Shared chat frame: status on the left, actions on the right. Hide screen appears only with onHide. */
export function ChatPanel({ status, actions, onHide, expanded, children }) {
  return (
    <div className={styles.chat} data-conversation={expanded}>
      <div className={styles.bar}>
        {status}
        <div className={styles.actions}>
          {onHide && <Button onClick={onHide}>Hide screen</Button>}
          {actions}
        </div>
      </div>
      {children}
    </div>
  );
}
