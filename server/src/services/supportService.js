const { randomUUID } = require('crypto');
const db = require('../db/connection');

const LOCATION_REQUEST_TEXT = 'The operator asked the user to share their location.';

// Browsers slow background tabs down to one request a minute
const OPERATOR_ONLINE_MS = 70 * 1000;
const ABANDONED_AFTER = '-10 minutes';

const operatorLastSeen = new Map();

const createConversationQuery = db.prepare(`
  INSERT INTO support_conversations (id, user_id, status, user_seen_at)
  VALUES (?, ?, 'waiting', CURRENT_TIMESTAMP)
`);

const getConversationQuery = db.prepare(`
  SELECT
    c.id,
    c.user_id AS userId,
    u.name AS userName,
    c.status,
    c.operator_id AS operatorId,
    c.operator_name AS operatorName,
    c.operator_read_id AS deliveredUpTo,
    c.created_at AS createdAt,
    c.updated_at AS updatedAt
  FROM support_conversations c
  JOIN users u ON u.id = c.user_id
  WHERE c.id = ?
`);

const getMessagesQuery = db.prepare(`
  SELECT
    id,
    sender,
    message,
    client_id AS clientId,
    sent_at AS sentAt
  FROM support_messages
  WHERE conversation_id = ? AND id > ?
  ORDER BY id ASC
`);

const addMessageQuery = db.prepare(`
  INSERT INTO support_messages (conversation_id, sender, message, client_id)
  VALUES (?, ?, ?, ?)
`);

const findByClientIdQuery = db.prepare(`
  SELECT id, sender, message, client_id AS clientId, sent_at AS sentAt
  FROM support_messages
  WHERE conversation_id = ? AND client_id = ?
`);

// OPERATOR PRESENCE: an operator is online while the Human Support tab is polling
function markOperatorSeen(operatorId) {
  operatorLastSeen.set(operatorId, Date.now());
}

function markOperatorOffline(operatorId) {
  operatorLastSeen.delete(operatorId);
}

function isOperatorOnline(operatorId) {
  return Date.now() - (operatorLastSeen.get(operatorId) ?? 0) < OPERATOR_ONLINE_MS;
}

function hasOperatorOnline() {
  return [...operatorLastSeen.keys()].some(isOperatorOnline);
}

function markUserSeen(conversationId) {
  db.prepare(`
    UPDATE support_conversations
    SET user_seen_at = CURRENT_TIMESTAMP
    WHERE id = ?
      AND (user_seen_at IS NULL OR user_seen_at < datetime('now', '-30 seconds'))
  `).run(conversationId);
}

// Everything the operator has loaded counts as delivered
function markDelivered(conversationId, messageId) {
  db.prepare(`
    UPDATE support_conversations
    SET operator_read_id = ?
    WHERE id = ? AND operator_read_id < ?
  `).run(messageId, conversationId, messageId);
}

// A user can have one open conversation, so starting again returns the existing one
function createConversation(userId) {
  const active = getActiveConversation(userId);
  if (active) return active;

  const id = randomUUID();

  createConversationQuery.run(id, userId);

  addMessage(id, 'system', 'Your request has been added to the support queue.');

  return getConversation(id);
}

function getActiveConversation(userId) {
  endAbandonedConversations();

  const row = db.prepare(`
    SELECT id FROM support_conversations
    WHERE user_id = ? AND status != 'ended'
    ORDER BY created_at DESC
    LIMIT 1
  `).get(userId);

  return row ? getConversation(row.id) : null;
}

// Polling passes the last message it has, so only newer ones are read
function getConversation(id, after = 0) {
  const conversation = getConversationQuery.get(id);

  if (!conversation) return null;

  return {
    ...conversation,
    operator: conversation.operatorName
      ? { name: conversation.operatorName }
      : null,
    messages: getMessagesQuery.all(id, after),
  };
}

// Waiting chats are open to every operator. Assigned chats stay private to their
// operator, unless that operator has gone offline while the user is still connected.
function canOpen(conversation, operatorId) {
  if (conversation.operatorId === operatorId || conversation.operatorId === null) return true;
  return conversation.status === 'connected' && !isOperatorOnline(conversation.operatorId);
}

function listConversations(operatorId) {
  endAbandonedConversations();

  const rows = db.prepare(`
    SELECT
      c.id,
      c.user_id AS userId,
      c.status,
      c.operator_id AS operatorId,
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
    canOpen: canOpen(conversation, operatorId),
    operator: conversation.operatorName
      ? { name: conversation.operatorName }
      : null,
  }));
}

function addMessage(conversationId, sender, message, clientId = null) {
  const cleanMessage = String(message).trim().slice(0, 2000);

  if (!cleanMessage) {
    throw new Error('Message cannot be empty.');
  }

  const existing = clientId && findByClientIdQuery.get(conversationId, clientId);
  if (existing) return existing;

  const result = addMessageQuery.run(conversationId, sender, cleanMessage, clientId);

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

function acceptConversation(id, operator) {
  const conversation = getConversationQuery.get(id);
  const isTakeover = conversation?.status === 'connected'
    && conversation.operatorId !== operator.id
    && canOpen(conversation, operator.id);

  if (conversation?.status !== 'waiting' && !isTakeover) return null;

  const name = String(operator.name || 'Support operator').trim().slice(0, 60);

  db.prepare(`
    UPDATE support_conversations
    SET status = 'connected',
        operator_id = ?,
        operator_name = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(operator.id, name, id);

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

function endWithNote(rows, note) {
  for (const { id } of rows) {
    addMessage(id, 'system', note);
    endConversation(id);
  }
}

function endUserConversations(userId) {
  endWithNote(
    db.prepare(`
      SELECT id FROM support_conversations
      WHERE user_id = ? AND status != 'ended'
    `).all(userId),
    'The user signed out and the conversation was closed.'
  );
}

// Users who lost connection can resume for a while. After that the chat leaves the queue.
function endAbandonedConversations() {
  endWithNote(
    db.prepare(`
      SELECT id FROM support_conversations
      WHERE status != 'ended'
        AND COALESCE(user_seen_at, updated_at) < datetime('now', ?)
    `).all(ABANDONED_AFTER),
    'The user has been offline for a while and the conversation was closed.'
  );
}

function deleteEndedConversations(userId) {
  return db.prepare(`
    DELETE FROM support_conversations
    WHERE user_id = ? AND status = 'ended'
  `).run(userId).changes;
}

function deleteOldConversations(days) {
  return db.prepare(`
    DELETE FROM support_conversations
    WHERE status = 'ended' AND updated_at < datetime('now', ?)
  `).run(`-${days} days`).changes;
}

module.exports = {
  LOCATION_REQUEST_TEXT,
  markOperatorSeen,
  markOperatorOffline,
  hasOperatorOnline,
  markUserSeen,
  markDelivered,
  createConversation,
  getActiveConversation,
  getConversation,
  canOpen,
  listConversations,
  addMessage,
  acceptConversation,
  endConversation,
  endUserConversations,
  deleteEndedConversations,
  deleteOldConversations,
};
