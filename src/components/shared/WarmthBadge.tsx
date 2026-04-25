import type { Warmth } from '../../lib/supabase';

interface WarmthBadgeProps {
  warmth: Warmth;
  size?: 'sm' | 'md';
}

const config: Record<Warmth, { label: string; dot: string; bg: string; text: string }> = {
  cold: { label: 'Cold', dot: 'bg-slate-400', bg: 'bg-slate-100', text: 'text-slate-600' },
  warm: { label: 'Warm', dot: 'bg-amber-400', bg: 'bg-amber-50', text: 'text-amber-700' },
  hot: { label: 'Hot', dot: 'bg-red-400', bg: 'bg-red-50', text: 'text-red-700' },
};

export default function WarmthBadge({ warmth, size = 'md' }: WarmthBadgeProps) {
  const c = config[warmth];
  const padding = size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${c.bg} ${c.text} ${padding} font-medium`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
