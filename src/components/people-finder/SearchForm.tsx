import { Search, Loader2 } from 'lucide-react';

interface SearchFormProps {
  firmName: string;
  targetRole: string;
  userBackground: string;
  loading: boolean;
  onFirmName: (v: string) => void;
  onTargetRole: (v: string) => void;
  onUserBackground: (v: string) => void;
  onSubmit: () => void;
}

export default function SearchForm({
  firmName, targetRole, userBackground, loading,
  onFirmName, onTargetRole, onUserBackground, onSubmit,
}: SearchFormProps) {
  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 space-y-4">
      <h2 className="text-white font-semibold">Generate Networking Strategy</h2>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Target firm *</label>
          <input
            value={firmName}
            onChange={e => onFirmName(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            placeholder="e.g. Andreessen Horowitz"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Target role *</label>
          <input
            value={targetRole}
            onChange={e => onTargetRole(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            placeholder="e.g. Associate, VC"
          />
        </div>
      </div>
      <div>
        <label className="text-xs text-slate-400 mb-1 block">Your background (brief)</label>
        <textarea
          value={userBackground}
          onChange={e => onUserBackground(e.target.value)}
          rows={3}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
          placeholder="e.g. 3 years at Goldman in TMT banking, interested in early-stage consumer..."
        />
      </div>
      <button
        onClick={onSubmit}
        disabled={loading || !firmName.trim() || !targetRole.trim()}
        className="w-full bg-sky-500 hover:bg-sky-400 disabled:bg-sky-500/40 text-white rounded-xl py-2.5 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        {loading ? 'Generating strategy...' : 'Generate Strategy'}
      </button>
    </div>
  );
}
