import type { EmailType } from '../../lib/supabase';

interface EmailTypeSelectorProps {
  value: EmailType;
  onChange: (v: EmailType) => void;
}

const EMAIL_TYPES: { value: EmailType; label: string; desc: string }[] = [
  { value: 'outreach', label: 'Cold Outreach', desc: 'First contact' },
  { value: 'follow_up', label: 'Follow Up', desc: 'After no reply' },
  { value: 'thank_you', label: 'Thank You', desc: 'Post-meeting' },
  { value: 'reconnect', label: 'Reconnect', desc: 'Lapsed contact' },
  { value: 'intro_request', label: 'Intro Request', desc: 'Ask for intro' },
];

export default function EmailTypeSelector({ value, onChange }: EmailTypeSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-xs text-slate-400">Email type</label>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {EMAIL_TYPES.map(t => (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={`p-2.5 rounded-xl border text-left transition-all ${
              value === t.value
                ? 'bg-sky-500/15 border-sky-500/60 text-sky-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300'
            }`}
          >
            <p className="text-xs font-medium">{t.label}</p>
            <p className="text-xs opacity-70 mt-0.5">{t.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
