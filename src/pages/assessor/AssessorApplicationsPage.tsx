import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { statusLabel, statusTone } from '../../data/skillproCatalog';

export function AssessorApplicationsPage() {
  const navigate = useNavigate();
  const { workers, setActiveWorkerId } = useSkillPro();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'technical' | 'non_technical'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workers.filter((w) => {
      if (catFilter !== 'all' && w.category !== catFilter) return false;
      if (statusFilter !== 'all' && w.assessmentStatus !== statusFilter) return false;
      if (q && !`${w.candidateName} ${w.occupation} ${w.id} ${w.district || ''}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [workers, query, catFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Worker Applications</h2>
        <p className="text-sm text-slate-600 mt-1">
          Search, filter, and open any worker record for evidence verification or practical assessment.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, trade, ID, or district…"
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
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="ai_analyzed">AI Analyzed</option>
          <option value="under_review">Under Review</option>
          <option value="evidence_requested">Evidence Requested</option>
          <option value="approved">Approved</option>
          <option value="bridge_training">Bridge Training</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[740px]">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Candidate</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Occupation</th>
                <th className="py-3 px-4 font-semibold">Experience</th>
                <th className="py-3 px-4 font-semibold">AI Score</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No applications match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0B1F3A]">{w.candidateName}</p>
                      <p className="text-xs font-mono text-slate-400">
                        {w.id} {w.district ? `· ${w.district}` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {w.category === 'technical' ? 'Technical' : 'Non-Technical'}
                    </td>
                    <td className="py-3 px-4 text-slate-800">{w.occupation}</td>
                    <td className="py-3 px-4 tabular-nums text-slate-600">{w.yearsExperience} yrs</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-700">
                      {w.aiAnalysis ? `${w.aiAnalysis.overallRubricScore}/100` : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-semibold ${statusTone(w.assessmentStatus)}`}>
                        {statusLabel(w.assessmentStatus)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveWorkerId(w.id);
                          navigate('/assessor/review');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                      >
                        Review
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveWorkerId(w.id);
                          navigate('/assessor/decisions');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                      >
                        Decide
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
