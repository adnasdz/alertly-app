import { Button } from "../../../components/ui/Button";
import { ButtonRow } from "../../../components/ui/ButtonRow";
import { POLICE_NUMBER } from "../../safety/constants.js";
import styles from "./SafetyActions.module.css";

/** Actions for the most serious level reached in the chat. Nothing happens until a button is pressed. */
export function SafetyActions({ level, onHumanSupport }) {
  if (level === "none") return null;

  const urgent = level === "high" || level === "critical";

  return (
    <div className={styles.actions} data-level={level}>
      {level === "critical" && (
        <p className={styles.warning} role="alert">
          Emergency: call {POLICE_NUMBER} now. Alertly has not contacted anyone.
        </p>
      )}

      <ButtonRow>
        {urgent && (
          <Button variant="primary" href={`tel:${POLICE_NUMBER}`}>
            Call police {POLICE_NUMBER}
          </Button>
        )}
        <Button onClick={onHumanSupport}>
          Human Support
        </Button>
      </ButtonRow>
    </div>
  );
}
