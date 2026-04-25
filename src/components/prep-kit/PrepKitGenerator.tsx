import { useState } from 'react';
import { Sparkles, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import type { Contact, Firm, PrepKitContent } from '../../lib/supabase';
import { generatePrepKit } from '../../lib/claude';
import { prepKitPrompt } from '../../lib/prompts';

interface PrepKitGeneratorProps {
  contact: Contact | null;
  firm: Firm | null;
  roleTitle: string;
  userBackground: string;
  onGenerated: (content: PrepKitContent) => void;
}

export default function PrepKitGenerator({
  contact, firm, roleTitle, userBackground, onGenerated,
}: PrepKitGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [kit, setKit] = useState<PrepKitContent | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  async function generate() {
    setLoading(true);
    setError('');
    try {
      const prompt = prepKitPrompt(contact ?? {}, firm, roleTitle, userBackground);
      const result = await generatePrepKit(prompt);
      const parsed = JSON.parse(result) as PrepKitContent;
      setKit(parsed);
      onGenerated(parsed);
      setExpanded({ company_overview: true, likely_questions: true, questions_to_ask: true });
    } catch {
      setError('Failed to generate prep kit. Please try again.');
    }
    setLoading(false);
  }

  function toggle(key: string) {
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
  }

  function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
    return (
      <div className="border border-slate-700/50 rounded-xl overflow-hidden">
        <button
          onClick={() => toggle(id)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-800/60 hover:bg-slate-800 transition-colors text-left"
        >
          <span className="text-white text-sm font-medium">{title}</span>
          {expanded[id] ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </button>
        {expanded[id] && <div className="px-4 pb-4 pt-3 bg-slate-900/30">{children}</div>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-400 text-sm">
          {error}
        </div>
      )}

      <button
        onClick={generate}
        disabled={loading || !roleTitle.trim()}
        className="w-full bg-sky-500 hover:bg-sky-400 disabled:bg-sky-500/40 text-white rounded-xl py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        {loading ? 'Generating prep kit...' : 'Generate Prep Kit'}
      </button>

      {kit && (
        <div className="space-y-2">
          {kit.company_overview && (
            <Section id="company_overview" title="Company Overview">
              <p className="text-slate-300 text-sm leading-relaxed">{kit.company_overview}</p>
            </Section>
          )}

          {kit.role_fit && (
            <Section id="role_fit" title="Your Role Fit">
              <p className="text-slate-300 text-sm leading-relaxed">{kit.role_fit}</p>
            </Section>
          )}

          {kit.talking_points && kit.talking_points.length > 0 && (
            <Section id="talking_points" title="Key Talking Points">
              <ul className="space-y-2">
                {kit.talking_points.map((tp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-sky-400 text-xs mt-1 font-bold">{i + 1}.</span>
                    <span className="text-slate-300 text-sm">{tp}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {kit.likely_questions && kit.likely_questions.length > 0 && (
            <Section id="likely_questions" title={`Likely Questions (${kit.likely_questions.length})`}>
              <ul className="space-y-2">
                {kit.likely_questions.map((q, i) => (
                  <li key={i} className="flex items-start gap-2 py-1.5 border-b border-slate-700/50 last:border-0">
                    <span className="text-amber-400 text-xs mt-0.5 font-bold">Q{i + 1}</span>
                    <span className="text-slate-300 text-sm">{q}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {kit.questions_to_ask && kit.questions_to_ask.length > 0 && (
            <Section id="questions_to_ask" title={`Questions to Ask (${kit.questions_to_ask.length})`}>
              <ul className="space-y-2">
                {kit.questions_to_ask.map((q, i) => (
                  <li key={i} className="flex items-start gap-2 py-1.5 border-b border-slate-700/50 last:border-0">
                    <span className="text-emerald-400 text-xs mt-0.5 font-bold">A{i + 1}</span>
                    <span className="text-slate-300 text-sm">{q}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {kit.research_notes && (
            <Section id="research_notes" title="Research Checklist">
              <p className="text-slate-300 text-sm leading-relaxed">{kit.research_notes}</p>
            </Section>
          )}
        </div>
      )}
    </div>
  );
}
