import { useId, useState } from "react";
import { Icon } from "../../components/ui/Icon";
import styles from "./MessageComposer.module.css";

const QUICK_REPLIES = [
  "I can’t talk right now",
  "I think I’m being followed",
  "I’m not alone",
  "I’m safe for now",
];

export function MessageComposer({ disabled, onSend }) {
  const inputId = useId();
  const [text, setText] = useState("");

  function submit(event) {
    event.preventDefault();
    if (onSend(text)) setText("");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      submit(event);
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

        <button
          type="submit"
          className={`${styles.iconButton} ${styles.send}`}
          disabled={disabled || !text.trim()}
          aria-label="Send message"
        >
          <Icon name="send" />
        </button>
      </div>

    </form>
  );
}
