import { useState } from 'react';
import { Scan, Loader2, CheckCircle } from 'lucide-react';
import { parseProfile } from '../../lib/claude';
import { parseProfilePrompt } from '../../lib/prompts';

interface ParsedProfile {
  name: string;
  title: string;
  company: string;
  industry: string;
  summary: string;
  talking_points: string[];
  mutual_interests: string[];
}

interface ProfilePasteInputProps {
  onParsed: (profile: ParsedProfile) => void;
}

export default function ProfilePasteInput({ onParsed }: ProfilePasteInputProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState<ParsedProfile | null>(null);
  const [error, setError] = useState('');

  async function handleParse() {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    try {
      const prompt = parseProfilePrompt(text);
      const result = await parseProfile(prompt);
      const profile = JSON.parse(result) as ParsedProfile;
      setParsed(profile);
      onParsed(profile);
    } catch {
      setError('Failed to parse profile. Try again.');
    }
    setLoading(false);
  }

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 space-y-4">
      <h2 className="text-white font-semibold">Profile Parser</h2>
      <p className="text-slate-400 text-sm">Paste a LinkedIn profile or bio to extract key info and talking points.</p>

      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        rows={6}
        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
        placeholder="Paste LinkedIn profile text, bio, or any profile information..."
      />

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        onClick={handleParse}
        disabled={loading || !text.trim()}
        className="w-full bg-slate-700 hover:bg-slate-600 disabled:bg-slate-700/40 text-white rounded-xl py-2.5 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scan className="w-4 h-4" />}
        {loading ? 'Parsing...' : 'Parse Profile'}
      </button>

      {parsed && (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
            <CheckCircle className="w-4 h-4" />
            Profile parsed
          </div>
          {parsed.name && (
            <div>
              <p className="text-slate-500 text-xs mb-0.5">Name</p>
              <p className="text-white text-sm">{parsed.name}</p>
            </div>
          )}
          {parsed.title && (
            <div>
              <p className="text-slate-500 text-xs mb-0.5">Title</p>
              <p className="text-white text-sm">{parsed.title}</p>
            </div>
          )}
          {parsed.summary && (
            <div>
              <p className="text-slate-500 text-xs mb-0.5">Summary</p>
              <p className="text-slate-300 text-sm">{parsed.summary}</p>
            </div>
          )}
          {parsed.talking_points?.length > 0 && (
            <div>
              <p className="text-slate-500 text-xs mb-1">Talking points</p>
              <ul className="space-y-1">
                {parsed.talking_points.map((tp, i) => (
                  <li key={i} className="text-slate-300 text-xs flex items-start gap-2">
                    <span className="text-sky-400 mt-0.5">•</span>
                    {tp}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
