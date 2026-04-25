import { useState, useEffect } from 'react';
import { Mail, History, ChevronRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Contact, Firm, Email, EmailType, Tone } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import EmailTypeSelector from '../../components/email-generator/EmailTypeSelector';
import ToneSelector from '../../components/email-generator/ToneSelector';
import ContactContext from '../../components/email-generator/ContactContext';
import EmailChatbox from '../../components/email-generator/EmailChatbox';

export default function EmailGeneratorPage() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [savedEmails, setSavedEmails] = useState<Email[]>([]);
  const [selectedContactId, setSelectedContactId] = useState('');
  const [emailType, setEmailType] = useState<EmailType>('outreach');
  const [tone, setTone] = useState<Tone>('professional');
  const [tab, setTab] = useState<'generate' | 'history'>('generate');

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from('contacts').select('*, firm:firms(*)').eq('user_id', user.id).order('name'),
      supabase.from('emails').select('*, contact:contacts(name, title)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
    ]).then(([{ data: c }, { data: e }]) => {
      setContacts((c as Contact[]) ?? []);
      setSavedEmails((e as Email[]) ?? []);
    });
  }, [user]);

  const selectedContact = contacts.find(c => c.id === selectedContactId) ?? null;
  const selectedFirm = selectedContact?.firm as Firm | null ?? null;

  return (
    <div className="flex-1 overflow-auto">
      <div className="px-6 py-6 max-w-[1200px] mx-auto">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 bg-sky-500/20 rounded-lg flex items-center justify-center">
              <Mail className="w-4 h-4 text-sky-400" />
            </div>
            <h1 className="text-white text-2xl font-bold">Email Generator</h1>
          </div>
          <p className="text-slate-400 text-sm ml-11">AI-powered personalized networking emails</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-800/50 rounded-xl p-1 w-fit mb-6 border border-slate-700/50">
          {[
            { id: 'generate', label: 'Generate', icon: Mail },
            { id: 'history', label: 'Saved', icon: History },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id as typeof tab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === id ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'generate' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Settings panel */}
            <div className="space-y-5 lg:col-span-1">
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 space-y-5">
                <h2 className="text-white font-semibold text-sm">Configuration</h2>
                <ContactContext
                  contacts={contacts}
                  selectedId={selectedContactId}
                  onSelect={setSelectedContactId}
                />
                <EmailTypeSelector value={emailType} onChange={setEmailType} />
                <ToneSelector value={tone} onChange={setTone} />
              </div>
            </div>

            {/* Chatbox */}
            <div className="lg:col-span-2">
              <EmailChatbox
                contact={selectedContact}
                firm={selectedFirm}
                emailType={emailType}
                tone={tone}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {savedEmails.length === 0 && (
              <div className="text-center py-16 text-slate-500 text-sm">
                No saved emails yet. Generate and save emails to see them here.
              </div>
            )}
            {savedEmails.map(email => (
              <div key={email.id} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 hover:border-slate-600 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-sky-500/20 text-sky-400 text-xs rounded-full px-2 py-0.5 font-medium capitalize">
                        {email.email_type.replace('_', ' ')}
                      </span>
                      <span className="text-slate-500 text-xs capitalize">{email.tone}</span>
                      {email.contact && (
                        <span className="text-slate-500 text-xs">
                          · {(email.contact as unknown as Contact).name}
                        </span>
                      )}
                    </div>
                    {email.subject && (
                      <p className="text-white text-sm font-medium mb-1">{email.subject}</p>
                    )}
                    <p className="text-slate-400 text-xs line-clamp-2">{email.body}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-600 flex-shrink-0 mt-1" />
                </div>
                <p className="text-slate-600 text-xs mt-2">
                  {new Date(email.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
