import { Link } from 'react-router-dom';
import { ArrowRight, FileText, ImageIcon } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { findStandardForOccupation, statusLabel, statusTone } from '../../data/skillproCatalog';
import { OccupationIcon } from '../../components/skillpro/OccupationIcon';

export function AssessorReviewPage() {
  const { workers, activeWorker, setActiveWorkerId, standards } = useSkillPro();
  const std = findStandardForOccupation(activeWorker.occupation, standards);
  const analysis = activeWorker.aiAnalysis;

  return (
    <div className="space-y-6">
      {/* Header + Worker Picker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Evidence & NSQF Mapping Review</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Inspect uploaded proof alongside AI-assisted competency mapping.
          </p>
        </div>
        <select
          aria-label="Select worker to review"
          value={activeWorker.id}
          onChange={(e) => setActiveWorkerId(e.target.value)}
          className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white font-medium text-[#0B1F3A]"
        >
          {workers.map((w) => (
            <option key={w.id} value={w.id}>
              {w.candidateName} — {w.occupation}
            </option>
          ))}
        </select>
      </div>

      {/* Worker Summary Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <OccupationIcon occupation={activeWorker.occupation} className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#0B1F3A]">{activeWorker.candidateName}</h3>
              <p className="text-sm text-slate-600">
                {activeWorker.id} · {activeWorker.occupation} ({activeWorker.category === 'technical' ? 'Technical' : 'Non-Technical'}) · {activeWorker.yearsExperience} yrs
              </p>
            </div>
          </div>
          <span className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${statusTone(activeWorker.assessmentStatus)}`}>
            {statusLabel(activeWorker.assessmentStatus)}
          </span>
        </div>

        {activeWorker.workSummary && (
          <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <span className="font-semibold text-[#0B1F3A]">Submitted description: </span>
            {activeWorker.workSummary}
          </p>
        )}
      </div>

      {/* Uploaded Evidence */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
          Uploaded Evidence ({activeWorker.evidence.length})
        </h3>
        {activeWorker.evidence.length === 0 ? (
          <p className="text-sm text-slate-500">
            No files uploaded yet. You can ask for additional proof on the Final Decisions page.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeWorker.evidence.map((ev) => (
              <div key={ev.id} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                {ev.dataUrl && ev.type === 'photo' ? (
                  <img
                    src={ev.dataUrl}
                    alt={ev.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-40 object-cover"
                  />
                ) : (
                  <div className="h-28 flex items-center justify-center text-slate-400">
                    {ev.type === 'photo' ? <ImageIcon className="w-8 h-8" /> : <FileText className="w-8 h-8" />}
                  </div>
                )}
                <div className="p-3 text-xs space-y-1">
                  <p className="font-semibold text-[#0B1F3A]">{ev.label}</p>
                  <p className="text-slate-500">{ev.type} · {ev.fileName}</p>
                  {ev.note && <p className="text-slate-700">{ev.note}</p>}
                  {ev.aiObservation && <p className="text-blue-900">Observation: {ev.aiObservation}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* AI NSQF Competency Mapping */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              AI-Assisted NSQF Competency Mapping
            </h3>
            <p className="text-xs text-slate-500">
              {std.qpCode || std.code} · {std.title} · {std.nsqfLevel}
            </p>
          </div>
          {analysis && (
            <span className="font-mono text-sm font-bold text-blue-900 tabular-nums">
              Rubric Score: {analysis.overallRubricScore}/100 ({analysis.mode === 'live_ai' ? 'Live Gemini AI' : 'Demo Mode'})
            </span>
          )}
        </div>

        {!analysis ? (
          <p className="text-sm text-slate-500">No AI analysis generated yet for this worker.</p>
        ) : (
          <div className="space-y-3">
            {analysis.rubricBreakdown.map((u) => (
              <div key={u.unitCode} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-[#0B1F3A]">{u.unitCode} · {u.unitTitle}</span>
                  <span className="font-mono text-xs text-slate-700 tabular-nums">
                    {u.score}/{u.weight} · {u.status}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      u.status === 'Demonstrated'
                        ? 'bg-emerald-600'
                        : u.status === 'Partial'
                          ? 'bg-amber-500'
                          : 'bg-slate-400'
                    }`}
                    style={{ width: `${Math.min(100, Math.round((u.score / Math.max(1, u.weight)) * 100))}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600">{u.reason}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex justify-end gap-3">
        <Link
          to="/assessor/assessment"
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl"
        >
          <span>Continue to Practical Check</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
