import { useState } from "react";
import { createMessage } from "../createMessage.js";
import { getReply, INITIAL_CONTEXT } from "./replyEngine.js";
import { GREETING } from "./responses.js";

const AUTHOR = { author: "Safety Chatbot (automated)" };

function createGreeting() {
  return createMessage("operator", GREETING, AUTHOR);
}

/** Every answer comes from fixed rules in this browser. Nothing is sent to a server. */
export function useAssistantChat({ humanSupport = true } = {}) {
  const initialContext = { ...INITIAL_CONTEXT, humanSupport };
  const [messages, setMessages] = useState(() => [createGreeting()]);
  const [context, setContext] = useState(initialContext);

  function send(text) {
    const cleanText = text.trim();
    if (!cleanText) return false;

    const result = getReply(cleanText, context);
    setContext(result.context);
    setMessages((previous) => [
      ...previous,
      createMessage("user", cleanText),
      createMessage("operator", result.reply, AUTHOR),
    ]);
    return true;
  }

  function reset() {
    setMessages([createGreeting()]);
    setContext(initialContext);
  }

  return {
    messages,
    level: context.level,
    started: messages.length > 1,
    send,
    reset,
  };
}
