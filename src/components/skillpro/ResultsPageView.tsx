import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  FileText,
  Printer,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react';
import { statusLabel, statusTone } from '../../data/skillproCatalog';
import { speakAloud } from '../../hooks/useVoiceInput';
import type { WorkerLanguage, WorkerRecord } from '../../types/rpl';
import { OccupationIcon } from './OccupationIcon';

interface ResultsPageViewProps {
  language: WorkerLanguage;
  worker: WorkerRecord;
  onRunAnalysis: () => void;
  onUploadMore: () => void;
}

export function ResultsPageView({
  language,
  worker,
  onRunAnalysis,
  onUploadMore,
}: ResultsPageViewProps) {
  const [showAssessorDetails, setShowAssessorDetails] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const analysis = worker.aiAnalysis;

  const identifiedSkills = Array.isArray(analysis?.identifiedSkills) ? analysis.identifiedSkills : [];
  const rubricBreakdown = Array.isArray(analysis?.rubricBreakdown) ? analysis.rubricBreakdown : [];
  const selectedTasks = Array.isArray(worker.selectedTasks) ? worker.selectedTasks : [];
  const evidenceList = Array.isArray(worker.evidence) ? worker.evidence : [];

  const summaryText = analysis
    ? (analysis.language === language ? analysis.simpleSummaryLocalized : analysis.simpleSummaryEn) ||
      analysis.simpleSummaryEn ||
      analysis.simpleSummaryLocalized ||
      `We saved your ${worker.occupation} experience. Run the quick AI check to see your simple summary.`
    : `We saved your ${worker.occupation} experience. Run the quick AI check to see your simple summary.`;

  const goodSkills = analysis
    ? identifiedSkills.map((s) => s?.skill || '').filter(Boolean)
    : selectedTasks;

  const toCheck = Array.isArray(analysis?.needsVerification) ? analysis.needsVerification : [];
  const training = Array.isArray(analysis?.recommendedTraining) ? analysis.recommendedTraining : [];
  const readinessPct =
    analysis && rubricBreakdown.length > 0
      ? Math.round(
          (rubricBreakdown.filter((u) => u.status === 'Demonstrated').length /
            rubricBreakdown.length) *
            100
        )
      : goodSkills.length > 0
        ? Math.min(80, goodSkills.length * 18)
        : 0;

  const formattedReviewedDate = (() => {
    if (!worker.reviewedAt) return null;
    const d = new Date(worker.reviewedAt);
    return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('en-IN');
  })();

  const statusText =
    worker.assessmentStatus === 'approved'
      ? 'An authorised human assessor has approved your assessment.'
      : worker.assessmentStatus === 'bridge_training'
        ? 'An assessor recommended short hands-on training before final approval.'
        : worker.assessmentStatus === 'evidence_requested'
          ? 'Your assessor asked for one more photo or detail.'
          : worker.assessmentStatus === 'rejected'
            ? 'Your assessor could not approve this yet. See remarks below.'
            : 'Waiting for an authorised human assessor to review your work.';

  const handleToggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakAloud(summaryText, language);
    window.setTimeout(() => setSpeaking(false), Math.min(18000, Math.max(4000, summaryText.length * 65)));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Main Header Card — Simple, Warm, Jargon-Free */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
              <OccupationIcon occupation={worker.occupation} className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-mono text-slate-400">Report ID: {worker.id}</p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] truncate">
                {worker.candidateName}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-0.5">
                {worker.occupation} · {worker.yearsExperience} year(s) experience
                {worker.district ? ` · ${worker.district}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 no-print shrink-0">
            <button
              type="button"
              onClick={handleToggleSpeak}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-xl cursor-pointer"
            >
              {speaking ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Listen</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Plain status box */}
        <div className={`p-4 rounded-xl border text-sm font-medium ${statusTone(worker.assessmentStatus)}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{statusLabel(worker.assessmentStatus)}</p>
            {formattedReviewedDate && (
              <span className="text-xs opacity-80">
                Reviewed {formattedReviewedDate}
              </span>
            )}
          </div>
          <p className="mt-1 font-normal opacity-90">{statusText}</p>
          {worker.assessorRemarks && (
            <p className="mt-2 pt-2 border-t border-current/15 font-normal">
              Assessor ({worker.assessorName || 'Authorised'}): “{worker.assessorRemarks}”
            </p>
          )}
        </div>

        {/* Simple Progress Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Overall competency coverage</span>
            <span className="tabular-nums text-[#0B1F3A]">{readinessPct}% demonstrated</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
        </div>

        {/* Simple Summary */}
        <div className="space-y-2 pt-1">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Simple summary</h2>
          <p className="text-base sm:text-lg text-slate-700 leading-relaxed">{summaryText}</p>
        </div>

        {!analysis && (
          <button
            type="button"
            onClick={onRunAnalysis}
            className="px-6 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl cursor-pointer no-print"
          >
            Run Quick Skill Check
          </button>
        )}
      </div>

      {/* Simple Two-Column View: What You Can Do vs What To Show Next */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-emerald-900">
            Skills you have shown
          </h2>
          {goodSkills.length === 0 ? (
            <p className="text-sm text-slate-500">Add a few words about your work to list your skills here.</p>
          ) : (
            <ul className="space-y-3">
              {goodSkills.map((skill, idx) => (
                <li key={`${skill}-${idx}`} className="flex items-start gap-3 text-base text-slate-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-amber-900">
            Needs a quick check
          </h2>
          {toCheck.length === 0 ? (
            <p className="text-sm text-slate-600">
              All main items look ready for your human assessor to review.
            </p>
          ) : (
            <ul className="space-y-3">
              {toCheck.map((item, idx) => (
                <li key={`${item.competency}-${idx}`} className="flex items-start gap-3 text-base text-slate-800">
                  <Circle className="w-3.5 h-3.5 text-amber-600 fill-amber-500 shrink-0 mt-2" aria-hidden="true" />
                  <div>
                    <p className="font-medium">{item.competency}</p>
                    <p className="text-sm text-slate-500 mt-0.5">{item.suggestedEvidence}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {worker.assessmentStatus === 'evidence_requested' && (
            <button
              type="button"
              onClick={onUploadMore}
              className="mt-2 px-4 py-2.5 text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-300 hover:bg-amber-100 rounded-xl cursor-pointer no-print"
            >
              Add Requested Photo
            </button>
          )}
        </section>
      </div>

      {/* Attached Evidence List */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Submitted evidence ({evidenceList.length})
          </h2>
          <button
            type="button"
            onClick={onUploadMore}
            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer no-print"
          >
            Add more →
          </button>
        </div>
        {evidenceList.length === 0 ? (
          <p className="text-sm text-slate-500">No photos or documents uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {evidenceList.map((ev) => (
              <div key={ev.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <FileText className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-semibold text-[#0B1F3A] truncate">{ev.label}</p>
                  <p className="text-xs text-slate-500 truncate">{ev.type} · {ev.fileName}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Suggested Short Training */}
      {training.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
            Helpful short training
          </h2>
          <div className="divide-y divide-slate-100">
            {training.map((t, idx) => (
              <div key={`${t.module}-${idx}`} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-base text-[#0B1F3A]">{t.module}</p>
                  <p className="text-sm text-slate-500">{t.reason}</p>
                </div>
                <span className="text-sm font-medium text-slate-600 shrink-0">{t.duration}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Human Verification Note */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-start gap-3 text-sm text-blue-950">
        <ShieldCheck className="w-5 h-5 text-blue-800 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          AI never gives final certificates by itself. An authorised human assessor checks your real work and makes the final decision.
        </p>
      </div>

      {/* Optional Technical Mapping Toggle (hidden from workers by default to keep it simple) */}
      {analysis && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden no-print">
          <button
            type="button"
            onClick={() => setShowAssessorDetails((v) => !v)}
            className="w-full px-6 py-4 flex items-center justify-between text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <span>View standard mapping details (for assessors)</span>
            {showAssessorDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showAssessorDetails && (
            <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-4 text-sm">
              <p className="text-slate-600">
                Reference Pack: <strong>{analysis.qualificationPackCode}</strong> · Level: <strong>{analysis.nsqfLevelSuggested}</strong> · Source: {analysis.mode === 'live_ai' ? 'Live AI' : 'Demonstration Mode'}
              </p>
              <div className="space-y-3">
                {rubricBreakdown.map((u) => (
                  <div key={u.unitCode} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#0B1F3A]">{u.unitCode} · {u.unitTitle}</span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums">{u.score}/{u.weight} · {u.status}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          u.status === 'Demonstrated'
                            ? 'bg-emerald-600'
                            : u.status === 'Partial'
                              ? 'bg-amber-500'
                              : 'bg-slate-300'
                        }`}
                        style={{ width: `${Math.min(100, Math.round((u.score / Math.max(1, u.weight)) * 100))}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500">{u.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
