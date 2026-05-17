const axios = require('axios');

const MOCK_RESPONSES = {
  red: {
    response:
      'Sɛ wo ba wɔ seizure anaa ɔntumi nhome, frɛ ambulance ntɛm ara. ☎ Ghana Emergency: 193. Mercury poisoning yɛ adwuma a ɛhia mmoa ntɛm.',
    language_detected: 'tw',
    confidence: 0.95,
  },
  amber: {
    response:
      'Wo ba wɔ high fever ne vomiting. Ma no nsu bebree na monkɔ CHPS Compound a ɛbɛn wo ha ntɛm. Sɛ ɔkɔ so ara a, kɔ hospital.',
    language_detected: 'tw',
    confidence: 0.92,
  },
  green: {
    response:
      'Wo ba wɔ kakra fever. Ma no paracetamol sɛ label no kyerɛ na ma no nsu bebree. Hwɛ no yie na sɛ ɔnyɛ yie anaa ɔyare ara a, kɔ hospital.',
    language_detected: 'tw',
    confidence: 0.91,
  },
};

function pickMockResponse(text) {
  const lower = (text || '').toLowerCase();
  const RED_KW = ['seizure', 'mercury', 'emergency', 'unconscious', 'breathe', 'nhome', 'mmoa ntɛm'];
  const AMBER_KW = ['vomit', 'diarrh', 'high fever', 'contaminated', 'ɔfura', 'ofura', 'hohoro', 'nsu ano', 'galamsey nsu'];
  if (RED_KW.some((k) => lower.includes(k))) return MOCK_RESPONSES.red;
  if (AMBER_KW.some((k) => lower.includes(k))) return MOCK_RESPONSES.amber;
  return MOCK_RESPONSES.green;
}

async function queryKhaya({ session_id, language, input_type, text, history, user_type }) {
  const apiUrl = process.env.KHAYA_API_URL;
  const apiKey = process.env.KHAYA_API_KEY;

  // Use mock when API credentials not yet configured
  if (!apiUrl || !apiKey) {
    await new Promise((r) => setTimeout(r, 400)); // simulate latency
    return pickMockResponse(text);
  }

  const payload = { session_id, language, input_type: input_type || 'text', text, history, user_type };

  const response = await axios.post(apiUrl, payload, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: 30000,
  });

  return response.data;
}

module.exports = { queryKhaya };
