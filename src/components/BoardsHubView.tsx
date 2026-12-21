import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Eye,
  FileArchive,
  FileText,
  GraduationCap,
  KeyRound,
  Layers,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  BOARD_SYLLABUS_CATALOG,
  CURATED_STUDY_RESOURCES,
  EDUCATION_BOARDS,
  MULTI_BOARD_QUIZZES,
  PREVIOUS_PAPERS,
} from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type {
  BoardCode,
  BoardSectionTab,
  BoardSyllabusItem,
  PageKey,
  PaperItem,
  QuizItem,
  StudyResourceItem,
} from '../types/portal';

interface BoardsHubViewProps {
  initialQuery?: string;
  onNavigate: (page: PageKey, queryPreset?: string) => void;
}

interface PdfModalState {
  title: string;
  subtitle: string;
  pdfUrl: string;
  previewUrl?: string;
  answerKeyUrl?: string;
  sourceWebsite?: string;
  sourceType?: string;
  paperMeta?: PaperItem;
}

export const BoardsHubView: React.FC<BoardsHubViewProps> = ({
  initialQuery = '',
  onNavigate,
}) => {
  const { firebaseUser, isBookmarked, toggleBookmark, logPaperDownload, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [selectedBoard, setSelectedBoard] = useState<'ALL' | BoardCode>('CBSE');
  const [activeSection, setActiveSection] = useState<BoardSectionTab>('overview');
  const [classFilter, setClassFilter] = useState<string>('All');
  const [yearFilter, setYearFilter] = useState<string>('All');
  const [streamFilter, setStreamFilter] = useState<string>('All');
  const [paperTypeFilter, setPaperTypeFilter] = useState<string>('All');
  const [languageFilter, setLanguageFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [search, setSearch] = useState<string>(initialQuery);

  const [uploadedPapers, setUploadedPapers] = useState<PaperItem[]>([]);
  const [customSyllabi, setCustomSyllabi] = useState<BoardSyllabusItem[]>([]);
  const [uploadedResources, setUploadedResources] = useState<StudyResourceItem[]>([]);
  const [customQuizzes, setCustomQuizzes] = useState<QuizItem[]>([]);
  const [expandedSyllabusId, setExpandedSyllabusId] = useState<string | null>(null);
  const [pdfModal, setPdfModal] = useState<PdfModalState | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(36);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/papers/uploaded').then((r) => (r.ok ? r.json() : { papers: [] })),
      fetch('/api/syllabus').then((r) => (r.ok ? r.json() : { syllabi: [] })),
      fetch('/api/resources').then((r) => (r.ok ? r.json() : { resources: [] })),
      fetch('/api/quizzes').then((r) => (r.ok ? r.json() : { quizzes: [] })),
    ])
      .then(([pData, sData, rData, qData]) => {
        if (!active) return;
        if (Array.isArray(pData.papers)) {
          setUploadedPapers(
            pData.papers.map((p: any) => ({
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
                      : 'AP State Board',
              stateName: p.stateName || 'All India',
              folderGroup: p.folderGroup || 'CBSE',
              examName: p.examName,
              year: p.year,
              academicSession: p.academicSession || `${p.year - 1}-${String(p.year).slice(-2)}`,
              paperType: p.paperType || 'Previous Year Paper',
              paperCode: p.paperCode || '',
              shiftOrSet: p.shiftOrSet || `Class ${p.classLevel}`,
              subjectFocus: p.subjectFocus,
              streamOrBranch: p.streamOrBranch || 'General',
              medium: p.medium || 'English',
              examType: p.examType || 'Board Examination',
              level: p.classLevel,
              totalQuestions: p.totalQuestions || 75,
              duration: p.duration || '3 Hours',
              fileSize: p.fileSize || 'Verified PDF',
              pdfUrl: p.hasUploadedFile ? `/api/papers/uploaded/${p.id}/pdf` : p.externalPdfUrl,
              answerKeyUrl: p.answerKeyUrl || undefined,
              sourceWebsite: p.sourceWebsite || 'StudentPath Cloud SQL',
              sourceType: p.sourceType || 'Admin Uploaded',
              paperFormat: 'Admin Uploaded PDF',
              availabilityStatus: 'verified-pdf',
              isUploaded: true,
              uploadedId: p.id,
              sampleQuestions: [],
            }))
          );
        }
        if (Array.isArray(sData.syllabi)) {
          setCustomSyllabi(sData.syllabi.filter((s: BoardSyllabusItem) => s.isCustomUploaded));
        }
        if (Array.isArray(rData.resources)) {
          setUploadedResources(
            rData.resources.map((r: any) => ({
              id: `uploaded-res-${r.id}`,
              title: r.title,
              boardCode: r.boardCode || 'ALL',
              category: r.category || 'Study Materials',
              classLevel: r.classLevel || '12th',
              streamName: r.streamName || 'General',
              subject: r.subject || 'General',
              language: r.language || 'English',
              academicSession: r.academicSession || '2025-26',
              description: r.description || '',
              externalUrl: r.externalUrl || undefined,
              pdfUrl: r.hasPdf ? `/api/resources/${r.id}/pdf` : undefined,
              fileSize: r.fileSize || undefined,
              sourceWebsite: 'StudentPath Cloud SQL',
              sourceType: 'Admin Uploaded',
              isUploaded: true,
              uploadedId: r.id,
            }))
          );
        }
        if (Array.isArray(qData.quizzes)) {
          setCustomQuizzes(qData.quizzes.filter((q: QuizItem) => q.isCustomUploaded));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setVisibleLimit(36);
  }, [
    selectedBoard,
    activeSection,
    classFilter,
    yearFilter,
    streamFilter,
    paperTypeFilter,
    languageFilter,
    sourceFilter,
    search,
  ]);

  const activeBoardInfo = useMemo(
    () => EDUCATION_BOARDS.find((b) => b.code === selectedBoard) || null,
    [selectedBoard]
  );

  const allPapers = useMemo(() => [...uploadedPapers, ...PREVIOUS_PAPERS], [uploadedPapers]);
  const allSyllabi = useMemo(() => [...customSyllabi, ...BOARD_SYLLABUS_CATALOG], [customSyllabi]);
  const allResources = useMemo(
    () => [...uploadedResources, ...CURATED_STUDY_RESOURCES],
    [uploadedResources]
  );
  const allQuizzes = useMemo(() => [...customQuizzes, ...MULTI_BOARD_QUIZZES], [customQuizzes]);

  const handleSelectBoard = (board: 'ALL' | BoardCode) => {
    setSelectedBoard(board);
    setClassFilter('All');
    setStreamFilter('All');
    setYearFilter('All');
    setPaperTypeFilter('All');
    setActiveSection('overview');
  };

  const effectiveClassFilter = useMemo(() => {
    if (classFilter !== 'All') return classFilter;
    return 'All';
  }, [classFilter]);

  const filteredSyllabi = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allSyllabi.filter((s) => {
      if (selectedBoard !== 'ALL' && s.boardCode !== selectedBoard) return false;
      if (effectiveClassFilter !== 'All' && s.classLevel !== effectiveClassFilter) return false;
      if (
        streamFilter !== 'All' &&
        !s.streamName.toLowerCase().includes(streamFilter.toLowerCase()) &&
        !s.streamName.includes('All')
      ) {
        return false;
      }
      if (
        languageFilter !== 'All' &&
        !(s.language || 'English').toLowerCase().includes(languageFilter.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const text = [
          s.subjectName,
          s.boardName,
          s.classLevel,
          s.streamName,
          s.subjectCode,
          ...s.chapters.flatMap((c) => [c.unitOrChapter, ...c.topics]),
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [allSyllabi, selectedBoard, effectiveClassFilter, streamFilter, languageFilter, search]);

  const filteredPapers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPapers.filter((p) => {
      const pBoard = p.boardCode || 'AP_BOARD';
      if (selectedBoard !== 'ALL' && pBoard !== selectedBoard) return false;

      if (effectiveClassFilter !== 'All') {
        if (effectiveClassFilter === '12th') {
          if (p.level !== '12th' && p.level !== 'Intermediate') return false;
        } else if (p.level !== effectiveClassFilter) {
          return false;
        }
      }

      if (yearFilter !== 'All' && String(p.year) !== yearFilter) return false;

      if (streamFilter !== 'All') {
        const st = (p.streamOrBranch || 'General').toLowerCase();
        if (!st.includes(streamFilter.toLowerCase()) && !st.includes('all')) return false;
      }

      if (activeSection === 'sample-papers') {
        if (p.paperType !== 'Sample Paper' && p.paperType !== 'Specimen Paper' && p.paperType !== 'Model Paper') {
          return false;
        }
      } else if (activeSection === 'answer-keys') {
        if (!p.answerKeyUrl && !p.markingSchemeUrl && p.paperType !== 'Answer Key') {
          return false;
        }
      } else if (activeSection === 'papers') {
        if (p.paperType && p.paperType !== 'Previous Year Paper' && p.availabilityStatus !== 'not-verified') {
          if (paperTypeFilter === 'All') {
            // show PYQs + Model papers on Papers tab unless user explicitly filters
          }
        }
      }

      if (paperTypeFilter !== 'All' && (p.paperType || 'Previous Year Paper') !== paperTypeFilter) {
        return false;
      }

      if (
        languageFilter !== 'All' &&
        !(p.medium || 'English').toLowerCase().includes(languageFilter.toLowerCase())
      ) {
        return false;
      }

      if (sourceFilter !== 'All' && (p.sourceType || '') !== sourceFilter) return false;

      if (q) {
        const text = [
          p.title,
          p.examName,
          p.boardName || '',
          p.subjectFocus,
          p.streamOrBranch || '',
          p.paperCode || '',
          p.shiftOrSet,
          String(p.year),
          p.sourceWebsite || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }

      return true;
    });
  }, [
    allPapers,
    selectedBoard,
    effectiveClassFilter,
    yearFilter,
    streamFilter,
    activeSection,
    paperTypeFilter,
    languageFilter,
    sourceFilter,
    search,
  ]);

  const filteredResources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allResources.filter((r) => {
      if (selectedBoard !== 'ALL' && r.boardCode && r.boardCode !== 'ALL' && r.boardCode !== selectedBoard) {
        return false;
      }
      if (effectiveClassFilter !== 'All' && r.classLevel !== effectiveClassFilter) return false;
      if (activeSection === 'textbooks' && r.category !== 'Textbooks') return false;
      if (
        activeSection === 'study-materials' &&
        r.category === 'Textbooks'
      ) {
        return false;
      }
      if (
        languageFilter !== 'All' &&
        !(r.language || 'English').toLowerCase().includes(languageFilter.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const text = [r.title, r.subject, r.description, r.category, r.classLevel]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [allResources, selectedBoard, effectiveClassFilter, activeSection, languageFilter, search]);

  const filteredQuizzes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allQuizzes.filter((qz) => {
      if (selectedBoard !== 'ALL' && qz.boardCode !== selectedBoard) return false;
      if (effectiveClassFilter !== 'All' && qz.classLevel !== effectiveClassFilter) return false;
      if (
        streamFilter !== 'All' &&
        !qz.streamName.toLowerCase().includes(streamFilter.toLowerCase()) &&
        !qz.streamName.includes('All')
      ) {
        return false;
      }
      if (q) {
        const text = [qz.title, qz.subjectName, qz.chapterName, qz.boardName, qz.streamName]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [allQuizzes, selectedBoard, effectiveClassFilter, streamFilter, search]);

  const boardStats = useMemo(() => {
    const map: Record<'ALL' | BoardCode, { papers: number; syllabi: number; quizzes: number }> = {
      ALL: {
        papers: allPapers.filter((p) => p.availabilityStatus !== 'not-verified').length,
        syllabi: allSyllabi.length,
        quizzes: allQuizzes.length,
      },
      AP_BOARD: { papers: 0, syllabi: 0, quizzes: 0 },
      CBSE: { papers: 0, syllabi: 0, quizzes: 0 },
      ICSE: { papers: 0, syllabi: 0, quizzes: 0 },
      ISC: { papers: 0, syllabi: 0, quizzes: 0 },
    };
    allPapers.forEach((p) => {
      if (p.availabilityStatus === 'not-verified') return;
      const b = (p.boardCode || 'AP_BOARD') as BoardCode;
      if (map[b]) map[b].papers += 1;
    });
    allSyllabi.forEach((s) => {
      if (map[s.boardCode]) map[s.boardCode].syllabi += 1;
    });
    allQuizzes.forEach((q) => {
      if (q.boardCode !== 'EAPCET' && map[q.boardCode]) {
        map[q.boardCode].quizzes += 1;
      }
    });
    return map;
  }, [allPapers, allSyllabi, allQuizzes]);

  const handleBookmark = async (
    itemType: 'paper' | 'syllabus' | 'resource' | 'quiz',
    itemId: string,
    title: string,
    subtitle: string
  ) => {
    if (!firebaseUser) {
      showToast('Sign in with your student account to save items to your dashboard.', {
        variant: 'info',
        actionLabel: 'Student Login',
        onAction: () => onNavigate('auth'),
      });
      return;
    }
    try {
      const saved = await toggleBookmark({ itemType, itemId, title, subtitle });
      showToast(
        saved ? `Saved "${title}" to your dashboard.` : `Removed "${title}" from saved items.`,
        { variant: 'success' }
      );
    } catch (err: any) {
      showToast(err.message || 'Unable to update bookmark.', { variant: 'error' });
    }
  };

  const handleDownloadAction = async (paper: PaperItem) => {
    if (firebaseUser) {
      await logPaperDownload({
        paperId: paper.id,
        paperTitle: paper.title,
        examName: paper.examName,
      });
      showToast(`Downloading "${paper.title}" and logged to your dashboard.`, {
        variant: 'success',
      });
    } else {
      showToast(`Downloading "${paper.title}".`, { variant: 'success' });
    }
  };

  const openPaperPreview = (paper: PaperItem) => {
    if (paper.availabilityStatus === 'not-verified') {
      showToast(paper.statusNote || 'Official PDF for this year is unavailable externally.', {
        variant: 'info',
      });
      return;
    }
    if (!paper.pdfUrl) {
      showToast('No direct PDF URL is attached to this entry.', { variant: 'info' });
      return;
    }
    if (paper.pdfUrl.toLowerCase().endsWith('.zip')) {
      const a = document.createElement('a');
      a.href = paper.pdfUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.download = `${paper.id}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      handleDownloadAction(paper);
      return;
    }
    setPdfModal({
      title: paper.title,
      subtitle: `${paper.boardName || paper.examName} · Class ${paper.level} · ${paper.year} · ${paper.fileSize}`,
      pdfUrl: paper.pdfUrl,
      previewUrl: paper.viewPdfUrl,
      answerKeyUrl: paper.answerKeyUrl || paper.markingSchemeUrl,
      sourceWebsite: paper.sourceWebsite,
      sourceType: paper.sourceType,
      paperMeta: paper,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-7">
        <div className="max-w-3xl space-y-2">
          <p className="text-sm font-medium text-emerald-700">
            All-India Multi-Board Curriculum &amp; Exam Archive
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Education Boards Hub: AP State Board, CBSE, ICSE &amp; ISC
          </h1>
          <p className="text-slate-600 text-base">
            Explore Class 10, 11, and 12 syllabi, official curriculum PDFs, previous-year papers,
            sample &amp; specimen papers, marking schemes, NCERT/SCERT textbooks, and interactive quizzes.
          </p>
        </div>

        <div className="relative w-full lg:w-84">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Physics, Accountancy, 2025, ICSE..."
            aria-label="Search boards, subjects, papers, and syllabi"
            className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-sky-600"
          />
        </div>
      </header>

      {/* Board Selector Cards */}
      <section aria-label="Select Education Board" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => handleSelectBoard('ALL')}
          className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
            selectedBoard === 'ALL'
              ? 'bg-sky-800 border-sky-800 text-white shadow-sm'
              : 'bg-white border-slate-200 text-slate-900 hover:border-sky-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-mono">
            <span>ALL INDIA</span>
            <span>{boardStats.ALL.papers} Papers</span>
          </div>
          <p className="mt-2 font-display text-base font-bold">All 4 Boards</p>
          <p className={`mt-1 text-xs ${selectedBoard === 'ALL' ? 'text-sky-100' : 'text-slate-500'}`}>
            Unified search across AP, CBSE, ICSE &amp; ISC
          </p>
        </button>

        {EDUCATION_BOARDS.map((board) => {
          const active = selectedBoard === board.code;
          const st = boardStats[board.code];
          return (
            <button
              key={board.code}
              type="button"
              onClick={() => handleSelectBoard(board.code)}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-800 border-sky-800 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-900 hover:border-sky-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span>{board.shortName}</span>
                <span>{st.papers} PDFs</span>
              </div>
              <p className="mt-2 font-display text-base font-bold leading-snug">
                {board.code === 'AP_BOARD'
                  ? 'AP State Board'
                  : board.code === 'CBSE'
                    ? 'CBSE (10, 11 & 12)'
                    : board.code === 'ICSE'
                      ? 'ICSE (Class 10)'
                      : 'ISC (Class 11 & 12)'}
              </p>
              <p className={`mt-1 text-xs line-clamp-2 ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                {board.tagline}
              </p>
            </button>
          );
        })}
      </section>

      {/* Active Board Overview Strip + Official Portal Links */}
      {activeBoardInfo && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-700">
              <span>{activeBoardInfo.region}</span>
              <span aria-hidden="true">·</span>
              <span>{activeBoardInfo.coverageSummary}</span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">{activeBoardInfo.name}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{activeBoardInfo.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={activeBoardInfo.officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span>Official Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={activeBoardInfo.academicPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-sky-200 bg-sky-50 text-xs font-semibold text-sky-900 hover:bg-sky-100"
            >
              <span>Academic Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            {activeBoardInfo.secondaryPortalUrl && (
              <a
                href={activeBoardInfo.secondaryPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                <span>{activeBoardInfo.secondaryPortalLabel || 'Secondary Portal'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </section>
      )}

      {/* Inside Each Board: Class Quick Switcher + Section Navigation */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          {/* Class Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600 mr-1">Class:</span>
            {(activeBoardInfo
              ? ['All', ...activeBoardInfo.classesSupported]
              : ['All', '10th', '11th', '12th', 'Diploma']
            ).map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassFilter(cls)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  classFilter === cls
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cls === 'All' ? 'All Classes' : cls === 'Diploma' ? 'POLYCET / Diploma' : `Class ${cls}`}
              </button>
            ))}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
            >
              + Manage Board Syllabi, Papers &amp; Quizzes
            </button>
          )}
        </div>

        {/* Inside Board Section Tabs */}
        <div role="tablist" aria-label="Board resource sections" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'overview', label: 'Board Overview' },
              { id: 'syllabus', label: `Syllabus (${filteredSyllabi.length})` },
              { id: 'papers', label: `Previous Year Papers (${filteredPapers.length})` },
              { id: 'sample-papers', label: 'Sample & Specimen Papers' },
              { id: 'answer-keys', label: 'Answer Keys & Marking Schemes' },
              { id: 'study-materials', label: 'Study Materials' },
              { id: 'textbooks', label: 'Textbooks (NCERT / CISCE / SCERT)' },
              { id: 'quizzes', label: `Quizzes (${filteredQuizzes.length})` },
            ] as { id: BoardSectionTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeSection === tab.id
                  ? 'bg-sky-700 text-white'
                  : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Multi-Facet Filters (Year, Stream, Paper Type, Language, Source) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100">
          <select
            aria-label="Filter by academic year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
          >
            <option value="All">All Years (2016–2026)</option>
            {['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016'].map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by stream"
            value={streamFilter}
            onChange={(e) => setStreamFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
          >
            <option value="All">All Streams</option>
            <option value="General">General (Class 10)</option>
            <option value="Science">Science</option>
            <option value="Commerce">Commerce</option>
            <option value="Humanities">Humanities</option>
            <option value="MPC">MPC (AP Inter)</option>
            <option value="BiPC">BiPC (AP Inter)</option>
            <option value="CEC">CEC / MEC</option>
            <option value="POLYCET">POLYCET</option>
          </select>

          <select
            aria-label="Filter by paper type"
            value={paperTypeFilter}
            onChange={(e) => setPaperTypeFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
          >
            <option value="All">All Paper Types</option>
            <option value="Previous Year Paper">Previous Year Paper</option>
            <option value="Sample Paper">Official Sample Paper</option>
            <option value="Specimen Paper">Specimen Paper</option>
            <option value="Model Paper">Official Model Paper</option>
            <option value="Answer Key">Answer Key Only</option>
          </select>

          <select
            aria-label="Filter by language"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
          >
            <option value="All">All Languages</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Telugu">Telugu</option>
            <option value="Sanskrit">Sanskrit</option>
            <option value="Urdu">Urdu</option>
          </select>

          <select
            aria-label="Filter by source authenticity"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 col-span-2 sm:col-span-1"
          >
            <option value="All">All Sources</option>
            <option value="Official">Official Board Portal</option>
            <option value="Third-Party Archive">Third-Party Verified Mirror</option>
            <option value="Admin Uploaded">Admin Uploaded</option>
          </select>
        </div>
      </section>

      {/* OVERVIEW SECTION */}
      {activeSection === 'overview' && (
        <div className="space-y-8">
          {/* Quick Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="font-mono text-2xl font-medium text-sky-800 tabular-nums">
                {filteredSyllabi.length}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Subject Syllabi</p>
              <p className="text-xs text-slate-500">Chapter-wise topics &amp; official 2025–26 PDFs</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="font-mono text-2xl font-medium text-emerald-700 tabular-nums">
                {filteredPapers.filter((p) => p.availabilityStatus !== 'not-verified').length}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Verified Papers &amp; SQPs</p>
              <p className="text-xs text-slate-500">Direct PDFs, ZIP set bundles &amp; marking schemes</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="font-mono text-2xl font-medium text-sky-800 tabular-nums">
                {filteredResources.length}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Textbooks &amp; Notes</p>
              <p className="text-xs text-slate-500">NCERT chapters, revision guides &amp; formulas</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="font-mono text-2xl font-medium text-emerald-700 tabular-nums">
                {filteredQuizzes.length}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Interactive Quizzes</p>
              <p className="text-xs text-slate-500">Board-aligned + AI Quiz Generator</p>
            </div>
          </div>

          {/* Highlighted Syllabi Preview */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Complete Subject Syllabi (2025–26 Session)
              </h2>
              <button
                type="button"
                onClick={() => setActiveSection('syllabus')}
                className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                View All {filteredSyllabi.length} Syllabi
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSyllabi.slice(0, 6).map((syl) => (
                <div
                  key={syl.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <p className="text-xs font-medium text-emerald-700">
                      {syl.boardName} · Class {syl.classLevel} · {syl.academicSession}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                      {syl.subjectName}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {syl.streamName} · {syl.chapters.length} Units · Revised {syl.revisionYear}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSection('syllabus');
                        setExpandedSyllabusId(syl.id);
                      }}
                      className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
                    >
                      Inspect Chapters
                    </button>
                    {syl.curriculumPdfUrl && (
                      <>
                        <span className="text-slate-300">·</span>
                        <a
                          href={syl.curriculumPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Official PDF</span>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Highlighted Verified Papers Preview */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Verified Question Papers &amp; Sample Papers
              </h2>
              <button
                type="button"
                onClick={() => setActiveSection('papers')}
                className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                Browse All {filteredPapers.length} Papers
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPapers
                .filter((p) => p.availabilityStatus !== 'not-verified')
                .slice(0, 6)
                .map((paper) => (
                  <div
                    key={paper.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-medium text-emerald-700">
                        {paper.boardName || paper.examName} · Class {paper.level} · {paper.year} ·{' '}
                        {paper.paperType || 'Question Paper'}
                      </p>
                      <h3 className="font-display text-base font-bold text-slate-900 truncate">
                        {paper.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {paper.subjectFocus} · {paper.sourceType} ({paper.sourceWebsite})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openPaperPreview(paper)}
                      className="px-3 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 shrink-0 cursor-pointer"
                    >
                      {paper.pdfUrl?.endsWith('.zip') ? 'Download ZIP' : 'Open PDF'}
                    </button>
                  </div>
                ))}
            </div>
          </div>

          {/* Quizzes & AI Strip */}
          <div className="bg-gradient-to-r from-sky-50 to-emerald-50 border border-sky-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-emerald-800">
                Practice &amp; AI Revision Support
              </p>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Test yourself with {filteredQuizzes.length} board quizzes or ask the AI Tutor to explain any paper
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Switch between official board question explanations, chapter revision notes, cross-board comparisons, and AI practice quizzes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('quizzes', selectedBoard === 'ALL' ? '' : selectedBoard)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>Open Board Quizzes</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai-assistant')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-sky-300 bg-white text-sky-900 text-xs font-semibold hover:bg-sky-50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-sky-700" />
                <span>Ask AI Assistant</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SYLLABUS SECTION */}
      {activeSection === 'syllabus' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Complete Chapter-Wise Syllabus &amp; Official Curriculum PDFs ({filteredSyllabi.length})
            </h2>
            <p className="text-xs text-slate-500">
              Click any subject card to expand chapter topics, subtopics, and practical syllabus.
            </p>
          </div>

          {filteredSyllabi.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <p className="text-base font-semibold text-slate-900">No syllabi match your filters</p>
              <p className="text-sm text-slate-600">
                Clear your class, stream, or search term to inspect all 18 subject syllabi across AP, CBSE, ICSE, and ISC.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSyllabi.map((syl) => {
                const isExpanded = expandedSyllabusId === syl.id;
                const saved = isBookmarked('syllabus', syl.id);
                return (
                  <article
                    key={syl.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-emerald-700">
                          {syl.boardName} · Class {syl.classLevel} · {syl.streamName}
                          {syl.subjectCode ? ` · Code ${syl.subjectCode}` : ''} · Session{' '}
                          {syl.academicSession} (Revised {syl.revisionYear})
                        </p>
                        <h3 className="font-display text-xl font-bold text-slate-900">
                          {syl.subjectName}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {syl.chapters.length} Units / Chapters covered
                          {syl.practicalSyllabus ? ' · Includes Practical / Internal Assessment Syllabus' : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleBookmark(
                              'syllabus',
                              syl.id,
                              `${syl.boardName} Class ${syl.classLevel} ${syl.subjectName} Syllabus`,
                              `Session ${syl.academicSession} · ${syl.streamName}`
                            )
                          }
                          className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                            saved
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                          <span>{saved ? 'Saved' : 'Save'}</span>
                        </button>

                        {syl.curriculumPdfUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPdfModal({
                                title: `${syl.boardName} Class ${syl.classLevel} — ${syl.subjectName} Syllabus`,
                                subtitle: `${syl.curriculumPdfSource || 'Official Curriculum'} · Session ${syl.academicSession}`,
                                pdfUrl: syl.curriculumPdfUrl!,
                                sourceWebsite: syl.curriculumPdfSource,
                                sourceType: 'Official',
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Official Syllabus PDF</span>
                          </button>
                        )}

                        <a
                          href={syl.officialWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <span>Portal</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSyllabusId(isExpanded ? null : syl.id)
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
                        >
                          <span>{isExpanded ? 'Hide Chapters' : 'View Chapters'}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {syl.chapters.map((ch, idx) => (
                            <div
                              key={idx}
                              className="bg-white border border-slate-200 rounded-lg p-4 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-display text-sm font-bold text-sky-900">
                                  {ch.unitOrChapter}
                                </h4>
                                {ch.weightage && (
                                  <span className="font-mono text-xs font-semibold text-emerald-700 shrink-0">
                                    {ch.weightage}
                                  </span>
                                )}
                              </div>
                              <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                                {ch.topics.map((t, tIdx) => (
                                  <li key={tIdx}>{t}</li>
                                ))}
                              </ul>
                              {ch.subtopics && ch.subtopics.length > 0 && (
                                <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                                  <span className="font-semibold text-slate-700">Subtopics:</span>{' '}
                                  {ch.subtopics.join(' · ')}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>

                        {syl.practicalSyllabus && (
                          <div className="bg-sky-50 border border-sky-200 rounded-lg p-4 text-xs text-sky-950 space-y-1">
                            <p className="font-semibold">Practical / Internal Assessment Syllabus</p>
                            <p className="leading-relaxed">{syl.practicalSyllabus}</p>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(
                                'ai-assistant',
                                `Create chapter-wise revision notes for ${syl.boardName} Class ${syl.classLevel} ${syl.subjectName} (${syl.academicSession})`
                              )
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 hover:text-sky-950 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Generate AI Chapter Revision Notes for {syl.subjectName}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onNavigate('quizzes', syl.subjectName)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                          >
                            <Trophy className="w-3.5 h-3.5" />
                            <span>Practice {syl.subjectName} Quiz</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PAPERS / SAMPLE PAPERS / ANSWER KEYS SECTIONS */}
      {(activeSection === 'papers' ||
        activeSection === 'sample-papers' ||
        activeSection === 'answer-keys') && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">
                Official Archive Transparency &amp; File Formats
              </p>
              <p className="leading-relaxed">
                Every PDF and ZIP bundle shown here is live-verified. Official CBSE main board papers
                from <strong>cbse.gov.in</strong> span <strong>2022–2025</strong> (many multi-region sets are official <code>.zip</code> bundles),
                official CBSE Sample Papers &amp; Marking Schemes span <strong>2020–21 to 2025–26</strong>,
                and verified ICSE Class 10 &amp; ISC Class 12 papers cover <strong>2023–2025</strong>. Missing external archives (such as CBSE 2016–2021, CBSE/ISC Class 11 school-level exams, and ICSE/ISC 2016–2022) are explicitly documented rather than fabricated.
              </p>
            </div>
          </div>

          {filteredPapers.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <p className="text-base font-semibold text-slate-900">
                No papers match your active board &amp; filters
              </p>
              <p className="text-sm text-slate-600">
                Try changing Year, Stream, Paper Type, or switching to All Boards.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Showing <strong className="text-slate-900">{Math.min(visibleLimit, filteredPapers.length)}</strong> of{' '}
                  <strong className="text-slate-900">{filteredPapers.length}</strong> entries
                </span>
                <span>Board · Class · Year · Paper Type · Direct PDF / Marking Scheme</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-5">Paper Title &amp; Source</th>
                      <th className="py-3 px-4">Board · Class · Stream</th>
                      <th className="py-3 px-4">Year · Type · Set</th>
                      <th className="py-3 px-4 text-right">Format</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredPapers.slice(0, visibleLimit).map((paper) => {
                      const isUnverified = paper.availabilityStatus === 'not-verified';
                      const isZip = Boolean(paper.pdfUrl?.toLowerCase().endsWith('.zip'));
                      const keyUrl = paper.answerKeyUrl || paper.markingSchemeUrl;
                      const saved = isBookmarked('paper', paper.id);

                      return (
                        <tr key={paper.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-5 max-w-md">
                            <p className="font-semibold text-slate-900">{paper.title}</p>
                            <p className="text-xs text-slate-600 mt-0.5">
                              <span className="font-medium text-sky-800">{paper.subjectFocus}</span>
                              {paper.paperCode ? ` · ${paper.paperCode}` : ''}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-1">
                              <span className="font-semibold text-emerald-700">{paper.sourceType}</span>
                              {paper.sourceWebsite ? ` · ${paper.sourceWebsite}` : ''}
                            </p>
                            {isUnverified && paper.statusNote && (
                              <p className="mt-1.5 text-xs text-amber-800">{paper.statusNote}</p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                            <p className="font-semibold text-slate-800">
                              {paper.boardName || paper.examName}
                            </p>
                            <p className="text-slate-600">
                              Class {paper.level} · {paper.streamOrBranch || 'General'}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                            <p className="font-mono font-medium text-slate-900 tabular-nums">
                              {paper.year} · {paper.medium || 'English'}
                            </p>
                            <p className="text-slate-500">
                              {paper.paperType || 'Question Paper'} · {paper.shiftOrSet}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-xs whitespace-nowrap">
                            {isUnverified ? (
                              <span className="text-amber-700">Unavailable</span>
                            ) : (
                              <div>
                                <span className="block text-sky-800">{paper.fileSize}</span>
                                {keyUrl && (
                                  <span className="block text-[11px] text-emerald-700">
                                    + Marking Scheme / Key
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            {isUnverified ? (
                              <span className="text-xs text-amber-800 font-medium">Notice Only</span>
                            ) : (
                              <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleBookmark(
                                      'paper',
                                      paper.id,
                                      paper.title,
                                      `${paper.boardName || paper.examName} · ${paper.year} · ${paper.subjectFocus}`
                                    )
                                  }
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                                    saved
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                      : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                                  }`}
                                >
                                  {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                                </button>

                                {paper.pdfUrl && (
                                  <button
                                    type="button"
                                    onClick={() => openPaperPreview(paper)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                                  >
                                    {isZip ? (
                                      <>
                                        <FileArchive className="w-3.5 h-3.5 text-sky-700" />
                                        <span>ZIP Bundle</span>
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="w-3.5 h-3.5 text-sky-700" />
                                        <span>View PDF</span>
                                      </>
                                    )}
                                  </button>
                                )}

                                {keyUrl && (
                                  <a
                                    href={keyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                                  >
                                    <KeyRound className="w-3.5 h-3.5" />
                                    <span>Key / MS</span>
                                  </a>
                                )}

                                {paper.pdfUrl && (
                                  <a
                                    href={paper.pdfUrl}
                                    download={`${paper.id}.${isZip ? 'zip' : 'pdf'}`}
                                    target={paper.pdfUrl.startsWith('http') ? '_blank' : undefined}
                                    rel={paper.pdfUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                                    onClick={() => handleDownloadAction(paper)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Download</span>
                                  </a>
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

              {filteredPapers.length > visibleLimit && (
                <div className="p-4 border-t border-slate-200 bg-slate-50 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((prev) => prev + 40)}
                    className="px-5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
                  >
                    Load More Papers ({filteredPapers.length - visibleLimit} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* STUDY MATERIALS & TEXTBOOKS SECTIONS */}
      {(activeSection === 'study-materials' || activeSection === 'textbooks') && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            {activeSection === 'textbooks'
              ? `Official Textbooks & NCERT Chapter PDFs (${filteredResources.length})`
              : `Study Materials, Formula Sheets & Board Guides (${filteredResources.length})`}
          </h2>
          {filteredResources.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              No study materials or textbooks match the current board/class filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredResources.map((res) => {
                const saved = isBookmarked('resource', res.id);
                return (
                  <article
                    key={res.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-emerald-700">
                        {res.category} · Class {res.classLevel} · {res.subject}
                      </p>
                      <h3 className="font-display text-lg font-bold text-slate-900">{res.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{res.description}</p>
                      {res.highlights && res.highlights.length > 0 && (
                        <ul className="text-xs text-slate-600 list-disc pl-4 space-y-1 pt-1">
                          {res.highlights.slice(0, 3).map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <div className="flex flex-wrap items-center gap-2">
                        {res.pdfUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPdfModal({
                                title: res.title,
                                subtitle: `${res.category} · Class ${res.classLevel} · ${res.subject}`,
                                pdfUrl: res.pdfUrl!,
                                sourceWebsite: res.sourceWebsite,
                                sourceType: res.sourceType,
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Open PDF</span>
                          </button>
                        )}
                        {res.externalUrl && (
                          <a
                            href={res.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-xs font-semibold text-sky-900 hover:bg-sky-100"
                          >
                            <span>Official Link</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleBookmark(
                            'resource',
                            res.id,
                            res.title,
                            `${res.category} · Class ${res.classLevel} · ${res.subject}`
                          )
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                          saved
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* QUIZZES SECTION */}
      {activeSection === 'quizzes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Interactive Board Quizzes ({filteredQuizzes.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Launch any curated syllabus quiz or generate custom AI practice MCQs inside the Quiz Arena.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quizzes', selectedBoard === 'ALL' ? '' : selectedBoard)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              <span>Open Full Quiz Runner &amp; AI Generator</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredQuizzes.map((qz) => (
              <div
                key={qz.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-emerald-700">
                    {qz.boardName} · Class {qz.classLevel} · {qz.streamName}
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900">{qz.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{qz.description}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <span className="font-mono text-slate-500">
                    {qz.questions.length} Qs · {qz.durationMinutes} min · {qz.difficulty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('quizzes', qz.title)}
                    className="px-3.5 py-1.5 rounded-lg bg-sky-700 text-white font-semibold hover:bg-sky-800 cursor-pointer"
                  >
                    Start Quiz
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PDF Reader Modal */}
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
                <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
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
                    <span>Marking Scheme / Key</span>
                  </a>
                )}
                <a
                  href={pdfModal.previewUrl || pdfModal.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Tab</span>
                </a>
                <a
                  href={pdfModal.pdfUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (pdfModal.paperMeta) handleDownloadAction(pdfModal.paperMeta);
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

            <div className="flex-1 bg-slate-100 min-h-[66vh] relative overflow-hidden">
              <iframe
                src={pdfModal.previewUrl || pdfModal.pdfUrl}
                title={pdfModal.title}
                className="w-full h-[70vh] border-0"
              />
            </div>

            <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50 rounded-b-xl flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <span>
                {pdfModal.sourceWebsite
                  ? `Source: ${pdfModal.sourceWebsite}${pdfModal.sourceType ? ` (${pdfModal.sourceType})` : ''}`
                  : 'Verified Educational PDF'}
              </span>
              <button
                type="button"
                onClick={() => setPdfModal(null)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
