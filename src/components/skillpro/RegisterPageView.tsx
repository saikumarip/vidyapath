import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudOff,
  Loader2,
  Mic,
  Volume2,
  Wifi,
} from 'lucide-react';
import {
  AGE_GROUPS,
  LANGUAGE_OPTIONS,
  NON_TECHNICAL_OCCUPATIONS,
  TECHNICAL_OCCUPATIONS,
  UI_COPY,
  getOccupationCategory,
} from '../../data/skillproCatalog';
import { speakAloud } from '../../hooks/useVoiceInput';
import { voiceExtractApi } from '../../lib/skillproApi';
import type { WorkerLanguage, WorkerRecord } from '../../types/rpl';
import { VoiceMicButton } from './VoiceMicButton';

interface RegisterPageViewProps {
  language: WorkerLanguage;
  onChangeLanguage: (lang: WorkerLanguage) => void;
  isOffline: boolean;
  initialVoiceTranscript?: string;
  onComplete: (
    draft: Partial<WorkerRecord> & {
      candidateName: string;
      occupation: string;
      yearsExperience: number;
      language: WorkerLanguage;
    }
  ) => Promise<void> | void;
}

const QUICK_TRADES = ['Electrician', 'Plumber', 'Mechanic', 'Tailor', 'Farmer', 'Cook', 'Driver', 'Beautician'];

