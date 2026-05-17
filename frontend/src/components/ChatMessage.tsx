'use client';
import { useRef, useState } from 'react';
import { Urgency, synthesiseSpeech } from '@/lib/api';
import { UrgencyBadge } from './UrgencyBadge';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  englishText?: string;
  urgency?: Urgency;
  responseTimeMs?: number;
  language?: string;
}

type PlayState = 'idle' | 'loading' | 'playing';

export function ChatMessage({ msg }: { msg: Message }) {
  const [showEnglish, setShowEnglish] = useState(false);
  const [playState, setPlayState] = useState<PlayState>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  if (msg.role === 'user') {
    return (
      <div className="flex justify-end mb-3">
        <div className="bg-gray-200 text-gray-900 rounded-2xl rounded-tr-none px-4 py-2.5 max-w-[80%] text-sm">
          {msg.text}
        </div>
      </div>
    );
  }

  const displayText = showEnglish && msg.englishText ? msg.englishText : msg.text;
  const language = msg.language || 'tw';

  async function handleListen() {
    if (playState === 'playing') {
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      setPlayState('idle');
      return;
    }

    setPlayState('loading');
    try {
      const blob = await synthesiseSpeech(displayText, language);
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        setPlayState('idle');
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => setPlayState('idle');
      await audio.play();
      setPlayState('playing');
    } catch {
      setPlayState('idle');
    }
  }

  return (
    <div className="flex items-start gap-2 mb-3">
      <div className="w-8 h-8 rounded-full bg-ghana-green flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5">
        VA
      </div>
      <div className="bg-white rounded-2xl rounded-tl-none shadow-sm max-w-[85%] overflow-hidden">
        <div className="px-4 pt-3 pb-2">
          {msg.urgency && (
            <div className="mb-2">
              <UrgencyBadge urgency={msg.urgency} />
            </div>
          )}
          <p className="text-sm text-gray-800 leading-relaxed">{displayText}</p>
        </div>

        {/* Action bar */}
        <div className="border-t border-gray-100 px-4 py-2 flex flex-wrap items-center gap-2">

          {/* Listen button */}
          <button
            onClick={handleListen}
            disabled={playState === 'loading'}
            className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors flex items-center gap-1 ${
              playState === 'playing'
                ? 'bg-ghana-green text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            } disabled:opacity-50`}
          >
            {playState === 'loading' && (
              <span className="inline-block w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            )}
            {playState === 'playing' ? '⏹ Stop' : playState === 'loading' ? 'Loading…' : '🔊 Listen'}
          </button>

          {msg.englishText && (
            <button
              onClick={() => setShowEnglish((v) => !v)}
              className="text-xs text-ghana-green hover:underline font-medium"
            >
              {showEnglish ? 'Show in Twi' : 'Show in English'}
            </button>
          )}

          {msg.urgency === 'amber' && (
            <a
              href="https://www.google.com/maps/search/CHPS+compound+near+me"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full hover:bg-amber-200 transition-colors font-medium"
            >
              📍 Find nearest CHPS
            </a>
          )}

          {msg.urgency === 'red' && (
            <a
              href="tel:193"
              className="text-xs bg-red-100 text-red-700 px-2.5 py-1 rounded-full hover:bg-red-200 transition-colors font-semibold"
            >
              ☎ Emergency: 193
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
