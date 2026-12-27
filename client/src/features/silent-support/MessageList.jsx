import { useLayoutEffect, useRef } from "react";
import styles from "./MessageList.module.css";

const timeFormatter = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
const LINK_PATTERN = /(https:\/\/\S+)/g;

const DELIVERY_LABELS = {
  sending: "Sending…",
  sent: "Sent",
  delivered: "Delivered",
  failed: "Not sent",
};

function renderText(text) {
  return text.split(LINK_PATTERN).map((part, index) =>
    index % 2 === 1 ? (
      <a key={index} href={part} target="_blank" rel="noopener noreferrer">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

export function MessageList({ messages, typing, operatorName, visible, onRetry }) {
  const scrollRef = useRef(null);

  const lastMessageId = messages.at(-1)?.id;

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [messages.length, lastMessageId, typing, visible]);

  return (
    <div ref={scrollRef} className={styles.scroller} role="log" aria-label="Conversation">
      <ol className={styles.list}>
        {messages.map((message) =>
          message.from === "system" ? (
            <li key={message.id} className={styles.system}>
              {message.text}
            </li>
          ) : (
            <li key={message.id} className={styles.message} data-from={message.from}>
              <span className={styles.author}>
                {message.from === "user" ? "You" : message.author}
              </span>
              <p className={styles.bubble}>{renderText(message.text)}</p>
              <span className={styles.meta}>
                <time dateTime={message.sentAt.toISOString()}>
                  {timeFormatter.format(message.sentAt)}
                </time>
                {message.delivery && (
                  <span className={styles.delivery} data-delivery={message.delivery}>
                    {" · "}
                    {DELIVERY_LABELS[message.delivery]}
                  </span>
                )}
                {message.delivery === "failed" && onRetry && (
                  <button type="button" className={styles.retry} onClick={() => onRetry(message)}>
                    Try again
                  </button>
                )}
              </span>
            </li>
          ),
        )}

        {typing && (
          <li className={styles.typing}>
            <span className={styles.dots} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            {operatorName} is typing…
          </li>
        )}
      </ol>
    </div>
  );
}
