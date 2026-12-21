import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileArchive,
  FileText,
  Folder,
  FolderOpen,
  KeyRound,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { ENTRANCE_EXAMS, JEE_2027_SYLLABUS, PREVIOUS_PAPERS } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createPaperPdfBlobUrl } from '../lib/pdfBuilder';
import type { ExamItem, PageKey, PaperFolderGroup, PaperItem } from '../types/portal';

interface ExamsPapersViewProps {
  initialQuery?: string;
  onNavigate: (page: PageKey, queryPreset?: string) => void;
}

interface PdfModalState {
  title: string;
  subtitle: string;
  pdfUrl: string;
  previewUrl?: string;
  answerKeyUrl?: string;
  solutionsUrl?: string;
  examDate?: string;
  sourceWebsite?: string;
  sourceType?: PaperItem['sourceType'];
  downloadFilename: string;
  isBlobUrl?: boolean;
  paperMeta?: PaperItem;
}

const PdfReaderModal: React.FC<{
  modal: PdfModalState;
  onClose: () => void;
  onDownloadClick: (modal: PdfModalState) => void;
}> = ({ modal, onClose, onDownloadClick }) => {
  const isExternalUrl = modal.pdfUrl.startsWith('http');
  const embedSrc = modal.previewUrl || `${modal.pdfUrl}#view=FitH`;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-viewer-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-5xl w-full flex flex-col max-h-[92vh] shadow-xl">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-emerald-700 tabular-nums">{modal.subtitle}</p>
            <h2
              id="pdf-viewer-title"
              className="mt-1 font-display text-lg sm:text-xl font-bold text-slate-900 truncate"
            >
              {modal.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {modal.answerKeyUrl && modal.answerKeyUrl !== modal.pdfUrl && (
              <a
                href={modal.answerKeyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Answer Key PDF</span>
              </a>
            )}
            {modal.solutionsUrl && modal.solutionsUrl !== modal.pdfUrl && (
              <a
                href={modal.solutionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-sky-300 bg-sky-50 text-sky-900 text-xs font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Solutions PDF</span>
              </a>
            )}
            {isExternalUrl && (
              <a
                href={modal.previewUrl || modal.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in Tab</span>
              </a>
            )}
            <a
              href={modal.pdfUrl}
              download={modal.downloadFilename}
              target={isExternalUrl ? '_blank' : undefined}
              rel={isExternalUrl ? 'noopener noreferrer' : undefined}
              onClick={() => onDownloadClick(modal)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF viewer"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-100 min-h-[65vh] sm:min-h-[72vh] relative overflow-hidden">
          {modal.previewUrl ? (
            <iframe
              src={modal.previewUrl}
              title={modal.title}
              className="w-full h-[68vh] sm:h-[74vh] border-0"
              allow="autoplay"
            />
          ) : (
            <object
              data={embedSrc}
              type="application/pdf"
              aria-label={modal.title}
              className="w-full h-[68vh] sm:h-[74vh]"
            >
              <iframe
                src={embedSrc}
                title={modal.title}
                className="w-full h-[68vh] sm:h-[74vh] border-0"
              />
              <div className="p-8 text-center space-y-4 bg-white m-6 rounded-xl border border-slate-200">
                <FileText className="w-10 h-10 text-sky-700 mx-auto" />
                <p className="text-base font-semibold text-slate-900">
                  Inline PDF preview is unavailable in this browser view
                </p>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Download the complete official PDF directly to view all questions, diagrams, and
                  mathematical formulas offline.
                </p>
                <a
                  href={modal.pdfUrl}
                  download={modal.downloadFilename}
                  target={isExternalUrl ? '_blank' : undefined}
                  rel={isExternalUrl ? 'noopener noreferrer' : undefined}
                  onClick={() => onDownloadClick(modal)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Complete PDF</span>
                </a>
              </div>
            </object>
          )}
        </div>

        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50 rounded-b-xl flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            {modal.sourceWebsite
              ? `Source: ${modal.sourceWebsite}${modal.sourceType ? ` (${modal.sourceType})` : ''}`
              : 'Verified complete PDF document stored in StudentPath archive.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
};

export const EntranceExamsView: React.FC<ExamsPapersViewProps> = ({
  initialQuery = '',
  onNavigate,
}) => {
  const { firebaseUser, isBookmarked, toggleBookmark } = useAuth();
  const { showToast } = useToast();
  const [levelFilter, setLevelFilter] = useState<'All' | 'National' | 'State'>('All');
  const [search, setSearch] = useState(initialQuery);
  const [activePdf, setActivePdf] = useState<PdfModalState | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ENTRANCE_EXAMS.filter((exam) => {
      const matchLevel = levelFilter === 'All' || exam.level === levelFilter;
      const matchQuery =
        !q ||
        exam.name.toLowerCase().includes(q) ||
        exam.shortName.toLowerCase().includes(q) ||
        exam.stream.toLowerCase().includes(q) ||
        exam.subjects.some((s) => s.toLowerCase().includes(q));
      return matchLevel && matchQuery;
    });
  }, [levelFilter, search]);

  const handleTrackExam = async (exam: ExamItem) => {
    if (!firebaseUser) {
      showToast('Sign in with your student account to add entrance exams to your tracker.', {
        variant: 'info',
        actionLabel: 'Go to Student Login',
        onAction: () => onNavigate('auth'),
      });
      return;
    }
    try {
      const saved = await toggleBookmark({
        itemType: 'exam',
        itemId: exam.id,
        title: `${exam.shortName} — ${exam.name}`,
        subtitle: `${exam.examWindow} · ${exam.totalMarks} · ${exam.conductingBody}`,
      });
      showToast(
        saved
          ? `Added "${exam.shortName}" to your tracked exams.`
          : `Removed "${exam.shortName}" from tracked exams.`,
        { variant: 'success' }
      );
    } catch (err: any) {
      showToast(err.message || 'Unable to track exam.', { variant: 'error' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-sky-700">Competitive Examination Hub</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Entrance Exams: JEE, NEET, CUET &amp; State CETs
          </h1>
          <p className="mt-3 text-slate-600 text-base">
            Inspect exam frequency, duration, marking schemes, eligibility criteria, and the official
            JEE Main 2027 syllabus across major national and state entrance tests.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search JEE, NEET, CUET, POLYCET..."
            aria-label="Search entrance exams"
            className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-sky-600"
          />
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter exams by level"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
        >
          {(['All', 'National', 'State'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                levelFilter === lvl
                  ? 'bg-white text-sky-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lvl === 'All' ? 'All Exams' : `${lvl} Level`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() =>
              setActivePdf({
                title: JEE_2027_SYLLABUS.title,
                subtitle: `${JEE_2027_SYLLABUS.subtitle} · ${JEE_2027_SYLLABUS.pageCount} Pages · ${JEE_2027_SYLLABUS.fileSize}`,
                pdfUrl: JEE_2027_SYLLABUS.pdfUrl,
                downloadFilename: 'JEE-Main-2027-Official-Syllabus.pdf',
              })
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Open JEE Main 2027 Official Syllabus PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('entrance-prep')}
            className="text-xs font-semibold text-sky-800 hover:text-sky-950 cursor-pointer"
          >
            Open AP &amp; TG EAPCET Prep Hub
          </button>

          <button
            type="button"
            onClick={() => onNavigate('papers')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            Go to Previous Question Papers
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">No exams match your search</p>
          <p className="text-sm text-slate-600">
            Clear your search term to view all 8 national and state entrance exams.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setLevelFilter('All');
            }}
            className="px-4 py-2 rounded-lg bg-sky-700 text-white text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((exam) => {
            const tracked = isBookmarked('exam', exam.id);
            return (
              <article
                key={exam.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-emerald-700">
                      {exam.level} · {exam.stream} · {exam.conductingBody}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                      {exam.shortName} — {exam.name}
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <div>
                      <p className="font-semibold text-slate-700">Exam Window</p>
                      <p className="mt-0.5 text-slate-900 tabular-nums">{exam.examWindow}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700">Duration</p>
                      <p className="mt-0.5 text-slate-900 tabular-nums">{exam.duration}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700">Total Marks</p>
                      <p className="mt-0.5 text-slate-900 tabular-nums">{exam.totalMarks}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700">Marking Scheme</p>
                      <p className="mt-0.5 text-slate-900 tabular-nums">{exam.markingScheme}</p>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1.5">
                    <p>
                      <span className="font-semibold text-slate-800">Frequency:</span>{' '}
                      {exam.frequency}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800">Subjects:</span>{' '}
                      {exam.subjects.join(' · ')}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800">Eligibility:</span>{' '}
                      {exam.eligibility}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        exam.shortName.includes('EAPCET')
                          ? onNavigate('entrance-prep', exam.shortName)
                          : onNavigate('papers', exam.shortName)
                      }
                      className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
                    >
                      {exam.shortName.includes('EAPCET')
                        ? `Open ${exam.shortName} Prep Hub`
                        : `Practice ${exam.shortName} Papers`}
                    </button>
                    {exam.syllabusPdfUrl && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setActivePdf({
                              title: exam.syllabusLabel || `${exam.shortName} Official Syllabus`,
                              subtitle: `${exam.conductingBody} · 17 Pages · Complete Chapter-wise Units`,
                              pdfUrl: exam.syllabusPdfUrl!,
                              downloadFilename: 'JEE-Main-2027-Official-Syllabus.pdf',
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>2027 Syllabus PDF</span>
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTrackExam(exam)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      tracked
                        ? 'bg-emerald-700 text-white'
                        : 'bg-sky-700 text-white hover:bg-sky-800'
                    }`}
                  >
                    {tracked ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>Tracked in Dashboard</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Track Exam</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activePdf && (
        <PdfReaderModal
          modal={activePdf}
          onClose={() => setActivePdf(null)}
          onDownloadClick={(m) => {
            showToast(`Downloading "${m.title}".`, { variant: 'success' });
          }}
        />
      )}
    </div>
  );
};

function buildPaperDocumentText(paper: PaperItem): string {
  const lines = [
    `VIDYAPATH — PREVIOUS YEAR QUESTION PAPER & ANSWER KEY PACK`,
    `====================================================================`,
    `Title: ${paper.title}`,
    `Exam: ${paper.examName} (${paper.year} · ${paper.shiftOrSet})`,
    `Subjects: ${paper.subjectFocus}`,
    `Official Exam Duration: ${paper.duration} | Official Total Questions: ${paper.totalQuestions}`,
    `Included Practice Set: ${paper.sampleQuestions.length} Solved Questions with Explanations`,
    ``,
    `QUESTIONS & VERIFIED SOLUTIONS`,
    `--------------------------------------------------------------------`,
    ...paper.sampleQuestions.flatMap((q) => [
      `Q${q.qNumber}. [${q.subject}] ${q.question}`,
      ...q.options.map((opt, idx) => `   ${String.fromCharCode(65 + idx)}) ${opt}`),
      `   Answer Key: ${q.answer}`,
      ...(q.explanation ? [`   Solution: ${q.explanation}`] : []),
      ``,
    ]),
    `Generated by VidyaPath Academic Portal for student exam preparation.`,
  ];
  return lines.join('\n');
}

type FolderFilter = 'All' | PaperFolderGroup | 'Admin Uploaded';

export const PreviousPapersView: React.FC<ExamsPapersViewProps> = ({
  initialQuery = '',
  onNavigate,
}) => {
  const { firebaseUser, isAdmin, isBookmarked, toggleBookmark, logPaperDownload } = useAuth();
  const { showToast } = useToast();
  const [uploadedPapers, setUploadedPapers] = useState<PaperItem[]>([]);

  const [folderFilter, setFolderFilter] = useState<FolderFilter>('All');
  const [boardFilter, setBoardFilter] = useState<string>('All');
  const [paperTypeFilter, setPaperTypeFilter] = useState<string>('All');
  const [yearFilter, setYearFilter] = useState<string>('All');
  const [interClassYear, setInterClassYear] = useState<'All' | '1st Year' | '2nd Year'>('All');
  const [streamFilter, setStreamFilter] = useState<string>('All');
  const [sscSubjectFilter, setSscSubjectFilter] = useState<string>('All');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [mediumFilter, setMediumFilter] = useState<string>('All');
  const [sourceTypeFilter, setSourceTypeFilter] = useState<string>('All');
  const [search, setSearch] = useState(initialQuery);
  const [visibleLimit, setVisibleLimit] = useState<number>(40);

  const [previewPaper, setPreviewPaper] = useState<PaperItem | null>(null);
  const [pdfModal, setPdfModal] = useState<PdfModalState | null>(null);
  const [subjectTab, setSubjectTab] = useState<string>('All');
  const [quizMode, setQuizMode] = useState<'practice' | 'answer-key'>('practice');
  const [answers, setAnswers] = useState<Record<number, string>>({});

  useEffect(() => {
    let active = true;
    fetch('/api/papers/uploaded')
      .then((res) => (res.ok ? res.json() : { papers: [] }))
      .then((data) => {
        if (!active || !Array.isArray(data.papers)) return;
        const mapped: PaperItem[] = data.papers.map((p: any) => {
          const extUrl = typeof p.externalPdfUrl === 'string' ? p.externalPdfUrl : '';
          const driveMatch = extUrl.match(/drive\.google\.com\/(?:file\/d\/|.*[?&]id=)([a-zA-Z0-9_-]+)/);
          const resolvedPdfUrl = p.hasUploadedFile
            ? `/api/papers/uploaded/${p.id}/pdf`
            : extUrl || `/api/papers/uploaded/${p.id}/pdf`;
          return {
            id: `uploaded-paper-${p.id}`,
            title: p.title,
            boardCode: p.boardCode || 'AP_BOARD',
            boardName:
              p.boardCode === 'CBSE'
                ? 'CBSE Board'
                : p.boardCode === 'ICSE'
                  ? 'ICSE Board'
                  : p.boardCode === 'ISC'
                    ? 'ISC Board'
                    : p.boardCode === 'ENTRANCE'
                      ? 'Entrance Examination'
                      : 'AP State Board',
            stateName: p.stateName || 'Andhra Pradesh',
            folderGroup: p.folderGroup || '10th SSC',
            examName: p.examName,
            year: p.year,
            academicSession: p.academicSession || `${p.year - 1}-${String(p.year).slice(-2)}`,
            paperType: p.paperType || 'Previous Year Paper',
            paperCode: p.paperCode || '',
            examDate: p.examDate || '',
            shiftOrSet: p.shiftOrSet || `Class ${p.classLevel}`,
            subjectFocus: p.subjectFocus,
            streamOrBranch: p.streamOrBranch || 'General',
            medium: p.medium || 'English',
            examType: p.examType || 'Board Examination',
            level: p.classLevel,
            totalQuestions: p.totalQuestions || 75,
            duration: p.duration || '3 Hours',
            fileSize: p.fileSize || 'Verified PDF',
            pdfUrl: resolvedPdfUrl,
            viewPdfUrl:
              !p.hasUploadedFile && driveMatch
                ? `https://drive.google.com/file/d/${driveMatch[1]}/preview`
                : undefined,
            answerKeyUrl: p.answerKeyUrl || undefined,
            solutionsUrl: p.solutionsPdfUrl || undefined,
            sourceWebsite: p.sourceWebsite || 'StudentPath Storage',
            sourceType: p.sourceType || 'Admin Uploaded',
            paperFormat: 'Admin Uploaded PDF',
            availabilityStatus: 'verified-pdf',
            isUploaded: true,
            uploadedId: p.id,
            sampleQuestions: [],
          };
        });
        setUploadedPapers(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const closePdfModal = () => {
    if (pdfModal?.isBlobUrl) {
      URL.revokeObjectURL(pdfModal.pdfUrl);
    }
    setPdfModal(null);
  };

  const allPapers = useMemo(() => [...uploadedPapers, ...PREVIOUS_PAPERS], [uploadedPapers]);

  const folderCounts = useMemo(() => {
    const counts: Record<FolderFilter, number> = {
      All: allPapers.length,
      '10th SSC': 0,
      Intermediate: 0,
      Polytechnic: 0,
      CBSE: 0,
      ICSE: 0,
      ISC: 0,
      'Entrance Exams': 0,
      'Admin Uploaded': uploadedPapers.length,
    };
    allPapers.forEach((p) => {
      if (p.folderGroup && counts[p.folderGroup] !== undefined) {
        counts[p.folderGroup] += 1;
      }
    });
    return counts;
  }, [allPapers, uploadedPapers.length]);

  const handleSelectFolder = (next: FolderFilter) => {
    setFolderFilter(next);
    setBoardFilter('All');
    setPaperTypeFilter('All');
    setYearFilter('All');
    setInterClassYear('All');
    setStreamFilter('All');
    setSscSubjectFilter('All');
    setVisibleLimit(40);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPapers.filter((paper) => {
      if (folderFilter === 'Admin Uploaded') {
        if (!paper.isUploaded) return false;
      } else if (folderFilter !== 'All') {
        if (paper.folderGroup !== folderFilter) return false;
      }

      if (boardFilter !== 'All' && (paper.boardCode || 'AP_BOARD') !== boardFilter) {
        return false;
      }

      if (paperTypeFilter !== 'All' && (paper.paperType || 'Previous Year Paper') !== paperTypeFilter) {
        return false;
      }

      if (yearFilter !== 'All' && String(paper.year) !== yearFilter) {
        return false;
      }

      if (folderFilter === 'Intermediate') {
        if (interClassYear === '1st Year' && paper.level !== '11th') return false;
        if (
          interClassYear === '2nd Year' &&
          paper.level !== '12th' &&
          paper.level !== 'Intermediate'
        ) {
          return false;
        }
        if (
          streamFilter !== 'All' &&
          paper.streamOrBranch !== streamFilter &&
          paper.streamOrBranch !== 'All Streams'
        ) {
          return false;
        }
      }

      if ((folderFilter === 'CBSE' || folderFilter === 'ISC') && streamFilter !== 'All') {
        if (!(paper.streamOrBranch || '').toLowerCase().includes(streamFilter.toLowerCase())) {
          return false;
        }
      }

      if (folderFilter === 'Polytechnic' && streamFilter !== 'All') {
        if (paper.streamOrBranch !== streamFilter) return false;
      }

      if (folderFilter === '10th SSC' && sscSubjectFilter !== 'All') {
        if (!paper.subjectFocus.toLowerCase().includes(sscSubjectFilter.toLowerCase())) {
          return false;
        }
      }

      if (stateFilter !== 'All' && (paper.stateName || 'Andhra Pradesh') !== stateFilter) {
        return false;
      }

      if (mediumFilter !== 'All') {
        const med = (paper.medium || 'English').toLowerCase();
        if (!med.includes(mediumFilter.toLowerCase())) return false;
      }

      if (sourceTypeFilter !== 'All') {
        if ((paper.sourceType || '') !== sourceTypeFilter) return false;
      }

      if (q) {
        const haystack = [
          paper.title,
          paper.examName,
          paper.boardName || '',
          paper.paperCode || '',
          paper.paperType || '',
          paper.level,
          paper.shiftOrSet,
          paper.subjectFocus,
          paper.streamOrBranch || '',
          paper.stateName || '',
          paper.medium || '',
          paper.examType || '',
          paper.sourceWebsite || '',
          paper.sourceType || '',
          String(paper.year),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    allPapers,
    folderFilter,
    boardFilter,
    paperTypeFilter,
    yearFilter,
    interClassYear,
    streamFilter,
    sscSubjectFilter,
    stateFilter,
    mediumFilter,
    sourceTypeFilter,
    search,
  ]);

  const handleSavePaper = async (paper: PaperItem) => {
    if (!firebaseUser) {
      showToast('Sign in with your student account to save papers to your dashboard.', {
        variant: 'info',
        actionLabel: 'Go to Student Login',
        onAction: () => onNavigate('auth'),
      });
      return;
    }
    try {
      const saved = await toggleBookmark({
        itemType: 'paper',
        itemId: paper.id,
        title: paper.title,
        subtitle: `${paper.stateName || 'Andhra Pradesh'} · ${paper.examName} · ${paper.year} · ${paper.subjectFocus}`,
      });
      showToast(
        saved
          ? `Saved "${paper.title}" to your Student Dashboard.`
          : `Removed "${paper.title}" from saved papers.`,
        { variant: 'success' }
      );
    } catch (err: any) {
      showToast(err.message || 'Unable to save paper.', { variant: 'error' });
    }
  };

  const openPaperModal = (paper: PaperItem) => {
    if (paper.availabilityStatus === 'not-verified') {
      showToast(paper.statusNote || 'No verified collection found for this year.', {
        variant: 'info',
      });
      return;
    }

    if (paper.pdfUrl) {
      if (paper.pdfUrl.toLowerCase().endsWith('.zip')) {
        handleDownloadPaper(paper);
        return;
      }
      setPdfModal({
        title: paper.title,
        subtitle: `${paper.boardName || paper.stateName || 'All India'} · ${paper.examName} · ${paper.year}${paper.examDate ? ` (${paper.examDate})` : ''} · ${paper.shiftOrSet} · ${paper.fileSize}`,
        pdfUrl: paper.pdfUrl,
        previewUrl: paper.viewPdfUrl,
        answerKeyUrl: paper.answerKeyUrl || paper.markingSchemeUrl,
        solutionsUrl: paper.solutionsUrl,
        examDate: paper.examDate,
        sourceWebsite: paper.sourceWebsite,
        sourceType: paper.sourceType,
        downloadFilename: `${paper.id}.pdf`,
        isBlobUrl: false,
        paperMeta: paper,
      });
      return;
    }

    if (paper.sampleQuestions.length > 0) {
      setPreviewPaper(paper);
      setSubjectTab('All');
      setQuizMode('practice');
      setAnswers({});
      return;
    }

    showToast('No direct PDF is attached to this record yet.', { variant: 'info' });
  };

  const openAsPdfReader = (paper: PaperItem) => {
    if (paper.pdfUrl) {
      openPaperModal(paper);
      return;
    }
    if (paper.sampleQuestions.length > 0) {
      const blobUrl = createPaperPdfBlobUrl(paper);
      setPdfModal({
        title: paper.title,
        subtitle: `${paper.stateName || 'Andhra Pradesh'} · ${paper.examName} · ${paper.year} · Practice Set (${paper.sampleQuestions.length} Qs)`,
        pdfUrl: blobUrl,
        sourceWebsite: paper.sourceWebsite,
        sourceType: paper.sourceType,
        downloadFilename: `${paper.id}.pdf`,
        isBlobUrl: true,
        paperMeta: paper,
      });
    }
  };

  const paperSubjects = useMemo(() => {
    if (!previewPaper) return ['All'];
    const unique = Array.from(new Set(previewPaper.sampleQuestions.map((q) => q.subject)));
    return ['All', ...unique];
  }, [previewPaper]);

  const visibleQuestions = useMemo(() => {
    if (!previewPaper) return [];
    if (subjectTab === 'All') return previewPaper.sampleQuestions;
    return previewPaper.sampleQuestions.filter((q) => q.subject === subjectTab);
  }, [previewPaper, subjectTab]);

  const scoreStats = useMemo(() => {
    if (!previewPaper) return { answered: 0, correct: 0, total: 0 };
    let answered = 0;
    let correct = 0;
    previewPaper.sampleQuestions.forEach((q) => {
      const chosen = answers[q.qNumber];
      if (chosen !== undefined) {
        answered += 1;
        if (chosen === q.answer) correct += 1;
      }
    });
    return { answered, correct, total: previewPaper.sampleQuestions.length };
  }, [previewPaper, answers]);

  const recordPdfDownload = async (paper: PaperItem) => {
    if (firebaseUser) {
      await logPaperDownload({
        paperId: paper.id,
        paperTitle: paper.title,
        examName: paper.examName,
      });
      showToast(`Downloading "${paper.title}" PDF and saved to your dashboard.`, {
        variant: 'success',
      });
    } else {
      showToast(`Downloading "${paper.title}" PDF. Sign in to track downloads in your dashboard.`, {
        variant: 'success',
        actionLabel: 'Student Login',
        onAction: () => {
          closePdfModal();
          onNavigate('auth');
        },
      });
    }
  };

  const handleDownloadPaper = async (paper: PaperItem) => {
    if (paper.availabilityStatus === 'not-verified') {
      showToast(paper.statusNote || 'No verified collection found for this year.', {
        variant: 'info',
      });
      return;
    }

    if (paper.pdfUrl) {
      const link = document.createElement('a');
      link.href = paper.pdfUrl;
      link.download = `${paper.id}.pdf`;
      if (paper.pdfUrl.startsWith('http')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      document.body.appendChild(link);
      link.click();
      link.remove();
      await recordPdfDownload(paper);
      return;
    }

    if (paper.sampleQuestions.length > 0) {
      const blobUrl = createPaperPdfBlobUrl(paper);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${paper.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
      await recordPdfDownload(paper);
    }
  };

  const handleCopyPaper = async (paper: PaperItem) => {
    const content = buildPaperDocumentText(paper);
    try {
      await navigator.clipboard.writeText(content);
      showToast(`Copied "${paper.title}" questions and answer key to clipboard.`, {
        variant: 'success',
      });
    } catch {
      showToast('Clipboard permission unavailable in this browser. Use Download PDF instead.', {
        variant: 'error',
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-emerald-700">
            Verified Complete Question Papers &amp; Marking Schemes · All India &amp; Andhra Pradesh
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Previous-Year Question Papers (AP Board, CBSE, ICSE, ISC &amp; JEE)
          </h1>
          <p className="mt-3 text-slate-600 text-base">
            Verified full-paper PDFs, official sample papers, and marking schemes across{' '}
            <strong>CBSE (Classes 10–12)</strong>, <strong>ICSE (Class 10)</strong>,{' '}
            <strong>ISC (Class 12)</strong>, <strong>AP SSC &amp; Intermediate</strong>,{' '}
            <strong>AP POLYCET (2016–2025)</strong>, and <strong>JEE Main 2026</strong>.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Mathematics, Botany, 2024, POLYCET..."
            aria-label="Search previous papers"
            className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-sky-600"
          />
        </div>
      </header>

      {/* Featured Official 2027 Syllabus Strip */}
      <section className="bg-sky-50/70 border border-sky-200 rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-sky-800">
            Self-Hosted Official NTA Syllabus · {JEE_2027_SYLLABUS.pageCount} Pages ·{' '}
            {JEE_2027_SYLLABUS.fileSize}
          </p>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {JEE_2027_SYLLABUS.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">{JEE_2027_SYLLABUS.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              setPdfModal({
                title: JEE_2027_SYLLABUS.title,
                subtitle: `${JEE_2027_SYLLABUS.subtitle} · ${JEE_2027_SYLLABUS.pageCount} Pages · ${JEE_2027_SYLLABUS.fileSize}`,
                pdfUrl: JEE_2027_SYLLABUS.pdfUrl,
                downloadFilename: 'JEE-Main-2027-Official-Syllabus.pdf',
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sky-300 bg-white text-xs font-semibold text-sky-900 hover:bg-sky-50 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Syllabus PDF</span>
          </button>
          <a
            href={JEE_2027_SYLLABUS.pdfUrl}
            download="JEE-Main-2027-Official-Syllabus.pdf"
            onClick={() =>
              showToast('Downloading JEE Main 2027 Official Syllabus PDF.', { variant: 'success' })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Syllabus</span>
          </a>
        </div>
      </section>

      {/* Recommended Folder Hierarchy Explorer */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-slate-900">
            Paper Archive Folders
          </h2>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
            >
              + Upload Board PDF to Cloud Storage
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(
            [
              { key: 'All', label: 'All Folders', sub: 'AP, CBSE, ICSE, ISC & JEE' },
              { key: 'CBSE', label: 'CBSE Board', sub: '10th & 12th · PYQs + SQPs' },
              { key: 'ICSE', label: 'ICSE Class 10', sub: '2023–2025 Board PDFs' },
              { key: 'ISC', label: 'ISC Class 12', sub: '2023–2025 Board PDFs' },
              { key: '10th SSC', label: 'AP 10th SSC', sub: 'BSEAP Blueprints · Mocks' },
              { key: 'Intermediate', label: 'AP Intermediate', sub: '1st & 2nd Yr · 2018–2025' },
              { key: 'Polytechnic', label: 'AP POLYCET', sub: '2016–2025 Papers & Keys' },
              { key: 'Entrance Exams', label: 'Entrance Exams', sub: 'AP & TG EAPCET · JEE' },
              { key: 'Admin Uploaded', label: 'Admin Uploaded', sub: 'Cloud SQL Storage' },
            ] as { key: FolderFilter; label: string; sub: string }[]
          ).map((f) => {
            const active = folderFilter === f.key;
            const Icon = active ? FolderOpen : Folder;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => handleSelectFolder(f.key)}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-700 border-sky-700 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-900 hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon className={`w-4 h-4 ${active ? 'text-sky-100' : 'text-sky-700'}`} />
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-sky-100' : 'text-slate-500'
                    }`}
                  >
                    {folderCounts[f.key]}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold leading-snug">{f.label}</p>
                <p className={`mt-0.5 text-[11px] leading-tight ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                  {f.sub}
                </p>
              </button>
            );
          })}
        </div>

        {/* Folder-Specific Filters + Board, Paper Type, State & Medium */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Year Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-600 mr-1">Year:</span>
              {['All', '2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016'].map((yr) => (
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

            {/* Board, Paper Type, State, Medium & Source Type Dropdowns */}
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              <select
                aria-label="Filter by education board"
                value={boardFilter}
                onChange={(e) => setBoardFilter(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                <option value="All">All Boards</option>
                <option value="CBSE">CBSE</option>
                <option value="ICSE">ICSE</option>
                <option value="ISC">ISC</option>
                <option value="AP_BOARD">AP State Board</option>
                <option value="ENTRANCE">Entrance (JEE/NEET/CUET)</option>
              </select>

              <select
                aria-label="Filter by paper type"
                value={paperTypeFilter}
                onChange={(e) => setPaperTypeFilter(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                <option value="All">All Paper Types</option>
                <option value="Previous Year Paper">Previous Year Paper</option>
                <option value="Master Question Paper">Master Question Paper</option>
                <option value="Solutions Paper">Solutions Paper</option>
                <option value="Sample Paper">Sample Paper</option>
                <option value="Specimen Paper">Specimen Paper</option>
                <option value="Model Paper">Model Paper</option>
                <option value="Answer Key">Answer Key</option>
              </select>

              <select
                aria-label="Filter by state"
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                <option value="All">All Regions</option>
                <option value="All India">All India (National)</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Telangana">Telangana</option>
              </select>

              <select
                aria-label="Filter by medium"
                value={mediumFilter}
                onChange={(e) => setMediumFilter(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                <option value="All">All Mediums</option>
                <option value="English">English</option>
                <option value="Telugu">Telugu</option>
                <option value="Hindi">Hindi</option>
                <option value="Sanskrit">Sanskrit</option>
                <option value="Urdu">Urdu</option>
              </select>

              <select
                aria-label="Filter by source authenticity"
                value={sourceTypeFilter}
                onChange={(e) => setSourceTypeFilter(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                <option value="All">All Sources</option>
                <option value="Official">Official Board / SBTET / NTA</option>
                <option value="Third-Party Archive">Third-Party Archive</option>
                <option value="Admin Uploaded">Admin Uploaded</option>
                <option value="Practice Set">Practice Sets (15 Qs)</option>
              </select>
            </div>
          </div>

          {folderFilter === '10th SSC' && (
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-600 mr-1">AP SSC Subject:</span>
              {[
                'All',
                'Telugu',
                'Hindi',
                'English',
                'Mathematics',
                'Physical Science',
                'Biological Science',
                'Social Studies',
              ].map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSscSubjectFilter(subj)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    sscSubjectFilter === subj
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          )}

          {folderFilter === 'Intermediate' && (
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-600 mr-1">Class:</span>
                {(['All', '1st Year', '2nd Year'] as const).map((yrClass) => (
                  <button
                    key={yrClass}
                    type="button"
                    onClick={() => setInterClassYear(yrClass)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      interClassYear === yrClass
                        ? 'bg-sky-800 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {yrClass === 'All' ? '1st & 2nd Year' : yrClass}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-600 mr-1">Stream:</span>
                {['All', 'MPC', 'BiPC', 'CEC', 'MEC'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStreamFilter(st)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      streamFilter === st
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}

          {folderFilter === 'Polytechnic' && (
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                <strong>AP POLYCET Coverage (2016–2025):</strong> Full question PDFs verified for{' '}
                <strong>2024 (Sets A–D + Final Key)</strong>, <strong>2021 (Set B)</strong>,{' '}
                <strong>2019 (+ Official Key)</strong>, <strong>2018 (+ Sets A–D Keys)</strong>,{' '}
                <strong>2017</strong>, and <strong>2016</strong>. Official Answer Keys only for{' '}
                <strong>2025</strong>, <strong>2023</strong>, and <strong>2022</strong>. 2020 is unavailable.
              </span>
            </div>
          )}

          {folderFilter === 'Entrance Exams' && (
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 bg-sky-50/60 px-3 py-2.5 rounded-lg">
              <span>
                <strong>AP &amp; TG EAPCET (2016–2026):</strong> Dedicated Entrance Hub includes shift-wise Master Question Papers, Official Answer Keys, Solved PDFs &amp; Mock Tests.
              </span>
              <button
                type="button"
                onClick={() => onNavigate('entrance-prep')}
                className="px-3 py-1.5 rounded-lg bg-sky-700 text-white font-semibold hover:bg-sky-800 cursor-pointer shrink-0"
              >
                Open Entrance Preparation Hub
              </button>
            </div>
          )}

          {folderFilter === 'Intermediate' &&
            ['2016', '2017', '2019', '2020', '2021', '2022'].includes(yearFilter) && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p>
                  <strong>{yearFilter} AP Intermediate Archive Status:</strong> No verified external PDF
                  links are available for {yearFilter}. Switch to <strong>2025</strong> (1st &amp; 2nd Yr),{' '}
                  <strong>2024</strong> (2nd Yr), <strong>2023</strong> (2nd Yr + M1A), or{' '}
                  <strong>2018</strong> (March 1st &amp; 2nd Yr) for complete PDFs.
                </p>
              </div>
            )}

          {/* Official AP Educational Portals & Archive Transparency Bar */}
          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600">
            <span>
              Every PDF link below is live-verified. Official board portals:{' '}
              <a
                href="https://bse.ap.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-700 hover:underline"
              >
                BSEAP (bse.ap.gov.in)
              </a>{' '}
              ·{' '}
              <a
                href="https://bieap.apcfss.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-700 hover:underline"
              >
                BIEAP (bieap.apcfss.in)
              </a>{' '}
              ·{' '}
              <a
                href="https://polycetap.nic.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-700 hover:underline"
              >
                SBTET POLYCET (polycetap.nic.in)
              </a>
            </span>
            <span className="text-slate-500">
              Official copies &amp; third-party archives are labeled explicitly per row.
            </span>
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">No question papers match your filters</p>
          <p className="text-sm text-slate-600">
            Reset the folder, year, state, source, or search term to view all {allPapers.length}{' '}
            archive entries.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              handleSelectFolder('All');
              setStateFilter('All');
              setMediumFilter('All');
              setSourceTypeFilter('All');
            }}
            className="px-4 py-2 rounded-lg bg-sky-700 text-white text-sm font-semibold cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>
              Showing <strong className="text-slate-900">{Math.min(visibleLimit, filtered.length)}</strong> of{' '}
              <strong className="text-slate-900">{filtered.length}</strong> entries
            </span>
            <span className="hidden sm:inline">
              Year · Subject · Session/Set · Source · Complete PDF &amp; Answer Key
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Paper, Subject &amp; Source</th>
                  <th className="py-3 px-4">Exam, Level &amp; Session / Set</th>
                  <th className="py-3 px-4">Year · Medium · Type</th>
                  <th className="py-3 px-4 text-right">File / Key</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.slice(0, visibleLimit).map((paper) => {
                  const isStoredOfficialPdf = Boolean(paper.pdfUrl);
                  const isZipBundle = Boolean(paper.pdfUrl?.toLowerCase().endsWith('.zip'));
                  const isUnverified = paper.availabilityStatus === 'not-verified';
                  const saved = isBookmarked('paper', paper.id);
                  const keyHref = paper.answerKeyUrl || paper.markingSchemeUrl;
                  const hasSeparateKey = Boolean(keyHref && keyHref !== paper.pdfUrl);
                  const isExternal = Boolean(paper.pdfUrl?.startsWith('http'));
                  const sourceBadgeClass =
                    paper.sourceType === 'Official'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : paper.sourceType === 'Third-Party Archive'
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : paper.sourceType === 'Admin Uploaded'
                          ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200';

                  return (
                    <tr key={paper.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-5 max-w-md">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900">{paper.title}</p>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">
                          <span className="font-medium text-sky-800">{paper.subjectFocus}</span>
                          {paper.streamOrBranch && (
                            <>
                              <span className="mx-1.5 text-slate-300">·</span>
                              <span>{paper.streamOrBranch}</span>
                            </>
                          )}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                          {paper.sourceType && (
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded border font-semibold ${sourceBadgeClass}`}
                            >
                              {paper.sourceType}
                            </span>
                          )}
                          {paper.sourceWebsite && (
                            <span className="text-slate-500">{paper.sourceWebsite}</span>
                          )}
                        </div>
                        {isUnverified && paper.statusNote && (
                          <p className="mt-1.5 text-xs text-amber-800 leading-relaxed">
                            {paper.statusNote}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap text-xs">
                        <p className="font-semibold text-slate-800">
                          {paper.examName} ({paper.level})
                        </p>
                        <p className="text-slate-600 mt-0.5">{paper.shiftOrSet}</p>
                        <p className="text-slate-500 mt-0.5">
                          {paper.stateName || 'Andhra Pradesh'}
                          {paper.examDate ? ` · ${paper.examDate}` : ''}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-600">
                        <p className="font-mono font-medium text-slate-900 tabular-nums">
                          {paper.year} · {paper.medium || 'English'}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          {paper.examType || 'Board Examination'} · {paper.duration}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-right font-mono text-xs font-medium tabular-nums whitespace-nowrap">
                        {isUnverified ? (
                          <span className="text-amber-700">Missing / Unavailable</span>
                        ) : isStoredOfficialPdf ? (
                          <div className="space-y-0.5">
                            <span className="block text-sky-800">{paper.fileSize}</span>
                            {paper.answerKeyUrl && (
                              <span className="block text-[11px] text-emerald-700">
                                + Official Answer Key
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-600">
                            Practice Set ({paper.sampleQuestions.length} Qs)
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {isUnverified ? (
                          <span className="text-xs text-amber-800 font-medium">
                            PDF unavailable externally
                          </span>
                        ) : (
                          <div className="inline-flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleSavePaper(paper)}
                              aria-label={saved ? 'Remove saved paper' : 'Save paper to dashboard'}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                                saved
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {saved ? (
                                <BookmarkCheck className="w-3.5 h-3.5" />
                              ) : (
                                <Bookmark className="w-3.5 h-3.5" />
                              )}
                              <span>{saved ? 'Saved' : 'Save'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openPaperModal(paper)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              {isZipBundle ? (
                                <>
                                  <FileArchive className="w-3.5 h-3.5 text-sky-700" />
                                  <span>ZIP Sets</span>
                                </>
                              ) : isStoredOfficialPdf ? (
                                <>
                                  <FileText className="w-3.5 h-3.5 text-sky-700" />
                                  <span>View PDF</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Practice ({paper.sampleQuestions.length} Qs)</span>
                                </>
                              )}
                            </button>

                            {hasSeparateKey && (
                              <a
                                href={keyHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                                <span>Key / MS</span>
                              </a>
                            )}
                            {paper.solutionsUrl && paper.solutionsUrl !== paper.pdfUrl && (
                              <a
                                href={paper.solutionsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-300 bg-sky-50 text-xs font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Solutions</span>
                              </a>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                onNavigate(
                                  'ai-assistant',
                                  `Help me understand and solve questions from ${paper.title} (${paper.boardName || paper.examName}, ${paper.year})`
                                )
                              }
                              title="Ask AI to explain a question from this paper"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-xs font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>AI Help</span>
                            </button>

                            {isStoredOfficialPdf ? (
                              <a
                                href={paper.pdfUrl}
                                download={`${paper.id}.${isZipBundle ? 'zip' : 'pdf'}`}
                                target={isExternal ? '_blank' : undefined}
                                rel={isExternal ? 'noopener noreferrer' : undefined}
                                onClick={() => recordPdfDownload(paper)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>{isZipBundle ? 'Download ZIP' : 'Download PDF'}</span>
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDownloadPaper(paper)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download Set</span>
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filtered.length > visibleLimit && (
            <div className="p-4 border-t border-slate-200 bg-slate-50 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 40)}
                className="px-5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
              >
                Load More Question Papers ({filtered.length - visibleLimit} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Full Official PDF Viewer Modal */}
      {pdfModal && (
        <PdfReaderModal
          modal={pdfModal}
          onClose={closePdfModal}
          onDownloadClick={async (m) => {
            if (m.paperMeta) {
              await recordPdfDownload(m.paperMeta);
            } else {
              showToast(`Downloading "${m.title}".`, { variant: 'success' });
            }
          }}
        />
      )}

      {/* Interactive Practice & Preview Modal for Solved Sets */}
      {previewPaper && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="paper-preview-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full flex flex-col max-h-[90vh]">
            {/* Sticky Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-emerald-700 tabular-nums">
                    {previewPaper.examName} · {previewPaper.year} · {previewPaper.shiftOrSet}
                  </p>
                  <h2
                    id="paper-preview-title"
                    className="mt-1 font-display text-xl font-bold text-slate-900"
                  >
                    {previewPaper.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewPaper(null)}
                  aria-label="Close preview"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setQuizMode('practice')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                      quizMode === 'practice'
                        ? 'bg-white text-sky-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    Practice Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuizMode('answer-key')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                      quizMode === 'answer-key'
                        ? 'bg-white text-emerald-800 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    Answer Key Mode
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono text-slate-700 tabular-nums">
                    Score: {scoreStats.correct} / {scoreStats.total} ({scoreStats.answered} answered)
                  </span>
                  {scoreStats.answered > 0 && (
                    <button
                      type="button"
                      onClick={() => setAnswers({})}
                      className="inline-flex items-center gap-1 text-sky-700 hover:text-sky-900 font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {paperSubjects.map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSubjectTab(subj)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      subjectTab === subj
                        ? 'bg-sky-700 text-white border-sky-700'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Questions List */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
              {visibleQuestions.map((q) => {
                const selectedOpt = answers[q.qNumber];
                const isAnswered = selectedOpt !== undefined;
                const isCorrect = selectedOpt === q.answer;
                const revealAnswer = quizMode === 'answer-key' || isAnswered;

                return (
                  <div
                    key={q.qNumber}
                    className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-sky-700 tabular-nums">
                        Question {q.qNumber} · {q.subject}
                      </p>
                      {isAnswered && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            isCorrect ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Correct</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Incorrect</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium text-slate-900">{q.question}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, idx) => {
                        const isChosen = selectedOpt === opt;
                        const isRightOpt = opt === q.answer;

                        let optClass =
                          'bg-white border-slate-200 text-slate-800 hover:border-sky-400';
                        if (revealAnswer && isRightOpt) {
                          optClass =
                            'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                        } else if (isChosen && !isRightOpt) {
                          optClass = 'bg-red-50 border-red-300 text-red-900';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.qNumber]: opt }))
                            }
                            className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${optClass}`}
                          >
                            {String.fromCharCode(65 + idx)}. {opt}
                          </button>
                        );
                      })}
                    </div>

                    {revealAnswer && (
                      <div className="pt-2 border-t border-slate-200/80 text-xs space-y-1">
                        <p className="font-semibold text-emerald-800">
                          Verified Answer: {q.answer}
                        </p>
                        {q.explanation && (
                          <p className="text-slate-600 leading-relaxed">{q.explanation}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 sm:p-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50 rounded-b-xl">
              <button
                type="button"
                onClick={() => handleCopyPaper(previewPaper)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Full Paper</span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const target = previewPaper;
                    setPreviewPaper(null);
                    openAsPdfReader(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sky-300 bg-white text-xs font-semibold text-sky-900 hover:bg-sky-50 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open PDF View</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPaper(previewPaper)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
