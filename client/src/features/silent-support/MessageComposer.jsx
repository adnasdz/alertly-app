import { useId, useState } from "react";
import { Icon } from "../../components/ui/Icon";
import { getLocationLink } from "../settings/location.js";
import styles from "./MessageComposer.module.css";

const QUICK_REPLIES = [
  "I can’t talk right now",
  "I think I’m being followed",
  "I’m not alone",
  "I’m safe for now",
];

export function MessageComposer({ disabled, canShareLocation, onSend }) {
  const inputId = useId();
  const [text, setText] = useState("");
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (onSend(text)) setText("");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      submit(event);
    }
  }

  async function shareLocation() {
    setLocating(true);
    setError("");
    try {
      onSend(`My current location: ${await getLocationLink()}`);
    } catch (locationError) {
      setError(locationError.message);
    } finally {
      setLocating(false);
    }
  }

  return (
    <form className={styles.composer} onSubmit={submit}>
      <div className={styles.quick} role="group" aria-label="Quick replies">
        {QUICK_REPLIES.map((reply) => (
          <button
            key={reply}
            type="button"
            className={styles.chip}
            disabled={disabled}
            onClick={() => onSend(reply)}
          >
            {reply}
          </button>
        ))}
      </div>

      <div className={styles.row}>
        <label className="sr-only" htmlFor={inputId}>
          Message
        </label>
        <textarea
          id={inputId}
          className={styles.input}
          rows={1}
          placeholder={disabled ? "Waiting for the conversation to start…" : "Type a message"}
          value={text}
          disabled={disabled}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
        />

        {canShareLocation && (
          <button
            type="button"
            className={styles.iconButton}
            disabled={disabled || locating}
            aria-label={locating ? "Finding your location" : "Share my location"}
            title="Share my location"
            onClick={shareLocation}
          >
            <Icon name="pin" />
          </button>
        )}

        <button
          type="submit"
          className={`${styles.iconButton} ${styles.send}`}
          disabled={disabled || !text.trim()}
          aria-label="Send message"
        >
          <Icon name="send" />
        </button>
      </div>

      <p className={styles.error} role="status">
        {error}
      </p>
    </form>
  );
}
