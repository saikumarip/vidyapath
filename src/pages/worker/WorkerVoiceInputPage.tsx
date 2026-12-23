import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { LANGUAGE_OPTIONS } from '../../data/skillproCatalog';
import { voiceExtractApi } from '../../lib/skillproApi';
import { VoiceMicButton } from '../../components/skillpro/VoiceMicButton';
import { speakAloud } from '../../hooks/useVoiceInput';
import type { WorkerLanguage } from '../../types/rpl';

const SAMPLE_PHRASES: Record<WorkerLanguage, { label: string; text: string }[]> = {
  en: [
    { label: 'Tailor (5 yrs)', text: 'I have been doing tailoring work for five years. I stitch shirts, blouses, and alter clothes.' },
    { label: 'Electrician (3 yrs)', text: 'I am an electrician with 3 years experience installing fans, switches, and home wiring.' },
    { label: 'Farmer (8 yrs)', text: 'I have been farming paddy and vegetables for 8 years using drip irrigation.' },
  ],
  te: [
    { label: 'టైలర్ (5 సం.)', text: 'నేను ఐదు సంవత్సరాలుగా టైలరింగ్ పని చేస్తున్నాను. చొక్కాలు మరియు బ్లౌజులు కుట్టగలను.' },
    { label: 'ఎలక్ట్రీషియన్ (3 సం.)', text: 'నేను 3 సంవత్సరాలుగా ఫ్యాన్లు, స్విచ్‌లు మరియు వైరింగ్ పని చేస్తున్నాను.' },
    { label: 'రైతు (8 సం.)', text: 'నేను 8 సంవత్సరాలుగా వరి మరియు కూరగాయలు పండిస్తున్నాను.' },
  ],
  hi: [
    { label: 'दर्जी (5 साल)', text: 'मैं पाँच साल से सिलाई का काम कर रहा हूँ। शर्ट और ब्लाउज़ सिल सकता हूँ।' },
    { label: 'इलेक्ट्रिशियन (3 साल)', text: 'मैं 3 साल से बिजली का काम कर रहा हूँ। पंखे और स्विच बोर्ड लगाता हूँ।' },
    { label: 'किसान (8 साल)', text: 'मैं 8 साल से धान और सब्ज़ियों की खेती कर रहा हूँ।' },
  ],
};

