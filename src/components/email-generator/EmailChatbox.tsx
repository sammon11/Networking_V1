import { useState } from 'react';
import { Send, Copy, Save, Check, Loader2, Sparkles } from 'lucide-react';
import type { Contact, Firm, EmailType, Tone } from '../../lib/supabase';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { generateEmail } from '../../lib/claude';
import { emailPrompt } from '../../lib/prompts';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface EmailChatboxProps {
  contact: Contact | null;
  firm: Firm | null;
  emailType: EmailType;
  tone: Tone;
}

export default function EmailChatbox({ contact, firm, emailType, tone }: EmailChatboxProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const [saved, setSaved] = useState<number | null>(null);

  async function send() {
    const userMsg = input.trim();
    if (!userMsg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const prompt = emailPrompt(contact ?? {}, firm, emailType, tone, userMsg);
      const result = await generateEmail(prompt);
      setMessages(prev => [...prev, { role: 'assistant', content: result }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Failed to generate email. Please try again.' }]);
    }
    setLoading(false);
  }

  async function copyMessage(idx: number, content: string) {
    await navigator.clipboard.writeText(content);
    setCopied(idx);
    setTimeout(() => setCopied(null), 2000);
  }

  async function saveEmail(idx: number, content: string) {
    if (!user) return;
    const lines = content.split('\n');
    const subjectLine = lines.find(l => l.startsWith('Subject:'));
    const subject = subjectLine ? subjectLine.replace('Subject:', '').trim() : '';
    const body = subjectLine ? lines.slice(lines.indexOf(subjectLine) + 1).join('\n').trim() : content;

    await supabase.from('emails').insert({
      user_id: user.id,
      contact_id: contact?.id ?? null,
      email_type: emailType,
      tone,
      subject,
      body,
      context_notes: messages.filter(m => m.role === 'user')[0]?.content ?? '',
    });
    setSaved(idx);
    setTimeout(() => setSaved(null), 2000);
  }

  return (
    <div className="flex flex-col h-[600px] bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="w-12 h-12 bg-sky-500/20 rounded-2xl flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-sky-400" />
            </div>
            <p className="text-white font-medium text-sm mb-1">AI Email Generator</p>
            <p className="text-slate-500 text-xs max-w-[200px]">
              Describe your goal and context — the AI will write a personalized email.
            </p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'user' ? (
              <div className="bg-sky-500/20 border border-sky-500/30 text-sky-100 rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm max-w-[80%]">
                {msg.content}
              </div>
            ) : (
              <div className="bg-slate-700/60 border border-slate-600/50 rounded-2xl rounded-tl-sm px-4 py-3 text-sm max-w-[90%] space-y-2">
                <pre className="text-slate-200 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {msg.content}
                </pre>
                <div className="flex items-center gap-2 pt-1 border-t border-slate-600/50">
                  <button
                    onClick={() => copyMessage(idx, msg.content)}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors px-2 py-1 rounded-lg hover:bg-slate-600/50"
                  >
                    {copied === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copied === idx ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    onClick={() => saveEmail(idx, msg.content)}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors px-2 py-1 rounded-lg hover:bg-slate-600/50"
                  >
                    {saved === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Save className="w-3 h-3" />}
                    {saved === idx ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-700/60 border border-slate-600/50 rounded-2xl rounded-tl-sm px-4 py-3">
              <Loader2 className="w-4 h-4 text-sky-400 animate-spin" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-slate-700/50 p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={2}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
            placeholder="Describe what you want to say or ask for tweaks..."
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="w-10 h-10 bg-sky-500 hover:bg-sky-400 disabled:bg-sky-500/40 text-white rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-slate-600 text-xs mt-1.5">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
