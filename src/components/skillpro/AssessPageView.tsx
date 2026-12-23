import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Loader2, Plus, Sparkles, Volume2 } from 'lucide-react';
import { UI_COPY, findStandardForOccupation } from '../../data/skillproCatalog';
import { speakAloud } from '../../hooks/useVoiceInput';
import { fetchFollowUpQuestionsApi } from '../../lib/skillproApi';
import type { QaResponse, QualificationStandard, WorkerLanguage, WorkerRecord } from '../../types/rpl';
import { OccupationIcon } from './OccupationIcon';
import { VoiceMicButton } from './VoiceMicButton';

interface AssessPageViewProps {
  language: WorkerLanguage;
  worker: WorkerRecord;
  standards: QualificationStandard[];
  onSaveDraft: (updated: WorkerRecord) => Promise<WorkerRecord | void> | void;
  onContinueToEvidence: (updated: WorkerRecord) => Promise<void> | void;
}

export function AssessPageView({
  language,
  worker,
  standards,
  onSaveDraft,
  onContinueToEvidence,
}: AssessPageViewProps) {
  const copy = UI_COPY[language] || UI_COPY.en;
  const standard = useMemo(
    () => findStandardForOccupation(worker.occupation, standards),
    [worker.occupation, standards]
  );

  const [workSummary, setWorkSummary] = useState(worker.workSummary || '');
  const [selectedTasks, setSelectedTasks] = useState<string[]>(worker.selectedTasks || []);
  const [customTask, setCustomTask] = useState('');
  const [selectedTools, setSelectedTools] = useState<string[]>(worker.selectedTools || []);
  const [safetyPractices, setSafetyPractices] = useState<string[]>(worker.safetyPractices || []);
  const [questions, setQuestions] = useState<string[]>(
    standard.sampleQuestions[language] || standard.sampleQuestions.en
  );
  const [answers, setAnswers] = useState<Record<number, string>>(() => {
    const map: Record<number, string> = {};
    (worker.qaResponses || []).forEach((qa, idx) => {
      map[idx] = qa.answer;
    });
    return map;
  });
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Sync form state whenever the active worker changes
  useEffect(() => {
    setWorkSummary(worker.workSummary || '');
    setSelectedTasks(worker.selectedTasks || []);
    setSelectedTools(worker.selectedTools || []);
    setSafetyPractices(worker.safetyPractices || []);
    const map: Record<number, string> = {};
    (worker.qaResponses || []).forEach((qa, idx) => {
      map[idx] = qa.answer;
    });
    setAnswers(map);
    setSavedNotice(null);
  }, [worker.id]);

  useEffect(() => {
    const nextQuestions = standard.sampleQuestions[language] || standard.sampleQuestions.en;
    setQuestions((prev) =>
      prev.length === nextQuestions.length && prev.every((q, i) => q === nextQuestions[i])
        ? prev
        : nextQuestions
    );
  }, [worker.occupation, language, standard.code]);

  const toggleItem = (list: string[], setter: (next: string[]) => void, item: string) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleAddCustomTask = () => {
    const trimmed = customTask.trim();
    if (!trimmed) return;
    if (!selectedTasks.includes(trimmed)) {
      setSelectedTasks((prev) => [...prev, trimmed]);
    }
    setCustomTask('');
  };

  const handleLoadSmartQuestions = async () => {
    setLoadingQuestions(true);
    try {
      const res = await fetchFollowUpQuestionsApi({
        occupation: worker.occupation,
        yearsExperience: worker.yearsExperience,
        workSummary,
        language,
      });
      setQuestions(res.questions);
    } catch {
      // keep existing simple questions
    } finally {
      setLoadingQuestions(false);
    }
  };

  const buildUpdatedWorker = (): WorkerRecord => {
    const qaResponses: QaResponse[] = questions
      .map((question, idx) => ({
        question,
        answer: (answers[idx] || '').trim(),
      }))
      .filter((q) => q.answer.length > 0);

    return {
      ...worker,
      workSummary: workSummary.trim(),
      voiceTranscript: worker.voiceTranscript || workSummary.trim(),
      selectedTasks,
      selectedTools,
      safetyPractices,
      qaResponses,
      updatedAt: new Date().toISOString(),
    };
  };

  const handleSaveDraftClick = async () => {
    setSaving(true);
    setSavedNotice(null);
    try {
      await onSaveDraft(buildUpdatedWorker());
      setSavedNotice('Draft saved successfully.');
    } finally {
      setSaving(false);
    }
  };

  const handleContinueClick = async () => {
    setSaving(true);
    try {
      await onContinueToEvidence(buildUpdatedWorker());
    } finally {
      setSaving(false);
    }
  };

  const extraSelectedTasks = selectedTasks.filter((t) => !standard.commonTasks.includes(t));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
            <OccupationIcon occupation={worker.occupation} className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] truncate">
              Minimal-Input Assessment
            </h1>
            <p className="text-sm text-slate-600">
              {worker.candidateName} · {worker.occupation} · {worker.yearsExperience} year(s)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => speakAloud(copy.tellWorkQuestion, language)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer shrink-0"
        >
          <Volume2 className="w-4 h-4 text-blue-700" aria-hidden="true" />
          <span>Listen</span>
        </button>
      </div>

      {/* Step 1: Speak or Type */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            {copy.tellWorkQuestion}
          </h2>
          <VoiceMicButton
            language={language}
            label="Speak Answer"
            onTranscript={(text) => setWorkSummary((prev) => (prev ? `${prev} ${text}` : text))}
          />
        </div>
        <textarea
          rows={3}
          value={workSummary}
          onChange={(e) => setWorkSummary(e.target.value)}
          placeholder={
            worker.occupation === 'Tailor'
              ? 'Example: I can stitch shirts, pants, and blouses. I take measurements myself.'
              : worker.occupation === 'Farmer'
                ? 'Example: I grow vegetables and rice, manage drip irrigation, and spray safely.'
                : 'Example: I can install fans, fix switches, and repair home wiring.'
          }
          className="w-full p-4 rounded-xl border border-slate-300 text-base focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
        />
      </section>

      {/* Step 2: Quick Tap Cards + Add Own Skill */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Tap the things you already know how to do
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">No need to type — just tap, or add your own skill.</p>
          </div>
          <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg tabular-nums">
            {selectedTasks.length} selected
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {standard.commonTasks.map((task) => {
            const active = selectedTasks.includes(task);
            return (
              <button
                key={task}
                type="button"
                onClick={() => toggleItem(selectedTasks, setSelectedTasks, task)}
                className={`p-3.5 rounded-xl border text-left text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer min-h-[48px] ${
                  active
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                    active ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                </span>
                <span>{task}</span>
              </button>
            );
          })}
        </div>

        {/* Custom tasks added by worker */}
        {extraSelectedTasks.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {extraSelectedTasks.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => toggleItem(selectedTasks, setSelectedTasks, t)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-900 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t}</span>
                <span className="text-emerald-700 ml-1">×</span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customTask}
            onChange={(e) => setCustomTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustomTask();
              }
            }}
            placeholder="Add another skill in your own words…"
            className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
          />
          <button
            type="button"
            onClick={handleAddCustomTask}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-xl cursor-pointer min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Skill</span>
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h3 className="text-sm font-semibold text-[#0B1F3A]">Tools you use</h3>
          <div className="flex flex-wrap gap-2">
            {standard.commonTools.map((tool) => {
              const active = selectedTools.includes(tool);
              return (
                <button
                  key={tool}
                  type="button"
                  onClick={() => toggleItem(selectedTools, setSelectedTools, tool)}
                  className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer min-h-[40px] ${
                    active
                      ? 'bg-blue-800 border-blue-800 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tool}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h3 className="text-sm font-semibold text-[#0B1F3A]">Safety habits you follow</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {standard.safetyChecks.map((check) => {
              const active = safetyPractices.includes(check);
              return (
                <button
                  key={check}
                  type="button"
                  onClick={() => toggleItem(safetyPractices, setSafetyPractices, check)}
                  className={`p-3 rounded-xl border text-left text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer min-h-[44px] ${
                    active
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                      active ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  </span>
                  <span>{check}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Step 3: Short Follow-Up Questions */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              A few quick questions (optional)
            </h2>
            <p className="text-sm text-slate-500">Tap the mic to answer each question out loud.</p>
          </div>
          <button
            type="button"
            onClick={handleLoadSmartQuestions}
            disabled={loadingQuestions}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer transition-colors"
          >
            {loadingQuestions ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Ask AI for fresh questions</span>
          </button>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div key={`${idx}-${q}`} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-[#0B1F3A]">{q}</p>
                <button
                  type="button"
                  onClick={() => speakAloud(q, language)}
                  className="p-1.5 text-slate-500 hover:text-blue-800 rounded-md cursor-pointer shrink-0"
                  aria-label="Read question aloud"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={answers[idx] || ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [idx]: e.target.value }))}
                  placeholder="Speak or type a short answer…"
                  className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-lg bg-white border border-slate-300 text-sm focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none"
                />
                <VoiceMicButton
                  language={language}
                  size="icon"
                  onTranscript={(text) =>
                    setAnswers((prev) => ({ ...prev, [idx]: prev[idx] ? `${prev[idx]} ${text}` : text }))
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {savedNotice && (
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <button
          type="button"
          disabled={saving}
          onClick={handleSaveDraftClick}
          className="px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-xl cursor-pointer min-h-[48px]"
        >
          {saving ? 'Saving…' : 'Save Draft'}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleContinueClick}
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:bg-slate-400 rounded-xl cursor-pointer min-h-[52px]"
        >
          <span>Next: Add Proof (Optional)</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
