'use client';
import { useRef, useState } from 'react';

interface ChatInputProps {
  onSend: (text: string) => void;
  onAudioReady: (blob: Blob) => void;
  disabled: boolean;
}

export function ChatInput({ onSend, onAudioReady, disabled }: ChatInputProps) {
  const [text, setText] = useState('');
  const [recording, setRecording] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<BlobPart[]>([]);

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => chunks.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunks.current, { type: mr.mimeType || 'audio/webm' });
        onAudioReady(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecorder.current = mr;
      setRecording(true);
    } catch {
      alert('Microphone access denied.');
    }
  }

  function stopRecording() {
    mediaRecorder.current?.stop();
    setRecording(false);
  }

  return (
    <div className="border-t border-gray-200 bg-white px-3 pb-3 pt-2">
      {recording && (
        <div className="recording-pulse mb-2 h-1 w-full rounded-full bg-red-500" />
      )}
      <div className="flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Kyerɛ yare no... / Describe symptoms..."
          rows={1}
          disabled={disabled || recording}
          className="flex-1 resize-none rounded-2xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ghana-green/40 disabled:opacity-50"
          style={{ maxHeight: '120px' }}
        />

        {/* Mic button — hold to record */}
        <button
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onTouchStart={startRecording}
          onTouchEnd={stopRecording}
          disabled={disabled}
          title="Hold to record"
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
            recording
              ? 'bg-red-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          } disabled:opacity-40`}
        >
          🎙️
        </button>

        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className="w-10 h-10 rounded-full bg-ghana-green text-white flex items-center justify-center shrink-0 hover:bg-green-800 disabled:opacity-40 transition-colors"
        >
          ➤
        </button>
      </div>
    </div>
  );
}
