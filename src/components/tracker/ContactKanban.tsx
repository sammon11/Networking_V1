import type { Contact, ContactStatus } from '../../lib/supabase';
import ContactCard from './ContactCard';

interface ContactKanbanProps {
  contacts: Contact[];
  onSelect: (contact: Contact) => void;
}

const COLUMNS: { status: ContactStatus; label: string; color: string }[] = [
  { status: 'identified', label: 'Identified', color: 'border-slate-600' },
  { status: 'reached_out', label: 'Reached Out', color: 'border-sky-600' },
  { status: 'responded', label: 'Responded', color: 'border-blue-500' },
  { status: 'met', label: 'Met', color: 'border-teal-500' },
  { status: 'introduced', label: 'Introduced', color: 'border-emerald-500' },
  { status: 'offer', label: 'Offer', color: 'border-amber-400' },
];

export default function ContactKanban({ contacts, onSelect }: ContactKanbanProps) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNS.map(col => {
        const colContacts = contacts
          .filter(c => c.status === col.status)
          .sort((a, b) => b.urgency_score - a.urgency_score);

        return (
          <div key={col.status} className="flex-shrink-0 w-64">
            <div className={`flex items-center gap-2 mb-3 pb-2 border-b-2 ${col.color}`}>
              <span className="text-white text-sm font-semibold">{col.label}</span>
              <span className="bg-slate-700 text-slate-400 text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
                {colContacts.length}
              </span>
            </div>
            <div className="space-y-3">
              {colContacts.map(c => (
                <ContactCard key={c.id} contact={c} onClick={() => onSelect(c)} />
              ))}
              {colContacts.length === 0 && (
                <div className="border-2 border-dashed border-slate-700/50 rounded-xl p-6 text-center">
                  <p className="text-slate-600 text-xs">No contacts</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
