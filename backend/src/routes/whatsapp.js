const express = require('express');
const twilio = require('twilio');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const { queryKhaya } = require('../services/khayaClient');
const { getSession, createSession, appendHistory, updateSession } = require('../services/sessionStore');
const { classifyUrgency } = require('../utils/urgencyClassifier');

const router = express.Router();

// Map WhatsApp numbers to session IDs
const waSessionMap = new Map();

function getOrCreateSession(from) {
  if (waSessionMap.has(from)) {
    const sid = waSessionMap.get(from);
    return getSession(sid) || (() => {
      const s = createSession(sid);
      s.channel = 'whatsapp';
      return s;
    })();
  }
  const sid = uuidv4();
  waSessionMap.set(from, sid);
  const session = createSession(sid);
  session.channel = 'whatsapp';
  return session;
}

function buildReply(response, urgency) {
  let text = response;
  if (urgency === 'red') {
    text += '\n\n☎ Ghana Emergency: 193';
  } else if (urgency === 'amber') {
    text += '\n\nKɔ CHPS Compound a ɛwɔ wo ho. GHS Hotline: 0800 110 489';
  }
  return text;
}

async function downloadTwilioMedia(mediaUrl) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const response = await axios.get(mediaUrl, {
    responseType: 'arraybuffer',
    auth: { username: accountSid, password: authToken },
  });
  return { buffer: Buffer.from(response.data), contentType: response.headers['content-type'] };
}

async function transcribeAudio(buffer, contentType) {
  const transcriptionKey = process.env.TRANSCRIPTION_KEY;
  if (!transcriptionKey) {
    return 'Me ba wɔ yare.'; // fallback mock
  }

  const uploadRes = await axios.post('https://api.assemblyai.com/v2/upload', buffer, {
    headers: { authorization: transcriptionKey, 'content-type': contentType, 'transfer-encoding': 'chunked' },
  });

  const transcriptRes = await axios.post(
    'https://api.assemblyai.com/v2/transcript',
    { audio_url: uploadRes.data.upload_url, language_detection: true },
    { headers: { authorization: transcriptionKey } }
  );

  const id = transcriptRes.data.id;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const poll = await axios.get(`https://api.assemblyai.com/v2/transcript/${id}`, {
      headers: { authorization: transcriptionKey },
    });
    if (poll.data.status === 'completed') return poll.data.text;
    if (poll.data.status === 'error') throw new Error(poll.data.error);
  }
  throw new Error('Transcription timeout');
}

// POST /webhook/whatsapp
router.post('/', async (req, res) => {
  // Validate Twilio signature
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (authToken) {
    const signature = req.headers['x-twilio-signature'];
    const url = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
    const isValid = twilio.validateRequest(authToken, signature, url, req.body);
    if (!isValid) {
      return res.status(403).send('Forbidden');
    }
  }

  const from = req.body.From;
  const body = req.body.Body || '';
  const numMedia = parseInt(req.body.NumMedia || '0', 10);
  const mediaUrl = req.body.MediaUrl0;
  const mediaType = req.body.MediaContentType0;

  const session = getOrCreateSession(from);
  const sessionId = session.session_id;

  // CHW mode toggle
  if (body.trim().toUpperCase() === 'CHW') {
    updateSession(sessionId, { user_type: 'chw' });
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message('CHW mode activated. You will now receive more detailed clinical responses.');
    return res.type('text/xml').send(twiml.toString());
  }

  let text = body;

  // Handle voice notes
  if (numMedia > 0 && mediaType && mediaType.startsWith('audio/')) {
    try {
      const { buffer, contentType } = await downloadTwilioMedia(mediaUrl);
      text = await transcribeAudio(buffer, contentType);
    } catch (err) {
      console.error(`[whatsapp] transcription error: ${err.message}`);
      const twiml = new twilio.twiml.MessagingResponse();
      twiml.message('Sorry, I could not process your voice note. Please send a text message instead.');
      return res.type('text/xml').send(twiml.toString());
    }
  }

  if (!text) {
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message('Please send a text or voice note describing the symptoms.');
    return res.type('text/xml').send(twiml.toString());
  }

  appendHistory(sessionId, 'user', text);

  let khayaData;
  try {
    khayaData = await queryKhaya({
      session_id: sessionId,
      language: session.language || 'tw',
      input_type: 'text',
      text,
      history: session.history,
      user_type: session.user_type || 'parent',
    });
  } catch (err) {
    console.error(`[whatsapp] Khaya error: ${err.message}`);
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message('Sorry, the service is temporarily unavailable. For emergencies call 193.');
    return res.type('text/xml').send(twiml.toString());
  }

  const urgency = classifyUrgency(khayaData.response);
  appendHistory(sessionId, 'assistant', khayaData.response);

  console.log(`[whatsapp] session=${sessionId} urgency=${urgency}`);

  const replyText = buildReply(khayaData.response, urgency);
  const twiml = new twilio.twiml.MessagingResponse();
  twiml.message(replyText);
  res.type('text/xml').send(twiml.toString());
});

module.exports = router;
