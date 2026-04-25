import { useState, useEffect } from 'react';
import { X, Save, Trash2, ExternalLink, Mail, Calendar, Tag } from 'lucide-react';
import type { Contact, Firm, ContactStatus, Warmth } from '../../lib/supabase';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { calculateUrgencyScore } from '../../lib/urgency';
import WarmthBadge from '../shared/WarmthBadge';
import TagInput from '../shared/TagInput';
import Avatar from '../shared/Avatar';

interface ContactDrawerProps {
  contact: Contact | null;
  firms: Firm[];
  onClose: () => void;
  onSave: (contact: Contact) => void;
  onDelete: (id: string) => void;
  isNew?: boolean;
}

const STATUS_LABELS: Record<ContactStatus, string> = {
  identified: 'Identified',
  reached_out: 'Reached Out',
  responded: 'Responded',
  met: 'Met',
  introduced: 'Introduced',
  offer: 'Offer',
  closed: 'Closed',
};

const STATUS_COLORS: Record<ContactStatus, string> = {
  identified: 'bg-slate-600',
  reached_out: 'bg-sky-600',
  responded: 'bg-blue-600',
  met: 'bg-teal-600',
  introduced: 'bg-emerald-600',
  offer: 'bg-amber-500',
  closed: 'bg-slate-500',
};

interface ContactDrawerProps {
  contact: Contact | null;
  firms: Firm[];
  onClose: () => void;
  onSave: (contact: Contact) => void;
  onDelete: (id: string) => void;
  isNew?: boolean;
  onFirmCreated?: (firm: Firm) => void;
}

