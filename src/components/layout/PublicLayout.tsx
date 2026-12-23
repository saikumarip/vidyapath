import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CloudOff,
  Download,
  Globe2,
  LayoutDashboard,
  LogIn,
  Menu,
  MessageCircle,
  RefreshCw,
  Wifi,
  X,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, UI_COPY } from '../../data/skillproCatalog';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useSkillPro } from '../../context/SkillProContext';
import { SkillProLogo } from '../common/SkillProLogo';
import type { WorkerLanguage } from '../../types/rpl';

type InfoModalType = 'privacy' | 'terms' | 'help' | null;

export function PublicLayout() {
  const navigate = useNavigate();
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const {
    language,
    setLanguage,
    session,
    isOffline,
    setManualOffline,
    offlineQueue,
    handleSyncQueue,
    syncing,
    toast,
  } = useSkillPro();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);

  const copy = UI_COPY[language] || UI_COPY.en;
  const dashboardPath =
    session?.role === 'admin'
      ? '/admin/dashboard'
      : session?.role === 'assessor'
        ? '/assessor/dashboard'
        : '/worker/dashboard';

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/about', label: 'About Us' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/contact', label: 'Contact' },
  ];

  const infoContent: Record<Exclude<InfoModalType, null>, { title: string; body: string }> = {
    privacy: {
      title: 'Privacy Policy',
      body: 'Worker profiles, voice descriptions, and uploaded work photos are stored only for Recognition of Prior Learning (RPL) assessment and authorised assessor verification. Personal data is never sold or shared with advertisers.',
    },
    terms: {
      title: 'Terms and Conditions',
      body: 'AI-generated competency summaries on SkillPro AI are assistive only and do not constitute official certification. Final RPL certification decisions rest strictly with authorised human assessors.',
    },
    help: {
      title: 'Help and Support',
      body: 'Prefer speaking over typing? Register or open Voice Input inside the Worker Dashboard to speak in English, Telugu, or Hindi. Draft submissions save locally even when internet drops.',
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1F3A] overflow-x-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 no-print">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-4">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <SkillProLogo size="md" tone="dark" />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-blue-700 font-semibold' : 'hover:text-[#0B1F3A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:inline-flex items-center gap-1.5 border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50">
              <Globe2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as WorkerLanguage)}
                className="text-xs font-semibold text-[#0B1F3A] bg-transparent outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            {session ? (
              <Link
                to={dashboardPath}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-[#0B1F3A] border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Sign Up
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 flex justify-end"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] bg-white h-full p-5 flex flex-col justify-between shadow-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <SkillProLogo size="sm" tone="dark" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 text-slate-500 rounded-lg cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `block w-full text-left px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                        isActive ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-800 hover:bg-slate-50'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <div className="pt-3 mt-3 border-t border-slate-100 space-y-1">
                  <Link
                    to="/verify-certificate"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-blue-700 hover:bg-blue-50"
                  >
                    Verify Certificate
                  </Link>
                  <Link
                    to="/professions"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-blue-50"
                  >
                    Professions
                  </Link>
                  <Link
                    to="/worker/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-blue-50"
                  >
                    Worker Portal
                  </Link>
                  <Link
                    to="/assessor/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-blue-50"
                  >
                    Assessor Portal
                  </Link>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-blue-50"
                  >
                    Admin Portal
                  </Link>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex gap-1.5">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                      language === opt.code
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {opt.nativeLabel}
                  </button>
                ))}
              </div>
              {session ? (
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800"
                >
                  Open {session.role.charAt(0).toUpperCase() + session.role.slice(1)} Dashboard
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="text-center py-2.5 rounded-xl text-sm font-semibold text-[#0B1F3A] border border-slate-200 hover:bg-slate-50"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="text-center py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Offline Bar */}
      {(isOffline || offlineQueue.length > 0) && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 no-print">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-sm text-amber-950">
            <span className="inline-flex items-center gap-2 font-medium">
              <CloudOff className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <span>
                {isOffline
                  ? `${copy.offlineBadge} — drafts are saved locally (${offlineQueue.length} waiting).`
                  : `${offlineQueue.length} draft(s) ready to sync.`}
              </span>
            </span>
            {!isOffline && offlineQueue.length > 0 && (
              <button
                type="button"
                onClick={handleSyncQueue}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-amber-700 text-white rounded-lg cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{syncing ? 'Syncing…' : 'Sync Now'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed top-20 right-4 z-50 bg-[#0B1F3A] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg max-w-xs no-print">
          {toast}
        </div>
      )}

      <main className="flex-1 min-w-0 bg-[#F7F9FC]">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#0B1F3A] text-blue-100 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
            <div className="md:col-span-5 space-y-3">
              <Link to="/" className="inline-flex">
                <SkillProLogo size="md" tone="light" showSubtitle />
              </Link>
              <p className="text-sm text-blue-200 leading-relaxed max-w-md">
                Intelligent Recognition of Prior Learning (RPL) platform helping technical and non-technical workers document practical skills with human assessor verification.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-semibold text-white">Platform</p>
              <ul className="space-y-2 text-blue-200">
                <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
                <li><Link to="/professions" className="hover:text-white">Professions</Link></li>
                <li><Link to="/verify-certificate" className="hover:text-white">Verify Certificate</Link></li>
                <li><Link to="/about" className="hover:text-white">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-sm">
              <p className="font-semibold text-white">Portals</p>
              <ul className="space-y-2 text-blue-200">
                <li><Link to="/worker/dashboard" className="hover:text-white">For Workers</Link></li>
                <li><Link to="/assessor/dashboard" className="hover:text-white">For Assessors</Link></li>
                <li><Link to="/admin/dashboard" className="hover:text-white">Admin Console</Link></li>
                <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-sm">
              <p className="font-semibold text-white">Support</p>
              <ul className="space-y-2 text-blue-200">
                <li><button type="button" onClick={() => setInfoModal('privacy')} className="hover:text-white cursor-pointer">Privacy Policy</button></li>
                <li><button type="button" onClick={() => setInfoModal('terms')} className="hover:text-white cursor-pointer">Terms</button></li>
                <li><button type="button" onClick={() => setInfoModal('help')} className="hover:text-white cursor-pointer">Help & Support</button></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-blue-200/80">
            <p>© 2026 SkillPro AI · MSDE Problem Statement ID 26242</p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setManualOffline((v) => !v)}
                className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
              >
                {isOffline ? <CloudOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Wifi className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{isOffline ? 'Reconnect Online' : 'Test Offline Mode'}</span>
              </button>
              {isInstallable && !isInstalled && (
                <button
                  type="button"
                  onClick={install}
                  className="inline-flex items-center gap-1.5 text-white hover:underline cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Install App</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Info Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-7 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0B1F3A]">{infoContent[infoModal].title}</h2>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{infoContent[infoModal].body}</p>
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Floating Assistant Trigger */}
      <button
        type="button"
        onClick={() => navigate('/worker/recommendations')}
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-lg cursor-pointer transition-colors no-print"
        aria-label="Open SkillPro Assistant"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        <span className="hidden sm:inline">Assistant</span>
      </button>
    </div>
  );
}
