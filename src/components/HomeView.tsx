import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  AFTER_10TH_TRACKS,
  AFTER_INTER_TRACKS,
  BOARD_SYLLABUS_CATALOG,
  CAREER_PATHWAYS,
  COLLEGES_DIRECTORY,
  COURSES_CATALOG,
  CURATED_STUDY_RESOURCES,
  EDUCATION_BOARDS,
  ENTRANCE_EXAMS,
  JEE_2027_SYLLABUS,
  MULTI_BOARD_QUIZZES,
  PREVIOUS_PAPERS,
  SCHOLARSHIPS_CATALOG,
} from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { PageKey, PlatformItemRecord } from '../types/portal';

interface HomeViewProps {
  onNavigate: (page: PageKey, searchPreset?: string) => void;
}

interface SearchHit {
  id: string;
  title: string;
  meta: string;
  page: PageKey;
  preset?: string;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [announcements, setAnnouncements] = useState<PlatformItemRecord[]>([]);
  const [heroImgError, setHeroImgError] = useState(false);
  const [engImgError, setEngImgError] = useState(false);
  const [medImgError, setMedImgError] = useState(false);
  const [libImgError, setLibImgError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/platform-info?type=announcement')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.items)) {
          setAnnouncements(data.items);
        }
      })
      .catch(() => {
        // Optional announcements strip stays hidden if unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const searchResults = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const hits: SearchHit[] = [];

    if (
      'ai education assistant'.includes(q) ||
      'assistant'.includes(q) ||
      q === 'ai' ||
      'career question'.includes(q)
    ) {
      hits.push({
        id: 'mod-ai-assistant',
        title: 'AI Education Assistant',
        meta: 'Ask questions about streams, exams, colleges, and career roadmaps',
        page: 'ai-assistant',
      });
    }

    if (
      'ap eapcet'.includes(q) ||
      'tg eapcet'.includes(q) ||
      'ts eamcet'.includes(q) ||
      'ap eamcet'.includes(q) ||
      'eapcet'.includes(q) ||
      'eamcet'.includes(q) ||
      'entrance preparation'.includes(q)
    ) {
      hits.push({
        id: 'mod-entrance-prep',
        title: 'Entrance Examination Preparation (AP EAPCET & TG EAPCET)',
        meta: '151+ Verified Complete EAPCET PYQs (2016–2026), Official Keys, Solutions & AI Mocks',
        page: 'entrance-prep',
        preset: query,
      });
    }

    EDUCATION_BOARDS.forEach((b) => {
      if (
        b.name.toLowerCase().includes(q) ||
        b.shortName.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `brd-${b.code}`,
          title: b.name,
          meta: `Education Board · ${b.tagline}`,
          page: 'boards',
          preset: query,
        });
      }
    });

    BOARD_SYLLABUS_CATALOG.forEach((syl) => {
      if (
        syl.subjectName.toLowerCase().includes(q) ||
        syl.boardName.toLowerCase().includes(q) ||
        syl.classLevel.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `syl-${syl.id}`,
          title: `${syl.boardName} Class ${syl.classLevel} ${syl.subjectName} Syllabus`,
          meta: `Syllabus (${syl.academicSession}) · ${syl.chapters.length} Units`,
          page: 'boards',
          preset: query,
        });
      }
    });

    MULTI_BOARD_QUIZZES.forEach((qz) => {
      if (
        qz.title.toLowerCase().includes(q) ||
        qz.subjectName.toLowerCase().includes(q) ||
        qz.boardName.toLowerCase().includes(q) ||
        'quiz'.includes(q)
      ) {
        hits.push({
          id: `qz-${qz.id}`,
          title: qz.title,
          meta: `Interactive Quiz · ${qz.boardName} · Class ${qz.classLevel}`,
          page: 'quizzes',
          preset: query,
        });
      }
    });

    if ('study resources'.includes(q) || 'notes'.includes(q) || 'formula'.includes(q)) {
      hits.push({
        id: 'mod-resources',
        title: 'Study Resources & Revision Notes',
        meta: 'Class 10, 11, 12 notes, formula sheets, and downloadable PDFs',
        page: 'resources',
        preset: query,
      });
    }

    AFTER_10TH_TRACKS.forEach((t) => {
      if (
        t.code.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `t10-${t.id}`,
          title: `${t.code} — ${t.title}`,
          meta: `After 10th Stream · ${t.duration}`,
          page: 'after-10th',
        });
      }
    });

    AFTER_INTER_TRACKS.forEach((t) => {
      if (
        t.category.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.programs.some((p) => p.toLowerCase().includes(q))
      ) {
        hits.push({
          id: `ti-${t.id}`,
          title: t.title,
          meta: `After Intermediate · ${t.category} · ${t.duration}`,
          page: 'after-inter',
        });
      }
    });

    COURSES_CATALOG.forEach((c) => {
      if (
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.entranceExam.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `c-${c.id}`,
          title: c.title,
          meta: `Course · ${c.level} · ${c.duration}`,
          page: 'courses',
          preset: query,
        });
      }
    });

    ENTRANCE_EXAMS.forEach((e) => {
      if (
        e.name.toLowerCase().includes(q) ||
        e.shortName.toLowerCase().includes(q) ||
        e.stream.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `e-${e.id}`,
          title: `${e.shortName} — ${e.name}`,
          meta: `Entrance Exam · ${e.level} · ${e.examWindow}`,
          page: 'exams',
          preset: e.shortName,
        });
      }
    });

    SCHOLARSHIPS_CATALOG.forEach((s) => {
      if (
        s.title.toLowerCase().includes(q) ||
        s.provider.toLowerCase().includes(q) ||
        s.providerType.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `s-${s.id}`,
          title: s.title,
          meta: `Scholarship · ${s.providerType} · ${s.amount}`,
          page: 'scholarships',
          preset: query,
        });
      }
    });

    PREVIOUS_PAPERS.forEach((p) => {
      if (p.availabilityStatus === 'not-verified') return;
      if (
        p.title.toLowerCase().includes(q) ||
        p.examName.toLowerCase().includes(q) ||
        p.level.toLowerCase().includes(q) ||
        p.subjectFocus.toLowerCase().includes(q) ||
        (p.streamOrBranch || '').toLowerCase().includes(q) ||
        (p.stateName || '').toLowerCase().includes(q) ||
        p.shiftOrSet.toLowerCase().includes(q) ||
        String(p.year).includes(q)
      ) {
        hits.push({
          id: `p-${p.id}`,
          title: p.title,
          meta: p.pdfUrl
            ? `Official Full Paper PDF · ${p.totalQuestions} Qs · ${p.year}`
            : `${p.stateName || 'Andhra Pradesh'} · ${p.examName} · ${p.year}`,
          page: p.examName.toUpperCase().includes('EAPCET') ? 'entrance-prep' : 'papers',
          preset: query,
        });
      }
    });

    CURATED_STUDY_RESOURCES.forEach((r) => {
      if (
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.classLevel.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `res-${r.id}`,
          title: r.title,
          meta: `Study Resource · ${r.category} · ${r.classLevel}`,
          page: 'resources',
          preset: query,
        });
      }
    });

    if (
      JEE_2027_SYLLABUS.title.toLowerCase().includes(q) ||
      'syllabus'.includes(q) ||
      '2027'.includes(q)
    ) {
      hits.push({
        id: 'syl-2027',
        title: JEE_2027_SYLLABUS.title,
        meta: `Official Syllabus PDF · ${JEE_2027_SYLLABUS.pageCount} Pages · JEE Main 2027`,
        page: 'papers',
      });
    }

    COLLEGES_DIRECTORY.forEach((col) => {
      if (
        col.name.toLowerCase().includes(q) ||
        col.city.toLowerCase().includes(q) ||
        col.state.toLowerCase().includes(q) ||
        col.acceptedExams.some((ex) => ex.toLowerCase().includes(q))
      ) {
        hits.push({
          id: `col-${col.id}`,
          title: col.name,
          meta: `College · ${col.city}, ${col.state} · ${col.nirfRank}`,
          page: 'colleges',
          preset: query,
        });
      }
    });

    CAREER_PATHWAYS.forEach((cp) => {
      if (
        cp.title.toLowerCase().includes(q) ||
        cp.recommendedStream.toLowerCase().includes(q) ||
        cp.targetRoles.some((r) => r.toLowerCase().includes(q))
      ) {
        hits.push({
          id: `cp-${cp.id}`,
          title: cp.title,
          meta: `Career Roadmap · ${cp.recommendedStream}`,
          page: 'career-guidance',
        });
      }
    });

    return hits.slice(0, 8);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      searchInputRef.current?.focus();
      showToast('Enter a topic such as MPC, B.Tech, NEET, CUET, Pragati, or IIT to search.', {
        variant: 'info',
      });
      return;
    }
    if (searchResults.length > 0) {
      onNavigate(searchResults[0].page, searchResults[0].preset);
    } else {
      onNavigate('courses', query);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Split Section */}
      <section className="bg-gradient-to-b from-sky-50/80 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-emerald-700">
                Class 10 to Undergraduate Career Navigator
              </p>

              <h1
                className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] max-w-2xl"
                style={{ textWrap: 'balance' }}
              >
                Plan your stream, exams, scholarships, and college path with clarity.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Compare After 10th and After Intermediate streams, inspect course eligibility,
                download previous-year papers, track national entrance schedules, and build a
                personalized academic checklist.
              </p>

              {/* Universal Search */}
              <div className="relative max-w-xl">
                <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search 10th, 11th, 12th papers, JEE, NEET, Scholarship, IIT..."
                      aria-label="Search courses, exams, scholarships, papers, study notes, and colleges"
                      className="w-full h-12 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-12 px-6 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Search Portal
                  </button>
                </form>

                {query.trim().length > 0 && (
                  <div className="mt-2 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden divide-y divide-slate-100">
                    {searchResults.length > 0 ? (
                      searchResults.map((hit) => (
                        <button
                          key={hit.id}
                          type="button"
                          onClick={() => onNavigate(hit.page, hit.preset)}
                          className="w-full text-left px-4 py-3 hover:bg-sky-50/70 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {hit.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate mt-0.5">{hit.meta}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-sky-700 shrink-0" />
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-sm text-slate-600">
                        No direct matches for &ldquo;{query}&rdquo;. Try searching JEE, NEET, 11th,
                        Scholarship, or ask the AI Education Assistant.
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('ai-assistant')}
                  className="inline-flex items-center gap-1.5 font-semibold text-sky-800 hover:text-sky-950 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  Ask AI Assistant
                </button>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('after-10th')}
                  className="inline-flex items-center gap-1.5 font-semibold text-sky-800 hover:text-sky-950 transition-colors cursor-pointer"
                >
                  After 10th <ArrowRight className="w-4 h-4" />
                </button>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('after-inter')}
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-900 transition-colors cursor-pointer"
                >
                  After Intermediate <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Dominant Visual Asset */}
            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-sky-900">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_campus_students_1795736101128.jpg"
                    alt="University students walking along a sunlit modern academic campus"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[280px] bg-gradient-to-br from-sky-800 to-emerald-700 flex flex-col items-center justify-center p-8 text-white text-center">
                    <GraduationCap className="w-12 h-12 mb-3 opacity-90" />
                    <p className="font-display font-semibold text-lg">
                      Structured Academic &amp; Career Planning
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Quick Access & Quantitative Strip below Hero Split */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('boards')}
              className="text-left p-5 bg-white border border-slate-200 rounded-xl hover:border-sky-400 transition-colors cursor-pointer"
            >
              <p className="font-mono text-2xl font-medium text-sky-800 tabular-nums">4 Boards</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">AP, CBSE, ICSE &amp; ISC</p>
              <p className="mt-0.5 text-xs text-slate-500">Syllabi, textbooks, PYQs &amp; sample papers</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('entrance-prep')}
              className="text-left p-5 bg-white border border-slate-200 rounded-xl hover:border-emerald-500 transition-colors cursor-pointer"
            >
              <p className="font-mono text-2xl font-medium text-emerald-700 tabular-nums">730+</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">PYQs, AP &amp; TG EAPCET</p>
              <p className="mt-0.5 text-xs text-slate-500">Verified Board, POLYCET &amp; EAPCET PDFs</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('quizzes')}
              className="text-left p-5 bg-white border border-slate-200 rounded-xl hover:border-sky-400 transition-colors cursor-pointer"
            >
              <p className="font-mono text-2xl font-medium text-sky-800 tabular-nums">Quizzes</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Interactive Board Quizzes</p>
              <p className="mt-0.5 text-xs text-slate-500">All boards &amp; streams + AI Quiz Builder</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ai-assistant')}
              className="text-left p-5 bg-white border border-slate-200 rounded-xl hover:border-emerald-500 transition-colors cursor-pointer"
            >
              <p className="font-mono text-2xl font-medium text-emerald-700 tabular-nums">AI</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">AI Study Assistant</p>
              <p className="mt-0.5 text-xs text-slate-500">Paper explanations, notes &amp; career help</p>
            </button>
          </div>
        </div>
      </section>

      {announcements.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-900">
              Latest Portal Updates
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {announcements.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-sky-100 rounded-lg p-4 flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                    {item.subtitle && (
                      <p className="text-xs text-slate-600 mt-1">{item.subtitle}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500 pt-1">
                    <span>{item.highlightMetric || item.category}</span>
                    {item.officialUrl && (
                      <a
                        href={item.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:text-sky-900"
                      >
                        Open Link <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stage Pathways Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Academic Pathways by Stage
            </h2>
            <p className="mt-1.5 text-slate-600 text-sm sm:text-base">
              Select your current educational milestone to inspect subject tracks, entrance routes,
              and future degree alignment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('career-guidance')}
            className="text-sm font-semibold text-sky-700 hover:text-sky-900 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Career Roadmaps <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: After 10th */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              {!engImgError ? (
                <img
                  src="/src/assets/images/stream_engineering_lab_1795736102862.jpg"
                  alt="Students collaborating in a modern engineering and computing lab"
                  referrerPolicy="no-referrer"
                  onError={() => setEngImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-sky-700 to-sky-900 flex items-center justify-center text-white">
                  <Compass className="w-10 h-10" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-xs font-medium text-sky-700">
                  Class 10 / SSC · 5 Core Streams
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                  After 10th Pathways
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Detailed breakdown of MPC, BiPC, Polytechnic Diploma, Arts (HEC), and Commerce
                  (MEC/CEC) with entrance links.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('after-10th')}
                className="w-full py-2.5 px-4 rounded-lg bg-sky-50 text-sky-800 font-semibold text-sm hover:bg-sky-100 transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>Compare After 10th Streams</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 2: After Intermediate */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              {!medImgError ? (
                <img
                  src="/src/assets/images/stream_medical_science_1795736102381.jpg"
                  alt="Medical and life sciences university laboratory"
                  referrerPolicy="no-referrer"
                  onError={() => setMedImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-emerald-700 to-teal-900 flex items-center justify-center text-white">
                  <BookOpen className="w-10 h-10" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-xs font-medium text-emerald-700">
                  10+2 / Intermediate · 4 Major Tracks
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                  After Intermediate Options
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Explore B.Tech engineering, MBBS &amp; allied health, honours degree programs,
                  and professional tracks like CA and Law.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('after-inter')}
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-50 text-emerald-800 font-semibold text-sm hover:bg-emerald-100 transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>Explore Degree Tracks</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 3: Exams, Papers & Colleges */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              {!libImgError ? (
                <img
                  src="/src/assets/images/campus_library_study_1795736102284.jpg"
                  alt="Students preparing for entrance exams inside a university library"
                  referrerPolicy="no-referrer"
                  onError={() => setLibImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-sky-800 to-emerald-800 flex items-center justify-center text-white">
                  <FileText className="w-10 h-10" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-xs font-medium text-sky-700">
                  Preparation &amp; Admissions · All India
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                  Exams, Papers &amp; Colleges
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Review marking schemes for JEE, NEET, and CUET, practice previous question
                  papers interactively, and shortlist accredited colleges.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('papers')}
                  className="py-2.5 px-3 rounded-lg bg-slate-100 text-slate-800 font-semibold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Previous Papers
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('colleges')}
                  className="py-2.5 px-3 rounded-lg bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 transition-colors cursor-pointer"
                >
                  College Directory
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Portal Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Complete Student Resource Directory
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Jump directly to any academic module or save items to your personalized student
                dashboard.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Student Dashboard
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="px-4 py-2 rounded-lg border border-sky-700 text-sky-800 text-sm font-semibold hover:bg-sky-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Admin Dashboard
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 pt-6">
            {[
              {
                num: '01.',
                title: 'Education Boards Hub (AP, CBSE, ICSE, ISC)',
                desc: 'Browse Class 10–12 syllabi, sample papers, textbooks, and official curriculum PDFs.',
                page: 'boards' as PageKey,
              },
              {
                num: '02.',
                title: 'Previous Papers & Answer Keys',
                desc: 'Access 730+ verified AP, CBSE, ICSE, ISC, POLYCET, EAPCET, and JEE PDFs.',
                page: 'papers' as PageKey,
              },
              {
                num: '03.',
                title: 'Entrance Prep (AP & TG EAPCET)',
                desc: 'Complete 2016–2026 AP & TG EAPCET shift papers, keys, solutions & AI mocks.',
                page: 'entrance-prep' as PageKey,
              },
              {
                num: '04.',
                title: 'Interactive Quizzes & AI Generator',
                desc: 'Test your preparation across all 4 education boards & EAPCET with explanations.',
                page: 'quizzes' as PageKey,
              },
              {
                num: '05.',
                title: 'AI Education & Study Assistant',
                desc: 'Explain board & EAPCET paper questions, generate notes, and compare boards.',
                page: 'ai-assistant' as PageKey,
              },
              {
                num: '06.',
                title: 'Scholarships, Colleges & Textbooks',
                desc: 'Search accredited colleges, scholarships, NCERT books, and exam guides.',
                page: 'scholarships' as PageKey,
              },
            ].map((item) => (
              <button
                key={item.num}
                type="button"
                onClick={() => onNavigate(item.page)}
                className="text-left group flex flex-col justify-between p-4 -m-2 rounded-lg hover:bg-sky-50/60 transition-colors cursor-pointer"
              >
                <div>
                  <span className="font-mono text-xs font-medium text-emerald-700">
                    {item.num}
                  </span>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900 group-hover:text-sky-800 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
