import { useId } from "react";
import { Button } from "../../components/ui/Button";
import { ButtonRow } from "../../components/ui/ButtonRow";
import { POLICE_NUMBER } from "../safety/constants.js";
import styles from "./ConversationStart.module.css";

const POINTS = [
  "Text only. No call, no sound, nothing anyone nearby can hear.",
  "A human operator replies. Not a chatbot.",
  "They help you plan practical next steps to get somewhere safe.",
];

const AVAILABILITY = {
  true: "An operator is online now.",
  false: "No operator is available right now. You can still send a request and wait in the queue.",
  null: "The support service can’t be reached, so operator availability is unknown.",
};

export function ConversationStart({ liveConfigured, availability, onStartLive, onStartDemo }) {
  const noticeId = useId();

  return (
    <div className={styles.start}>
      <ul className={styles.points}>
        {POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>

      <p className={styles.notice} id={noticeId}>
        <strong>Not linked to police or emergency services yet.</strong> In an emergency, call{" "}
        {POLICE_NUMBER}.
        {!liveConfigured && " Messaging is unavailable, so messages cannot reach a person."}
      </p>

      {liveConfigured && availability !== undefined && (
        <p role="status">{AVAILABILITY[availability]}</p>
      )}

      <ButtonRow>
        <Button
          variant="primary"
          disabled={!liveConfigured || availability === null}
          aria-describedby={noticeId}
          onClick={onStartLive}
        >
          Request human support
        </Button>
        <Button onClick={onStartDemo}>Try simulated demo</Button>
      </ButtonRow>
    </div>
  );
}
