
const { randomUUID } = require('crypto');
const db = require('../db/connection');

const LOCATION_REQUEST_TEXT = 'The operator asked the user to share their location.';

const createConversationQuery = db.prepare(`
  INSERT INTO support_conversations (id, user_id, status)
  VALUES (?, ?, 'waiting')
`);

const getConversationQuery = db.prepare(`
  SELECT
    c.id,
    c.user_id AS userId,
    c.status,
    c.operator_name AS operatorName,
    c.created_at AS createdAt,
    c.updated_at AS updatedAt
  FROM support_conversations c
  WHERE c.id = ?
`);

const getMessagesQuery = db.prepare(`
  SELECT
    id,
    sender AS sender,
    message,
    sent_at AS sentAt
  FROM support_messages
  WHERE conversation_id = ?
  ORDER BY id ASC
`);

const addMessageQuery = db.prepare(`
  INSERT INTO support_messages (conversation_id, sender, message)
  VALUES (?, ?, ?)
`);

function createConversation(userId) {
  const id = randomUUID();

  createConversationQuery.run(id, userId);

  addMessage(id, 'system', 'Your request has been added to the support queue.');

  return getConversation(id);
}

function getConversation(id) {
  const conversation = getConversationQuery.get(id);

  if (!conversation) return null;

  return {
    ...conversation,
    operator: conversation.operatorName
      ? { name: conversation.operatorName }
      : null,
    messages: getMessagesQuery.all(id),
  };
}

function listConversations() {
  const rows = db.prepare(`
    SELECT
      c.id,
      c.user_id AS userId,
      c.status,
      c.operator_name AS operatorName,
      c.created_at AS createdAt,
      u.name AS userName,
      u.email AS userEmail
    FROM support_conversations c
    JOIN users u ON u.id = c.user_id
    ORDER BY
      CASE c.status WHEN 'waiting' THEN 0 WHEN 'connected' THEN 1 ELSE 2 END,
      c.created_at DESC
  `).all();

  return rows.map((conversation) => ({
    ...conversation,
    operator: conversation.operatorName
      ? { name: conversation.operatorName }
      : null,
  }));
}

function addMessage(conversationId, sender, message) {
  const cleanMessage = String(message).trim().slice(0, 2000);

  if (!cleanMessage) {
    throw new Error('Message cannot be empty.');
  }

  const result = addMessageQuery.run(conversationId, sender, cleanMessage);

  db.prepare(`
    UPDATE support_conversations
    SET updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(conversationId);

  return db.prepare(`
    SELECT
      id,
      sender,
      message,
      sent_at AS sentAt
    FROM support_messages
    WHERE id = ?
  `).get(result.lastInsertRowid);
}

function acceptConversation(id, operatorName) {
  const name = String(operatorName || 'Support operator').trim().slice(0, 60);

  const result = db.prepare(`
    UPDATE support_conversations
    SET status = 'connected',
        operator_name = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND status = 'waiting'
  `).run(name, id);

  if (!result.changes) return null;

  addMessage(id, 'system', `${name} joined the conversation.`);

  return getConversation(id);
}

function endConversation(id) {
  const result = db.prepare(`
    UPDATE support_conversations
    SET status = 'ended',
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND status != 'ended'
  `).run(id);

  return result.changes > 0;
}

module.exports = {
  LOCATION_REQUEST_TEXT,
  createConversation,
  getConversation,
  listConversations,
  addMessage,
  acceptConversation,
  endConversation,
};