export function RegisterPageView({
  language,
  onChangeLanguage,
  isOffline,
  initialVoiceTranscript = '',
  onComplete,
}: RegisterPageViewProps) {
  const copy = UI_COPY[language] || UI_COPY.en;
  const [candidateName, setCandidateName] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [occupation, setOccupation] = useState('');
  const [yearsExperience, setYearsExperience] = useState(3);
  const [voiceNote, setVoiceNote] = useState(initialVoiceTranscript);
  const [showOptional, setShowOptional] = useState(false);

  const [extracting, setExtracting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiMode, setAiMode] = useState<'live_ai' | 'demo_fallback' | null>(null);
  const [detectedSkills, setDetectedSkills] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const allOccupations = [...TECHNICAL_OCCUPATIONS, ...NON_TECHNICAL_OCCUPATIONS];

  const handleVoiceAutoFill = async (transcript: string) => {
    const clean = transcript.trim();
    if (!clean) return;
    setVoiceNote(clean);
    setExtracting(true);
    setError(null);
    try {
      const res = await voiceExtractApi(clean, language);
      if (res.candidateName && !candidateName.trim()) {
        setCandidateName(res.candidateName);
      }
      if (res.occupation) {
        setOccupation(res.occupation);
      }
      if (res.yearsExperience) {
        setYearsExperience(res.yearsExperience);
      }
      setDetectedSkills(res.skillsDetected || []);
      setAiReply(res.simpleReply);
      setAiMode(res.mode);
      speakAloud(res.simpleReply, language);
    } catch {
      setError('Could not read your voice note right now. You can fill the short boxes below directly.');
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim()) {
      setError('Please tell us your name or preferred ID.');
      return;
    }
    if (!occupation.trim()) {
      setError('Please choose, tap, or say what work you do.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onComplete({
        candidateName: candidateName.trim(),
        ageGroup: ageGroup || undefined,
        phone: phone.trim() || undefined,
        district: district.trim() || undefined,
        occupation: occupation.trim(),
        category: getOccupationCategory(occupation),
        yearsExperience: Math.max(0, Math.min(60, Number(yearsExperience) || 0)),
        language,
        workSummary: voiceNote.trim(),
        voiceTranscript: voiceNote.trim(),
        selectedTasks: detectedSkills,
      });
    } catch (err: any) {
      setError(err?.message || 'Could not save your registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const exampleLine =
    language === 'te'
      ? '“నేను 5 సంవత్సరాలుగా టైలరింగ్ పని చేస్తున్నాను.”'
      : language === 'hi'
        ? '“मैं पाँच साल से सिलाई का काम कर रहा हूँ।”'
        : '“I have been doing tailoring work for five years.”';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-5 py-8 sm:py-10 space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">{copy.registerTitle}</h1>
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600">
            {isOffline ? (
              <CloudOff className="w-4 h-4 text-amber-700" aria-hidden="true" />
            ) : (
              <Wifi className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            )}
            <span>{isOffline ? copy.savedLocally : copy.syncedLabel}</span>
          </span>
        </div>
        <p className="text-slate-600 text-sm sm:text-base">{copy.registerSub}</p>
      </div>

      {/* Voice-First Shortcut */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg sm:text-xl font-bold text-emerald-950 flex items-center gap-2">
              <Mic className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>Prefer speaking instead of typing?</span>
            </h2>
            <p className="text-sm text-emerald-900">
              Tap the green button and say something like {exampleLine}
            </p>
          </div>
          <button
            type="button"
            onClick={() => speakAloud(`Tap the microphone and say: ${exampleLine}`, language)}
            className="p-2.5 text-emerald-800 hover:bg-emerald-100 rounded-lg cursor-pointer shrink-0"
            aria-label="Listen to example"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <VoiceMicButton language={language} size="lg" onTranscript={handleVoiceAutoFill} />
          <button
            type="button"
            onClick={() =>
              handleVoiceAutoFill(
                language === 'te'
                  ? 'నేను 5 సంవత్సరాలుగా టైలరింగ్ పని చేస్తున్నాను.'
                  : language === 'hi'
                    ? 'मैं पांच साल से सिलाई का काम कर रहा हूं।'
                    : 'I have been doing tailoring work for five years.'
              )
            }
            className="px-4 py-3 text-sm font-medium text-emerald-900 bg-white border border-emerald-300 hover:bg-emerald-100 rounded-xl cursor-pointer transition-colors"
          >
            Try Example Voice Input
          </button>
        </div>

        {extracting && (
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-900">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Understanding what you said and filling your form…</span>
          </div>
        )}

        {voiceNote && !extracting && (
          <div className="space-y-1.5">
            <label htmlFor="voice-note-edit" className="block text-xs font-semibold text-emerald-900">
              Your captured voice note (edit if needed)
            </label>
            <input
              id="voice-note-edit"
              type="text"
              value={voiceNote}
              onChange={(e) => setVoiceNote(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-emerald-300 rounded-xl outline-none focus:border-emerald-700"
            />
          </div>
        )}

        {aiReply && !extracting && (
          <div className="bg-white border border-emerald-200 rounded-xl p-4 space-y-1.5">
            <div className="flex items-start gap-2 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{aiReply}</span>
            </div>
            <p className="text-xs text-slate-500">
              {aiMode === 'live_ai'
                ? 'Filled using live Gemini AI voice understanding. Check below and edit if needed.'
                : 'Filled using offline voice matching (Demonstration Mode). Check below and edit if needed.'}
            </p>
          </div>
        )}
      </div>

      {/* Minimal Registration Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 space-y-6">
        {/* Language selector */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#0B1F3A]">{copy.langLabel}</label>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`py-3 px-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer min-h-[48px] ${
                  language === opt.code
                    ? 'bg-blue-800 text-white border-blue-800'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div className="space-y-2">
          <label htmlFor="worker-name" className="block text-sm font-semibold text-[#0B1F3A]">
            {copy.nameLabel} *
          </label>
          <div className="flex items-center gap-2">
            <input
              id="worker-name"
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder={copy.namePlaceholder}
              className="flex-1 min-w-0 min-h-[48px] px-4 rounded-xl border border-slate-300 text-base focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none"
            />
            <VoiceMicButton
              language={language}
              size="icon"
              onTranscript={(text) => setCandidateName(text)}
            />
          </div>
        </div>

        {/* Occupation + Quick Tap Chips */}
        <div className="space-y-2.5">
          <label htmlFor="worker-occupation" className="block text-sm font-semibold text-[#0B1F3A]">
            {copy.occLabel} *
          </label>
          <div className="flex items-center gap-2">
            <input
              id="worker-occupation"
              list="skillpro-occupations"
              type="text"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="Choose, tap, or type your job"
              className="flex-1 min-w-0 min-h-[48px] px-4 rounded-xl border border-slate-300 text-base focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none"
            />
            <datalist id="skillpro-occupations">
              {allOccupations.map((occ) => (
                <option key={occ} value={occ} />
              ))}
            </datalist>
            <VoiceMicButton
              language={language}
              size="icon"
              onTranscript={(text) => handleVoiceAutoFill(text)}
            />
          </div>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {QUICK_TRADES.map((t) => {
              const active = occupation.toLowerCase() === t.toLowerCase();
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setOccupation(t)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-500">
            Not listed? Type or say your job in your own words.
          </p>
        </div>

        {/* Years & Optional Age Group */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="worker-years" className="block text-sm font-semibold text-[#0B1F3A]">
              {copy.yearsLabel} *
            </label>
            <input
              id="worker-years"
              type="number"
              min={0}
              max={60}
              value={yearsExperience}
              onChange={(e) => setYearsExperience(Number(e.target.value))}
              className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 text-base tabular-nums focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="worker-age" className="block text-sm font-semibold text-[#0B1F3A]">
              {copy.ageLabel}
            </label>
            <select
              id="worker-age"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 text-base bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none"
            >
              <option value="">Skip if you prefer</option>
              {AGE_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Collapsible Optional Contact/Location */}
        <div className="border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setShowOptional((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            {showOptional ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            <span>{showOptional ? 'Hide optional details' : 'Add phone or district (optional)'}</span>
          </button>

          {showOptional && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="space-y-1.5">
                <label htmlFor="worker-phone" className="block text-xs font-semibold text-slate-700">
                  Mobile Number
                </label>
                <input
                  id="worker-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="worker-district" className="block text-xs font-semibold text-slate-700">
                  Village / City / District
                </label>
                <input
                  id="worker-district"
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Guntur, Jaipur, Pune"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            {isOffline
              ? 'Offline right now — saved safely on your device and synced later.'
              : 'Your details are saved securely for human assessor review.'}
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:bg-slate-400 rounded-xl transition-colors cursor-pointer min-h-[52px] w-full sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Saving…</span>
              </>
            ) : (
              <>
                <span>{copy.continueBtn}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
