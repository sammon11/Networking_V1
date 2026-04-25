import { useState } from 'react';
import { Users } from 'lucide-react';
import SearchForm from '../../components/people-finder/SearchForm';
import StrategyCard from '../../components/people-finder/StrategyCard';
import ProfilePasteInput from '../../components/people-finder/ProfilePasteInput';
import { generateEmail } from '../../lib/claude';
import { peoplefinderPrompt } from '../../lib/prompts';

export default function PeopleFinderPage() {
  const [firmName, setFirmName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [userBackground, setUserBackground] = useState('');
  const [strategy, setStrategy] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate() {
    setLoading(true);
    setError('');
    try {
      const prompt = peoplefinderPrompt(firmName, targetRole, userBackground);
      // reuse generate-email edge function for general text generation
      const result = await generateEmail(prompt);
      setStrategy(result);
    } catch {
      setError('Failed to generate strategy. Please try again.');
    }
    setLoading(false);
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="px-6 py-6 max-w-[1200px] mx-auto">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 bg-teal-500/20 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-teal-400" />
            </div>
            <h1 className="text-white text-2xl font-bold">People Finder</h1>
          </div>
          <p className="text-slate-400 text-sm ml-11">Generate targeted networking strategies and parse profiles</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <SearchForm
              firmName={firmName}
              targetRole={targetRole}
              userBackground={userBackground}
              loading={loading}
              onFirmName={setFirmName}
              onTargetRole={setTargetRole}
              onUserBackground={setUserBackground}
              onSubmit={handleGenerate}
            />
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
                {error}
              </div>
            )}
            <ProfilePasteInput
              onParsed={() => {}}
            />
          </div>

          <div>
            {loading && (
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-8 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-slate-400 text-sm">Building your strategy...</p>
                </div>
              </div>
            )}
            {!loading && strategy && <StrategyCard content={strategy} />}
            {!loading && !strategy && (
              <div className="bg-slate-800/50 border border-slate-700/50 border-dashed rounded-xl p-8 flex items-center justify-center h-64">
                <div className="text-center">
                  <Users className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">Your networking strategy will appear here</p>
                  <p className="text-slate-600 text-xs mt-1">Fill in the form and generate</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
