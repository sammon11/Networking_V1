import { Building2 } from 'lucide-react';
import type { Contact, Firm } from '../../lib/supabase';

interface FirmProgressProps {
  firms: Firm[];
  contacts: Contact[];
}

const statusOrder = ['identified', 'reached_out', 'responded', 'met', 'introduced', 'offer', 'closed'];

function bestStatus(contacts: Contact[]): string {
  if (!contacts.length) return 'none';
  const statuses = contacts.map(c => statusOrder.indexOf(c.status));
  return statusOrder[Math.max(...statuses)];
}

export default function FirmProgress({ firms, contacts }: FirmProgressProps) {
  if (!firms.length) return null;

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 mb-6">
      <h2 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
        <Building2 className="w-4 h-4 text-slate-400" />
        Firm Pipeline
      </h2>
      <div className="space-y-3">
        {firms.map(firm => {
          const firmContacts = contacts.filter(c => c.firm_id === firm.id);
          const best = bestStatus(firmContacts);
          const progress = best === 'none' ? 0 : ((statusOrder.indexOf(best) + 1) / statusOrder.length) * 100;

          return (
            <div key={firm.id}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-300 text-sm">{firm.name}</span>
                <span className="text-slate-500 text-xs capitalize">{best === 'none' ? 'No contacts' : best.replace('_', ' ')}</span>
              </div>
              <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-slate-500 text-xs mt-0.5">{firmContacts.length} contact{firmContacts.length !== 1 ? 's' : ''}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
