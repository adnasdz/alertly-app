import { Button } from "../../../components/ui/Button";
import { ButtonRow } from "../../../components/ui/ButtonRow";
import { AMBULANCE_NUMBER, POLICE_NUMBER } from "../../safety/constants.js";
import styles from "./SafetyActions.module.css";

/**
 * Real contacts, always visible, so help never depends on the assistant understanding a message.
 * The most serious level reached in the chat only changes the emphasis.
 */
export function SafetyActions({ level, onHumanSupport, onOpenSosLines }) {
  const urgent = level === "high" || level === "critical";

  return (
    <div className={styles.actions} data-level={level}>
      {level === "critical" && (
        <p className={styles.warning} role="alert">
          Emergency: call police {POLICE_NUMBER} or ambulance {AMBULANCE_NUMBER} now. Alertly has not contacted anyone.
        </p>
      )}

      <ButtonRow>
        <Button variant={urgent ? "primary" : "secondary"} href={`tel:${POLICE_NUMBER}`}>
          Call police {POLICE_NUMBER}
        </Button>
        <Button onClick={onOpenSosLines}>SOS lines</Button>
        {onHumanSupport && (
          <Button onClick={onHumanSupport}>
            Human Support (Silent Support)
          </Button>
        )}
      </ButtonRow>
    </div>
  );
}
