'use client';
import { Urgency } from '@/lib/api';
import { SCENARIOS } from '@/lib/scenarios';

interface EvaluatorPanelProps {
  sessionId: string | null;
  language: string;
  urgency: Urgency | null;
  responseTimeMs: number | null;
  messageCount: number;
  onLoadScenario: (prompt: string) => void;
  onReset: () => void;
}

const URGENCY_COLOR: Record<Urgency, string> = {
  red: 'text-red-600 font-bold',
  amber: 'text-amber-600 font-bold',
  green: 'text-emerald-600 font-bold',
};

export function EvaluatorPanel({
  sessionId,
  language,
  urgency,
  responseTimeMs,
  messageCount,
  onLoadScenario,
  onReset,
}: EvaluatorPanelProps) {
  return (
    <aside className="hidden lg:flex flex-col gap-4 w-72 shrink-0">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Evaluator Panel
        </h3>

        <dl className="space-y-2 text-sm">
          <Row label="Session ID" value={sessionId ? sessionId.slice(0, 8) + '…' : '—'} />
          <Row label="Channel" value="Web" />
          <Row label="Language" value={language || '—'} />
          <Row
            label="Last Response"
            value={responseTimeMs !== null ? `${responseTimeMs}ms` : '—'}
          />
          <Row
            label="Urgency"
            value={urgency || '—'}
            className={urgency ? URGENCY_COLOR[urgency] : 'text-gray-500'}
          />
          <Row label="Messages" value={String(messageCount)} />
        </dl>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Load Scenario
        </h3>
        <div className="space-y-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => onLoadScenario(s.prompt)}
              className="w-full text-left text-sm px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <span>{s.emoji}</span>
              <span className="font-medium">{s.label}</span>
              <span
                className={`ml-auto text-xs font-bold uppercase ${
                  s.urgency === 'red' ? 'text-red-500' :
                  s.urgency === 'amber' ? 'text-amber-500' : 'text-emerald-500'
                }`}
              >
                {s.urgency}
              </span>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onReset}
        className="w-full text-sm text-gray-600 border border-gray-300 rounded-xl py-2 hover:bg-gray-100 transition-colors"
      >
        ↺ Reset conversation
      </button>
    </aside>
  );
}

function Row({
  label,
  value,
  className = 'text-gray-800',
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="flex justify-between items-baseline gap-2">
      <dt className="text-gray-500 shrink-0">{label}</dt>
      <dd className={`font-mono text-right truncate ${className}`}>{value}</dd>
    </div>
  );
}
