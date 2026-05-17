'use client';
import { useEffect, useRef, useState } from 'react';
import { createSession, sendChat, transcribeAudio, Urgency } from '@/lib/api';
import { SCENARIOS } from '@/lib/scenarios';
import { ChatMessage, Message } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { TypingIndicator } from '@/components/TypingIndicator';
import { EvaluatorPanel } from '@/components/EvaluatorPanel';
import { DisclaimerModal } from '@/components/DisclaimerModal';

type Screen = 'landing' | 'chat';

const LANGUAGES = [
  { code: 'tw', label: 'Twi', available: true },
  { code: 'en', label: 'English', available: true },
  { code: 'ga', label: 'Ga', available: false },
  { code: 'dag', label: 'Dagbani', available: false },
  { code: 'fat', label: 'Fante', available: false },
];

export default function Home() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('tw');
  const [lastUrgency, setLastUrgency] = useState<Urgency | null>(null);
  const [lastResponseTime, setLastResponseTime] = useState<number | null>(null);
  const [messageCount, setMessageCount] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function initSession() {
    const { session_id } = await createSession();
    setSessionId(session_id);
    return session_id;
  }

  async function startChat(initialPrompt?: string) {
    setScreen('chat');
    const sid = sessionId || (await initSession());
    if (initialPrompt) {
      await dispatchMessage(sid, initialPrompt);
    }
  }

  async function dispatchMessage(sid: string, text: string) {
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setMessageCount((c) => c + 1);

    try {
      const data = await sendChat({ session_id: sid, language, text });
      const aiMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: data.response,
        urgency: data.urgency,
        responseTimeMs: data.response_time_ms,
      };
      setMessages((prev) => [...prev, aiMsg]);
      setLastUrgency(data.urgency);
      setLastResponseTime(data.response_time_ms);
    } catch {
      const errMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: 'Service temporarily unavailable. For emergencies call 193.',
        urgency: 'green',
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSend(text: string) {
    const sid = sessionId || (await initSession());
    await dispatchMessage(sid, text);
  }

  async function handleAudio(blob: Blob) {
    setLoading(true);
    try {
      const result = await transcribeAudio(blob);
      if (result.transcript) {
        await handleSend(result.transcript);
      }
    } catch {
      setLoading(false);
    }
  }

  async function handleReset() {
    const { session_id } = await createSession();
    setSessionId(session_id);
    setMessages([]);
    setLastUrgency(null);
    setLastResponseTime(null);
    setMessageCount(0);
  }

  function handleLoadScenario(prompt: string) {
    handleSend(prompt);
  }

  if (screen === 'chat') {
    return (
      <>
        <DisclaimerModal />
        <div className="flex h-screen bg-[#E8F0E9] overflow-hidden">
          {/* Main chat column */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Header */}
            <header className="bg-ghana-green text-white px-4 py-3 flex items-center gap-3 shadow-md">
              <button onClick={() => setScreen('landing')} className="text-white/70 hover:text-white text-lg">←</button>
              <div className="w-8 h-8 rounded-full bg-ghana-gold flex items-center justify-center text-ghana-green font-black text-sm">VA</div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm">VoiceAid Ghana</div>
                <div className="text-xs text-white/70">Powered by Khaya AI</div>
              </div>
              <button
                onClick={handleReset}
                className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full transition-colors"
              >
                New Chat
              </button>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 pt-4 pb-2">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 text-sm mt-8 space-y-1">
                  <p className="text-2xl">🏥</p>
                  <p className="font-medium">How can VoiceAid help?</p>
                  <p className="text-xs">Describe symptoms in Twi or English</p>
                </div>
              )}
              {messages.map((msg) => (
                <ChatMessage key={msg.id} msg={msg} />
              ))}
              {loading && <TypingIndicator />}
              <div ref={bottomRef} />
            </div>

            <ChatInput onSend={handleSend} onAudioReady={handleAudio} disabled={loading} />
          </div>

          {/* Evaluator sidebar — desktop only */}
          <div className="hidden lg:flex flex-col gap-0 border-l border-gray-200 bg-gray-50 p-4 overflow-y-auto" style={{ width: '300px' }}>
            <EvaluatorPanel
              sessionId={sessionId}
              language={language}
              urgency={lastUrgency}
              responseTimeMs={lastResponseTime}
              messageCount={messageCount}
              onLoadScenario={handleLoadScenario}
              onReset={handleReset}
            />
          </div>
        </div>
      </>
    );
  }

  // Landing page
  return (
    <>
      <DisclaimerModal />
      <div className="min-h-screen flex flex-col">
        {/* Nav */}
        <header className="bg-ghana-green text-white px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-full bg-ghana-gold flex items-center justify-center text-ghana-green font-black text-sm">VA</div>
            <div>
              <div className="font-bold leading-tight text-sm">VoiceAid Ghana</div>
              <div className="text-[11px] text-white/70">Mmoa wɔ yare mu</div>
            </div>
          </div>
          {/* Language selector — scrollable on mobile */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                disabled={!lang.available}
                onClick={() => lang.available && setLanguage(lang.code)}
                title={lang.available ? undefined : 'Coming soon'}
                className={`text-xs px-2.5 py-1 rounded-full transition-colors whitespace-nowrap shrink-0 ${
                  language === lang.code
                    ? 'bg-white text-ghana-green font-bold'
                    : lang.available
                    ? 'text-white/80 hover:text-white hover:bg-white/10'
                    : 'text-white/30 cursor-not-allowed'
                }`}
              >
                {lang.label}
                {!lang.available && <span className="ml-0.5 text-[10px]">*</span>}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 px-4 py-8 max-w-2xl mx-auto w-full">
          {/* Hero */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-ghana-green mb-1">VoiceAid Ghana</h1>
            <p className="text-gray-500 text-sm">Health guidance for galamsey-affected communities</p>
            <p className="text-ghana-green/70 text-sm italic mt-0.5">Mmoa a ɛfiri ɔkɔmfo hɔ wɔ galamsey mmusuyɛ</p>
          </div>

          {/* Scenario cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => startChat(s.prompt)}
                className={`text-left rounded-2xl border-2 p-4 hover:shadow-md transition-all ${
                  s.urgency === 'red'
                    ? 'border-red-200 bg-red-50 hover:border-red-400'
                    : s.urgency === 'amber'
                    ? 'border-amber-200 bg-amber-50 hover:border-amber-400'
                    : 'border-emerald-200 bg-emerald-50 hover:border-emerald-400'
                }`}
              >
                <div className="text-2xl mb-2">{s.emoji}</div>
                <div className="font-bold text-sm text-gray-900">{s.label}</div>
                <div className="text-xs text-gray-500 italic">{s.labelTwi}</div>
                <div className="mt-2 text-xs text-gray-600">{s.description}</div>
                <div
                  className={`mt-2 inline-block text-xs font-bold px-2 py-0.5 rounded-full ${
                    s.urgency === 'red'
                      ? 'bg-red-100 text-red-700'
                      : s.urgency === 'amber'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {s.urgency.toUpperCase()}
                </div>
              </button>
            ))}
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => startChat()}
              className="flex-1 bg-ghana-green text-white font-bold py-4 rounded-2xl hover:bg-green-800 transition-colors text-base shadow-lg"
            >
              Start a conversation
              <span className="block text-sm font-normal text-white/80">Hyɛ aseɛ ka bi</span>
            </button>

            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-[#25D366] text-white font-bold py-4 rounded-2xl hover:bg-[#1da851] transition-colors text-base text-center shadow-lg"
              >
                💬 Chat on WhatsApp
                <span className="block text-sm font-normal text-white/80">Ka nsɛm wɔ WhatsApp so</span>
              </a>
            )}
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            * Ga, Dagbani, Fante — coming soon
          </p>
        </main>
      </div>
    </>
  );
}
