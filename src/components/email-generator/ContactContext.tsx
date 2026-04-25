import type { Contact } from '../../lib/supabase';
import Avatar from '../shared/Avatar';
import WarmthBadge from '../shared/WarmthBadge';

interface ContactContextProps {
  contacts: Contact[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function ContactContext({ contacts, selectedId, onSelect }: ContactContextProps) {
  const selected = contacts.find(c => c.id === selectedId);

  return (
    <div className="space-y-2">
      <label className="text-xs text-slate-400">Contact (optional)</label>
      <select
        value={selectedId}
        onChange={e => onSelect(e.target.value)}
        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
      >
        <option value="">No specific contact</option>
        {contacts.map(c => (
          <option key={c.id} value={c.id}>
            {c.name}{c.firm ? ` — ${c.firm.name}` : ''}
          </option>
        ))}
      </select>

      {selected && (
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3 flex items-center gap-3">
          <Avatar name={selected.name} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium">{selected.name}</p>
            <p className="text-slate-400 text-xs">{selected.title}{selected.firm ? ` · ${selected.firm.name}` : ''}</p>
          </div>
          <WarmthBadge warmth={selected.warmth} size="sm" />
        </div>
      )}
    </div>
  );
}
