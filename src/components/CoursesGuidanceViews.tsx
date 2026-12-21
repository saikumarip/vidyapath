import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, CheckCircle2, Search, X } from 'lucide-react';
import { CAREER_PATHWAYS, COURSES_CATALOG } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { CourseItem, PageKey } from '../types/portal';

interface CoursesViewProps {
  initialQuery?: string;
  onNavigate: (page: PageKey, queryPreset?: string) => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({ initialQuery = '', onNavigate }) => {
  const { firebaseUser, isBookmarked, toggleBookmark } = useAuth();
  const { showToast } = useToast();
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState<string>('All');
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const [modalFeedback, setModalFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COURSES_CATALOG.filter((course) => {
      const matchesCat = category === 'All' || course.category === category;
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.eligibility.toLowerCase().includes(q) ||
        course.entranceExam.toLowerCase().includes(q) ||
        course.opportunities.some((o) => o.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [category, search]);

  const handleSave = async (course: CourseItem, insideModal = false) => {
    if (!firebaseUser) {
      const msg = 'Sign in with your student account to save courses to your dashboard.';
      if (insideModal) setModalFeedback(msg);
      showToast(msg, {
        variant: 'info',
        actionLabel: 'Go to Student Login',
        onAction: () => {
          setSelectedCourse(null);
          onNavigate('auth');
        },
      });
      return;
    }
    try {
      const saved = await toggleBookmark({
        itemType: 'course',
        itemId: course.id,
        title: course.title,
        subtitle: `${course.category} · ${course.duration} · ${course.entranceExam}`,
      });
      const msg = saved
        ? `Saved "${course.title}" to your dashboard.`
        : `Removed "${course.title}" from saved courses.`;
      if (insideModal) setModalFeedback(msg);
      showToast(msg, { variant: 'success' });
    } catch (err: any) {
      const errText = err.message || 'Unable to update bookmark.';
      if (insideModal) setModalFeedback(errText);
      showToast(errText, { variant: 'error' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-sky-700">Courses Directory</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Course Details, Eligibility &amp; Opportunities
          </h1>
          <p className="mt-3 text-slate-600 text-base">
            Filter courses by discipline, review entrance requirements and tuition bands, and save
            your top options to your Student Dashboard.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter courses or exams..."
            aria-label="Filter courses"
            className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-sky-600"
          />
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter courses by category"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
        >
          {['All', 'Engineering', 'Medical', 'Degree', 'Diploma', 'Professional'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-white text-sky-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 tabular-nums">
          Showing {filtered.length} of {COURSES_CATALOG.length} courses
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">No matching courses found</p>
          <p className="text-sm text-slate-600">
            Clear your search filter or switch to another discipline category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
            className="px-4 py-2 rounded-lg bg-sky-700 text-white text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const saved = isBookmarked('course', course.id);
            return (
              <article
                key={course.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <p className="text-xs font-medium text-emerald-700">
                    {course.category} · {course.level} · {course.duration}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {course.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{course.overview}</p>

                  <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1.5">
                    <p>
                      <span className="font-semibold text-slate-800">Eligibility:</span>{' '}
                      {course.eligibility}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800">Entrance:</span>{' '}
                      {course.entranceExam}
                    </p>
                    <p className="tabular-nums">
                      <span className="font-semibold text-slate-800">Typical Fees:</span>{' '}
                      {course.feeRange}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setModalFeedback(null);
                      setSelectedCourse(course);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-sky-50 text-sky-800 text-xs font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
                  >
                    Opportunities &amp; Details
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSave(course, false)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      saved
                        ? 'bg-emerald-700 text-white'
                        : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {saved ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Course Details Modal */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-700">
                  {selectedCourse.category} · {selectedCourse.level} · {selectedCourse.duration}
                </p>
                <h2
                  id="course-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-slate-900"
                >
                  {selectedCourse.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                aria-label="Close course details"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalFeedback && (
              <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-center justify-between gap-3">
                <span>{modalFeedback}</span>
                {!firebaseUser && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourse(null);
                      onNavigate('auth');
                    }}
                    className="font-semibold underline text-sky-800 shrink-0 cursor-pointer"
                  >
                    Student Login
                  </button>
                )}
              </div>
            )}

            <p className="text-sm text-slate-600 leading-relaxed">{selectedCourse.overview}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs">
              <div>
                <p className="font-semibold text-slate-800">Entrance Route</p>
                <p className="mt-0.5 text-slate-600">{selectedCourse.entranceExam}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Starting Salary Range</p>
                <p className="mt-0.5 text-slate-600 tabular-nums">
                  {selectedCourse.startingSalary}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Annual Fee Bracket</p>
                <p className="mt-0.5 text-slate-600 tabular-nums">{selectedCourse.feeRange}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-800">Eligibility</p>
                <p className="mt-0.5 text-slate-600">{selectedCourse.eligibility}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Career Opportunities</h3>
              <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700">
                {selectedCourse.opportunities.map((role) => (
                  <li key={role} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{role}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setSelectedCourse(null);
                  onNavigate('colleges');
                }}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Explore Colleges
              </button>
              <button
                type="button"
                onClick={() => handleSave(selectedCourse, true)}
                className="px-4 py-2 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 cursor-pointer"
              >
                {isBookmarked('course', selectedCourse.id)
                  ? 'Remove from Saved'
                  : 'Save to Dashboard'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const CareerGuidanceView: React.FC<{ onNavigate: (page: PageKey) => void }> = ({
  onNavigate,
}) => {
  const [activeId, setActiveId] = useState<string>(CAREER_PATHWAYS[0].id);
  const activePath =
    CAREER_PATHWAYS.find((p) => p.id === activeId) || CAREER_PATHWAYS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <header className="max-w-3xl border-b border-slate-200 pb-8">
        <p className="text-sm font-medium text-emerald-700">Career Guidance &amp; Roadmaps</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          Step-by-Step Career Paths &amp; Future Scope
        </h1>
        <p className="mt-3 text-slate-600 text-base leading-relaxed">
          Select a target industry track to inspect the multi-year academic progression from Class 10
          and Intermediate through degree internships and entry roles.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-4 space-y-3">
          {CAREER_PATHWAYS.map((pathway) => {
            const isSelected = pathway.id === activePath.id;
            return (
              <button
                key={pathway.id}
                type="button"
                onClick={() => setActiveId(pathway.id)}
                className={`w-full text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-sky-50 border-sky-500 text-sky-950'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                }`}
              >
                <p className="text-xs font-medium text-emerald-700">
                  {pathway.entryPoint} · {pathway.recommendedStream}
                </p>
                <h2 className="mt-1 font-display text-base font-bold">{pathway.title}</h2>
                <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
                  {pathway.salaryTrajectory}
                </p>
              </button>
            );
          })}
        </aside>

        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200 pb-5">
            <p className="text-xs font-medium text-sky-700">
              Recommended Stream: {activePath.recommendedStream}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
              {activePath.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{activePath.summary}</p>
            <p className="mt-3 text-xs font-medium text-slate-700 tabular-nums">
              Compensation Outlook: {activePath.salaryTrajectory}
            </p>
          </div>

          <div className="space-y-6">
            {activePath.steps.map((step, index) => (
              <div
                key={step.stage}
                className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    0{index + 1}. {step.stage}
                  </h3>
                  <span className="font-mono text-xs text-emerald-700 tabular-nums">
                    {step.timeframe}
                  </span>
                </div>
                <p className="text-sm text-slate-700">{step.focus}</p>
                <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
                  {step.milestones.map((m) => (
                    <li key={m} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-900">Target Roles:</span>{' '}
              {activePath.targetRoles.join(' · ')}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('exams')}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Check Entrance Exams
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
              >
                Track in Dashboard
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
