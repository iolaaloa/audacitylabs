const express = require('express');
const { queryKhaya } = require('../services/khayaClient');
const { getSession, appendHistory, updateSession } = require('../services/sessionStore');
const { classifyUrgency } = require('../utils/urgencyClassifier');

const router = express.Router();

// POST /chat
router.post('/', async (req, res) => {
  const { session_id, language, input_type, text, user_type } = req.body;

  if (!session_id || !text) {
    return res.status(400).json({ error: 'session_id and text are required' });
  }

  const session = getSession(session_id);
  if (!session) {
    return res.status(404).json({ error: 'Session not found. Call POST /session/new first.' });
  }

  const resolvedUserType = user_type || session.user_type || 'parent';
  const resolvedLanguage = language || session.language || 'tw';

  appendHistory(session_id, 'user', text);

  const start = Date.now();
  let khayaData;

  try {
    khayaData = await queryKhaya({
      session_id,
      language: resolvedLanguage,
      input_type: input_type || 'text',
      text,
      history: session.history,
      user_type: resolvedUserType,
    });
  } catch (err) {
    console.error(`[chat] Khaya AI error: ${err.message}`);
    return res.status(502).json({ error: 'AI model unavailable. Please try again.' });
  }

  const responseTimeMs = Date.now() - start;
  const urgency = classifyUrgency(khayaData.response);

  appendHistory(session_id, 'assistant', khayaData.response);
  updateSession(session_id, { language: khayaData.language_detected || resolvedLanguage });

  // Privacy-safe console log — no message content
  console.log(
    `[chat] session=${session_id} input_type=${input_type || 'text'} urgency=${urgency} time=${responseTimeMs}ms`
  );

  res.json({
    response: khayaData.response,
    language_detected: khayaData.language_detected,
    urgency,
    response_time_ms: responseTimeMs,
  });
});

module.exports = router;
