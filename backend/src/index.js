require('dotenv').config();
const express = require('express');
const cors = require('cors');

const sessionRoutes = require('./routes/session');
const chatRoutes = require('./routes/chat');
const transcribeRoutes = require('./routes/transcribe');
const ttsRoutes = require('./routes/tts');
const whatsappRoutes = require('./routes/whatsapp');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST'],
}));

// Twilio webhook needs raw body for signature validation — parse before json middleware
app.use('/webhook/whatsapp', express.urlencoded({ extended: false }));

app.use(express.json());

// Routes
app.use('/session', sessionRoutes);
app.use('/chat', chatRoutes);
app.use('/transcribe', transcribeRoutes);
app.use('/tts', ttsRoutes);
app.use('/webhook/whatsapp', whatsappRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', model: 'khaya-ai', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  const khayaConfigured = !!(process.env.KHAYA_API_URL && process.env.KHAYA_API_KEY);
  const ttsConfigured = !!process.env.KHAYA_SUBSCRIPTION_KEY;
  console.log(`VoiceAid backend running on port ${PORT}`);
  console.log(`Khaya AI chat: ${khayaConfigured ? 'connected' : 'MOCK mode'}`);
  console.log(`Khaya TTS:     ${ttsConfigured ? 'connected' : 'NOT configured (set KHAYA_SUBSCRIPTION_KEY)'}`);
});
