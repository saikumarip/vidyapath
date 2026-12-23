import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Mic,
  Plus,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { statusLabel, statusTone } from '../../data/skillproCatalog';
import { fetchCertificatesApi } from '../../lib/skillproApi';
import { OccupationIcon } from '../../components/skillpro/OccupationIcon';
import type { CertificateRecord, WorkerRecord } from '../../types/rpl';

type StatusFilter =
  | 'all'
  | 'draft'
  | 'ai_analyzed'
  | 'under_review'
  | 'evidence_requested'
  | 'approved';

function computeProgress(w: WorkerRecord): number {
  const checks = [
    Boolean(w.candidateName && w.occupation),
    Boolean(w.workSummary || (w.selectedTasks || []).length > 0),
    (w.evidence || []).length > 0,
    Boolean(w.aiAnalysis),
    ['approved', 'bridge_training', 'rejected'].includes(w.assessmentStatus),
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function WorkerMyAssessmentsPage() {
  const navigate = useNavigate();
  const { workers, activeWorker, setActiveWorkerId } = useSkillPro();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [certMap, setCertMap] = useState<Record<string, CertificateRecord>>({});

  useEffect(() => {
    let active = true;
    fetchCertificatesApi()
      .then((certs) => {
        if (!active || !Array.isArray(certs)) return;
        const map: Record<string, CertificateRecord> = {};
        for (const c of certs) {
          const existing = map[c.workerId];
          // Prefer officially issued certificate if multiple exist for same worker
          if (!existing || c.verificationStatus === 'issued') {
            map[c.workerId] = c;
          }
        }
        setCertMap(map);
      })
      .catch(() => {
        // Certificates are optional metadata here
      });
    return () => {
      active = false;
    };
  }, []);

  const safeWorkers = useMemo(() => (Array.isArray(workers) ? workers : []), [workers]);

  const counts = useMemo(() => {
    const approved = safeWorkers.filter((w) => w.assessmentStatus === 'approved').length;
    const analyzed = safeWorkers.filter((w) => Boolean(w.aiAnalysis)).length;
    const evidenceTotal = safeWorkers.reduce((sum, w) => sum + (w.evidence || []).length, 0);
    return { total: safeWorkers.length, approved, analyzed, evidenceTotal };
  }, [safeWorkers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return safeWorkers.filter((w) => {
      if (statusFilter === 'under_review') {
        if (!['submitted', 'under_review', 'bridge_training'].includes(w.assessmentStatus)) {
          return false;
        }
      } else if (statusFilter !== 'all' && w.assessmentStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (w.candidateName || '').toLowerCase().includes(q) ||
        (w.occupation || '').toLowerCase().includes(q) ||
        (w.id || '').toLowerCase().includes(q) ||
        (w.district || '').toLowerCase().includes(q)
      );
    });
  }, [safeWorkers, query, statusFilter]);

  const openTarget = (workerId: string, path: string) => {
    setActiveWorkerId(workerId);
    navigate(path);
  };

  const filterTabs: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'draft', label: 'Draft' },
    { id: 'ai_analyzed', label: 'AI Checked' },
    { id: 'under_review', label: 'In Review' },
    { id: 'evidence_requested', label: 'Needs Proof' },
    { id: 'approved', label: 'Approved' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">My Assessments</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Track every saved assessment, open voice input, upload proof, view reports, or check certificates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/worker/voice-input"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-800 text-xs sm:text-sm font-semibold hover:bg-blue-100"
          >
            <Mic className="w-4 h-4" /> Voice Input
          </Link>
          <Link
            to="/worker/assessment"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-blue-900 text-white text-xs sm:text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Start New Assessment
          </Link>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Total Assessments</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">AI Reports Ready</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-blue-700 mt-1 tabular-nums">
            {counts.analyzed}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Assessor Approved</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-emerald-700 mt-1 tabular-nums">
            {counts.approved}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Total Evidence Files</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-indigo-700 mt-1 tabular-nums">
            {counts.evidenceTotal}
          </p>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, trade, ID, or district…"
            className="w-full min-h-[40px] pl-10 pr-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                statusFilter === tab.id
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Assessment Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-3">
          <ClipboardList className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-display font-bold text-[#0B1F3A]">No matching assessments found</p>
          <p className="text-sm text-slate-500">
            Try clearing your search filter or start a new skill assessment.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
            }}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((w) => {
            const pct = computeProgress(w);
            const isActive = w.id === activeWorker.id;
            const cert = certMap[w.id];
            const skillsCount = w.aiAnalysis?.identifiedSkills?.length ?? (w.selectedTasks || []).length;
            const evidenceCount = (w.evidence || []).length;

            return (
              <div
                key={w.id}
                className={`bg-white rounded-2xl border p-5 space-y-4 transition-all ${
                  isActive ? 'border-blue-600 ring-2 ring-blue-100' : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                {/* Card Top */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                      <OccupationIcon occupation={w.occupation} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-bold text-base text-[#0B1F3A] truncate">
                          {w.candidateName}
                        </h3>
                        {isActive && (
                          <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-bold uppercase tracking-wide">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {w.occupation} · {w.yearsExperience} yr(s) ·{' '}
                        <span className="font-mono text-slate-500">{w.id}</span>
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold shrink-0 ${statusTone(
                      w.assessmentStatus
                    )}`}
                  >
                    {statusLabel(w.assessmentStatus)}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Assessment progress</span>
                    <span className="font-semibold text-[#0B1F3A] tabular-nums">{pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct === 100 ? 'bg-emerald-600' : 'bg-blue-700'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Metadata Row */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    {skillsCount} skill(s)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5 text-blue-600" />
                    {evidenceCount} proof file(s)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Updated {formatDate(w.updatedAt)}
                  </span>
                  {cert && (
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        cert.verificationStatus === 'issued'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {cert.verificationStatus === 'issued' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Award className="w-3.5 h-3.5" />
                      )}
                      {cert.verificationStatus === 'issued' ? 'Certificate Issued' : 'Cert. Recommended'}
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openTarget(w.id, '/worker/assessment')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1F3A] hover:bg-blue-900 text-white text-xs font-semibold cursor-pointer"
                  >
                    <ClipboardList className="w-3.5 h-3.5" /> Continue Form
                  </button>
                  <button
                    type="button"
                    onClick={() => openTarget(w.id, '/worker/voice-input')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0B1F3A] text-xs font-semibold cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" /> Voice Input
                  </button>
                  <button
                    type="button"
                    onClick={() => openTarget(w.id, '/worker/evidence')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0B1F3A] text-xs font-semibold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Evidence
                  </button>
                  <button
                    type="button"
                    onClick={() => openTarget(w.id, '/worker/report')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-semibold cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> View Report
                  </button>
                  <button
                    type="button"
                    onClick={() => openTarget(w.id, '/worker/certificate')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" /> Certificate
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
