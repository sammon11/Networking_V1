import { Calendar, Building2, ExternalLink } from 'lucide-react';
import type { Contact } from '../../lib/supabase';
import Avatar from '../shared/Avatar';
import WarmthBadge from '../shared/WarmthBadge';
import UrgencyIndicator from '../shared/UrgencyIndicator';

interface ContactCardProps {
  contact: Contact;
  onClick: () => void;
}

export default function ContactCard({ contact, onClick }: ContactCardProps) {
  const nextActionOverdue =
    contact.next_action_date && new Date(contact.next_action_date) < new Date();

  return (
    <div
      onClick={onClick}
      className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 cursor-pointer hover:bg-slate-800 hover:border-slate-600 transition-all group"
    >
      <div className="flex items-start gap-3 mb-3">
        <Avatar name={contact.name} size="md" />
        <div className="flex-1 min-w-0">
          <h3 className="text-white text-sm font-semibold truncate group-hover:text-sky-300 transition-colors">
            {contact.name}
          </h3>
          {contact.title && (
            <p className="text-slate-400 text-xs truncate">{contact.title}</p>
          )}
        </div>
      </div>

      {contact.firm && (
        <div className="flex items-center gap-1.5 mb-2">
          <Building2 className="w-3 h-3 text-slate-500" />
          <span className="text-slate-400 text-xs truncate">{contact.firm.name}</span>
        </div>
      )}

      <div className="flex items-center justify-between mb-3">
        <WarmthBadge warmth={contact.warmth} size="sm" />
        <UrgencyIndicator score={contact.urgency_score} />
      </div>

      {contact.next_action && (
        <div className={`rounded-lg px-2.5 py-1.5 ${nextActionOverdue ? 'bg-red-500/10 border border-red-500/20' : 'bg-slate-700/50'}`}>
          <div className="flex items-center gap-1.5">
            <Calendar className={`w-3 h-3 ${nextActionOverdue ? 'text-red-400' : 'text-slate-500'}`} />
            <span className={`text-xs truncate ${nextActionOverdue ? 'text-red-300' : 'text-slate-400'}`}>
              {contact.next_action}
            </span>
          </div>
        </div>
      )}

      {contact.linkedin_url && (
        <a
          href={contact.linkedin_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="inline-flex items-center gap-1 mt-2 text-sky-400 hover:text-sky-300 text-xs transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          LinkedIn
        </a>
      )}
    </div>
  );
}
