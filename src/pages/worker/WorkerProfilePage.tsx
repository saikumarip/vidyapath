import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CloudOff, Save, UserPlus, Wifi } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import {
  AGE_GROUPS,
  LANGUAGE_OPTIONS,
  NON_TECHNICAL_OCCUPATIONS,
  TECHNICAL_OCCUPATIONS,
  getOccupationCategory,
} from '../../data/skillproCatalog';
import { VoiceMicButton } from '../../components/skillpro/VoiceMicButton';
import type { WorkerLanguage } from '../../types/rpl';

export function WorkerProfilePage() {
  const { activeWorker, persistWorker, setLanguage, isOffline } = useSkillPro();

  const [candidateName, setCandidateName] = useState(activeWorker.candidateName);
  const [ageGroup, setAgeGroup] = useState(activeWorker.ageGroup || '');
  const [occupation, setOccupation] = useState(activeWorker.occupation);
  const [yearsExperience, setYearsExperience] = useState(activeWorker.yearsExperience);
  const [phone, setPhone] = useState(activeWorker.phone || '');
  const [district, setDistrict] = useState(activeWorker.district || '');
  const [prefLang, setPrefLang] = useState<WorkerLanguage>(activeWorker.language);
  const [workSummary, setWorkSummary] = useState(activeWorker.workSummary || '');
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const allOccupations = [...TECHNICAL_OCCUPATIONS, ...NON_TECHNICAL_OCCUPATIONS];

  useEffect(() => {
    setCandidateName(activeWorker.candidateName);
    setAgeGroup(activeWorker.ageGroup || '');
    setOccupation(activeWorker.occupation);
    setYearsExperience(activeWorker.yearsExperience);
    setPhone(activeWorker.phone || '');
    setDistrict(activeWorker.district || '');
    setPrefLang(activeWorker.language);
    setWorkSummary(activeWorker.workSummary || '');
    setSavedBanner(false);
  }, [activeWorker.id, activeWorker.updatedAt]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    try {
      setLanguage(prefLang);
      await persistWorker({
        ...activeWorker,
        candidateName: candidateName.trim() || activeWorker.candidateName,
        ageGroup: ageGroup.trim(),
        occupation: occupation.trim() || activeWorker.occupation,
        category: getOccupationCategory(occupation),
        yearsExperience: Math.max(0, Math.min(60, Number(yearsExperience) || 1)),
        phone: phone.trim(),
        district: district.trim(),
        language: prefLang,
        workSummary: workSummary.trim(),
        updatedAt: new Date().toISOString(),
      });
      setSavedBanner(true);
    } finally {
      setSaving(false);
    }
  };

  const initials = (activeWorker.candidateName || 'W')
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#0B1F3A] text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">My Worker Profile</h2>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              {isOffline ? <CloudOff className="w-3.5 h-3.5 text-amber-600" /> : <Wifi className="w-3.5 h-3.5 text-emerald-600" />}
              <span>
                ID {activeWorker.id} · {activeWorker.syncState === 'queued_offline' ? 'Saved offline' : 'Synced'}
              </span>
            </p>
          </div>
        </div>
        <Link
          to="/register"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-xl"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Register New Worker</span>
        </Link>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="wp-name" className="block text-sm font-semibold text-[#0B1F3A]">Full Name *</label>
            <input
              id="wp-name"
              type="text"
              required
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wp-age" className="block text-sm font-semibold text-[#0B1F3A]">Age Group (optional)</label>
            <select
              id="wp-age"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm bg-white focus:border-blue-700 outline-none"
            >
              <option value="">Prefer not to say</option>
              {AGE_GROUPS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wp-occ" className="block text-sm font-semibold text-[#0B1F3A]">Occupation *</label>
            <input
              id="wp-occ"
              list="wp-occ-list"
              type="text"
              required
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="Choose or type your job"
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
            />
            <datalist id="wp-occ-list">
              {allOccupations.map((o) => (
                <option key={o} value={o} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wp-exp" className="block text-sm font-semibold text-[#0B1F3A]">Years of Experience</label>
            <input
              id="wp-exp"
              type="number"
              min={0}
              max={60}
              value={yearsExperience}
              onChange={(e) => setYearsExperience(Number(e.target.value))}
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wp-phone" className="block text-sm font-semibold text-[#0B1F3A]">Phone (optional)</label>
            <input
              id="wp-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wp-district" className="block text-sm font-semibold text-[#0B1F3A]">District / City</label>
            <input
              id="wp-district"
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="e.g. Guntur, Jaipur, Pune"
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="wp-lang" className="block text-sm font-semibold text-[#0B1F3A]">Preferred Language</label>
          <select
            id="wp-lang"
            value={prefLang}
            onChange={(e) => setPrefLang(e.target.value as WorkerLanguage)}
            className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm bg-white focus:border-blue-700 outline-none"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>{opt.nativeLabel} ({opt.label})</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="wp-summary" className="block text-sm font-semibold text-[#0B1F3A]">Short Work Description</label>
            <VoiceMicButton
              language={prefLang}
              size="icon"
              onTranscript={(text) => setWorkSummary((prev) => (prev ? `${prev} ${text}` : text))}
            />
          </div>
          <textarea
            id="wp-summary"
            rows={3}
            value={workSummary}
            onChange={(e) => setWorkSummary(e.target.value)}
            placeholder="Describe the kind of work you do in simple words…"
            className="w-full p-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none resize-none"
          />
        </div>

        {savedBanner && (
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Profile saved successfully.</span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 disabled:bg-slate-400 rounded-xl cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving…' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
