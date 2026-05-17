'use client';

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-2 mb-3">
      <div className="w-8 h-8 rounded-full bg-ghana-green flex items-center justify-center text-white text-xs font-bold shrink-0">
        VA
      </div>
      <div className="bg-white rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
        <div className="flex gap-1">
          <span className="w-2 h-2 rounded-full bg-gray-400 typing-dot" />
          <span className="w-2 h-2 rounded-full bg-gray-400 typing-dot" />
          <span className="w-2 h-2 rounded-full bg-gray-400 typing-dot" />
        </div>
      </div>
    </div>
  );
}