export function WorkerVoiceInputPage() {
  const navigate = useNavigate();
  const { language, setLanguage, activeWorker, persistWorker } = useSkillPro();

  const [transcript, setTranscript] = useState(activeWorker.voiceTranscript || activeWorker.workSummary || '');
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    mode: 'live_ai' | 'demo_fallback';
    notice?: string;
    occupation: string;
    category: 'technical' | 'non_technical';
    yearsExperience: number;
    skillsDetected: string[];
    simpleReply: string;
  } | null>(null);

  useEffect(() => {
    setTranscript(activeWorker.voiceTranscript || activeWorker.workSummary || '');
    setResult(null);
    setError(null);
  }, [activeWorker.id]);

  const handleAnalyzeVoice = async (textOverride?: string) => {
    const clean = (textOverride ?? transcript).trim();
    if (!clean) {
      setError('Please tap the microphone and speak or type a short sentence first.');
      return;
    }
    setExtracting(true);
    setError(null);
    try {
      const data = await voiceExtractApi(clean, language);
      setResult(data);
      speakAloud(data.simpleReply, language);
    } catch (err: any) {
      setError(err?.message || 'Unable to process your voice note right now.');
    } finally {
      setExtracting(false);
    }
  };

  const applyAndGo = async (target: string) => {
    setSaving(true);
    try {
      await persistWorker({
        ...activeWorker,
        occupation: result?.occupation || activeWorker.occupation,
        category: result?.category || activeWorker.category,
        yearsExperience: result?.yearsExperience || activeWorker.yearsExperience,
        language,
        voiceTranscript: transcript.trim(),
        workSummary: transcript.trim(),
        selectedTasks: result
          ? Array.from(new Set([...activeWorker.selectedTasks, ...result.skillsDetected]))
          : activeWorker.selectedTasks,
        updatedAt: new Date().toISOString(),
      });
      navigate(target);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Voice-First Experience Input</h2>
          <p className="text-sm text-slate-600 mt-1">
            Speak naturally in English, Telugu, or Hindi for {activeWorker.candidateName}. No lengthy typing required.
          </p>
        </div>
      </div>

      {/* Speaking language selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Choose speaking language</p>
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => setLanguage(opt.code)}
              className={`py-2.5 rounded-xl text-sm font-semibold border cursor-pointer transition-colors ${
                language === opt.code
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50'
              }`}
            >
              {opt.nativeLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 space-y-6">
        <div className="flex flex-col items-center justify-center gap-4 py-6 px-4 bg-[#F5F9FF] rounded-2xl border border-blue-100 text-center">
          <VoiceMicButton
            language={language}
            size="lg"
            label="Tap to Speak"
            onTranscript={(text) => setTranscript((prev) => (prev ? `${prev} ${text}` : text))}
          />
          <p className="text-xs text-slate-600">Or tap a quick sample phrase to test:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {SAMPLE_PHRASES[language].map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setTranscript(sample.text);
                  setError(null);
                }}
                className="px-3 py-1.5 text-xs font-semibold text-blue-800 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="voice-box" className="block text-sm font-semibold text-[#0B1F3A]">
              What you said (edit anytime)
            </label>
            <div className="flex items-center gap-2">
              {transcript.trim() && (
                <>
                  <button
                    type="button"
                    onClick={() => speakAloud(transcript, language)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Listen back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTranscript('');
                      setResult(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Clear
                  </button>
                </>
              )}
            </div>
          </div>
          <textarea
            id="voice-box"
            rows={4}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Example: I have been working as an electrician for 4 years installing fans and switches…"
            className="w-full p-4 rounded-xl border border-slate-300 text-base focus:border-blue-700 outline-none resize-none"
          />
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleAnalyzeVoice()}
            disabled={extracting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-400 rounded-xl cursor-pointer flex-1 sm:flex-none min-h-[50px]"
          >
            {extracting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            <span>{extracting ? 'Understanding voice…' : 'Extract Skills from Voice'}</span>
          </button>

          {transcript.trim() && !result && (
            <button
              type="button"
              disabled={saving}
              onClick={() => applyAndGo('/worker/assessment')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
            >
              <ClipboardList className="w-4 h-4" />
              <span>Save Note & Open Form</span>
            </button>
          )}
        </div>
      </div>

      {result && (
        <div className="bg-white border border-emerald-200 rounded-2xl p-6 space-y-4">
          {result.mode === 'demo_fallback' && result.notice && (
            <div className="flex items-start gap-2 text-xs text-amber-900 bg-amber-50 border border-amber-200 p-3 rounded-xl">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{result.notice}</span>
            </div>
          )}

          <div className="space-y-1">
            <p className="text-xs font-semibold text-emerald-700">
              {result.mode === 'live_ai' ? 'Extracted via live Gemini AI' : 'Extracted via offline matching (Demo Mode)'}
            </p>
            <p className="text-lg font-medium text-[#0B1F3A]">{result.simpleReply}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-2">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">Detected Trade</p>
              <p className="font-bold text-[#0B1F3A]">{result.occupation}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">Category</p>
              <p className="font-bold text-[#0B1F3A]">
                {result.category === 'technical' ? 'Technical' : 'Non-Technical'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">Experience</p>
              <p className="font-bold text-[#0B1F3A]">{result.yearsExperience} year(s)</p>
            </div>
          </div>

          {result.skillsDetected.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-600">Skills detected:</p>
              <div className="flex flex-wrap gap-2">
                {result.skillsDetected.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => applyAndGo('/worker/evidence')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl cursor-pointer"
            >
              <span>Save & Upload Evidence</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => applyAndGo('/worker/assessment')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              <span>Save & Check Assessment Form</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
