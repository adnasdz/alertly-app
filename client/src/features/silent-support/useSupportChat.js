import { useCallback, useEffect, useRef, useState } from "react";
import { createDemoTransport } from "./demoTransport.js";
import { createLiveTransport } from "./liveTransport.js";

const ACTIVE_STATUSES = ["connecting", "waiting", "connected"];
const TRANSPORT_STATUSES = ["waiting", "connected", "ended", "error"];
const DEFAULT_OPERATOR = { name: "Support operator" };

const STATUS_NOTES = {
  waiting: "You’re in the queue. An operator will join as soon as one is free.",
  ended: "Conversation ended.",
  error: "Connection lost. Your last messages may not have been delivered.",
};

let lastMessageId = 0;

function createMessage(from, text, details) {
  lastMessageId += 1;
  return { id: lastMessageId, from, text, sentAt: new Date(), ...details };
}

export function isActiveStatus(status) {
  return ACTIVE_STATUSES.includes(status);
}

/**
 * Conversation state for Silent Support.
 * mode: null | "live" | "demo"
 * status: "idle" | "connecting" | "waiting" | "connected" | "ended" | "error"
 */
export function useSupportChat() {
  const [mode, setMode] = useState(null);
  const [status, setStatus] = useState("idle");
  const [operator, setOperator] = useState(null);
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([]);

  const transportRef = useRef(null);
  const statusRef = useRef("idle");
  const operatorRef = useRef(null);

  const addMessage = useCallback((message) => {
    setMessages((previous) => [...previous, message]);
  }, []);

  const changeStatus = useCallback(
    (nextStatus, nextOperator) => {
      if (!isActiveStatus(statusRef.current) || statusRef.current === nextStatus) return;

      statusRef.current = nextStatus;
      setStatus(nextStatus);

      if (nextStatus === "connected") {
        operatorRef.current =
          typeof nextOperator?.name === "string" ? { name: nextOperator.name } : DEFAULT_OPERATOR;
        setOperator(operatorRef.current);
        addMessage(createMessage("system", `${operatorRef.current.name} joined the conversation.`));
      } else if (STATUS_NOTES[nextStatus]) {
        addMessage(createMessage("system", STATUS_NOTES[nextStatus]));
      }

      if (!isActiveStatus(nextStatus)) {
        setTyping(false);
        transportRef.current?.disconnect();
        transportRef.current = null;
      }
    },
    [addMessage],
  );

  const handleEvent = useCallback(
    (event) => {
      if (!isActiveStatus(statusRef.current)) return;

      if (event?.type === "status" && TRANSPORT_STATUSES.includes(event.status)) {
        changeStatus(event.status, event.operator);
      } else if (event?.type === "typing") {
        setTyping(Boolean(event.typing));
      } else if (event?.type === "message" && typeof event.text === "string" && event.text.trim()) {
        setTyping(false);
        addMessage(
          createMessage("operator", event.text.trim(), {
            author: (operatorRef.current ?? DEFAULT_OPERATOR).name,
          }),
        );
      }
    },
    [addMessage, changeStatus],
  );

  useEffect(() => () => transportRef.current?.disconnect(), []);

  function start(nextMode) {
    transportRef.current?.disconnect();

    statusRef.current = "connecting";
    operatorRef.current = null;
    setMode(nextMode);
    setStatus("connecting");
    setOperator(null);
    setTyping(false);
    setMessages([]);

    const transport =
      nextMode === "demo" ? createDemoTransport(handleEvent) : createLiveTransport(handleEvent);
    transportRef.current = transport;
    transport.connect();
  }

  function send(text) {
    const cleanText = text.trim();
    if (!cleanText || !isActiveStatus(statusRef.current)) return false;

    const delivered = transportRef.current?.send(cleanText) ?? false;
    addMessage(createMessage("user", cleanText, delivered ? undefined : { failed: true }));
    return true;
  }

  function end() {
    changeStatus("ended");
  }

  function reset() {
    end();
    statusRef.current = "idle";
    setMode(null);
    setStatus("idle");
    setOperator(null);
    setMessages([]);
  }

  return { mode, status, operator, typing, messages, start, send, end, reset };
}
