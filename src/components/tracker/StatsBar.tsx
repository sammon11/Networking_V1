import { Users, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import type { Contact } from '../../lib/supabase';

interface StatsBarProps {
  contacts: Contact[];
}

export default function StatsBar({ contacts }: StatsBarProps) {
  const total = contacts.length;
  const active = contacts.filter(c => !['identified', 'closed'].includes(c.status)).length;
  const highUrgency = contacts.filter(c => c.urgency_score >= 70).length;
  const offers = contacts.filter(c => c.status === 'offer').length;

  const stats = [
    { icon: Users, label: 'Total contacts', value: total, color: 'text-sky-400', gradient: 'from-sky-500/20 to-sky-500/5', border: 'border-sky-500/20' },
    { icon: TrendingUp, label: 'Active conversations', value: active, color: 'text-emerald-400', gradient: 'from-emerald-500/20 to-emerald-500/5', border: 'border-emerald-500/20' },
    { icon: AlertCircle, label: 'High priority', value: highUrgency, color: 'text-red-400', gradient: 'from-red-500/20 to-red-500/5', border: 'border-red-500/20' },
    { icon: CheckCircle, label: 'Offers pending', value: offers, color: 'text-amber-400', gradient: 'from-amber-500/20 to-amber-500/5', border: 'border-amber-500/20' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map(({ icon: Icon, label, value, color, gradient, border }) => (
        <div
          key={label}
          className={`bg-gradient-to-br ${gradient} border ${border} backdrop-blur-sm rounded-2xl p-5 flex flex-col justify-between h-full transition-all duration-300 hover:shadow-lg hover:shadow-sky-500/10`}
        >
          <div className="flex items-start justify-between mb-4">
            <div className={`w-12 h-12 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center`}>
              <Icon className={`w-6 h-6 ${color}`} />
            </div>
          </div>
          <div>
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
