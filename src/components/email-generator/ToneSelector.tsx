import type { Tone } from '../../lib/supabase';

interface ToneSelectorProps {
  value: Tone;
  onChange: (v: Tone) => void;
}

const TONES: { value: Tone; label: string; emoji: string }[] = [
  { value: 'professional', label: 'Professional', emoji: '💼' },
  { value: 'casual', label: 'Casual', emoji: '👋' },
  { value: 'enthusiastic', label: 'Enthusiastic', emoji: '🚀' },
  { value: 'concise', label: 'Concise', emoji: '⚡' },
];

export default function ToneSelector({ value, onChange }: ToneSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-xs text-slate-400">Tone</label>
      <div className="flex gap-2">
        {TONES.map(t => (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={`flex-1 py-2 rounded-xl border text-center transition-all ${
              value === t.value
                ? 'bg-sky-500/15 border-sky-500/60 text-sky-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="text-sm">{t.emoji}</span>
            <p className="text-xs font-medium mt-0.5">{t.label}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
