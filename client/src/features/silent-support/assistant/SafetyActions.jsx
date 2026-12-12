import { useState } from "react";
import { Button } from "../../../components/ui/Button";
import { ButtonRow } from "../../../components/ui/ButtonRow";
import { POLICE_NUMBER } from "../../safety/constants.js";
import { getLocationLink } from "../../settings/location.js";
import styles from "./SafetyActions.module.css";

const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

/** Actions for the most serious level reached in the chat. Nothing happens until a button is pressed. */
export function SafetyActions({ level, onHumanSupport }) {
  const [link, setLink] = useState("");
  const [locating, setLocating] = useState(false);
  const [status, setStatus] = useState("");

  if (level === "none") return null;

  const urgent = level === "high" || level === "critical";

  async function findLocation() {
    setLocating(true);
    setStatus("Finding your location…");
    try {
      setLink(await getLocationLink());
      setStatus("Location found. It has not been sent to anyone yet.");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLocating(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("Link copied. Paste it into a message to someone you trust.");
    } catch {
      setStatus("Couldn’t copy automatically. Press and hold the link to copy it.");
    }
  }

  async function shareLink() {
    try {
      await navigator.share({ title: "My location", text: "This is where I am:", url: link });
    } catch (error) {
      if (error?.name !== "AbortError") setStatus("Sharing isn’t available. Use Copy link.");
    }
  }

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
        {urgent && (
          <Button disabled={locating} onClick={findLocation}>
            Share location
          </Button>
        )}
        <Button onClick={onHumanSupport}>
          Human Support
        </Button>
      </ButtonRow>

      {urgent && link && (
        <ButtonRow>
          <a className={styles.link} href={link} target="_blank" rel="noopener noreferrer">
            {link}
          </a>
          <Button onClick={copyLink}>
            Copy link
          </Button>
          {canNativeShare && (
            <Button onClick={shareLink}>
              Share
            </Button>
          )}
        </ButtonRow>
      )}

      {urgent && status && (
        <p className={styles.status} role="status">
          {status}
        </p>
      )}
    </div>
  );
}
