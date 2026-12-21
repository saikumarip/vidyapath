import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  KeyRound,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { EAPCET_PAPERS_CATALOG, EAPCET_SYLLABUS_PDFS } from '../data/eapcetPapersCatalog';
import { MULTI_BOARD_QUIZZES } from '../data/quizzesCatalog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { PageKey, PaperItem, QuizItem } from '../types/portal';

interface EntrancePrepViewProps {
  initialQuery?: string;
  onNavigate: (page: PageKey, queryPreset?: string) => void;
}

type ExamSwitcher = 'ALL' | 'AP EAPCET' | 'TG EAPCET';
type StreamSwitcher = 'All' | 'Engineering' | 'Agriculture & Pharmacy';
type SectionTab = 'papers' | 'keys' | 'solutions' | 'syllabus' | 'mock-ai';

interface PdfViewerState {
  title: string;
  subtitle: string;
  pdfUrl: string;
  answerKeyUrl?: string;
  solutionsUrl?: string;
  sourceWebsite?: string;
  sourceType?: string;
  paperMeta?: PaperItem;
}

export const EntrancePrepView: React.FC<EntrancePrepViewProps> = ({
  initialQuery = '',
  onNavigate,
}) => {
  const { firebaseUser, dashboardData, isBookmarked, toggleBookmark, logPaperDownload, logQuizAttempt } =
    useAuth();
  const { showToast } = useToast();

  // Top-level switchers & tabs
  const [examSwitch, setExamSwitch] = useState<ExamSwitcher>(() => {
    const q = initialQuery.toUpperCase();
    if (q.includes('TG') || q.includes('TS EAMCET')) return 'TG EAPCET';
    if (q.includes('AP EAPCET') || q.includes('AP EAMCET')) return 'AP EAPCET';
    return 'ALL';
  });
  const [streamSwitch, setStreamSwitch] = useState<StreamSwitcher>('All');
  const [sectionTab, setSectionTab] = useState<SectionTab>('papers');

  // Detailed Search & Filters
  const [search, setSearch] = useState<string>(() => {
    const q = initialQuery.trim();
    if (['AP EAPCET', 'TG EAPCET', 'EAPCET'].includes(q.toUpperCase())) return '';
    return q;
  });
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [yearFilter, setYearFilter] = useState<string>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [shiftFilter, setShiftFilter] = useState<string>('All');
  const [paperTypeFilter, setPaperTypeFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [visibleLimit, setVisibleLimit] = useState<number>(36);

  // Admin uploaded EAPCET papers & custom DB quizzes
  const [dbPapers, setDbPapers] = useState<PaperItem[]>([]);
  const [dbQuizzes, setDbQuizzes] = useState<QuizItem[]>([]);
  const [generatedQuizzes, setGeneratedQuizzes] = useState<QuizItem[]>([]);

  // PDF viewer state
  const [pdfModal, setPdfModal] = useState<PdfViewerState | null>(null);

  // Mock Test / Quiz Runner state
  const [activeQuiz, setActiveQuiz] = useState<QuizItem | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [timedMode, setTimedMode] = useState<boolean>(true);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [attemptSaved, setAttemptSaved] = useState<boolean>(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  // AI EAPCET Generator Form
  const [aiExam, setAiExam] = useState<'AP EAPCET' | 'TG EAPCET'>('AP EAPCET');
  const [aiStream, setAiStream] = useState<'Engineering (MPC)' | 'Agriculture & Pharmacy (BiPC)'>(
    'Engineering (MPC)'
  );
  const [aiSubject, setAiSubject] = useState<string>('Mathematics');
  const [aiChapter, setAiChapter] = useState<string>('Calculus, Matrices & Vectors');
  const [aiDifficulty, setAiDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [aiCount, setAiCount] = useState<number>(10);
  const [generatingAi, setGeneratingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/papers/uploaded').then((r) => (r.ok ? r.json() : { papers: [] })),
      fetch('/api/quizzes').then((r) => (r.ok ? r.json() : { quizzes: [] })),
    ])
      .then(([pData, qData]) => {
        if (!active) return;
        if (Array.isArray(pData.papers)) {
          const eapcetUploaded: PaperItem[] = pData.papers
            .filter(
              (p: any) =>
                String(p.examName || '').toUpperCase().includes('EAPCET') ||
                String(p.examName || '').toUpperCase().includes('EAMCET')
            )
            .map((p: any) => ({
              id: `uploaded-paper-${p.id}`,
              title: p.title,
              boardCode: 'ENTRANCE',
              boardName: p.examName,
              stateName: p.stateName || 'Andhra Pradesh',
              folderGroup: 'Entrance Exams',
              examName: p.examName,
              year: p.year,
              academicSession: p.academicSession || `${p.year - 1}-${String(p.year).slice(-2)}`,
              paperType: p.paperType || 'Previous Year Paper',
              paperCode: p.paperCode || '',
              shiftOrSet: p.shiftOrSet || 'Official Shift',
              examDate: p.examDate || '',
              subjectFocus: p.subjectFocus || 'All Subjects',
              streamOrBranch: p.streamOrBranch || 'Engineering',
              medium: p.medium || 'English & Telugu',
              examType: p.examType || 'Entrance Examination',
              level: 'Entrance',
              totalQuestions: p.totalQuestions || 160,
              duration: p.duration || '3 Hours',
              fileSize: p.fileSize || 'Verified PDF',
              pdfUrl: p.hasUploadedFile
                ? `/api/papers/uploaded/${p.id}/pdf`
                : p.externalPdfUrl || `/api/papers/uploaded/${p.id}/pdf`,
              answerKeyUrl: p.answerKeyUrl || undefined,
              solutionsUrl: p.solutionsPdfUrl || undefined,
              sourceWebsite: p.sourceWebsite || 'StudentPath Storage',
              sourceType: p.sourceType || 'Admin Uploaded',
              paperFormat: 'Admin Uploaded PDF',
              availabilityStatus: 'verified-pdf',
              isUploaded: true,
              uploadedId: p.id,
              sampleQuestions: [],
            }));
          setDbPapers(eapcetUploaded);
        }
        if (Array.isArray(qData.quizzes)) {
          setDbQuizzes(
            qData.quizzes.filter(
              (q: QuizItem) =>
                q.isCustomUploaded &&
                (q.boardCode === 'EAPCET' || q.title.toUpperCase().includes('EAPCET'))
            )
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const allEapcetPapers = useMemo(
    () => [...dbPapers, ...EAPCET_PAPERS_CATALOG],
    [dbPapers]
  );

  const filteredPapers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allEapcetPapers.filter((paper) => {
      if (examSwitch === 'AP EAPCET' && !paper.examName.toUpperCase().includes('AP EAPCET')) {
        return false;
      }
      if (
        examSwitch === 'TG EAPCET' &&
        !paper.examName.toUpperCase().includes('TG EAPCET') &&
        !paper.examName.toUpperCase().includes('TS EAMCET')
      ) {
        return false;
      }

      if (streamSwitch === 'Engineering') {
        if ((paper.streamOrBranch || '').toLowerCase().includes('agriculture')) return false;
      } else if (streamSwitch === 'Agriculture & Pharmacy') {
        if (!(paper.streamOrBranch || '').toLowerCase().includes('agriculture')) return false;
      }

      if (sectionTab === 'keys') {
        if (
          paper.availabilityStatus === 'not-verified' ||
          (!paper.answerKeyUrl && paper.paperType !== 'Master Question Paper' && paper.paperType !== 'Answer Key')
        ) {
          return false;
        }
      } else if (sectionTab === 'solutions') {
        if (
          paper.availabilityStatus === 'not-verified' ||
          (!paper.solutionsUrl && !paper.title.toLowerCase().includes('solutions'))
        ) {
          return false;
        }
      }

      if (stateFilter !== 'All' && (paper.stateName || '') !== stateFilter) return false;
      if (yearFilter !== 'All' && String(paper.year) !== yearFilter) return false;

      if (subjectFilter !== 'All') {
        if (!paper.subjectFocus.toLowerCase().includes(subjectFilter.toLowerCase())) return false;
      }

      if (shiftFilter !== 'All') {
        const shiftHay = `${paper.shiftOrSet} ${paper.title}`.toLowerCase();
        if (shiftFilter === 'Shift 1' && !shiftHay.includes('shift 1') && !shiftHay.includes('forenoon') && !shiftHay.includes('morning')) {
          return false;
        }
        if (shiftFilter === 'Shift 2' && !shiftHay.includes('shift 2') && !shiftHay.includes('afternoon')) {
          return false;
        }
      }

      if (paperTypeFilter !== 'All' && (paper.paperType || '') !== paperTypeFilter) return false;
      if (sourceFilter !== 'All' && (paper.sourceType || '') !== sourceFilter) return false;

      if (q) {
        const hay = [
          paper.title,
          paper.examName,
          paper.stateName || '',
          paper.streamOrBranch || '',
          paper.subjectFocus,
          paper.shiftOrSet,
          paper.examDate || '',
          paper.paperType || '',
          paper.sourceWebsite || '',
          String(paper.year),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allEapcetPapers,
    examSwitch,
    streamSwitch,
    sectionTab,
    stateFilter,
    yearFilter,
    subjectFilter,
    shiftFilter,
    paperTypeFilter,
    sourceFilter,
    search,
  ]);

  const eapcetQuizzes = useMemo(() => {
    const builtIn = MULTI_BOARD_QUIZZES.filter((q) => q.boardCode === 'EAPCET');
    return [...generatedQuizzes, ...dbQuizzes, ...builtIn];
  }, [generatedQuizzes, dbQuizzes]);

  const eapcetAttempts = useMemo(() => {
    const allAttempts = dashboardData?.quizAttempts || [];
    return allAttempts.filter(
      (a) =>
        a.boardCode === 'EAPCET' ||
        a.quizTitle.toUpperCase().includes('EAPCET') ||
        a.quizTitle.toUpperCase().includes('EAMCET')
    );
  }, [dashboardData]);

  const eapcetStats = useMemo(() => {
    const verifiedPapers = allEapcetPapers.filter((p) => p.availabilityStatus !== 'not-verified');
    const apCount = verifiedPapers.filter((p) => p.examName.includes('AP')).length;
    const tgCount = verifiedPapers.filter((p) => p.examName.includes('TG')).length;
    const officialCount = verifiedPapers.filter((p) => p.sourceType === 'Official').length;
    const solutionsCount = verifiedPapers.filter(
      (p) => Boolean(p.solutionsUrl) || p.title.toLowerCase().includes('solutions')
    ).length;
    return {
      total: verifiedPapers.length,
      apCount,
      tgCount,
      officialCount,
      solutionsCount,
    };
  }, [allEapcetPapers]);

  // Quiz countdown timer
  useEffect(() => {
    if (!activeQuiz || !timedMode || submitted) return;
    if (secondsLeft <= 0) {
      setSubmitted(true);
      showToast('Time is up! Your EAPCET mock test has been submitted.', { variant: 'info' });
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeQuiz, timedMode, submitted, secondsLeft, showToast]);

  const startQuiz = (quiz: QuizItem, notice: string | null = null) => {
    setActiveQuiz(quiz);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setTimedMode(true);
    setSecondsLeft(quiz.durationMinutes * 60);
    setSubmitted(false);
    setAttemptSaved(false);
    setFallbackNotice(notice);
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
        boardCode: 'EAPCET',
        classLevel: 'Entrance',
        subjectName: activeQuiz.subjectName,
        score: scoreSummary.correct,
        totalQuestions: scoreSummary.total,
        accuracyPercent: scoreSummary.accuracy,
        sourceType: activeQuiz.sourceType,
      });
      showToast(
        `Scored ${scoreSummary.correct}/${scoreSummary.total} (${scoreSummary.accuracy}%) — saved to your EAPCET performance tracker!`,
        { variant: 'success' }
      );
    }
  };

  const handleGenerateEapcetQuiz = async (e?: React.FormEvent, requireLiveAi = false) => {
    if (e) e.preventDefault();
    setGeneratingAi(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boardCode: 'EAPCET',
          examName: aiExam,
          classLevel: 'Entrance',
          streamName: aiStream,
          subjectName: aiSubject,
          chapterName: aiChapter,
          difficulty: aiDifficulty,
          questionCount: aiCount,
          requireLiveAi,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.quiz) {
        throw new Error(data.error || 'Could not generate EAPCET practice test.');
      }

      setGeneratedQuizzes((prev) => [data.quiz, ...prev]);
      const notice = data.fallbackUsed
        ? `${data.fallbackReason || 'Live AI service temporarily unavailable.'} Loaded curated Backup Question Bank instead.`
        : null;
      startQuiz(data.quiz, notice);
      showToast(
        data.fallbackUsed
          ? 'Loaded Backup Question Bank EAPCET test while Live AI is busy.'
          : 'AI-Generated EAPCET Practice Test is ready!',
        { variant: data.fallbackUsed ? 'info' : 'success' }
      );
    } catch (err: any) {
      setAiError(err.message || 'Unable to generate practice test right now.');
      showToast(err.message || 'Unable to generate practice test right now.', { variant: 'error' });
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSavePaper = async (paper: PaperItem) => {
    if (!firebaseUser) {
      showToast('Sign in to bookmark EAPCET papers to your Student Dashboard.', {
        variant: 'info',
        actionLabel: 'Student Login',
        onAction: () => onNavigate('auth'),
      });
      return;
    }
    const saved = await toggleBookmark({
      itemType: 'paper',
      itemId: paper.id,
      title: paper.title,
      subtitle: `${paper.examName} · ${paper.year} · ${paper.shiftOrSet}`,
    });
    showToast(saved ? 'Paper saved to your dashboard.' : 'Paper removed from saved items.', {
      variant: 'success',
    });
  };

  const handleDownloadPaper = async (paper: PaperItem, targetUrl?: string) => {
    const url = targetUrl || paper.pdfUrl;
    if (!url) {
      showToast(paper.statusNote || 'No direct PDF link is available for this entry.', {
        variant: 'info',
      });
      return;
    }
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = `${paper.id}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    if (firebaseUser) {
      await logPaperDownload({
        paperId: paper.id,
        paperTitle: paper.title,
        examName: paper.examName,
      });
    }
    showToast(`Opening "${paper.title}" PDF.`, { variant: 'success' });
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Inline Quiz Runner when a Mock / AI Test is active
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
              <span>Back to Entrance Examination Preparation</span>
            </button>
            <h1 className="font-display text-2xl font-bold text-slate-900">{activeQuiz.title}</h1>
            <p className="text-xs font-medium text-emerald-700">
              {activeQuiz.boardName} · {activeQuiz.streamName} · {activeQuiz.subjectName} ·{' '}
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
                Submit Mock Test
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startQuiz(activeQuiz, fallbackNotice)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Test</span>
              </button>
            )}
          </div>
        </div>

        <div
          className={`px-4 py-3 rounded-lg border text-xs flex flex-wrap items-center justify-between gap-2 ${
            activeQuiz.sourceType === 'Backup Question Bank'
              ? 'bg-amber-50 border-amber-200 text-amber-950'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          <span>
            {activeQuiz.sourceType === 'AI-Generated Practice' ? (
              <>
                <strong>AI-Generated Practice Test:</strong> Original syllabus-aligned questions generated by VidyaPath AI — clearly separated from official APSCHE / TGCHE PYQ PDFs.
              </>
            ) : activeQuiz.sourceType === 'Backup Question Bank' ? (
              <>
                <strong>Backup Question Bank Mode:</strong>{' '}
                {fallbackNotice || 'Using verified offline EAPCET practice bank questions.'}
              </>
            ) : (
              <>
                <strong>EAPCET Pattern Mock Test:</strong> +1 mark per correct response, zero negative marking.
              </>
            )}
          </span>
          {activeQuiz.sourceType === 'Backup Question Bank' && (
            <button
              type="button"
              onClick={() => handleGenerateEapcetQuiz(undefined, true)}
              disabled={generatingAi}
              className="px-3 py-1 rounded bg-sky-700 text-white font-semibold hover:bg-sky-800 cursor-pointer"
            >
              {generatingAi ? 'Retrying AI...' : 'Retry Live AI'}
            </button>
          )}
        </div>

        {submitted && (
          <section className="bg-white border border-emerald-300 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-emerald-700">EAPCET Mock Performance</p>
              <h2 className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                Score: {scoreSummary.correct} / {scoreSummary.total} ({scoreSummary.accuracy}%)
              </h2>
              <p className="text-xs text-slate-600">
                Review explanations below.
                {!firebaseUser && ' Sign in to track your EAPCET scores across attempts.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  'ai-assistant',
                  `Explain high-yield shortcuts for ${activeQuiz.boardName} ${activeQuiz.subjectName} (${activeQuiz.chapterName})`
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sky-300 bg-sky-50 text-xs font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI for Topic Shortcuts</span>
            </button>
          </section>
        )}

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
                      <span>Correct (+1)</span>
                    </>
                  ) : chosenOpt ? (
                    <>
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-red-700">Review Solution</span>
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
                    <span>Finish &amp; Score</span>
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
      {/* Hero Header */}
      <header className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold text-emerald-700">
              Entrance Examination Preparation · Andhra Pradesh &amp; Telangana
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              AP EAPCET &amp; TG EAPCET (TS EAMCET) Preparation Hub
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Download verified complete 160-question shift papers (2016–2026), official APSCHE
              Master Question Papers &amp; Keys, solved Engineering PDFs, official syllabi, and AI
              mock tests across Engineering (MPC) and Agriculture &amp; Pharmacy (BiPC).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('papers', 'POLYCET')}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              AP POLYCET Papers
            </button>
            <button
              type="button"
              onClick={() => onNavigate('papers', 'JEE')}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              JEE Main Papers
            </button>
            <button
              type="button"
              onClick={() => onNavigate('exams', 'NEET')}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              NEET UG Guide
            </button>
          </div>
        </div>

        {/* Quantitative Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200">
          <div className="p-3.5 rounded-lg bg-sky-50/70 border border-sky-200">
            <p className="font-mono text-xl font-semibold text-sky-900 tabular-nums">
              {eapcetStats.total} PDFs
            </p>
            <p className="text-xs text-slate-700 mt-0.5">Live-Verified Complete Shifts</p>
          </div>
          <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
            <p className="font-mono text-xl font-semibold text-emerald-900 tabular-nums">
              {eapcetStats.apCount} AP · {eapcetStats.tgCount} TG
            </p>
            <p className="text-xs text-slate-700 mt-0.5">AP EAPCET &amp; TG EAPCET Sets</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {eapcetStats.officialCount} APSCHE
            </p>
            <p className="text-xs text-slate-700 mt-0.5">Official Master Papers + Keys</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <p className="font-mono text-xl font-semibold text-sky-900 tabular-nums">
              {eapcetStats.solutionsCount} Solved
            </p>
            <p className="text-xs text-slate-700 mt-0.5">Detailed Solutions PDFs</p>
          </div>
        </div>

        {/* Exam Switcher & Official Portals */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: 'All EAPCET (AP & TG)' },
                { id: 'AP EAPCET', label: 'AP EAPCET (Andhra Pradesh)' },
                { id: 'TG EAPCET', label: 'TG EAPCET / TS EAMCET (Telangana)' },
              ] as { id: ExamSwitcher; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setExamSwitch(item.id);
                  setVisibleLimit(36);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  examSwitch === item.id
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a
              href="https://cets.apsche.ap.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
            >
              <span>APSCHE Official (cets.apsche.ap.gov.in)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://eapcet.tgche.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
            >
              <span>TGCHE Official (eapcet.tgche.ac.in)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </header>

      {/* Stream Tabs & Section Tabs */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Stream Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            {(
              [
                { id: 'All', label: 'All Streams (MPC & BiPC)' },
                { id: 'Engineering', label: 'Engineering (Maths · Phy · Chem)' },
                { id: 'Agriculture & Pharmacy', label: 'Agriculture & Pharmacy (Bot · Zoo · Phy · Chem)' },
              ] as { id: StreamSwitcher; label: string }[]
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setStreamSwitch(s.id);
                  setVisibleLimit(36);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  streamSwitch === s.id
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Section Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-slate-200">
            {(
              [
                { id: 'papers', label: 'Previous Papers' },
                { id: 'keys', label: 'Answer Keys & Master Papers' },
                { id: 'solutions', label: 'Solutions' },
                { id: 'syllabus', label: 'Syllabus PDFs' },
                { id: 'mock-ai', label: 'Mock Tests & AI Prep' },
              ] as { id: SectionTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSectionTab(tab.id);
                  setVisibleLimit(36);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  sectionTab === tab.id
                    ? 'bg-sky-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filter Bar for Papers / Keys / Solutions */}
        {(sectionTab === 'papers' || sectionTab === 'keys' || sectionTab === 'solutions') && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search date, shift, year, subject..."
                  aria-label="Search EAPCET papers"
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-sky-600"
                />
              </div>

              <select
                aria-label="Filter by state"
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                <option value="All">All States (AP &amp; Telangana)</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Telangana">Telangana</option>
              </select>

              <select
                aria-label="Filter by subject"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                <option value="All">All Subjects</option>
                <option value="Mathematics">Mathematics (80 Qs)</option>
                <option value="Physics">Physics (40 Qs)</option>
                <option value="Chemistry">Chemistry (40 Qs)</option>
                <option value="Botany">Botany (40 Qs)</option>
                <option value="Zoology">Zoology (40 Qs)</option>
              </select>

              <select
                aria-label="Filter by shift"
                value={shiftFilter}
                onChange={(e) => setShiftFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                <option value="All">All Shifts / Sessions</option>
                <option value="Shift 1">Shift 1 / Forenoon</option>
                <option value="Shift 2">Shift 2 / Afternoon</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-600 mr-1">Year:</span>
                {[
                  'All',
                  '2026',
                  '2025',
                  '2024',
                  '2023',
                  '2022',
                  '2021',
                  '2020',
                  '2019',
                  '2018',
                  '2017',
                  '2016',
                ].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setYearFilter(yr)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      yearFilter === yr
                        ? 'bg-sky-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by paper type"
                  value={paperTypeFilter}
                  onChange={(e) => setPaperTypeFilter(e.target.value)}
                  className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
                >
                  <option value="All">All Paper Types</option>
                  <option value="Master Question Paper">Master Question Paper + Key</option>
                  <option value="Previous Year Paper">Complete PYQ Shift Paper</option>
                  <option value="Solutions Paper">Solutions PDF</option>
                  <option value="Answer Key">Official Answer Key</option>
                </select>

                <select
                  aria-label="Filter by source"
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
                >
                  <option value="All">All Sources</option>
                  <option value="Official">Official (APSCHE)</option>
                  <option value="Third-Party Archive">Third-Party Archive (SelfStudys)</option>
                  <option value="Admin Uploaded">Admin Uploaded</option>
                </select>
              </div>
            </div>

            {/* Honest Archive Coverage Notice */}
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Verified Source Disclosure:</strong> Official APSCHE Master Papers &amp;
                Preliminary/Final Keys are linked directly from{' '}
                <span className="font-mono">cets.apsche.ap.gov.in</span> (2025 &amp; 2026 Engineering
                + Agriculture &amp; Pharmacy). Solved Engineering shift papers for AP EAPCET
                (2017–2025) and TG EAPCET / TS EAMCET (2016–2025) are hosted via SelfStudys
                verified PDF CDN. Direct external PDFs for <strong>AP 2016 Engineering</strong>,{' '}
                <strong>AP 2016–2024 BiPC</strong>, and <strong>TG 2016–2025 BiPC</strong> are not
                publicly exposed on static links — check official state portals or upload via Admin
                Dashboard.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Syllabus PDFs Tab */}
      {sectionTab === 'syllabus' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {EAPCET_SYLLABUS_PDFS.map((syl) => (
              <article
                key={syl.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <span className="inline-flex items-center px-2 py-0.5 rounded border border-emerald-200 bg-emerald-50 text-emerald-800 text-[11px] font-semibold">
                    Official APSCHE Syllabus PDF · {syl.year}
                  </span>
                  <h2 className="font-display text-lg font-bold text-slate-900">{syl.title}</h2>
                  <p className="text-xs text-slate-600">
                    Stream: <strong>{syl.stream}</strong> · Source: {syl.sourceWebsite}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      setPdfModal({
                        title: syl.title,
                        subtitle: `${syl.examName} · ${syl.stream} · Official Syllabus ${syl.year}`,
                        pdfUrl: syl.pdfUrl,
                        sourceWebsite: syl.sourceWebsite,
                        sourceType: 'Official',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-sky-700" />
                    <span>View Syllabus PDF</span>
                  </button>
                  <a
                    href={syl.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              EAPCET Exam Pattern &amp; Official Weightage Summary (AP &amp; TG)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-semibold text-sky-900">Engineering Stream (MPC) — 160 Questions</p>
                <p className="text-slate-700">
                  Mathematics: <strong>80 Qs (80 Marks)</strong> · Physics: <strong>40 Qs (40 Marks)</strong> ·
                  Chemistry: <strong>40 Qs (40 Marks)</strong>
                </p>
                <p className="text-slate-500">Duration: 3 Hours · +1 Mark per correct answer · Zero negative marking</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-semibold text-emerald-900">
                  Agriculture &amp; Pharmacy Stream (BiPC) — 160 Questions
                </p>
                <p className="text-slate-700">
                  Botany: <strong>40 Qs (40 Marks)</strong> · Zoology: <strong>40 Qs (40 Marks)</strong> ·
                  Physics: <strong>40 Qs (40 Marks)</strong> · Chemistry: <strong>40 Qs (40 Marks)</strong>
                </p>
                <p className="text-slate-500">Duration: 3 Hours · +1 Mark per correct answer · Zero negative marking</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Mock Tests & AI EAPCET Prep Tab */}
      {sectionTab === 'mock-ai' && (
        <section className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* AI EAPCET Practice Quiz Generator */}
            <form
              onSubmit={(e) => handleGenerateEapcetQuiz(e, false)}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  AI EAPCET Preparation Mode
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Generate Custom EAPCET Practice Test
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Build chapter-wise or subject-wise EAPCET MCQs. Generated sets are labeled{' '}
                  <strong>AI-Generated Practice</strong> (or{' '}
                  <strong>Backup Question Bank</strong> if AI is busy).
                </p>
              </div>

              {aiError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-2">
                  <span>{aiError}</span>
                  <button
                    type="button"
                    onClick={() => handleGenerateEapcetQuiz(undefined, false)}
                    className="px-2.5 py-1 rounded bg-red-700 text-white font-semibold shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Exam</label>
                  <select
                    value={aiExam}
                    onChange={(e) => setAiExam(e.target.value as any)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                  >
                    <option value="AP EAPCET">AP EAPCET</option>
                    <option value="TG EAPCET">TG EAPCET (TS EAMCET)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stream</label>
                  <select
                    value={aiStream}
                    onChange={(e) => {
                      const next = e.target.value as any;
                      setAiStream(next);
                      setAiSubject(next.includes('Agriculture') ? 'Botany' : 'Mathematics');
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                  >
                    <option value="Engineering (MPC)">Engineering (MPC)</option>
                    <option value="Agriculture & Pharmacy (BiPC)">Agriculture &amp; Pharmacy (BiPC)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                  <select
                    value={aiSubject}
                    onChange={(e) => setAiSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                  >
                    {aiStream.includes('Engineering') ? (
                      <>
                        <option value="Mathematics">Mathematics</option>
                        <option value="Physics">Physics</option>
                        <option value="Chemistry">Chemistry</option>
                        <option value="All Subjects">All MPC Subjects</option>
                      </>
                    ) : (
                      <>
                        <option value="Botany">Botany</option>
                        <option value="Zoology">Zoology</option>
                        <option value="Physics">Physics</option>
                        <option value="Chemistry">Chemistry</option>
                        <option value="All Subjects">All BiPC Subjects</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                  <select
                    value={aiDifficulty}
                    onChange={(e) => setAiDifficulty(e.target.value as any)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Chapter or Topic Focus
                  </label>
                  <input
                    type="text"
                    required
                    value={aiChapter}
                    onChange={(e) => setAiChapter(e.target.value)}
                    placeholder="e.g., Electrostatics, Organic Mechanisms, Genetics"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Questions</label>
                  <select
                    value={aiCount}
                    onChange={(e) => setAiCount(Number(e.target.value))}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                  >
                    <option value={5}>5 Qs</option>
                    <option value={10}>10 Qs</option>
                    <option value={15}>15 Qs</option>
                    <option value={20}>20 Qs</option>
                    <option value={30}>30 Qs</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={generatingAi}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{generatingAi ? 'Generating Practice Test...' : 'Generate & Start Mock Test'}</span>
              </button>
            </form>

            {/* Curated EAPCET Mock Tests & Analytics */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Curated EAPCET Mock Tests ({eapcetQuizzes.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        'ai-assistant',
                        `Give me a high-yield revision plan and previous-year chapter weightage for ${aiExam} ${aiStream}`
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask AI Tutor</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {eapcetQuizzes.map((quiz) => (
                    <article
                      key={quiz.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-emerald-700">
                          {quiz.boardName} · {quiz.streamName} · {quiz.sourceType}
                        </p>
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {quiz.title}
                        </h3>
                        <p className="text-xs text-slate-600">{quiz.description}</p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {quiz.questions.length} Qs · {quiz.durationMinutes} min · {quiz.difficulty}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => startQuiz(quiz, null)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 shrink-0 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Mock</span>
                      </button>
                    </article>
                  ))}
                </div>
              </div>

              {/* Performance Analytics Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  EAPCET Mock Performance Tracker
                </h3>
                {eapcetAttempts.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    {firebaseUser
                      ? 'Complete any EAPCET mock test above to track accuracy and subject progress.'
                      : 'Sign in with your student account to save and track your EAPCET mock test scores.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {eapcetAttempts.slice(0, 4).map((att) => (
                      <div
                        key={att.id}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1"
                      >
                        <p className="font-semibold text-slate-900 truncate">{att.quizTitle}</p>
                        <p className="text-slate-600">{att.subjectName}</p>
                        <p className="font-mono font-semibold text-emerald-700">
                          {att.score}/{att.totalQuestions} ({att.accuracyPercent}%)
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Papers / Keys / Solutions Listing */}
      {(sectionTab === 'papers' || sectionTab === 'keys' || sectionTab === 'solutions') && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Showing{' '}
              <strong className="text-slate-900">
                {Math.min(visibleLimit, filteredPapers.length)}
              </strong>{' '}
              of <strong className="text-slate-900">{filteredPapers.length}</strong> matching
              entries
            </span>
            {(examSwitch !== 'ALL' ||
              streamSwitch !== 'All' ||
              stateFilter !== 'All' ||
              yearFilter !== 'All' ||
              subjectFilter !== 'All' ||
              shiftFilter !== 'All' ||
              paperTypeFilter !== 'All' ||
              sourceFilter !== 'All' ||
              search) && (
              <button
                type="button"
                onClick={() => {
                  setExamSwitch('ALL');
                  setStreamSwitch('All');
                  setStateFilter('All');
                  setYearFilter('All');
                  setSubjectFilter('All');
                  setShiftFilter('All');
                  setPaperTypeFilter('All');
                  setSourceFilter('All');
                  setSearch('');
                }}
                className="font-semibold text-sky-700 hover:underline cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>

          {filteredPapers.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-base font-semibold text-slate-900">
                No EAPCET papers match your current filters
              </p>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Note: TG EAPCET Agriculture &amp; Pharmacy direct PDFs and AP EAPCET 2016 Engineering
                direct PDFs are not publicly hosted externally. Clear filters to view all 151
                verified PDFs.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPapers.slice(0, visibleLimit).map((paper) => {
                const isUnavailable = paper.availabilityStatus === 'not-verified';
                const saved = isBookmarked('paper', paper.id);
                const sourceBadgeCls =
                  paper.sourceType === 'Official'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : paper.sourceType === 'Third-Party Archive'
                      ? 'bg-sky-50 text-sky-800 border-sky-200'
                      : 'bg-indigo-50 text-indigo-800 border-indigo-200';

                return (
                  <article
                    key={paper.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded border font-semibold ${sourceBadgeCls}`}
                        >
                          {paper.sourceType === 'Official'
                            ? 'Official (APSCHE)'
                            : paper.sourceType === 'Third-Party Archive'
                              ? 'Third-Party Archive (SelfStudys)'
                              : paper.sourceType || 'Archive'}
                        </span>
                        <span className="font-mono font-semibold text-slate-600 tabular-nums">
                          {paper.year} · {paper.stateName}
                        </span>
                      </div>

                      <h2 className="font-display text-base font-bold text-slate-900 leading-snug">
                        {paper.title}
                      </h2>

                      <div className="text-xs text-slate-600 space-y-1">
                        <p className="font-medium text-sky-800">
                          {paper.examName} · {paper.streamOrBranch}
                        </p>
                        <p>{paper.subjectFocus}</p>
                        <p className="text-slate-500">
                          {paper.examDate ? `${paper.examDate} · ` : ''}
                          {paper.shiftOrSet} · {paper.totalQuestions} Qs
                        </p>
                      </div>

                      {paper.statusNote && (
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          {paper.statusNote}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2.5">
                      {isUnavailable ? (
                        <a
                          href={paper.sourceWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          <span>Check Official Portal</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPdfModal({
                                  title: paper.title,
                                  subtitle: `${paper.examName} · ${paper.streamOrBranch} · ${paper.examDate || paper.year} · ${paper.shiftOrSet}`,
                                  pdfUrl: paper.pdfUrl || '',
                                  answerKeyUrl: paper.answerKeyUrl,
                                  solutionsUrl: paper.solutionsUrl,
                                  sourceWebsite: paper.sourceWebsite,
                                  sourceType: paper.sourceType,
                                  paperMeta: paper,
                                })
                              }
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-sky-700" />
                              <span>View PDF</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownloadPaper(paper)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {paper.answerKeyUrl && (
                                <a
                                  href={paper.answerKeyUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-50 border border-amber-200 text-amber-900 font-semibold hover:bg-amber-100"
                                >
                                  <KeyRound className="w-3 h-3" />
                                  <span>Answer Key</span>
                                </a>
                              )}
                              {paper.solutionsUrl && (
                                <a
                                  href={paper.solutionsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold hover:bg-emerald-100"
                                >
                                  <BookOpen className="w-3 h-3" />
                                  <span>Solutions</span>
                                </a>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate(
                                    'ai-assistant',
                                    `Explain tricky questions and key concepts from ${paper.title}`
                                  )
                                }
                                title="Ask AI to explain questions from this paper"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-sky-200 bg-sky-50 text-sky-900 font-semibold hover:bg-sky-100 cursor-pointer"
                              >
                                <Sparkles className="w-3 h-3" />
                                <span>AI</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSavePaper(paper)}
                                aria-label={saved ? 'Remove bookmark' : 'Save paper'}
                                className={`p-1.5 rounded border cursor-pointer ${
                                  saved
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                {saved ? (
                                  <BookmarkCheck className="w-3.5 h-3.5" />
                                ) : (
                                  <Bookmark className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {filteredPapers.length > visibleLimit && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 36)}
                className="px-5 py-2.5 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
              >
                Load More EAPCET Papers ({filteredPapers.length - visibleLimit} remaining)
              </button>
            </div>
          )}
        </section>
      )}

      {/* Inline PDF Viewer Modal */}
      {pdfModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-5xl w-full flex flex-col max-h-[92vh] shadow-xl">
            <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-emerald-700">{pdfModal.subtitle}</p>
                <h2 className="mt-1 font-display text-lg font-bold text-slate-900 truncate">
                  {pdfModal.title}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {pdfModal.answerKeyUrl && pdfModal.answerKeyUrl !== pdfModal.pdfUrl && (
                  <a
                    href={pdfModal.answerKeyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Answer Key PDF</span>
                  </a>
                )}
                {pdfModal.solutionsUrl && pdfModal.solutionsUrl !== pdfModal.pdfUrl && (
                  <a
                    href={pdfModal.solutionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs font-semibold hover:bg-emerald-100"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Solutions PDF</span>
                  </a>
                )}
                <a
                  href={pdfModal.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Tab</span>
                </a>
                <a
                  href={pdfModal.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  onClick={() => {
                    if (pdfModal.paperMeta && firebaseUser) {
                      logPaperDownload({
                        paperId: pdfModal.paperMeta.id,
                        paperTitle: pdfModal.paperMeta.title,
                        examName: pdfModal.paperMeta.examName,
                      });
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPdfModal(null)}
                  aria-label="Close PDF viewer"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 min-h-[65vh] relative overflow-hidden">
              <iframe
                src={pdfModal.pdfUrl}
                title={pdfModal.title}
                className="w-full h-[68vh] sm:h-[74vh] border-0"
              />
            </div>

            <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50 rounded-b-xl flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <span>
                Source: {pdfModal.sourceWebsite || 'Official Archive'} (
                {pdfModal.sourceType || 'Verified PDF'})
              </span>
              <button
                type="button"
                onClick={() => setPdfModal(null)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Close Viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
