const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

// POST /transcribe
// Accepts multipart audio, returns transcript via AssemblyAI
router.post('/', upload.single('audio'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No audio file provided' });
  }

  const transcriptionKey = process.env.TRANSCRIPTION_KEY;
  if (!transcriptionKey) {
    // Mock response when key not configured
    return res.json({
      transcript: 'Me ba wɔ yare kakra.',
      language_detected: 'tw',
      duration_seconds: 3.2,
    });
  }

  try {
    // Step 1: upload audio to AssemblyAI
    const uploadRes = await axios.post('https://api.assemblyai.com/v2/upload', req.file.buffer, {
      headers: {
        authorization: transcriptionKey,
        'content-type': req.file.mimetype || 'audio/webm',
        'transfer-encoding': 'chunked',
      },
    });

    const audioUrl = uploadRes.data.upload_url;

    // Step 2: request transcription with language detection
    const transcriptRes = await axios.post(
      'https://api.assemblyai.com/v2/transcript',
      { audio_url: audioUrl, language_detection: true },
      { headers: { authorization: transcriptionKey } }
    );

    const transcriptId = transcriptRes.data.id;

    // Step 3: poll for completion
    let transcript = null;
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const poll = await axios.get(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
        headers: { authorization: transcriptionKey },
      });
      if (poll.data.status === 'completed') {
        transcript = poll.data;
        break;
      }
      if (poll.data.status === 'error') {
        throw new Error(poll.data.error);
      }
    }

    if (!transcript) {
      return res.status(504).json({ error: 'Transcription timed out' });
    }

    res.json({
      transcript: transcript.text,
      language_detected: transcript.language_code || 'tw',
      duration_seconds: transcript.audio_duration,
    });
  } catch (err) {
    console.error(`[transcribe] error: ${err.message}`);
    res.status(502).json({ error: 'Transcription service unavailable' });
  }
});

module.exports = router;
