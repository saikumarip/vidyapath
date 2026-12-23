import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, CheckCircle2, MessageSquarePlus, XCircle } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { recommendCertificateApi } from '../../lib/skillproApi';
import {
  createChecklistForStandard,
  findStandardForOccupation,
  statusLabel,
  statusTone,
} from '../../data/skillproCatalog';
import type { AssessmentStatus } from '../../types/rpl';

export function AssessorDecisionsPage() {
  const navigate = useNavigate();
  const { workers, activeWorker, setActiveWorkerId, standards, submitDecision, session } = useSkillPro();

  const [assessorName, setAssessorName] = useState(activeWorker.assessorName || session?.displayName || 'Dr. Kavita Rao');
  const [remarks, setRemarks] = useState(activeWorker.assessorRemarks || '');
  const [evidenceNote, setEvidenceNote] = useState(activeWorker.evidenceRequestNote || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAssessorName(activeWorker.assessorName || session?.displayName || 'Dr. Kavita Rao');
    setRemarks(activeWorker.assessorRemarks || '');
    setEvidenceNote(activeWorker.evidenceRequestNote || '');
    setMessage(null);
    setError(null);
  }, [activeWorker.id, session?.displayName]);

  const handleDecision = async (decision: AssessmentStatus) => {
    if (!assessorName.trim()) {
      setError('Authorised assessor name is required.');
      return;
    }
    if (decision === 'evidence_requested' && !evidenceNote.trim()) {
      setError('Please describe what extra proof the worker should upload.');
      return;
    }
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const checklist =
        activeWorker.checklist && activeWorker.checklist.length > 0
          ? activeWorker.checklist
          : createChecklistForStandard(findStandardForOccupation(activeWorker.occupation, standards));

      await submitDecision(activeWorker.id, {
        decision,
        assessorName: assessorName.trim(),
        assessorRemarks: remarks.trim(),
        evidenceRequestNote: decision === 'evidence_requested' ? evidenceNote.trim() : '',
        checklist,
      });
      setMessage(`Decision recorded: ${statusLabel(decision)}.`);
    } catch (err: any) {
      setError(err?.message || 'Unable to save decision.');
    } finally {
      setSaving(false);
    }
  };

  const handleRecommendCertification = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const cert = await recommendCertificateApi(
        {
          workerId: activeWorker.id,
          assessorName: assessorName.trim() || session?.displayName || 'Dr. Kavita Rao',
          remarks: remarks.trim() || 'Recommended by authorised assessor for official certification.',
        },
        'assessor'
      );
      setMessage(`Recommended for certification (${cert.certificateNumber}). Awaiting authorised issuing authority.`);
    } catch (err: any) {
      setError(err?.message || 'Unable to recommend certification.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Final Human Decisions</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            AI never auto-certifies. Authorised assessors record the final outcome here.
          </p>
        </div>
        <select
          aria-label="Select worker"
          value={activeWorker.id}
          onChange={(e) => setActiveWorkerId(e.target.value)}
          className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white font-medium"
        >
          {workers.map((w) => (
            <option key={w.id} value={w.id}>
              {w.candidateName} — {w.occupation}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">{activeWorker.candidateName}</h3>
            <p className="text-xs text-slate-500">
              {activeWorker.id} · {activeWorker.occupation} · {activeWorker.yearsExperience} yrs
            </p>
          </div>
          <span className={`px-3 py-1 rounded-lg border text-xs font-semibold ${statusTone(activeWorker.assessmentStatus)}`}>
            {statusLabel(activeWorker.assessmentStatus)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="fd-name" className="block text-sm font-semibold text-[#0B1F3A]">
              Authorised Assessor Name *
            </label>
            <input
              id="fd-name"
              type="text"
              value={assessorName}
              onChange={(e) => setAssessorName(e.target.value)}
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="fd-ev" className="block text-sm font-semibold text-[#0B1F3A]">
              Extra Evidence Request (if needed)
            </label>
            <input
              id="fd-ev"
              type="text"
              value={evidenceNote}
              onChange={(e) => setEvidenceNote(e.target.value)}
              placeholder="e.g. Photo wearing safety gloves"
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="fd-remarks" className="block text-sm font-semibold text-[#0B1F3A]">
            Remarks (shown to the worker in plain words)
          </label>
          <textarea
            id="fd-remarks"
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Explain your decision clearly…"
            className="w-full p-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none resize-none"
          />
        </div>

        {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-2.5 rounded-xl">{error}</p>}
        {message && (
          <div className="flex items-center justify-between gap-2 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl">
            <span>{message}</span>
            <button
              type="button"
              onClick={() => navigate('/assessor/reports')}
              className="font-semibold underline cursor-pointer"
            >
              View Reports
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleDecision('approved')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" /> Approve Assessment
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
            <MessageSquarePlus className="w-4 h-4" /> Request Evidence
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleRecommendCertification}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl cursor-pointer"
          >
            <Award className="w-4 h-4" /> Recommend Certification
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleDecision('rejected')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl cursor-pointer"
          >
            <XCircle className="w-4 h-4" /> Reject
          </button>
        </div>
      </div>
    </div>
  );
}
