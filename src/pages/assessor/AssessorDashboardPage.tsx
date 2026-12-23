import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck, FileText, Users } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { statusLabel, statusTone } from '../../data/skillproCatalog';

export function AssessorDashboardPage() {
  const navigate = useNavigate();
  const { workers, setActiveWorkerId } = useSkillPro();

  const total = workers.length;
  const pending = workers.filter((w) => !['approved', 'bridge_training', 'rejected'].includes(w.assessmentStatus));
  const awaitingProof = workers.filter((w) => w.assessmentStatus === 'evidence_requested').length;
  const approved = workers.filter((w) => w.assessmentStatus === 'approved').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Assessor Overview</h2>
          <p className="text-sm text-slate-600 mt-1">
            Review evidence, verify AI-assisted mappings, and record final human certification decisions.
          </p>
        </div>
        <Link
          to="/assessor/applications"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl"
        >
          <span>Open Full Queue</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Applications</span>
            <Users className="w-4 h-4" />
          </div>
          <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-2 tabular-nums">{total}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Pending Review</span>
            <ClipboardCheck className="w-4 h-4 text-blue-700" />
          </div>
          <p className="font-display text-3xl font-bold text-blue-700 mt-2 tabular-nums">{pending.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Extra Proof Requested</span>
            <FileText className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-display text-3xl font-bold text-amber-700 mt-2 tabular-nums">{awaitingProof}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Approved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-display text-3xl font-bold text-emerald-700 mt-2 tabular-nums">{approved}</p>
        </div>
      </div>

      {/* Pending queue table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Waiting for Verification</h3>
          <Link to="/assessor/applications" className="text-xs font-semibold text-blue-700 hover:underline">
            View all ({workers.length})
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[620px]">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Worker</th>
                <th className="py-3 px-4 font-semibold">Occupation</th>
                <th className="py-3 px-4 font-semibold">Exp</th>
                <th className="py-3 px-4 font-semibold">Evidence</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(pending.length > 0 ? pending : workers).slice(0, 6).map((w) => (
                <tr key={w.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#0B1F3A]">{w.candidateName}</p>
                    <p className="text-xs font-mono text-slate-400">{w.id}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{w.occupation}</td>
                  <td className="py-3 px-4 tabular-nums text-slate-600">{w.yearsExperience} yrs</td>
                  <td className="py-3 px-4 tabular-nums text-slate-600">{w.evidence.length} file(s)</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-semibold ${statusTone(w.assessmentStatus)}`}>
                      {statusLabel(w.assessmentStatus)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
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
