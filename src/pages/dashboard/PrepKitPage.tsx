import { useState, useEffect } from 'react';
import { BookOpen, Save, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Contact, Firm, PrepKit, PrepKitContent } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import PrepKitGenerator from '../../components/prep-kit/PrepKitGenerator';
import DebriefForm from '../../components/prep-kit/DebriefForm';
import Avatar from '../../components/shared/Avatar';

export default function PrepKitPage() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [firms, setFirms] = useState<Firm[]>([]);
  const [savedKits, setSavedKits] = useState<PrepKit[]>([]);
  const [selectedContactId, setSelectedContactId] = useState('');
  const [selectedFirmId, setSelectedFirmId] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [userBackground, setUserBackground] = useState('');
  const [generatedContent, setGeneratedContent] = useState<PrepKitContent | null>(null);
  const [savedKitId, setSavedKitId] = useState<string | null>(null);
  const [tab, setTab] = useState<'new' | 'saved'>('new');
  const [activeKit, setActiveKit] = useState<PrepKit | null>(null);
  const [saving, setSaving] = useState(false);
  const [showDebrief, setShowDebrief] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from('contacts').select('*, firm:firms(*)').eq('user_id', user.id).order('name'),
      supabase.from('firms').select('*').eq('user_id', user.id).order('name'),
      supabase.from('prep_kits').select('*, contact:contacts(name, title), firm:firms(name)').eq('user_id', user.id).order('created_at', { ascending: false }),
    ]).then(([{ data: c }, { data: f }, { data: p }]) => {
      setContacts((c as Contact[]) ?? []);
      setFirms((f as Firm[]) ?? []);
      setSavedKits((p as PrepKit[]) ?? []);
    });
  }, [user]);

  const selectedContact = contacts.find(c => c.id === selectedContactId) ?? null;
  const selectedFirm = firms.find(f => f.id === selectedFirmId) ?? selectedContact?.firm as Firm ?? null;

  async function saveKit() {
    if (!user || !generatedContent || !roleTitle.trim()) return;
    setSaving(true);
    const { data } = await supabase
      .from('prep_kits')
      .insert({
        user_id: user.id,
        contact_id: selectedContactId || null,
        firm_id: selectedFirmId || (selectedContact?.firm_id ?? null),
        role_title: roleTitle,
        content: generatedContent,
      })
      .select('*, contact:contacts(name, title), firm:firms(name)')
      .single();

    if (data) {
      setSavedKits(prev => [data as PrepKit, ...prev]);
      setSavedKitId(data.id);
    }
    setSaving(false);
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="px-6 py-6 max-w-[1200px] mx-auto">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-emerald-400" />
            </div>
            <h1 className="text-white text-2xl font-bold">Prep Kit</h1>
          </div>
          <p className="text-slate-400 text-sm ml-11">AI-powered interview and meeting preparation</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-800/50 rounded-xl p-1 w-fit mb-6 border border-slate-700/50">
          {[
            { id: 'new', label: 'New Prep Kit', icon: Plus },
            { id: 'saved', label: 'Saved Kits', icon: BookOpen },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id as typeof tab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === id ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'new' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Config */}
            <div className="space-y-4 lg:col-span-1">
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 space-y-4">
                <h2 className="text-white font-semibold text-sm">Interview Details</h2>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Contact</label>
                  <select
                    value={selectedContactId}
                    onChange={e => setSelectedContactId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">No specific contact</option>
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Firm</label>
                  <select
                    value={selectedFirmId}
                    onChange={e => setSelectedFirmId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Select firm</option>
                    {firms.map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Target role *</label>
                  <input
                    value={roleTitle}
                    onChange={e => setRoleTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. Associate, PE"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Your background</label>
                  <textarea
                    value={userBackground}
                    onChange={e => setUserBackground(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                    placeholder="Your relevant experience..."
                  />
                </div>
              </div>

              {generatedContent && !savedKitId && (
                <button
                  onClick={saveKit}
                  disabled={saving}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/40 text-white rounded-xl py-2.5 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Prep Kit'}
                </button>
              )}

              {savedKitId && (
                <button
                  onClick={() => setShowDebrief(!showDebrief)}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white rounded-xl py-2.5 text-sm font-medium transition-colors"
                >
                  {showDebrief ? 'Hide' : 'Add'} Debrief Notes
                </button>
              )}

              {showDebrief && savedKitId && (
                <DebriefForm
                  contactId={selectedContactId || null}
                  prepKitId={savedKitId}
                  onSaved={() => setShowDebrief(false)}
                />
              )}
            </div>

            {/* Generator */}
            <div className="lg:col-span-2">
              <PrepKitGenerator
                contact={selectedContact}
                firm={selectedFirm}
                roleTitle={roleTitle}
                userBackground={userBackground}
                onGenerated={content => {
                  setGeneratedContent(content);
                  setSavedKitId(null);
                }}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {activeKit && (
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 mb-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-white font-semibold">{activeKit.role_title}</h3>
                    <p className="text-slate-400 text-sm">
                      {(activeKit.firm as unknown as Firm)?.name ?? 'Unknown firm'}
                      {activeKit.contact && ` · ${(activeKit.contact as unknown as Contact).name}`}
                    </p>
                  </div>
                  <button onClick={() => setActiveKit(null)} className="text-slate-500 hover:text-white text-sm">
                    Close
                  </button>
                </div>
                <PrepKitGenerator
                  contact={null}
                  firm={null}
                  roleTitle={activeKit.role_title}
                  userBackground=""
                  onGenerated={() => {}}
                />
              </div>
            )}

            {savedKits.length === 0 && (
              <div className="text-center py-16 text-slate-500 text-sm">
                No prep kits saved yet. Create one to get started.
              </div>
            )}
            {savedKits.map(kit => (
              <div
                key={kit.id}
                onClick={() => setActiveKit(kit)}
                className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 cursor-pointer hover:border-slate-600 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {kit.contact && (
                    <Avatar name={(kit.contact as unknown as Contact).name} size="sm" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">{kit.role_title}</p>
                    <p className="text-slate-400 text-xs">
                      {(kit.firm as unknown as Firm)?.name ?? 'Unknown firm'}
                      {kit.contact && ` · ${(kit.contact as unknown as Contact).name}`}
                    </p>
                  </div>
                  <p className="text-slate-600 text-xs">{new Date(kit.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
