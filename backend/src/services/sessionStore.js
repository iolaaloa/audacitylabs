// In-memory session store — replace with Redis/DB for production
const sessions = new Map();

function createSession(sessionId) {
  const session = {
    session_id: sessionId,
    created_at: new Date().toISOString(),
    message_count: 0,
    history: [],
    user_type: 'parent',
    language: 'tw',
    channel: 'web',
  };
  sessions.set(sessionId, session);
  return session;
}

function getSession(sessionId) {
  return sessions.get(sessionId) || null;
}

function updateSession(sessionId, updates) {
  const session = sessions.get(sessionId);
  if (!session) return null;
  Object.assign(session, updates);
  sessions.set(sessionId, session);
  return session;
}

function appendHistory(sessionId, role, content) {
  const session = sessions.get(sessionId);
  if (!session) return;
  session.history.push({ role, content });
  // Keep last 20 turns to avoid bloated payloads
  if (session.history.length > 40) {
    session.history = session.history.slice(-40);
  }
  session.message_count += role === 'user' ? 1 : 0;
  sessions.set(sessionId, session);
}

module.exports = { createSession, getSession, updateSession, appendHistory };
