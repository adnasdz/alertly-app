import { useState } from "react";
import { createMessage } from "../createMessage.js";
import { getReply, INITIAL_CONTEXT } from "./replyEngine.js";
import { GREETING } from "./responses.js";

const AUTHOR = { author: "Safety Assistant (automated)" };

function createGreeting() {
  return createMessage("operator", GREETING, AUTHOR);
}

export function useAssistantChat() {
  const [messages, setMessages] = useState(() => [createGreeting()]);
  const [context, setContext] = useState(INITIAL_CONTEXT);

  function send(text) {
    const cleanText = text.trim();
    if (!cleanText) return false;

    const result = getReply(cleanText, context);
    const userMessage = createMessage("user", cleanText);
    const reply = createMessage("operator", result.reply, AUTHOR);

    setMessages((previous) => [...previous, userMessage, reply]);
    setContext(result.context);
    return true;
  }

  function reset() {
    setMessages([createGreeting()]);
    setContext(INITIAL_CONTEXT);
  }

  return { messages, level: context.level, started: messages.length > 1, send, reset };
}
