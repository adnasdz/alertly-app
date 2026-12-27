const express = require('express');
const { chatRetentionDays } = require('../config/env');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const support = require('../services/supportService');

const router = express.Router();

const MAX_MESSAGE_LENGTH = 2000;
const MAX_CLIENT_ID_LENGTH = 64;

function getUserId(req) {
  return req.session.user.id;
}

function validateMessage(text) {
  return typeof text === 'string' && text.trim().length > 0
    && text.trim().length <= MAX_MESSAGE_LENGTH;
}

function getClientId(req) {
  const clientId = req.body.clientId;
  return typeof clientId === 'string' && clientId.length <= MAX_CLIENT_ID_LENGTH
    ? clientId || null
    : null;
}

function withNewMessages(conversation, req) {
  const after = Number(req.query.after) || 0;

  return {
    ...conversation,
    messages: conversation.messages.filter((message) => message.id > after),
  };
}

// Loads a conversation that belongs to the signed-in user
function requireOwnConversation(req, res, next) {
  const conversation = support.getConversation(req.params.id);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  if (conversation.userId !== getUserId(req)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  req.conversation = conversation;
  next();
}

function requireActive(req, res, next) {
  if (req.conversation.status === 'ended') {
    return res.status(409).json({ error: 'Conversation has ended.' });
  }

  next();
}

// Loads a conversation that this operator may read
function requireReadableConversation(req, res, next) {
  const conversation = support.getConversation(req.params.id);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  if (!support.canOpen(conversation, getUserId(req))) {
    return res.status(403).json({
      error: 'This conversation is assigned to another operator.',
    });
  }

  req.conversation = conversation;
  next();
}

// Only the operator who accepted the conversation can act in it
function requireAssignedOperator(req, res, next) {
  const { status, operatorId } = req.conversation;

  if (status !== 'connected') {
    return res.status(409).json({ error: 'Accept the conversation first.' });
  }

  if (operatorId !== getUserId(req)) {
    return res.status(403).json({
      error: 'Only the assigned operator can do this. Accept the conversation first.',
    });
  }

  next();
}

// USER: Is anyone available, and how long are chats kept
router.get('/support/availability', requireAuth, (req, res) => {
  res.json({
    operatorsAvailable: support.hasOperatorOnline(),
    retentionDays: chatRetentionDays,
  });
});

// USER: Create a conversation, or return the one that is still open
router.post('/conversations', requireAuth, (req, res) => {
  try {
    const conversation = support.createConversation(getUserId(req));
    res.status(201).json(conversation);
  } catch (error) {
    console.error('Could not create conversation:', error);
    res.status(500).json({ error: 'Could not create conversation.' });
  }
});

// USER: Delete own finished conversations
router.delete('/conversations', requireAuth, (req, res) => {
  res.json({ deleted: support.deleteEndedConversations(getUserId(req)) });
});

// USER: Find an open conversation to resume after a refresh or lost connection
router.get('/conversations/active', requireAuth, (req, res) => {
  res.json({ conversation: support.getActiveConversation(getUserId(req)) });
});

// USER: Get own conversation and messages
router.get('/conversations/:id', requireAuth, requireOwnConversation, (req, res) => {
  support.markUserSeen(req.params.id);

  res.json({
    ...withNewMessages(req.conversation, req),
    operatorsAvailable: support.hasOperatorOnline(),
  });
});

// USER: Send a message
router.post('/conversations/:id/messages', requireAuth, requireOwnConversation, requireActive, (req, res) => {
  if (!validateMessage(req.body.text)) {
    return res.status(400).json({ error: 'A valid message is required.' });
  }

  const message = support.addMessage(req.params.id, 'user', req.body.text, getClientId(req));
  res.status(201).json(message);
});

// USER: Tell the operator the chat was hidden or reopened
router.post('/conversations/:id/presence', requireAuth, requireOwnConversation, requireActive, (req, res) => {
  const text = req.body.hidden
    ? 'The user hid the chat and switched to Safe Space. They may not see replies right now.'
    : 'The user returned to the chat.';

  support.addMessage(req.params.id, 'system', text);
  res.status(201).json({ ok: true });
});

// USER: End own conversation
router.post('/conversations/:id/end', requireAuth, requireOwnConversation, (req, res) => {
  support.endConversation(req.params.id);
  res.json({ status: 'ended' });
});

// ADMIN: List all conversations. Loading the queue also marks the operator as online.
router.get('/admin/conversations', requireAdmin, (req, res) => {
  support.markOperatorSeen(getUserId(req));
  res.json({ conversations: support.listConversations(getUserId(req)) });
});

// ADMIN: Get conversation messages
router.get('/admin/conversations/:id', requireAdmin, requireReadableConversation, (req, res) => {
  const { operatorId, messages } = req.conversation;

  if (operatorId === getUserId(req) && messages.length > 0) {
    support.markDelivered(req.params.id, messages.at(-1).id);
  }

  res.json(withNewMessages(req.conversation, req));
});

// ADMIN: Accept a waiting conversation, or take over from an operator who went offline
router.post('/admin/conversations/:id/accept', requireAdmin, (req, res) => {
  support.markOperatorSeen(getUserId(req));
  const conversation = support.acceptConversation(req.params.id, req.session.user);

  if (!conversation) {
    return res.status(409).json({
      error: 'Conversation could not be accepted. Another operator may already have it.',
    });
  }

  res.json(conversation);
});

// ADMIN: Send a reply
router.post('/admin/conversations/:id/messages', requireAdmin, requireReadableConversation, requireAssignedOperator, (req, res) => {
  if (!validateMessage(req.body.text)) {
    return res.status(400).json({ error: 'A valid message is required.' });
  }

  const message = support.addMessage(req.params.id, 'operator', req.body.text);
  res.status(201).json(message);
});

// ADMIN: Ask the user to share their location
router.post('/admin/conversations/:id/location-request', requireAdmin, requireReadableConversation, requireAssignedOperator, (req, res) => {
  const message = support.addMessage(
    req.params.id,
    'system',
    support.LOCATION_REQUEST_TEXT
  );
  res.status(201).json(message);
});

// ADMIN: End a conversation
router.post('/admin/conversations/:id/end', requireAdmin, requireReadableConversation, requireAssignedOperator, (req, res) => {
  support.endConversation(req.params.id);
  res.json({ status: 'ended' });
});

module.exports = router;
