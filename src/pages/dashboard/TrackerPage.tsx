import { useState, useEffect } from 'react';
import { Plus, Search, LayoutGrid, List } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Contact, Firm } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import StatsBar from '../../components/tracker/StatsBar';
import FirmProgress from '../../components/tracker/FirmProgress';
import ContactKanban from '../../components/tracker/ContactKanban';
import ContactDrawer from '../../components/tracker/ContactDrawer';
import Avatar from '../../components/shared/Avatar';
import WarmthBadge from '../../components/shared/WarmthBadge';
import UrgencyIndicator from '../../components/shared/UrgencyIndicator';

export default function TrackerPage() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [firms, setFirms] = useState<Firm[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [drawerContact, setDrawerContact] = useState<Contact | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  async function fetchData() {
    setLoading(true);
    const [{ data: c }, { data: f }] = await Promise.all([
      supabase
        .from('contacts')
        .select('*, firm:firms(*)')
        .eq('user_id', user!.id)
        .order('urgency_score', { ascending: false }),
      supabase.from('firms').select('*').eq('user_id', user!.id).order('name'),
    ]);
    setContacts((c as Contact[]) ?? []);
    setFirms((f as Firm[]) ?? []);
    setLoading(false);
  }

  const filtered = contacts.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      (c.firm?.name ?? '').toLowerCase().includes(q) ||
      c.tags.some(t => t.includes(q))
    );
  });

  function openNew() {
    setDrawerContact(null);
    setIsNew(true);
    setDrawerOpen(true);
  }

  function openContact(c: Contact) {
    setDrawerContact(c);
    setIsNew(false);
    setDrawerOpen(true);
  }

  function handleSave(saved: Contact) {
    setContacts(prev => {
      const idx = prev.findIndex(c => c.id === saved.id);
      if (idx === -1) return [saved, ...prev];
      const next = [...prev];
      next[idx] = saved;
      return next;
    });
    setDrawerOpen(false);
  }

  function handleDelete(id: string) {
    setContacts(prev => prev.filter(c => c.id !== id));
    setDrawerOpen(false);
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="px-8 py-8 max-w-[1400px] mx-auto w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-bold text-white mb-1">Contact Tracker</h1>
            <p className="text-slate-400 text-sm">Organize and track your entire network pipeline</p>
          </div>
          <button
            onClick={openNew}
            className="btn-primary flex items-center gap-2 shadow-lg shadow-sky-500/30"
          >
            <Plus className="w-5 h-5" />
            Add Contact
          </button>
        </div>

        <StatsBar contacts={contacts} />
        <FirmProgress firms={firms} contacts={contacts} />

        {/* Controls */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-modern w-full pl-12 pr-4"
              placeholder="Search by name, firm, tags..."
            />
          </div>
          <div className="flex gap-1 bg-white/[0.02] border border-white/[0.05] backdrop-blur-sm rounded-xl overflow-hidden">
            <button
              onClick={() => setView('kanban')}
              className={`px-4 py-2.5 transition-all duration-200 ${
                view === 'kanban'
                  ? 'bg-gradient-to-r from-sky-500/40 to-blue-500/20 text-sky-300 border-r border-white/[0.05]'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-4 py-2.5 transition-all duration-200 ${
                view === 'list'
                  ? 'bg-gradient-to-r from-sky-500/40 to-blue-500/20 text-sky-300'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : view === 'kanban' ? (
          <ContactKanban contacts={filtered} onSelect={openContact} />
        ) : (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left px-4 py-3 text-slate-400 text-xs font-medium">Name</th>
                  <th className="text-left px-4 py-3 text-slate-400 text-xs font-medium">Firm</th>
                  <th className="text-left px-4 py-3 text-slate-400 text-xs font-medium">Status</th>
                  <th className="text-left px-4 py-3 text-slate-400 text-xs font-medium">Warmth</th>
                  <th className="text-left px-4 py-3 text-slate-400 text-xs font-medium">Urgency</th>
                  <th className="text-left px-4 py-3 text-slate-400 text-xs font-medium">Next Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr
                    key={c.id}
                    onClick={() => openContact(c)}
                    className="border-b border-slate-700/50 hover:bg-slate-700/30 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={c.name} size="sm" />
                        <div>
                          <p className="text-white text-sm font-medium">{c.name}</p>
                          {c.title && <p className="text-slate-500 text-xs">{c.title}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-sm">{c.firm?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className="text-slate-300 text-xs capitalize">{c.status.replace('_', ' ')}</span>
                    </td>
                    <td className="px-4 py-3">
                      <WarmthBadge warmth={c.warmth} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <UrgencyIndicator score={c.urgency_score} />
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs max-w-[200px] truncate">
                      {c.next_action || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-500 text-sm">
                No contacts found
              </div>
            )}
          </div>
        )}
      </div>

      {drawerOpen && (
        <ContactDrawer
          contact={drawerContact}
          firms={firms}
          isNew={isNew}
          onClose={() => setDrawerOpen(false)}
          onSave={handleSave}
          onDelete={handleDelete}
          onFirmCreated={f => setFirms(prev => [f, ...prev])}
        />
      )}
    </div>
  );
}