export default function ContactDrawer({
  contact,
  firms,
  onClose,
  onSave,
  onDelete,
  isNew = false,
  onFirmCreated,
}: ContactDrawerProps) {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showNewFirm, setShowNewFirm] = useState(false);
  const [newFirmName, setNewFirmName] = useState('');

  const [form, setForm] = useState({
    name: '',
    title: '',
    email: '',
    linkedin_url: '',
    profile_text: '',
    firm_id: '',
    status: 'identified' as ContactStatus,
    warmth: 'cold' as Warmth,
    last_contact_date: '',
    next_action: '',
    next_action_date: '',
    notes: '',
    tags: [] as string[],
  });

  useEffect(() => {
    if (contact) {
      setForm({
        name: contact.name,
        title: contact.title,
        email: contact.email,
        linkedin_url: contact.linkedin_url,
        profile_text: contact.profile_text,
        firm_id: contact.firm_id ?? '',
        status: contact.status,
        warmth: contact.warmth,
        last_contact_date: contact.last_contact_date?.split('T')[0] ?? '',
        next_action: contact.next_action,
        next_action_date: contact.next_action_date?.split('T')[0] ?? '',
        notes: contact.notes,
        tags: contact.tags ?? [],
      });
    }
  }, [contact]);

  function set<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    if (!user || !form.name.trim()) return;
    setSaving(true);

    const urgency_score = calculateUrgencyScore({
      warmth: form.warmth,
      status: form.status,
      last_contact_date: form.last_contact_date || null,
      next_action_date: form.next_action_date || null,
    });

    const payload = {
      user_id: user.id,
      name: form.name.trim(),
      title: form.title,
      email: form.email,
      linkedin_url: form.linkedin_url,
      profile_text: form.profile_text,
      firm_id: form.firm_id || null,
      status: form.status,
      warmth: form.warmth,
      urgency_score,
      last_contact_date: form.last_contact_date || null,
      next_action: form.next_action,
      next_action_date: form.next_action_date || null,
      notes: form.notes,
      tags: form.tags,
      updated_at: new Date().toISOString(),
    };

    if (isNew) {
      const { data, error } = await supabase
        .from('contacts')
        .insert(payload)
        .select('*, firm:firms(*)')
        .single();
      if (!error && data) onSave(data as Contact);
    } else if (contact) {
      const { data, error } = await supabase
        .from('contacts')
        .update(payload)
        .eq('id', contact.id)
        .select('*, firm:firms(*)')
        .single();
      if (!error && data) onSave(data as Contact);
    }

    setSaving(false);
  }

  async function handleDelete() {
    if (!contact || isNew) return;
    setDeleting(true);
    await supabase.from('contacts').delete().eq('id', contact.id);
    onDelete(contact.id);
    setDeleting(false);
  }

  async function handleCreateFirm() {
    if (!user || !newFirmName.trim()) return;
    const { data, error } = await supabase
      .from('firms')
      .insert({ user_id: user.id, name: newFirmName })
      .select()
      .single();
    if (!error && data) {
      onFirmCreated?.(data as Firm);
      set('firm_id', data.id);
      setShowNewFirm(false);
      setNewFirmName('');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-lg bg-slate-900 border-l border-slate-800 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            {!isNew && form.name && <Avatar name={form.name} size="sm" />}
            <div>
              <h2 className="text-white font-semibold text-sm">{isNew ? 'New Contact' : form.name}</h2>
              {!isNew && form.title && <p className="text-slate-400 text-xs">{form.title}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isNew && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button onClick={onClose} className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status pills */}
        <div className="px-6 py-3 border-b border-slate-800 flex gap-1.5 overflow-x-auto scrollbar-hide">
          {(Object.keys(STATUS_LABELS) as ContactStatus[]).map(s => (
            <button
              key={s}
              onClick={() => set('status', s)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                form.status === s
                  ? `${STATUS_COLORS[s]} text-white`
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Basic info */}
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-xs text-slate-400 mb-1 block">Name *</label>
              <input
                value={form.name}
                onChange={e => set('name', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                placeholder="Full name"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Title</label>
              <input
                value={form.title}
                onChange={e => set('title', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                placeholder="Job title"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-slate-400">Firm</label>
                <button
                  onClick={() => setShowNewFirm(true)}
                  className="text-xs text-sky-400 hover:text-sky-300 transition-colors"
                >
                  + New
                </button>
              </div>
              <select
                value={form.firm_id}
                onChange={e => set('firm_id', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="">No firm</option>
                {firms.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Contact info */}
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                <Mail className="w-3 h-3" /> Email
              </label>
              <input
                value={form.email}
                onChange={e => set('email', e.target.value)}
                type="email"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                <ExternalLink className="w-3 h-3" /> LinkedIn URL
              </label>
              <input
                value={form.linkedin_url}
                onChange={e => set('linkedin_url', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                placeholder="https://linkedin.com/in/..."
              />
            </div>
          </div>

          {/* Warmth */}
          <div>
            <label className="text-xs text-slate-400 mb-2 block">Warmth</label>
            <div className="flex gap-2">
              {(['cold', 'warm', 'hot'] as Warmth[]).map(w => (
                <button
                  key={w}
                  onClick={() => set('warmth', w)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    form.warmth === w ? 'ring-2 ring-offset-2 ring-offset-slate-900' : ''
                  }`}
                >
                  <WarmthBadge warmth={w} size="sm" />
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Last contact date
              </label>
              <input
                type="date"
                value={form.last_contact_date}
                onChange={e => set('last_contact_date', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Next action</label>
              <input
                value={form.next_action}
                onChange={e => set('next_action', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                placeholder="e.g. Send follow-up email"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Next action due date</label>
              <input
                type="date"
                value={form.next_action_date}
                onChange={e => set('next_action_date', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Profile text */}
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Profile notes / LinkedIn bio</label>
            <textarea
              value={form.profile_text}
              onChange={e => set('profile_text', e.target.value)}
              rows={4}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent resize-none"
              placeholder="Paste their LinkedIn bio or notes about them..."
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Private notes</label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent resize-none"
              placeholder="Personal notes, conversation summaries..."
            />
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs text-slate-400 mb-1 flex items-center gap-1">
              <Tag className="w-3 h-3" /> Tags
            </label>
            <TagInput tags={form.tags} onChange={t => set('tags', t)} />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800">
          <button
            onClick={handleSave}
            disabled={saving || !form.name.trim()}
            className="w-full bg-sky-500 hover:bg-sky-400 disabled:bg-sky-500/40 text-white rounded-xl py-2.5 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : isNew ? 'Add Contact' : 'Save Changes'}
          </button>
        </div>
      </div>

      {showNewFirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-white font-semibold mb-4">Create New Firm</h3>
            <input
              value={newFirmName}
              onChange={e => setNewFirmName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 mb-4"
              placeholder="Firm name..."
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowNewFirm(false);
                  setNewFirmName('');
                }}
                className="flex-1 px-4 py-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFirm}
                disabled={!newFirmName.trim()}
                className="flex-1 px-4 py-2 bg-sky-500 hover:bg-sky-400 disabled:bg-sky-500/40 text-white rounded-lg transition-colors text-sm font-medium"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
