import { useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { UI_COPY } from '../../data/skillproCatalog';
import { runAiAnalysisApi } from '../../lib/skillproApi';
import type { AiAnalysisResult, WorkerLanguage, WorkerRecord } from '../../types/rpl';
import { OccupationIcon } from './OccupationIcon';

interface AnalysisPageViewProps {
  language: WorkerLanguage;
  worker: WorkerRecord;
  onAnalysisReady: (analysis: AiAnalysisResult) => void;
  onOpenResults: () => void;
}

export function AnalysisPageView({
  language,
  worker,
  onAnalysisReady,
  onOpenResults,
}: AnalysisPageViewProps) {
  const copy = UI_COPY[language] || UI_COPY.en;
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const analysis = worker.aiAnalysis || null;

  const handleRun = async () => {
    setRunning(true);
    setError(null);
    try {
      const result = await runAiAnalysisApi({
        workerId: worker.id,
        workerData: worker,
      });
      onAnalysisReady(result);
    } catch (err: any) {
      setError(err?.message || 'Could not finish checking your skills right now. Please try again.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#0B1F3A]">AI Skill Check</h1>
        <p className="text-slate-600 text-base">
          AI reads what you shared and turns it into a short, easy summary for you and the human assessor.
        </p>
      </div>

      {/* Submission overview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
            <OccupationIcon occupation={worker.occupation} className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">{worker.candidateName}</h2>
            <p className="text-sm text-slate-600">
              {worker.occupation} · {worker.yearsExperience} year(s) experience · {(worker.evidence || []).length} proof file(s)
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 text-sm text-slate-700 space-y-1.5">
          {worker.workSummary ? (
            <p>“{worker.workSummary}”</p>
          ) : (
            <p className="text-slate-500">Selected {(worker.selectedTasks || []).length} regular work task(s).</p>
          )}
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 rounded-xl cursor-pointer min-h-[52px]"
          >
            {running ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Checking your skills…</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" aria-hidden="true" />
                <span>{analysis ? 'Check Again' : copy.analyzeBtn}</span>
              </>
            )}
          </button>

          {analysis && !running && (
            <button
              type="button"
              onClick={onOpenResults}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-xl cursor-pointer min-h-[52px]"
            >
              <span>See My Simple Report</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3" role="alert">
            {error}
          </p>
        )}
      </div>

      {/* Preview when ready */}
      {analysis && !running && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          {analysis.mode === 'demo_fallback' && analysis.notice && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{analysis.notice}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-emerald-800">
              {analysis.mode === 'live_ai' ? 'Live AI summary ready' : 'Demonstration Mode summary ready'}
            </p>
            <p className="text-lg font-medium text-[#0B1F3A] leading-relaxed">
              {analysis.simpleSummaryLocalized || analysis.simpleSummaryEn}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-emerald-800">Skills you showed</p>
              <ul className="space-y-1.5">
                {(Array.isArray(analysis.identifiedSkills) ? analysis.identifiedSkills : []).slice(0, 4).map((s, i) => (
                  <li key={`${s.skill}-${i}`} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{s.skill}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-amber-800">Needs a quick check</p>
              {(Array.isArray(analysis.needsVerification) ? analysis.needsVerification : []).length === 0 ? (
                <p className="text-sm text-slate-600">Everything looks clear for assessor review.</p>
              ) : (
                <ul className="space-y-1.5">
                  {(Array.isArray(analysis.needsVerification) ? analysis.needsVerification : []).slice(0, 4).map((n, i) => (
                    <li key={`${n.competency}-${i}`} className="text-sm text-slate-700">
                      • {n.competency}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-blue-50 border border-blue-100 text-sm text-blue-950">
            <ShieldCheck className="w-4 h-4 text-blue-800 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{analysis.humanCertificationNote}</span>
          </div>
        </div>
      )}
    </div>
  );
}
