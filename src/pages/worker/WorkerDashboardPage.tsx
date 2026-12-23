import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  FileText,
  FolderKanban,
  Lightbulb,
  Mic,
  ShieldCheck,
  Sparkles,
  Upload,
  UserPlus,
} from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { statusLabel, statusTone } from '../../data/skillproCatalog';
import { OccupationIcon } from '../../components/skillpro/OccupationIcon';

export function WorkerDashboardPage() {
  const { workers, activeWorker, setActiveWorkerId, dataLoading, dataError } = useSkillPro();

  const safeSelectedTasks = Array.isArray(activeWorker.selectedTasks) ? activeWorker.selectedTasks : [];
  const safeEvidence = Array.isArray(activeWorker.evidence) ? activeWorker.evidence : [];
  const hasSummary = Boolean(activeWorker.workSummary || safeSelectedTasks.length > 0);
  const hasEvidence = safeEvidence.length > 0;
  const hasAnalysis = Boolean(activeWorker.aiAnalysis);
  const isReviewed = ['approved', 'bridge_training', 'rejected'].includes(activeWorker.assessmentStatus);

  const steps = [
    { label: 'Profile Ready', done: Boolean(activeWorker.candidateName && activeWorker.occupation), to: '/worker/profile' },
    { label: 'Work Details', done: hasSummary, to: '/worker/voice-input' },
    { label: 'Proof Added', done: hasEvidence, to: '/worker/evidence' },
    { label: 'AI Checked', done: hasAnalysis, to: '/worker/analysis' },
    { label: 'Assessor Sign-Off', done: isReviewed, to: '/worker/report' },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  const pct = Math.round((completedCount / steps.length) * 100);

  const nextStep =
    activeWorker.assessmentStatus === 'evidence_requested'
      ? { title: 'Add Requested Evidence', desc: activeWorker.evidenceRequestNote || 'Your assessor asked for one more photo.', to: '/worker/evidence', cta: 'Upload Proof' }
      : !hasSummary
        ? { title: 'Tell Us About Your Work', desc: 'Speak in your language or tap simple task cards.', to: '/worker/voice-input', cta: 'Open Voice Input' }
        : !hasEvidence
          ? { title: 'Upload Optional Work Proof', desc: 'Photos or past certificates help assessors verify faster.', to: '/worker/evidence', cta: 'Upload Photo' }
          : !hasAnalysis
            ? { title: 'Run Your Quick AI Check', desc: 'Generate a simple summary ready for assessor review.', to: '/worker/analysis', cta: 'Check My Skills' }
            : { title: 'View Your Simple Skill Report', desc: 'Listen aloud, review skills, or print your report.', to: '/worker/report', cta: 'Open Report' };

  const quickLinks = [
    { to: '/worker/assessments', title: 'My Assessments', desc: `${workers.length} saved record(s)`, icon: FolderKanban, color: 'bg-indigo-50 text-indigo-700' },
    { to: '/worker/voice-input', title: 'Speak Your Skills', desc: 'Use voice in EN, TE, or HI', icon: Mic, color: 'bg-blue-50 text-blue-700' },
    { to: '/worker/assessment', title: 'Guided Questions', desc: 'Short occupation Q&A', icon: ClipboardList, color: 'bg-sky-50 text-sky-700' },
    { to: '/worker/evidence', title: 'Upload Evidence', desc: `${safeEvidence.length} file(s) added`, icon: Upload, color: 'bg-cyan-50 text-cyan-700' },
    { to: '/worker/analysis', title: 'Run AI Check', desc: hasAnalysis ? 'Analysis ready' : 'Check skills now', icon: Sparkles, color: 'bg-emerald-50 text-emerald-700' },
    { to: '/worker/report', title: 'Assessment Reports', desc: 'Simple summary & print', icon: FileText, color: 'bg-slate-100 text-[#0B1F3A]' },
    { to: '/worker/certificate', title: 'My Certificates', desc: 'View, verify & download PDF', icon: Award, color: 'bg-emerald-50 text-emerald-800' },
    { to: '/worker/recommendations', title: 'Training & Helper', desc: 'Next steps & chat guide', icon: Lightbulb, color: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <div className="space-y-6">
      {dataError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 text-sm rounded-xl px-4 py-3">
          {dataError}
        </div>
      )}

      {activeWorker.assessmentStatus === 'evidence_requested' && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-950">Action needed: Extra proof requested by assessor</p>
              <p className="text-xs text-amber-900 mt-0.5">
                {activeWorker.evidenceRequestNote || 'Please upload one additional photo or work document.'}
              </p>
            </div>
          </div>
          <Link
            to="/worker/evidence"
            className="px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-xl shrink-0 text-center"
          >
            Upload Proof Now
          </Link>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <OccupationIcon occupation={activeWorker.occupation} className="w-7 h-7" />
          </div>
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
              Active Worker Profile {activeWorker.isSample ? '· Sample Record' : ''}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] truncate">
              {activeWorker.candidateName}
            </h2>
            <p className="text-sm text-slate-600">
              {activeWorker.occupation} ({activeWorker.category === 'technical' ? 'Technical' : 'Non-Technical'}) · {activeWorker.yearsExperience} yrs · ID {activeWorker.id}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <span className={`px-3.5 py-2 rounded-xl border text-xs font-semibold text-center ${statusTone(activeWorker.assessmentStatus)}`}>
            {statusLabel(activeWorker.assessmentStatus)}
          </span>
          <select
            aria-label="Switch active worker profile"
            value={activeWorker.id}
            onChange={(e) => setActiveWorkerId(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl border border-slate-300 text-xs font-medium bg-white text-[#0B1F3A]"
          >
            {workers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.candidateName} ({w.occupation})
              </option>
            ))}
          </select>
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>New Worker</span>
          </Link>
        </div>
      </div>

      {/* Recommended Next Action */}
      <div className="bg-gradient-to-r from-[#0B1F3A] to-[#1D4ED8] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">Next Best Step</p>
          <h3 className="font-display text-xl font-bold">{nextStep.title}</h3>
          <p className="text-sm text-blue-100">{nextStep.desc}</p>
        </div>
        <Link
          to={nextStep.to}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-[#0B1F3A] bg-white hover:bg-blue-50 rounded-xl shrink-0"
        >
          <span>{nextStep.cta}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Journey Progress</p>
          <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{pct}%</p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-blue-700 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Skills Identified</p>
          <p className="font-display text-3xl font-bold text-emerald-700 mt-1 tabular-nums">
            {dataLoading ? '—' : activeWorker.aiAnalysis?.identifiedSkills?.length ?? safeSelectedTasks.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">From your work details</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Evidence Uploaded</p>
          <p className="font-display text-3xl font-bold text-blue-700 mt-1 tabular-nums">
            {safeEvidence.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Photos, letters or clips</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Needs Check</p>
          <p className="font-display text-3xl font-bold text-amber-700 mt-1 tabular-nums">
            {activeWorker.aiAnalysis?.needsVerification?.length ?? '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">For assessor review</p>
        </div>
      </div>

      {/* Step Tracker */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Your Assessment Steps</h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {steps.map((s, idx) => (
            <Link
              key={s.label}
              to={s.to}
              className={`p-3.5 rounded-xl border transition-colors flex items-center gap-2.5 ${
                s.done
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300'
              }`}
            >
              {s.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <span className="w-5 h-5 rounded-full bg-white border border-slate-300 text-[11px] font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
              )}
              <span className="text-xs font-semibold truncate">{s.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-5 flex items-start gap-4 transition-all"
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-[#0B1F3A] flex items-center justify-between gap-2">
                  <span className="truncate">{item.title}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0" />
                </p>
                <p className="text-xs text-slate-600 mt-1">{item.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Assessor reminder */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start gap-3 text-sm text-blue-950">
        <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Final skill recognition decisions are always made by an authorised human assessor after reviewing your work details and evidence.
        </p>
      </div>
    </div>
  );
}
