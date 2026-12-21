import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { PageKey } from '../types/portal';

interface NavbarProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
}

const TOP_LINKS: { label: string; target: PageKey; activeGroup: PageKey[] }[] = [
  { label: 'Home', target: 'home', activeGroup: ['home'] },
  {
    label: 'Boards',
    target: 'boards',
    activeGroup: ['boards', 'quizzes'],
  },
  {
    label: 'Pathways',
    target: 'after-10th',
    activeGroup: ['after-10th', 'after-inter', 'career-guidance'],
  },
  {
    label: 'Study & Exams',
    target: 'papers',
    activeGroup: ['courses', 'exams', 'papers', 'resources', 'entrance-prep'],
  },
  {
    label: 'Finders',
    target: 'scholarships',
    activeGroup: ['scholarships', 'colleges'],
  },
  {
    label: 'AI Assistant',
    target: 'ai-assistant',
    activeGroup: ['ai-assistant'],
  },
];

const SUB_NAVIGATION: { group: PageKey[]; items: { label: string; page: PageKey }[] }[] = [
  {
    group: ['boards', 'quizzes'],
    items: [
      { label: 'Education Boards Hub (AP, CBSE, ICSE, ISC)', page: 'boards' },
      { label: 'Interactive Board Quizzes & AI Generator', page: 'quizzes' },
      { label: 'All Previous Question Papers', page: 'papers' },
      { label: 'Textbooks & Study Materials', page: 'resources' },
    ],
  },
  {
    group: ['after-10th', 'after-inter', 'career-guidance'],
    items: [
      { label: 'After 10th Streams', page: 'after-10th' },
      { label: 'After Intermediate', page: 'after-inter' },
      { label: 'Career Guidance', page: 'career-guidance' },
    ],
  },
  {
    group: ['courses', 'exams', 'papers', 'resources', 'entrance-prep'],
    items: [
      { label: 'Previous Papers (AP, CBSE, ICSE, ISC)', page: 'papers' },
      { label: 'Entrance Prep (AP & TG EAPCET)', page: 'entrance-prep' },
      { label: 'Study Resources & Textbooks', page: 'resources' },
      { label: 'Board Quizzes', page: 'quizzes' },
      { label: 'Entrance Exams', page: 'exams' },
      { label: 'Courses Directory', page: 'courses' },
    ],
  },
  {
    group: ['scholarships', 'colleges'],
    items: [
      { label: 'Scholarship Finder', page: 'scholarships' },
      { label: 'College Finder', page: 'colleges' },
    ],
  },
  {
    group: ['dashboard', 'auth', 'admin'],
    items: [
      { label: 'Student Dashboard', page: 'dashboard' },
      { label: 'Admin Dashboard', page: 'admin' },
    ],
  },
];

const MOBILE_ALL_LINKS: { label: string; page: PageKey }[] = [
  { label: 'Home', page: 'home' },
  { label: 'Education Boards (AP, CBSE, ICSE, ISC)', page: 'boards' },
  { label: 'Interactive Board Quizzes', page: 'quizzes' },
  { label: 'AI Education Assistant', page: 'ai-assistant' },
  { label: 'Previous Papers (10th, 11th, 12th & JEE)', page: 'papers' },
  { label: 'Entrance Exam Prep (AP & TG EAPCET)', page: 'entrance-prep' },
  { label: 'Study Resources & Textbooks', page: 'resources' },
  { label: 'Scholarship Finder', page: 'scholarships' },
  { label: 'College Finder', page: 'colleges' },
  { label: 'Career Guidance Roadmaps', page: 'career-guidance' },
  { label: 'Entrance Exams (JEE, NEET, CUET)', page: 'exams' },
  { label: 'After 10th Streams', page: 'after-10th' },
  { label: 'After Intermediate Tracks', page: 'after-inter' },
  { label: 'Courses & Eligibility', page: 'courses' },
  { label: 'Admin Dashboard', page: 'admin' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const { firebaseUser, dashboardData, isAdmin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeSubGroup = SUB_NAVIGATION.find((g) => g.group.includes(currentPage));

  const studentLabel = firebaseUser
    ? dashboardData?.user?.fullName
      ? dashboardData.user.fullName.split(' ')[0]
      : 'Dashboard'
    : 'Student Login';

  const handleNav = (page: PageKey) => {
    setMobileOpen(false);
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-bold tracking-tight text-sky-900 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
        >
          VidyaPath
        </button>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {TOP_LINKS.map((item) => {
            const isActive = item.activeGroup.includes(currentPage);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 ${
                  isActive
                    ? 'border-emerald-600 text-sky-900 font-semibold'
                    : 'border-transparent hover:text-sky-800 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`hidden sm:inline-flex px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] items-center ${
                currentPage === 'admin'
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav(firebaseUser ? 'dashboard' : 'auth')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
              currentPage === 'dashboard' || currentPage === 'auth'
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-sky-700 text-white hover:bg-sky-800'
            }`}
          >
            {studentLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {activeSubGroup && (
        <div className="hidden md:block bg-slate-50 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center gap-6 text-xs font-medium">
            {activeSubGroup.items.map((sub) => {
              const active = currentPage === sub.page;
              return (
                <button
                  key={sub.page}
                  type="button"
                  onClick={() => handleNav(sub.page)}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-emerald-700 font-semibold'
                      : 'text-slate-600 hover:text-sky-800'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 max-h-[75vh] overflow-y-auto">
          {MOBILE_ALL_LINKS.map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={() => handleNav(item.page)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium min-h-[44px] transition-colors ${
                currentPage === item.page
                  ? 'bg-sky-50 text-sky-900 font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => handleNav(firebaseUser ? 'dashboard' : 'auth')}
              className="w-full text-left px-3 py-3 rounded-lg text-sm font-semibold min-h-[44px] bg-emerald-50 text-emerald-800"
            >
              {firebaseUser ? 'Student Dashboard' : 'Login & Student Registration'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
