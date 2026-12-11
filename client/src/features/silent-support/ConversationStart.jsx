import { useId } from "react";
import { Button } from "../../components/ui/Button";
import { ButtonRow } from "../../components/ui/ButtonRow";
import { Icon } from "../../components/ui/Icon";
import styles from "./ConversationStart.module.css";

const POINTS = [
  { icon: "message", text: "Text only. No call, no sound, nothing anyone nearby can hear." },
  { icon: "shield", text: "A trained person replies, such as a safety operator or police representative. Not a chatbot." },
  { icon: "pin", text: "They help you plan practical next steps to get somewhere safe." },
];

export function ConversationStart({ liveConfigured, onStartLive, onStartDemo }) {
  const noticeId = useId();

  return (
    <div className={styles.start}>
      <ul className={styles.points}>
        {POINTS.map(({ icon, text }) => (
          <li key={icon}>
            <span className={styles.icon}>
              <Icon name={icon} />
            </span>
            {text}
          </li>
        ))}
      </ul>

      {!liveConfigured && (
        <p className={styles.notice} id={noticeId}>
          <strong>No live operator service is connected yet.</strong> This version of Alertly has
          no partner integration, so messages cannot reach a real person. You can try a simulated
          demo to see how a conversation would work.
        </p>
      )}

      <ButtonRow>
        <Button
          variant="primary"
          icon="message"
          disabled={!liveConfigured}
          aria-describedby={liveConfigured ? undefined : noticeId}
          onClick={onStartLive}
        >
          Start silent conversation
        </Button>
        <Button onClick={onStartDemo}>Try simulated demo</Button>
      </ButtonRow>
    </div>
  );
}
