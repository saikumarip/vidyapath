import { useMemo, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { statusLabel, statusTone } from '../../data/skillproCatalog';

export function AdminWorkersPage() {
  const { workers, deleteWorker } = useSkillPro();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'technical' | 'non_technical'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workers.filter((w) => {
      if (catFilter !== 'all' && w.category !== catFilter) return false;
      if (q && !`${w.candidateName} ${w.occupation} ${w.id} ${w.district || ''}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [workers, query, catFilter]);

  const handleRemove = async (id: string) => {
    setBusyId(id);
    try {
      await deleteWorker(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Registered Workers</h2>
        <p className="text-sm text-slate-600 mt-1">
          View, filter, and manage all technical and non-technical worker profiles stored in the platform.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search worker name, trade, ID…"
            className="w-full min-h-[42px] pl-10 pr-4 text-sm rounded-xl border border-slate-200 focus:border-blue-700 outline-none"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as 'all' | 'technical' | 'non_technical')}
          className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="all">All Categories</option>
          <option value="technical">Technical</option>
          <option value="non_technical">Non-Technical</option>
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[740px]">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Worker</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Occupation</th>
                <th className="py-3 px-4 font-semibold">Language</th>
                <th className="py-3 px-4 font-semibold">Exp</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#0B1F3A]">{w.candidateName}</p>
                    <p className="text-xs font-mono text-slate-400">
                      {w.id} {w.isSample ? '· Sample' : ''}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {w.category === 'technical' ? 'Technical' : 'Non-Technical'}
                  </td>
                  <td className="py-3 px-4 text-slate-800">{w.occupation}</td>
                  <td className="py-3 px-4 uppercase text-xs font-semibold text-slate-500">{w.language}</td>
                  <td className="py-3 px-4 tabular-nums text-slate-600">{w.yearsExperience}y</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-semibold ${statusTone(w.assessmentStatus)}`}>
                      {statusLabel(w.assessmentStatus)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      disabled={busyId === w.id}
                      onClick={() => handleRemove(w.id)}
                      className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label={`Delete ${w.candidateName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
