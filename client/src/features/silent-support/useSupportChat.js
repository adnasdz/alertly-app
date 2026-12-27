import { useCallback, useEffect, useRef, useState } from "react";
import { createMessage } from "./createMessage.js";
import { createDemoTransport } from "./demoTransport.js";
import { createLiveTransport, getActiveConversation } from "./liveTransport.js";

const ACTIVE_STATUSES = ["connecting", "waiting", "connected"];
const TRANSPORT_STATUSES = ["waiting", "connected", "ended", "error"];
const DEFAULT_OPERATOR = { name: "Support operator" };

const STATUS_NOTES = {
  waiting: "Your request is in the queue. You can already write, and an operator will see it on joining.",
  ended: "Conversation ended.",
  error: "Connection lost. Reconnect to continue this conversation.",
};

export function isActiveStatus(status) {
  return ACTIVE_STATUSES.includes(status);
}

/* crypto.randomUUID is missing when the app is opened over plain http on a phone. */
const createClientId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const parseTime = (value) => new Date(value.endsWith("Z") ? value : `${value.replace(" ", "T")}Z`);

function fromServer({ id, sender, message, clientId, sentAt }) {
  return createMessage(sender, message, {
    author: DEFAULT_OPERATOR.name,
    sentAt: parseTime(sentAt),
    ...(sender === "user" && { delivery: "sent", serverId: id, clientId }),
  });
}

/**
 * Conversation state for Silent Support.
 * mode: null | "live" | "demo"
 * status: "idle" | "connecting" | "waiting" | "connected" | "ended" | "error"
 * Live messages carry delivery: "sending" | "sent" | "delivered" | "failed"
 */
export function useSupportChat() {
  const [mode, setMode] = useState(null);
  const [status, setStatus] = useState("idle");
  const [operator, setOperator] = useState(null);
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const [deliveredUpTo, setDeliveredUpTo] = useState(0);
  const [operatorsAvailable, setOperatorsAvailable] = useState(null);
  const [locationRequested, setLocationRequested] = useState(false);

  const transportRef = useRef(null);
  const statusRef = useRef("idle");
  const operatorRef = useRef(null);

  const addMessage = useCallback((message) => {
    setMessages((previous) => [...previous, message]);
  }, []);

  const updateMessage = useCallback((id, changes) => {
    setMessages((previous) =>
      previous.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
  }, []);

  const changeStatus = useCallback(
    (nextStatus, nextOperator) => {
      if (!isActiveStatus(statusRef.current)) return;

      const newOperator = nextStatus === "connected" && nextOperator?.name !== operatorRef.current?.name;
      if (statusRef.current === nextStatus && !newOperator) return;

      statusRef.current = nextStatus;
      setStatus(nextStatus);

      if (nextStatus === "connected") {
        operatorRef.current =
          typeof nextOperator?.name === "string" ? { name: nextOperator.name } : DEFAULT_OPERATOR;
        setOperator(operatorRef.current);
        addMessage(createMessage("system", `You are connected with ${operatorRef.current.name}.`));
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
      } else if (event?.type === "history") {
        const stored = event.messages.filter(({ sender }) => sender !== "system").map(fromServer);
        const storedIds = new Set(stored.map(({ clientId }) => clientId));
        // Messages that never reached the server stay visible, so they can be retried.
        setMessages((previous) => [
          ...stored,
          ...previous.filter((item) => item.delivery === "failed" && !storedIds.has(item.clientId)),
        ]);
      } else if (event?.type === "delivered") {
        setDeliveredUpTo(event.upTo);
      } else if (event?.type === "availability") {
        setOperatorsAvailable(Boolean(event.operatorsAvailable));
      } else if (event?.type === "locationRequest") {
        setLocationRequested(true);
        addMessage(createMessage("system", "The operator asked you to share your location."));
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

  const connect = useCallback(
    (nextMode, conversation) => {
      transportRef.current?.disconnect();

      statusRef.current = "connecting";
      operatorRef.current = null;
      setMode(nextMode);
      setStatus("connecting");
      setOperator(null);
      setTyping(false);
      setOperatorsAvailable(null);
      setLocationRequested(false);

      const transport =
        nextMode === "demo" ? createDemoTransport(handleEvent) : createLiveTransport(handleEvent);
      transportRef.current = transport;
      transport.connect(conversation);
    },
    [handleEvent],
  );

  // A refresh keeps the conversation: pick it up again when the page opens.
  useEffect(() => {
    let cancelled = false;

    getActiveConversation()
      .then((conversation) => {
        if (!cancelled && conversation && statusRef.current === "idle") connect("live", conversation);
      })
      .catch(() => {
        // Without a connection the start screen explains that support is unavailable.
      });

    return () => {
      cancelled = true;
      transportRef.current?.disconnect();
    };
  }, [connect]);

  const reconnect = useCallback(async () => {
    try {
      const conversation = await getActiveConversation();
      if (statusRef.current !== "error") return;

      if (conversation) {
        connect("live", conversation);
      } else {
        addMessage(createMessage("system", "This conversation was closed. Start a new one to continue."));
        statusRef.current = "ended";
        setStatus("ended");
      }
    } catch {
      addMessage(createMessage("system", "Still no connection. Try again in a moment."));
    }
  }, [addMessage, connect]);

  useEffect(() => {
    if (status !== "error") return undefined;
    window.addEventListener("online", reconnect);
    return () => window.removeEventListener("online", reconnect);
  }, [reconnect, status]);

  function start(nextMode) {
    setMessages([]);
    setDeliveredUpTo(0);
    connect(nextMode);
  }

  async function deliver(message) {
    const serverId = await transportRef.current?.send(message.text, message.clientId);
    if (mode === "demo") return;
    updateMessage(message.id, serverId ? { delivery: "sent", serverId } : { delivery: "failed" });
  }

  function send(text) {
    const cleanText = text.trim();
    if (!cleanText || !isActiveStatus(statusRef.current)) return false;

    const message = createMessage("user", cleanText, {
      clientId: createClientId(),
      delivery: mode === "live" ? "sending" : undefined,
    });
    addMessage(message);
    deliver(message);
    return true;
  }

  function retry(message) {
    if (!isActiveStatus(statusRef.current)) return;
    updateMessage(message.id, { delivery: "sending" });
    deliver(message);
  }

  function setHidden(hidden) {
    if (isActiveStatus(statusRef.current)) transportRef.current?.setHidden?.(hidden);
  }

  function end() {
    transportRef.current?.end?.();
    changeStatus("ended");
  }

  function reset() {
    end();
    statusRef.current = "idle";
    setMode(null);
    setStatus("idle");
    setOperator(null);
    setMessages([]);
    setLocationRequested(false);
  }

  return {
    mode,
    status,
    operator,
    typing,
    messages: messages.map((message) =>
      message.delivery === "sent" && message.serverId <= deliveredUpTo
        ? { ...message, delivery: "delivered" }
        : message,
    ),
    operatorsAvailable,
    locationRequested,
    dismissLocationRequest: () => setLocationRequested(false),
    start,
    reconnect,
    send,
    retry,
    setHidden,
    end,
    reset,
  };
}
