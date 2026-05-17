const express = require('express');
const axios = require('axios');

const router = express.Router();

const TTS_URL = process.env.KHAYA_TTS_URL || 'https://translation-api.ghananlp.org/tts/v1/tts';

const LANGUAGE_SPEAKER_MAP = {
  tw: 'twi_speaker_4',
  ewe: 'ewe_speaker_3',
  // v2 multilingual fallback for English and other languages
  en: null,
};

// POST /tts
// Body: { text, language, speaker? }
// Returns: audio/wav binary
router.post('/', async (req, res) => {
  const { text, language = 'tw', speaker } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'text is required' });
  }

  const subscriptionKey = process.env.KHAYA_SUBSCRIPTION_KEY;
  if (!subscriptionKey) {
    return res.status(503).json({ error: 'TTS not configured (KHAYA_SUBSCRIPTION_KEY missing)' });
  }

  const resolvedSpeaker = speaker || LANGUAGE_SPEAKER_MAP[language] || 'twi_speaker_4';

  try {
    const response = await axios.post(
      TTS_URL,
      { text, language, speaker: resolvedSpeaker },
      {
        headers: {
          'Ocp-Apim-Subscription-Key': subscriptionKey,
          'Content-Type': 'application/json',
        },
        responseType: 'arraybuffer',
        timeout: 15000,
      }
    );

    res.set('Content-Type', 'audio/wav');
    res.set('Cache-Control', 'no-store');
    res.send(Buffer.from(response.data));
  } catch (err) {
    console.error(`[tts] error: ${err.message}`);
    res.status(502).json({ error: 'TTS service unavailable' });
  }
});

// GET /tts/speakers — proxy the speakers list
router.get('/speakers', async (req, res) => {
  const subscriptionKey = process.env.KHAYA_SUBSCRIPTION_KEY;
  if (!subscriptionKey) {
    return res.status(503).json({ error: 'TTS not configured' });
  }
  try {
    const response = await axios.get(
      'https://translation-api.ghananlp.org/tts/v1/speakers',
      { headers: { 'Ocp-Apim-Subscription-Key': subscriptionKey } }
    );
    res.json(response.data);
  } catch (err) {
    res.status(502).json({ error: 'Could not fetch speakers' });
  }
});

module.exports = router;
