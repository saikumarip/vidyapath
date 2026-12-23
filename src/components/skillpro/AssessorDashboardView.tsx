import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  ImageIcon,
  MessageSquarePlus,
  Printer,
  Search,
  XCircle,
} from 'lucide-react';
import {
  createChecklistForStandard,
  findStandardForOccupation,
  statusLabel,
  statusTone,
} from '../../data/skillproCatalog';
import { submitAssessorDecisionApi } from '../../lib/skillproApi';
import type {
  AssessmentStatus,
  ChecklistEntry,
  QualificationStandard,
  RubricRating,
  WorkerRecord,
} from '../../types/rpl';
import { OccupationIcon } from './OccupationIcon';

interface AssessorDashboardViewProps {
  workers: WorkerRecord[];
  standards: QualificationStandard[];
  activeWorkerId: string;
  onSelectWorkerId: (id: string) => void;
  onWorkerUpdated: (worker: WorkerRecord) => void;
  onOpenReport: (workerId: string) => void;
}

export function AssessorDashboardView({
  workers,
  standards,
  activeWorkerId,
  onSelectWorkerId,
  onWorkerUpdated,
  onOpenReport,
}: AssessorDashboardViewProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'technical' | 'non_technical'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const filteredWorkers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workers.filter((w) => {
      if (catFilter !== 'all' && w.category !== catFilter) return false;
      if (statusFilter === 'pending' && ['approved', 'bridge_training', 'rejected'].includes(w.assessmentStatus)) {
        return false;
      }
      if (statusFilter === 'completed' && !['approved', 'bridge_training', 'rejected'].includes(w.assessmentStatus)) {
        return false;
      }
      if (q && !`${w.candidateName} ${w.occupation} ${w.district || ''} ${w.id}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [workers, search, catFilter, statusFilter]);

  const activeWorker = useMemo(
    () => workers.find((w) => w.id === activeWorkerId) || filteredWorkers[0] || workers[0] || null,
    [workers, activeWorkerId, filteredWorkers]
  );

  const [assessorName, setAssessorName] = useState(activeWorker?.assessorName || 'Dr. Kavita Rao');
  const [remarks, setRemarks] = useState(activeWorker?.assessorRemarks || '');
  const [evidenceReq, setEvidenceReq] = useState(activeWorker?.evidenceRequestNote || '');
  const [checklist, setChecklist] = useState<ChecklistEntry[]>(() => {
    if (!activeWorker) return [];
    if (activeWorker.checklist && activeWorker.checklist.length > 0) return activeWorker.checklist;
    return createChecklistForStandard(findStandardForOccupation(activeWorker.occupation, standards));
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSelect = (w: WorkerRecord) => {
    onSelectWorkerId(w.id);
    setAssessorName(w.assessorName || 'Dr. Kavita Rao');
    setRemarks(w.assessorRemarks || '');
    setEvidenceReq(w.evidenceRequestNote || '');
    setChecklist(
      w.checklist && w.checklist.length > 0
        ? w.checklist
        : createChecklistForStandard(findStandardForOccupation(w.occupation, standards))
    );
    setFeedback(null);
  };

  const updateRating = (idx: number, rating: RubricRating) => {
    setChecklist((prev) => prev.map((c, i) => (i === idx ? { ...c, rating } : c)));
  };

  const updateNote = (idx: number, note: string) => {
    setChecklist((prev) => prev.map((c, i) => (i === idx ? { ...c, note } : c)));
  };

  const handleDecision = async (decision: AssessmentStatus) => {
    if (!activeWorker) return;
    if (!assessorName.trim()) {
      setFeedback('Please enter the authorised assessor name first.');
      return;
    }
    if (decision === 'evidence_requested' && !evidenceReq.trim()) {
      setFeedback('Please write what extra photo or document the worker should upload.');
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await submitAssessorDecisionApi(
        activeWorker.id,
        {
          decision,
          assessorName: assessorName.trim(),
          assessorRemarks: remarks.trim(),
          evidenceRequestNote: decision === 'evidence_requested' ? evidenceReq.trim() : '',
          checklist,
        },
        'assessor'
      );
      onWorkerUpdated(updated);
      setFeedback(`Decision saved: ${statusLabel(decision)}.`);
    } catch (err: any) {
      setFeedback(err?.message || 'Unable to save decision right now.');
    } finally {
      setSaving(false);
    }
  };

  const std = activeWorker ? findStandardForOccupation(activeWorker.occupation, standards) : null;
  const analysis = activeWorker?.aiAnalysis;

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1F3A]">Assessor Dashboard</h1>
          <p className="text-slate-600 mt-1">
            Review worker evidence, check AI-assisted NSQF mapping, and record the final human certification decision.
          </p>
        </div>
        {activeWorker && (
          <button
            type="button"
            onClick={() => onOpenReport(activeWorker.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl cursor-pointer self-start"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Open Final Report</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Worker Queue */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search worker or job…"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-blue-700 outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'technical', 'non_technical'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    catFilter === c ? 'bg-blue-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {c === 'all' ? 'All' : c === 'technical' ? 'Technical' : 'Non-Tech'}
                </button>
              ))}
              {(['all', 'pending', 'completed'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    statusFilter === s ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {s === 'all' ? 'Any Status' : s === 'pending' ? 'Pending' : 'Reviewed'}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
            {filteredWorkers.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">No matching worker records.</p>
            ) : (
              filteredWorkers.map((w) => {
                const selected = activeWorker?.id === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => handleSelect(w)}
                    className={`w-full p-4 text-left transition-colors cursor-pointer space-y-1 ${
                      selected ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#0B1F3A] truncate">{w.candidateName}</span>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">{w.yearsExperience}y</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {w.occupation} · {statusLabel(w.assessmentStatus)}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Active Review Panel */}
        <section className="lg:col-span-8 space-y-6">
          {!activeWorker ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500">
              Select a worker on the left to review their evidence and NSQF mapping.
            </div>
          ) : (
            <>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-12 h-12 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
                      <OccupationIcon occupation={activeWorker.occupation} className="w-6 h-6" />
                    </span>
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">{activeWorker.candidateName}</h2>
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
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <span className="font-semibold text-[#0B1F3A]">Worker description: </span>
                    {activeWorker.workSummary}
                  </p>
                )}

                {activeWorker.voiceTranscript && activeWorker.voiceTranscript !== activeWorker.workSummary && (
                  <p className="text-xs text-slate-500">
                    Original voice transcript: “{activeWorker.voiceTranscript}”
                  </p>
                )}
              </div>

              {/* Evidence Inspection */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Uploaded Evidence ({activeWorker.evidence.length})
                </h3>
                {activeWorker.evidence.length === 0 ? (
                  <p className="text-sm text-slate-500">No files submitted yet. You can request evidence below.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeWorker.evidence.map((ev) => (
                      <div key={ev.id} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                        {ev.dataUrl && ev.type === 'photo' ? (
                          <img
                            src={ev.dataUrl}
                            alt={ev.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-36 object-cover"
                          />
                        ) : (
                          <div className="h-24 flex items-center justify-center text-slate-400">
                            {ev.type === 'photo' ? <ImageIcon className="w-7 h-7" /> : <FileText className="w-7 h-7" />}
                          </div>
                        )}
                        <div className="p-3 text-xs space-y-1">
                          <p className="font-semibold text-[#0B1F3A]">{ev.label}</p>
                          <p className="text-slate-500">{ev.type} · {ev.fileName}</p>
                          {ev.aiObservation && (
                            <p className="text-blue-900 pt-1">Note: {ev.aiObservation}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* AI-Assisted NSQF Competency Mapping */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                      AI-Assisted NSQF Competency Mapping
                    </h3>
                    <p className="text-xs text-slate-500">
                      {std?.qpCode || std?.code} · {std?.title} · {std?.nsqfLevel}
                    </p>
                  </div>
                  {analysis && (
                    <span className="font-mono text-sm font-bold text-blue-900 tabular-nums">
                      Rubric: {analysis.overallRubricScore}/100 ({analysis.mode === 'live_ai' ? 'Live AI' : 'Demo Mode'})
                    </span>
                  )}
                </div>

                {analysis ? (
                  <div className="space-y-3">
                    {analysis.rubricBreakdown.map((u) => (
                      <div key={u.unitCode} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-semibold text-[#0B1F3A]">{u.unitCode} · {u.unitTitle}</span>
                          <span className="font-mono text-xs text-slate-700 tabular-nums">
                            {u.score}/{u.weight} · {u.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{u.reason}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No AI analysis generated yet for this worker.</p>
                )}
              </div>

              {/* Human Practical Checklist & Decision */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <h3 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                  <ClipboardCheck className="w-5 h-5 text-blue-800" aria-hidden="true" />
                  <span>Practical Assessment & Final Human Decision</span>
                </h3>

                <div className="space-y-3">
                  {checklist.map((item, idx) => (
                    <div key={`${item.unitCode}-${idx}`} className="p-4 rounded-xl border border-slate-200 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0B1F3A]">
                          {item.unitCode} · {item.label}
                          {item.safetyCritical ? ' (Safety Critical)' : ''}
                        </p>
                        <div className="flex items-center gap-1.5">
                          {(['competent', 'developing', 'not_observed'] as const).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => updateRating(idx, r)}
                              className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                                item.rating === r
                                  ? r === 'competent'
                                    ? 'bg-emerald-700 text-white border-emerald-700'
                                    : r === 'developing'
                                      ? 'bg-amber-600 text-white border-amber-600'
                                      : 'bg-slate-700 text-white border-slate-700'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {r === 'competent' ? 'Competent' : r === 'developing' ? 'Needs Practice' : 'Not Observed'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={item.note}
                        onChange={(e) => updateNote(idx, e.target.value)}
                        placeholder="Assessor observation note…"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:border-blue-700 outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div className="space-y-1.5">
                    <label htmlFor="assessor-name" className="block text-sm font-semibold text-[#0B1F3A]">
                      Authorised Assessor Name *
                    </label>
                    <input
                      id="assessor-name"
                      type="text"
                      value={assessorName}
                      onChange={(e) => setAssessorName(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="evidence-request" className="block text-sm font-semibold text-[#0B1F3A]">
                      Request Extra Evidence (if needed)
                    </label>
                    <input
                      id="evidence-request"
                      type="text"
                      value={evidenceReq}
                      onChange={(e) => setEvidenceReq(e.target.value)}
                      placeholder="e.g. Upload photo wearing safety gloves"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="assessor-remarks" className="block text-sm font-semibold text-[#0B1F3A]">
                    Final Assessor Remarks (shown in simple language to worker)
                  </label>
                  <textarea
                    id="assessor-remarks"
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Write clear feedback explaining your decision…"
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none resize-none"
                  />
                </div>

                {feedback && (
                  <p className="text-sm font-medium text-blue-900 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5">
                    {feedback}
                  </p>
                )}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDecision('approved')}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Approve Assessment</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDecision('bridge_training')}
                    className="px-5 py-2.5 text-sm font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-xl cursor-pointer"
                  >
                    Recommend Bridge Training
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDecision('evidence_requested')}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl cursor-pointer"
                  >
                    <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                    <span>Request More Evidence</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDecision('rejected')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
