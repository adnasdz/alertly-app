
const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const support = require('../services/supportService');

const router = express.Router();

const MAX_MESSAGE_LENGTH = 2000;

function getUserId(req) {
  return req.session.user.id;
}

function validateMessage(text) {
  return typeof text === 'string' && text.trim().length > 0
    && text.trim().length <= MAX_MESSAGE_LENGTH;
}

// USER: Create a conversation
router.post('/conversations', requireAuth, (req, res) => {
  try {
    const conversation = support.createConversation(getUserId(req));
    res.status(201).json(conversation);
  } catch (error) {
    res.status(500).json({ error: 'Could not create conversation.' });
  }
});

// USER: Get own conversation and messages
router.get('/conversations/:id', requireAuth, (req, res) => {
  const conversation = support.getConversation(req.params.id);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  if (conversation.userId !== getUserId(req)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  const after = Number(req.query.after) || 0;

  res.json({
    ...conversation,
    messages: conversation.messages.filter((message) => message.id > after),
  });
});

// USER: Send a message
router.post('/conversations/:id/messages', requireAuth, (req, res) => {
  const conversation = support.getConversation(req.params.id);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  if (conversation.userId !== getUserId(req)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  if (conversation.status === 'ended') {
    return res.status(409).json({ error: 'Conversation has ended.' });
  }

  if (!validateMessage(req.body.text)) {
    return res.status(400).json({ error: 'A valid message is required.' });
  }

  const message = support.addMessage(req.params.id, 'user', req.body.text);
  res.status(201).json(message);
});

// USER: Tell the operator the chat was hidden or reopened
router.post('/conversations/:id/presence', requireAuth, (req, res) => {
  const conversation = support.getConversation(req.params.id);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  if (conversation.userId !== getUserId(req)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  if (conversation.status === 'ended') {
    return res.status(409).json({ error: 'Conversation has ended.' });
  }

  const text = req.body.hidden
    ? 'The user hid the chat and switched to Safe Space. They may not see replies right now.'
    : 'The user returned to the chat.';

  support.addMessage(req.params.id, 'system', text);
  res.status(201).json({ ok: true });
});

// USER: End own conversation
router.post('/conversations/:id/end', requireAuth, (req, res) => {
  const conversation = support.getConversation(req.params.id);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  if (conversation.userId !== getUserId(req)) {
    return res.status(403).json({ error: 'Access denied.' });
  }

  support.endConversation(req.params.id);
  res.json({ status: 'ended' });
});

// ADMIN: List all conversations
router.get('/admin/conversations', requireAdmin, (req, res) => {
  res.json({ conversations: support.listConversations() });
});

// ADMIN: Get conversation messages
router.get('/admin/conversations/:id', requireAdmin, (req, res) => {
  const conversation = support.getConversation(req.params.id);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  const after = Number(req.query.after) || 0;

  res.json({
    ...conversation,
    messages: conversation.messages.filter((message) => message.id > after),
  });
});

// ADMIN: Accept a waiting conversation
router.post('/admin/conversations/:id/accept', requireAdmin, (req, res) => {
  const conversation = support.acceptConversation(
    req.params.id,
    req.session.user.name
  );

  if (!conversation) {
    return res.status(409).json({
      error: 'Conversation could not be accepted. It may no longer be waiting.',
    });
  }

  res.json(conversation);
});

// ADMIN: Send a reply
router.post('/admin/conversations/:id/messages', requireAdmin, (req, res) => {
  const conversation = support.getConversation(req.params.id);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  if (conversation.status !== 'connected') {
    return res.status(409).json({ error: 'Accept the conversation first.' });
  }

  if (!validateMessage(req.body.text)) {
    return res.status(400).json({ error: 'A valid message is required.' });
  }

  const message = support.addMessage(req.params.id, 'operator', req.body.text);
  res.status(201).json(message);
});

// ADMIN: Ask the user to share their location
router.post('/admin/conversations/:id/location-request', requireAdmin, (req, res) => {
  const conversation = support.getConversation(req.params.id);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  if (conversation.status !== 'connected') {
    return res.status(409).json({ error: 'Accept the conversation first.' });
  }

  const message = support.addMessage(
    req.params.id,
    'system',
    support.LOCATION_REQUEST_TEXT
  );
  res.status(201).json(message);
});

// ADMIN: End a conversation
router.post('/admin/conversations/:id/end', requireAdmin, (req, res) => {
  const ended = support.endConversation(req.params.id);

  if (!ended) {
    return res.status(404).json({ error: 'Conversation not found or already ended.' });
  }

  res.json({ status: 'ended' });
});

module.exports = router;
