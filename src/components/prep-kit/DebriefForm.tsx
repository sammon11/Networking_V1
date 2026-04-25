import { useState } from 'react';
import { Save, Star } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface DebriefFormProps {
  contactId: string | null;
  prepKitId: string | null;
  onSaved: () => void;
}

export default function DebriefForm({ contactId, prepKitId, onSaved }: DebriefFormProps) {
  const { user } = useAuth();
  const [rating, setRating] = useState(3);
  const [went_well, setWentWell] = useState('');
  const [to_improve, setToImprove] = useState('');
  const [follow_up, setFollowUp] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    await supabase.from('debrief_notes').insert({
      user_id: user.id,
      contact_id: contactId,
      prep_kit_id: prepKitId,
      what_went_well: went_well,
      what_to_improve: to_improve,
      follow_up_actions: follow_up,
      overall_rating: rating,
    });
    setSaving(false);
    setSaved(true);
    onSaved();
  }

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 space-y-4">
      <h3 className="text-white font-semibold">Debrief Notes</h3>

      {/* Star rating */}
      <div>
        <label className="text-xs text-slate-400 mb-2 block">Overall rating</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(s => (
            <button key={s} onClick={() => setRating(s)}>
              <Star
                className={`w-6 h-6 transition-colors ${s <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs text-slate-400 mb-1 block">What went well?</label>
        <textarea
          value={went_well}
          onChange={e => setWentWell(e.target.value)}
          rows={3}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
          placeholder="Strong rapport, good answers to behavioral questions..."
        />
      </div>

      <div>
        <label className="text-xs text-slate-400 mb-1 block">What to improve?</label>
        <textarea
          value={to_improve}
          onChange={e => setToImprove(e.target.value)}
          rows={3}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
          placeholder="More specific examples, better research on firm strategy..."
        />
      </div>

      <div>
        <label className="text-xs text-slate-400 mb-1 block">Follow-up actions</label>
        <textarea
          value={follow_up}
          onChange={e => setFollowUp(e.target.value)}
          rows={2}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
          placeholder="Send thank-you by Friday, connect on LinkedIn..."
        />
      </div>

      {saved ? (
        <div className="text-emerald-400 text-sm text-center py-2">Debrief saved!</div>
      ) : (
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-slate-700 hover:bg-slate-600 disabled:bg-slate-700/40 text-white rounded-xl py-2.5 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Debrief'}
        </button>
      )}
    </div>
  );
}
