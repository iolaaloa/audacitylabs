const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export type Urgency = 'red' | 'amber' | 'green';
export type UserType = 'parent' | 'chw' | 'evaluator';

export interface ChatResponse {
  response: string;
  language_detected: string;
  urgency: Urgency;
  response_time_ms: number;
}

export interface SessionMeta {
  session_id: string;
  created_at: string;
  message_count: number;
  user_type: UserType;
  language: string;
  channel: string;
}

export interface TranscribeResponse {
  transcript: string;
  language_detected: string;
  duration_seconds: number;
}

export async function createSession(): Promise<{ session_id: string; created_at: string }> {
  const res = await fetch(`${API_URL}/session/new`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to create session');
  return res.json();
}

export async function getSession(sessionId: string): Promise<SessionMeta> {
  const res = await fetch(`${API_URL}/session/${sessionId}`);
  if (!res.ok) throw new Error('Session not found');
  return res.json();
}

export async function sendChat(params: {
  session_id: string;
  language: string;
  input_type?: string;
  text: string;
  user_type?: UserType;
}): Promise<ChatResponse> {
  const res = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error('Chat request failed');
  return res.json();
}

export async function transcribeAudio(audioBlob: Blob): Promise<TranscribeResponse> {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');
  const res = await fetch(`${API_URL}/transcribe`, { method: 'POST', body: formData });
  if (!res.ok) throw new Error('Transcription failed');
  return res.json();
}

export async function synthesiseSpeech(text: string, language = 'tw'): Promise<Blob> {
  const res = await fetch(`${API_URL}/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  });
  if (!res.ok) throw new Error('TTS unavailable');
  return res.blob();
}
