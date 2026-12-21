import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { MULTI_BOARD_QUIZZES } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { BoardCode, PageKey, QuizItem } from '../types/portal';

interface QuizzesViewProps {
  initialQuery?: string;
  onNavigate: (page: PageKey, queryPreset?: string) => void;
}

export const QuizzesView: React.FC<QuizzesViewProps> = ({
  initialQuery = '',
  onNavigate,
}) => {
  const { firebaseUser, dashboardData, isBookmarked, toggleBookmark, logQuizAttempt } = useAuth();
  const { showToast } = useToast();

  const [customQuizzes, setCustomQuizzes] = useState<QuizItem[]>([]);
  const [generatedQuizzes, setGeneratedQuizzes] = useState<QuizItem[]>([]);

  const [boardFilter, setBoardFilter] = useState<'ALL' | BoardCode | 'EAPCET'>(
    ['AP_BOARD', 'CBSE', 'ICSE', 'ISC', 'EAPCET'].includes(initialQuery)
      ? (initialQuery as BoardCode | 'EAPCET')
      : 'ALL'
  );
  const [classFilter, setClassFilter] = useState<string>('All');
  const [streamFilter, setStreamFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [search, setSearch] = useState<string>(
    ['AP_BOARD', 'CBSE', 'ICSE', 'ISC', 'EAPCET'].includes(initialQuery) ? '' : initialQuery
  );

  // Active Quiz Runner State
  const [activeQuiz, setActiveQuiz] = useState<QuizItem | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [timedMode, setTimedMode] = useState<boolean>(true);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [attemptSaved, setAttemptSaved] = useState<boolean>(false);
  const [aiFallbackNote, setAiFallbackNote] = useState<string | null>(null);
  const [lastAiPayload, setLastAiPayload] = useState<Record<string, any> | null>(null);

  // AI Quiz Generator Modal State
  const [showAiGenerator, setShowAiGenerator] = useState<boolean>(false);
  const [aiBoard, setAiBoard] = useState<BoardCode | 'EAPCET'>('CBSE');
  const [aiExamName, setAiExamName] = useState<'AP EAPCET' | 'TG EAPCET'>('AP EAPCET');
  const [aiClass, setAiClass] = useState<'10th' | '11th' | '12th' | 'Diploma' | 'Entrance'>('10th');
  const [aiStream, setAiStream] = useState<string>('Science');
  const [aiSubject, setAiSubject] = useState<string>('Mathematics');
  const [aiChapter, setAiChapter] = useState<string>('Quadratic Equations & Trigonometry');
  const [aiDifficulty, setAiDifficulty] = useState<
    'Easy' | 'Medium' | 'Hard' | 'Foundation' | 'Standard' | 'Board-Challenge'
  >('Standard');
  const [aiCount, setAiCount] = useState<number>(5);
  const [generatingAi, setGeneratingAi] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    fetch('/api/quizzes')
      .then((res) => (res.ok ? res.json() : { quizzes: [] }))
      .then((data) => {
        if (!active || !Array.isArray(data.quizzes)) return;
        setCustomQuizzes(data.quizzes.filter((q: QuizItem) => q.isCustomUploaded));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allQuizzes = useMemo(
    () => [...generatedQuizzes, ...customQuizzes, ...MULTI_BOARD_QUIZZES],
    [generatedQuizzes, customQuizzes]
  );

  const filteredQuizzes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allQuizzes.filter((quiz) => {
      if (boardFilter !== 'ALL' && quiz.boardCode !== boardFilter) return false;
      if (classFilter !== 'All' && quiz.classLevel !== classFilter) return false;
      if (
        streamFilter !== 'All' &&
        !quiz.streamName.toLowerCase().includes(streamFilter.toLowerCase())
      ) {
        return false;
      }
      if (difficultyFilter !== 'All' && quiz.difficulty !== difficultyFilter) return false;
      if (q) {
        const hay = [
          quiz.title,
          quiz.boardName,
          quiz.subjectName,
          quiz.chapterName,
          quiz.streamName,
          quiz.description,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allQuizzes, boardFilter, classFilter, streamFilter, difficultyFilter, search]);

  useEffect(() => {
    if (!activeQuiz || !timedMode || submitted) return;
    if (secondsLeft <= 0) {
      setSubmitted(true);
      showToast('Time is up! Your quiz has been submitted automatically.', { variant: 'info' });
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeQuiz, timedMode, submitted, secondsLeft, showToast]);

  const startQuiz = (quiz: QuizItem, useTimer = true, fallbackNotice: string | null = null) => {
    setActiveQuiz(quiz);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setTimedMode(useTimer);
    setSecondsLeft(quiz.durationMinutes * 60);
    setSubmitted(false);
    setAttemptSaved(false);
    setAiFallbackNote(fallbackNotice);
  };

  const scoreSummary = useMemo(() => {
    if (!activeQuiz) return { correct: 0, answered: 0, total: 0, accuracy: 0 };
    let correct = 0;
    let answered = 0;
    activeQuiz.questions.forEach((q) => {
      const chosen = selectedAnswers[q.qNumber];
      if (chosen !== undefined) {
        answered += 1;
        if (chosen === q.answer) correct += 1;
      }
    });
    const total = activeQuiz.questions.length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { correct, answered, total, accuracy };
  }, [activeQuiz, selectedAnswers]);

  const handleFinishQuiz = async () => {
    if (!activeQuiz) return;
    setSubmitted(true);
    if (firebaseUser && !attemptSaved) {
      setAttemptSaved(true);
      await logQuizAttempt({
        quizId: activeQuiz.id,
        quizTitle: activeQuiz.title,
        boardCode: activeQuiz.boardCode,
        classLevel: activeQuiz.classLevel,
        subjectName: activeQuiz.subjectName,
        score: scoreSummary.correct,
        totalQuestions: scoreSummary.total,
        accuracyPercent: scoreSummary.accuracy,
        sourceType: activeQuiz.sourceType,
      });
      showToast(
        `Scored ${scoreSummary.correct}/${scoreSummary.total} (${scoreSummary.accuracy}%) — saved to your Student Dashboard!`,
        { variant: 'success' }
      );
    }
  };

  const runQuizGeneration = async (payload: Record<string, any>) => {
    setGeneratingAi(true);
    try {
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.quiz) {
        throw new Error(data.error || 'Could not generate AI practice quiz.');
      }
      setLastAiPayload(payload);
      setGeneratedQuizzes((prev) => [data.quiz, ...prev]);
      setShowAiGenerator(false);
      const notice = data.fallbackUsed
        ? data.fallbackReason || 'Live AI service temporarily busy — loaded verified Backup Question Bank.'
        : null;
      startQuiz(data.quiz, true, notice);
      showToast(
        data.fallbackUsed
          ? 'Loaded Backup Question Bank quiz (live AI was temporarily unavailable).'
          : 'AI-Generated Practice Quiz is ready!',
        { variant: data.fallbackUsed ? 'info' : 'success' }
      );
    } catch (err: any) {
      showToast(err.message || 'Unable to generate quiz right now.', { variant: 'error' });
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleGenerateAiQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      boardCode: aiBoard,
      examName: aiBoard === 'EAPCET' ? aiExamName : undefined,
      classLevel: aiClass,
      streamName: aiStream,
      subjectName: aiSubject,
      chapterName: aiChapter,
      difficulty: aiDifficulty,
      questionCount: aiCount,
    };
    await runQuizGeneration(payload);
  };

  const handleRetryLiveAi = async () => {
    const payload = lastAiPayload || {
      boardCode: activeQuiz?.boardCode || aiBoard,
      classLevel: activeQuiz?.classLevel || aiClass,
      streamName: activeQuiz?.streamName || aiStream,
      subjectName: activeQuiz?.subjectName || aiSubject,
      chapterName: activeQuiz?.chapterName || aiChapter,
      difficulty: activeQuiz?.difficulty || aiDifficulty,
      questionCount: activeQuiz?.questions.length || aiCount,
    };
    await runQuizGeneration({ ...payload, requireLiveAi: true });
  };

  const handleSaveQuiz = async (quiz: QuizItem) => {
    if (!firebaseUser) {
      showToast('Sign in to bookmark quizzes to your dashboard.', {
        variant: 'info',
        actionLabel: 'Student Login',
        onAction: () => onNavigate('auth'),
      });
      return;
    }
    const saved = await toggleBookmark({
      itemType: 'quiz',
      itemId: quiz.id,
      title: quiz.title,
      subtitle: `${quiz.boardName} · Class ${quiz.classLevel} · ${quiz.subjectName}`,
    });
    showToast(saved ? 'Quiz saved to your dashboard.' : 'Quiz removed from saved items.', {
      variant: 'success',
    });
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (activeQuiz) {
    const currentQ = activeQuiz.questions[currentIdx];
    const chosenOpt = currentQ ? selectedAnswers[currentQ.qNumber] : undefined;

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All Board Quizzes</span>
            </button>
            <h1 className="font-display text-2xl font-bold text-slate-900">{activeQuiz.title}</h1>
            <p className="text-xs font-medium text-emerald-700">
              {activeQuiz.boardName} · Class {activeQuiz.classLevel} · {activeQuiz.subjectName} ·{' '}
              <span className="text-sky-800">{activeQuiz.sourceType}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {timedMode && !submitted && (
              <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-white font-mono text-xs tabular-nums">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>
            )}
            <div className="px-3 py-2 rounded-lg bg-slate-100 border border-slate-200 font-mono text-xs text-slate-800 tabular-nums">
              {scoreSummary.answered}/{scoreSummary.total} Answered
            </div>
            {!submitted ? (
              <button
                type="button"
                onClick={handleFinishQuiz}
                className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
              >
                Submit Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startQuiz(activeQuiz, timedMode)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Quiz</span>
              </button>
            )}
          </div>
        </div>

        {/* Explicit Source Distinction Notice */}
        <div
          className={`px-4 py-2.5 rounded-lg border text-xs flex flex-wrap items-center justify-between gap-3 ${
            activeQuiz.sourceType === 'Backup Question Bank'
              ? 'bg-amber-50 border-amber-200 text-amber-950'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          {activeQuiz.sourceType === 'AI-Generated Practice' ? (
            <span>
              <strong>AI-Generated Practice Quiz:</strong> Original syllabus-aligned practice questions generated by VidyaPath AI — not an official past board paper.
            </span>
          ) : activeQuiz.sourceType === 'Backup Question Bank' ? (
            <>
              <span>
                <strong>Backup Question Bank Mode:</strong>{' '}
                {aiFallbackNote ||
                  'Live AI service returned an upstream busy/unavailable status, so verified practice questions were loaded without interrupting your session.'}
              </span>
              <button
                type="button"
                disabled={generatingAi}
                onClick={handleRetryLiveAi}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-amber-900 text-white font-semibold hover:bg-amber-950 cursor-pointer shrink-0 disabled:opacity-60"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{generatingAi ? 'Retrying...' : 'Retry Live AI'}</span>
              </button>
            </>
          ) : (
            <span>
              <strong>Board-Pattern Practice Quiz:</strong> Curated objective questions modeled on {activeQuiz.boardName} Class {activeQuiz.classLevel} syllabus &amp; competency blueprints.
            </span>
          )}
        </div>

        {/* Completed Score Summary Banner */}
        {submitted && (
          <section className="bg-white border border-emerald-300 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-emerald-700">Quiz Result Summary</p>
              <h2 className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                Score: {scoreSummary.correct} / {scoreSummary.total} ({scoreSummary.accuracy}%)
              </h2>
              <p className="text-xs text-slate-600">
                Review every question and step-by-step explanation below.
                {!firebaseUser && ' Sign in with Google to save quiz scores to your Student Dashboard.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    'ai-assistant',
                    `Explain the key concepts tested in ${activeQuiz.boardName} Class ${activeQuiz.classLevel} ${activeQuiz.subjectName} (${activeQuiz.chapterName})`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sky-300 bg-sky-50 text-xs font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI to Review Weak Topics</span>
              </button>
            </div>
          </section>
        )}

        {/* Question Palette Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          {activeQuiz.questions.map((q, idx) => {
            const ans = selectedAnswers[q.qNumber];
            const isCurr = idx === currentIdx;
            const isRight = submitted && ans === q.answer;
            const isWrong = submitted && ans !== undefined && ans !== q.answer;
            let cls = 'bg-white border-slate-300 text-slate-700';
            if (submitted) {
              cls = isRight
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : isWrong
                  ? 'bg-red-600 border-red-600 text-white'
                  : 'bg-slate-100 border-slate-300 text-slate-700';
            } else if (isCurr) {
              cls = 'bg-sky-700 border-sky-700 text-white';
            } else if (ans !== undefined) {
              cls = 'bg-emerald-50 border-emerald-400 text-emerald-900';
            }

            return (
              <button
                key={q.qNumber}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-9 h-9 rounded-lg border font-mono text-xs font-semibold cursor-pointer transition-colors ${cls}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Active Question Card */}
        {currentQ && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-sky-800">
                Question {currentIdx + 1} of {activeQuiz.questions.length}
                {currentQ.topic ? ` · ${currentQ.topic}` : ''}
              </span>
              {(chosenOpt !== undefined || submitted) && (
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    chosenOpt === currentQ.answer ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {chosenOpt === currentQ.answer ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Correct</span>
                    </>
                  ) : chosenOpt ? (
                    <>
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-red-700">Check Explanation</span>
                    </>
                  ) : (
                    <span>Unanswered</span>
                  )}
                </span>
              )}
            </div>

            <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
              {currentQ.question}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt, oIdx) => {
                const isSelected = chosenOpt === opt;
                const isCorrect = opt === currentQ.answer;
                const showReveal = chosenOpt !== undefined || submitted;

                let btnCls = 'bg-white border-slate-200 text-slate-800 hover:border-sky-400';
                if (showReveal && isCorrect) {
                  btnCls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                } else if (showReveal && isSelected && !isCorrect) {
                  btnCls = 'bg-red-50 border-red-400 text-red-900';
                } else if (isSelected) {
                  btnCls = 'bg-sky-50 border-sky-600 text-sky-950 font-semibold';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted || chosenOpt !== undefined}
                    onClick={() =>
                      setSelectedAnswers((prev) => ({
                        ...prev,
                        [currentQ.qNumber]: opt,
                      }))
                    }
                    className={`text-left p-4 rounded-xl border text-sm transition-colors cursor-pointer disabled:cursor-default ${btnCls}`}
                  >
                    <span className="font-mono font-semibold mr-2">
                      {String.fromCharCode(65 + oIdx)}.
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {(chosenOpt !== undefined || submitted) && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm space-y-1.5">
                <p className="font-semibold text-emerald-800">
                  Correct Answer: {currentQ.answer}
                </p>
                <p className="text-slate-700 leading-relaxed">{currentQ.explanation}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {currentIdx < activeQuiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(activeQuiz.questions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                !submitted && (
                  <button
                    type="button"
                    onClick={handleFinishQuiz}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>Finish &amp; Score Quiz</span>
                  </button>
                )
              )}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-7">
        <div className="max-w-3xl space-y-2">
          <p className="text-sm font-medium text-emerald-700">
            Interactive Assessment &amp; Practice Arena
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Multi-Board Quizzes (AP State Board, CBSE, ICSE &amp; ISC)
          </h1>
          <p className="text-slate-600 text-base">
            Practice Class 10, 11, 12, and POLYCET objective quizzes with timed scoring, instant
            explanations, and on-demand AI practice quiz generation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowAiGenerator(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Custom AI Quiz</span>
          </button>
        </div>
      </header>

      {/* Filters & Search */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'ALL', label: 'All Boards' },
                { id: 'CBSE', label: 'CBSE' },
                { id: 'ICSE', label: 'ICSE' },
                { id: 'ISC', label: 'ISC' },
                { id: 'AP_BOARD', label: 'AP State Board' },
                { id: 'EAPCET', label: 'AP & TG EAPCET' },
              ] as { id: 'ALL' | BoardCode | 'EAPCET'; label: string }[]
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBoardFilter(b.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  boardFilter === b.id
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Physics, Accountancy, EAPCET..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-sky-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
          <select
            aria-label="Filter quizzes by class"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
          >
            <option value="All">All Classes</option>
            <option value="10th">Class 10</option>
            <option value="11th">Class 11</option>
            <option value="12th">Class 12</option>
            <option value="Diploma">AP POLYCET / Diploma</option>
            <option value="Entrance">Entrance (AP/TG EAPCET)</option>
          </select>

          <select
            aria-label="Filter quizzes by stream"
            value={streamFilter}
            onChange={(e) => setStreamFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
          >
            <option value="All">All Streams</option>
            <option value="General">General</option>
            <option value="Science">Science</option>
            <option value="Commerce">Commerce</option>
            <option value="Humanities">Humanities</option>
            <option value="MPC">MPC</option>
            <option value="BiPC">BiPC</option>
            <option value="Engineering">Engineering (MPC)</option>
            <option value="Agriculture">Agriculture &amp; Pharmacy (BiPC)</option>
            <option value="POLYCET">POLYCET</option>
          </select>

          <select
            aria-label="Filter quizzes by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
          >
            <option value="All">All Difficulties</option>
            <option value="Foundation">Foundation</option>
            <option value="Standard">Standard</option>
            <option value="Board-Challenge">Board-Challenge</option>
          </select>

          <span className="ml-auto text-xs text-slate-500 tabular-nums">
            Showing {filteredQuizzes.length} quizzes
          </span>
        </div>
      </section>

      {/* Quiz Grid */}
      {filteredQuizzes.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">No quizzes match your current filters</p>
          <button
            type="button"
            onClick={() => {
              setBoardFilter('ALL');
              setClassFilter('All');
              setStreamFilter('All');
              setDifficultyFilter('All');
              setSearch('');
            }}
            className="px-4 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => {
            const saved = isBookmarked('quiz', quiz.id);
            return (
              <article
                key={quiz.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-emerald-700">
                      {quiz.boardName} · Class {quiz.classLevel}
                    </span>
                    <span className="font-mono text-slate-500">{quiz.difficulty}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                    {quiz.title}
                  </h2>
                  <p className="text-xs font-medium text-sky-800">
                    {quiz.subjectName} · {quiz.streamName}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{quiz.description}</p>
                  <p className="text-[11px] text-slate-500">
                    {quiz.sourceType} · {quiz.chapterName}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {quiz.questions.length} Qs · {quiz.durationMinutes} min
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveQuiz(quiz)}
                      aria-label={saved ? 'Remove saved quiz' : 'Save quiz'}
                      className={`p-2 rounded-lg border cursor-pointer ${
                        saved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => startQuiz(quiz, true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Start Quiz</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Recent Quiz History (if signed in) */}
      {dashboardData?.quizAttempts && dashboardData.quizAttempts.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Your Recent Quiz Attempts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {dashboardData.quizAttempts.slice(0, 6).map((att) => (
              <div
                key={att.id}
                className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1"
              >
                <p className="font-semibold text-slate-900 truncate">{att.quizTitle}</p>
                <p className="text-slate-600">
                  {att.boardCode} · Class {att.classLevel} · {att.subjectName}
                </p>
                <p className="font-mono font-semibold text-emerald-700 tabular-nums">
                  Score: {att.score}/{att.totalQuestions} ({att.accuracyPercent}%)
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* AI Quiz Generator Modal */}
      {showAiGenerator && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleGenerateAiQuiz}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  AI-Generated Practice Quiz Builder
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Create Custom Board Practice Quiz
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAiGenerator(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Board / Exam</label>
                <select
                  value={aiBoard}
                  onChange={(e) => {
                    const next = e.target.value as BoardCode | 'EAPCET';
                    setAiBoard(next);
                    if (next === 'EAPCET') {
                      setAiClass('Entrance');
                      setAiStream('Engineering (MPC)');
                      setAiSubject('Physics');
                      setAiChapter('Electrostatics & Current Electricity');
                    }
                  }}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="CBSE">CBSE Board</option>
                  <option value="ICSE">ICSE Board (Class 10)</option>
                  <option value="ISC">ISC Board (11 &amp; 12)</option>
                  <option value="AP_BOARD">AP State Board</option>
                  <option value="EAPCET">AP &amp; TG EAPCET</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {aiBoard === 'EAPCET' ? 'Target CET Exam' : 'Class'}
                </label>
                {aiBoard === 'EAPCET' ? (
                  <select
                    value={aiExamName}
                    onChange={(e) => setAiExamName(e.target.value as 'AP EAPCET' | 'TG EAPCET')}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="AP EAPCET">AP EAPCET (APSCHE)</option>
                    <option value="TG EAPCET">TG EAPCET (TGCHE)</option>
                  </select>
                ) : (
                  <select
                    value={aiClass}
                    onChange={(e) => setAiClass(e.target.value as any)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="10th">Class 10</option>
                    <option value="11th">Class 11</option>
                    <option value="12th">Class 12</option>
                    <option value="Diploma">AP POLYCET / Diploma</option>
                    <option value="Entrance">Entrance Exam</option>
                  </select>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stream</label>
                <input
                  type="text"
                  value={aiStream}
                  onChange={(e) => setAiStream(e.target.value)}
                  placeholder="Science / Commerce / Engineering (MPC) / BiPC"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={aiSubject}
                  onChange={(e) => setAiSubject(e.target.value)}
                  placeholder="Physics / Botany / Accountancy"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Chapter or Topic Focus
              </label>
              <input
                type="text"
                required
                value={aiChapter}
                onChange={(e) => setAiChapter(e.target.value)}
                placeholder="e.g., Electrostatics, Cash Flow Statement, Julius Caesar"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={aiDifficulty}
                  onChange={(e) => setAiDifficulty(e.target.value as any)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Foundation">Foundation</option>
                  <option value="Standard">Standard</option>
                  <option value="Board-Challenge">Board-Challenge</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Questions</label>
                <select
                  value={aiCount}
                  onChange={(e) => setAiCount(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                  <option value={20}>20 Questions</option>
                  <option value={30}>30 Questions</option>
                </select>
              </div>
            </div>

            <p className="text-[11px] text-slate-500">
              AI-generated questions are tagged clearly as <strong>AI-Generated Practice</strong> and never mixed with official past exam papers.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAiGenerator(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={generatingAi}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{generatingAi ? 'Generating Quiz...' : 'Generate & Start'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
