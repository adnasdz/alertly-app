/*
  In-memory storage for support conversations. Everything is lost when the server stops.
  To use a database later, replace this module and keep the same functions.
*/
import { randomUUID } from "node:crypto";

const conversations = new Map();
let lastMessageId = 0;

export function createConversation() {
  const now = new Date().toISOString();
  const conversation = {
    id: randomUUID(),
    status: "waiting",
    operator: null,
    createdAt: now,
    userLastSeenAt: now,
    messages: [],
  };
  conversations.set(conversation.id, conversation);
  return conversation;
}

export function getConversation(id) {
  return conversations.get(id);
}

export function listConversations() {
  return [...conversations.values()];
}

export function addMessage(conversation, from, text) {
  lastMessageId += 1;
  const message = { id: lastMessageId, from, text, sentAt: new Date().toISOString() };
  conversation.messages.push(message);
  return message;
}
