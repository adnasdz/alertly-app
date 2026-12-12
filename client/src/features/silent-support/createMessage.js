let lastMessageId = 0;

export function createMessage(from, text, details) {
  lastMessageId += 1;
  return { id: lastMessageId, from, text, sentAt: new Date(), ...details };
}
