import { useId } from "react";
import { Button } from "../../components/ui/Button";
import { ButtonRow } from "../../components/ui/ButtonRow";
import { POLICE_NUMBER } from "../safety/constants.js";
import styles from "./ConversationStart.module.css";

const POINTS = [
  "Text only. No call, no sound, nothing anyone nearby can hear.",
  "A student from the project team replies when one is online. Not a chatbot.",
  "This shows how text support could work. It is not professional counselling.",
];

const AVAILABILITY = {
  true: "A team member is online now.",
  false: "No team member is online right now. You can wait in the queue, but a reply may not come.",
  null: "The support service can’t be reached, so operator availability is unknown.",
};

export function ConversationStart({ availability, onStartLive, onStartDemo }) {
  const noticeId = useId();

  return (
    <div className={styles.start}>
      <ul className={styles.points}>
        {POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>

      <p className={styles.notice} id={noticeId}>
        <strong>Demonstration only, not an emergency service.</strong> Nobody here can send help. In an
        emergency, call {POLICE_NUMBER}.
      </p>

      <p role="status">{AVAILABILITY[availability] ?? "Checking who is online…"}</p>

      <ButtonRow>
        <Button
          variant="primary"
          disabled={typeof availability !== "boolean"}
          aria-describedby={noticeId}
          onClick={onStartLive}
        >
          Start demo chat with a team member
        </Button>
        <Button onClick={onStartDemo}>Try sample chat</Button>
      </ButtonRow>
    </div>
  );
}
