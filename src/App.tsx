import { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { After10thView, AfterIntermediateView } from './components/PathwaysViews';
import { CareerGuidanceView, CoursesView } from './components/CoursesGuidanceViews';
import { CollegesView, ScholarshipsView } from './components/ScholarshipsCollegesViews';
import { EntranceExamsView, PreviousPapersView } from './components/ExamsPapersViews';
import { AuthView, StudentDashboardView } from './components/AuthAndDashboardViews';
import { AiAssistantView } from './components/AiAssistantView';
import { StudyResourcesView } from './components/StudyResourcesView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { BoardsHubView } from './components/BoardsHubView';
import { QuizzesView } from './components/QuizzesView';
import { EntrancePrepView } from './components/EntrancePrepView';
import type { PageKey } from './types/portal';

function PortalShell({
  currentPage,
  searchPreset,
  onNavigate,
}: {
  currentPage: PageKey;
  searchPreset: string;
  onNavigate: (page: PageKey, queryPreset?: string) => void;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar currentPage={currentPage} onNavigate={(p) => onNavigate(p)} />

      <main className="flex-1">
        {currentPage === 'home' && <HomeView onNavigate={onNavigate} />}
        {currentPage === 'boards' && (
          <BoardsHubView initialQuery={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'quizzes' && (
          <QuizzesView initialQuery={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'ai-assistant' && (
          <AiAssistantView initialPrompt={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'after-10th' && <After10thView onNavigate={onNavigate} />}
        {currentPage === 'after-inter' && <AfterIntermediateView onNavigate={onNavigate} />}
        {currentPage === 'courses' && (
          <CoursesView initialQuery={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'scholarships' && (
          <ScholarshipsView initialQuery={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'career-guidance' && <CareerGuidanceView onNavigate={onNavigate} />}
        {currentPage === 'exams' && (
          <EntranceExamsView initialQuery={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'papers' && (
          <PreviousPapersView initialQuery={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'resources' && (
          <StudyResourcesView initialQuery={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'colleges' && (
          <CollegesView initialQuery={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'entrance-prep' && (
          <EntrancePrepView initialQuery={searchPreset} onNavigate={onNavigate} />
        )}
        {currentPage === 'auth' && <AuthView onNavigate={onNavigate} />}
        {currentPage === 'dashboard' && <StudentDashboardView onNavigate={onNavigate} />}
        {currentPage === 'admin' && <AdminDashboardView onNavigate={onNavigate} />}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-200">
            <div className="md:col-span-4 space-y-2">
              <p className="font-display text-lg font-bold text-sky-900">VidyaPath</p>
              <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
                Structured academic navigation for students moving from Class 10, 11, and 12 into
                engineering, medicine, commerce, law, and undergraduate degrees.
              </p>
            </div>

            <div className="md:col-span-4 space-y-2">
              <p className="text-xs font-semibold text-slate-900">Pathways &amp; Preparation</p>
              <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
                <button
                  type="button"
                  onClick={() => onNavigate('boards')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  Education Boards Hub
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('quizzes')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  Board Quizzes
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('ai-assistant')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  AI Assistant
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('after-10th')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  After 10th
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('after-inter')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  After Intermediate
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('resources')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  Study Resources
                </button>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2">
              <p className="text-xs font-semibold text-slate-900">Finders &amp; Dashboards</p>
              <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
                <button
                  type="button"
                  onClick={() => onNavigate('scholarships')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  Scholarship Finder
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('colleges')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  College Finder
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('entrance-prep')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  Entrance Prep (EAPCET)
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('exams')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  Entrance Exams
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('papers')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  Previous Papers
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  Student Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="text-left hover:text-sky-800 cursor-pointer"
                >
                  Admin Dashboard
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>&copy; 2026 VidyaPath Academic Portal. All student guidance resources.</p>
            <p>Verify final admission dates and fee schedules with official exam authorities.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageKey>('home');
  const [searchPreset, setSearchPreset] = useState<string>('');

  const handleNavigate = (page: PageKey, queryPreset?: string) => {
    setSearchPreset(queryPreset || '');
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AuthProvider>
      <ToastProvider onNavigate={(p) => handleNavigate(p)}>
        <PortalShell
          currentPage={currentPage}
          searchPreset={searchPreset}
          onNavigate={handleNavigate}
        />
      </ToastProvider>
    </AuthProvider>
  );
}
