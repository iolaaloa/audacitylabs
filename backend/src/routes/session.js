const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { createSession, getSession } = require('../services/sessionStore');

const router = express.Router();

// POST /session/new
router.post('/new', (req, res) => {
  const sessionId = uuidv4();
  const session = createSession(sessionId);
  res.json({ session_id: session.session_id, created_at: session.created_at });
});

// GET /session/:id
router.get('/:id', (req, res) => {
  const session = getSession(req.params.id);
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }
  const { history, ...meta } = session;
  res.json({ ...meta, message_count: session.message_count });
});

module.exports = router;
