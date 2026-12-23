import { Link, useNavigate } from 'react-router-dom';
import { Award, ClipboardList } from 'lucide-react';
import { ResultsPageView } from '../../components/skillpro/ResultsPageView';
import { useSkillPro } from '../../context/SkillProContext';

export function WorkerReportPage() {
  const navigate = useNavigate();
  const { language, activeWorker, workers, setActiveWorkerId } = useSkillPro();
  const safeWorkers = Array.isArray(workers) ? workers : [];

  return (
    <div className="space-y-5">
      {/* Report Toolbar */}
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4 no-print">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Assessment Report Viewer
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Select any worker assessment below to inspect its skill report. Official certificates live in My Certificates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Select assessment report"
            value={activeWorker?.id || ''}
            onChange={(e) => setActiveWorkerId(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-medium text-[#0B1F3A]"
          >
            {safeWorkers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.candidateName} ({w.occupation})
              </option>
            ))}
          </select>
          <Link
            to="/worker/assessments"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
          >
            <ClipboardList className="w-3.5 h-3.5" /> My Assessments
          </Link>
          <Link
            to="/worker/certificate"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <Award className="w-3.5 h-3.5" /> My Certificates
          </Link>
        </div>
      </div>

      {activeWorker ? (
        <ResultsPageView
          language={language}
          worker={activeWorker}
          onRunAnalysis={() => navigate('/worker/analysis')}
          onUploadMore={() => navigate('/worker/evidence')}
        />
      ) : (
        <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <p className="font-display font-bold text-[#0B1F3A]">No assessment report available yet</p>
          <p className="text-sm text-slate-600">
            Start a new skill assessment to generate your first report.
          </p>
          <Link
            to="/worker/assessment"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-blue-900"
          >
            Start Assessment
          </Link>
        </div>
      )}
    </div>
  );
}
