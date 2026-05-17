const RED_KEYWORDS = [
  'seizure', 'unconscious', 'cannot breathe', "can't breathe", 'mercury',
  'severe', 'emergency', 'convulsion', 'not breathing', 'unresponsive',
  // Twi equivalents
  'ohia mmoa ntɛm', 'ɔhia mmoa ntɛm',
];

const AMBER_KEYWORDS = [
  'vomiting', 'vomit', 'diarrhoea', 'diarrhea', 'high fever', 'high temperature',
  'contaminated water', 'persistent', 'won\'t stop', 'dehydrated', 'dehydration',
  // Twi equivalents
  'ɔfura', 'efura', 'hohoro', 'hyew',
];

const GREEN_KEYWORDS = [
  'mild fever', 'rest', 'drink water', 'normal', 'kakra', 'slight',
  'monitor', 'paracetamol',
];

/**
 * Classify urgency level from response text.
 * Returns "red", "amber", or "green".
 */
function classifyUrgency(text) {
  if (!text) return 'green';
  const lower = text.toLowerCase();

  for (const kw of RED_KEYWORDS) {
    if (lower.includes(kw)) return 'red';
  }
  for (const kw of AMBER_KEYWORDS) {
    if (lower.includes(kw)) return 'amber';
  }
  return 'green';
}

module.exports = { classifyUrgency };
