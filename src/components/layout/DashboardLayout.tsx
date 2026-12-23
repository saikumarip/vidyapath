import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpenCheck,
  Briefcase,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CloudOff,
  FileBarChart2,
  FileCheck2,
  FileText,
  FolderKanban,
  Globe2,
  Home,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../../data/skillproCatalog';
import { useSkillPro } from '../../context/SkillProContext';
import { SkillProLogo } from '../common/SkillProLogo';
import { RouteErrorBoundary } from '../common/RouteErrorBoundary';
import type { UserRole, WorkerLanguage } from '../../types/rpl';

interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  worker: [
    { to: '/worker/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { to: '/worker/profile', label: 'My Profile', shortLabel: 'Profile', icon: UserCircle2 },
    { to: '/worker/assessment', label: 'Start Assessment', shortLabel: 'Assess', icon: ClipboardList },
    { to: '/worker/assessments', label: 'My Assessments', shortLabel: 'List', icon: FolderKanban },
    { to: '/worker/report', label: 'Assessment Reports', shortLabel: 'Reports', icon: FileText },
    { to: '/worker/certificate', label: 'My Certificates', shortLabel: 'Certs', icon: Award },
    { to: '/worker/recommendations', label: 'Recommended Training', shortLabel: 'Training', icon: Lightbulb },
    { to: '/worker/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
  ],
  assessor: [
    { to: '/assessor/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { to: '/assessor/applications', label: 'Applications', shortLabel: 'Queue', icon: Users },
    { to: '/assessor/review', label: 'Evidence & Mapping', shortLabel: 'Review', icon: FileCheck2 },
    { to: '/assessor/assessment', label: 'Practical Check', shortLabel: 'Check', icon: CheckSquare },
    { to: '/assessor/decisions', label: 'Final Decisions', shortLabel: 'Decide', icon: ShieldCheck },
    { to: '/assessor/certificates', label: 'Certificates', shortLabel: 'Certs', icon: Award },
    { to: '/assessor/reports', label: 'Final Reports', shortLabel: 'Reports', icon: FileBarChart2 },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { to: '/admin/workers', label: 'Workers', shortLabel: 'Workers', icon: Users },
    { to: '/admin/assessors', label: 'Assessors', shortLabel: 'Assessors', icon: ShieldCheck },
    { to: '/admin/certificates', label: 'Certificates', shortLabel: 'Certs', icon: Award },
    { to: '/admin/trades', label: 'Trades Catalog', shortLabel: 'Trades', icon: Briefcase },
    { to: '/admin/standards', label: 'NSQF Standards', shortLabel: 'Standards', icon: BookOpenCheck },
    { to: '/admin/analytics', label: 'Analytics & Logs', shortLabel: 'Analytics', icon: BarChart3 },
  ],
};

const ROLE_META: Record<
  UserRole,
  { label: string; badgeClass: string; activeNavClass: string; roleTagClass: string }
> = {
  worker: {
    label: 'Worker Workspace',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    activeNavClass: 'bg-blue-600 text-white shadow-sm',
    roleTagClass: 'text-blue-300',
  },
  assessor: {
    label: 'Assessor Console',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    activeNavClass: 'bg-emerald-600 text-white shadow-sm',
    roleTagClass: 'text-emerald-300',
  },
  admin: {
    label: 'Admin Console',
    badgeClass: 'bg-slate-100 text-[#0B1F3A] border-slate-300',
    activeNavClass: 'bg-sky-600 text-white shadow-sm',
    roleTagClass: 'text-sky-300',
  },
};

export function DashboardLayout({ role }: { role: UserRole }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    session,
    logout,
    loginAsRole,
    language,
    setLanguage,
    isOffline,
    offlineQueue,
    handleSyncQueue,
    syncing,
    aiConfigured,
    toast,
  } = useSkillPro();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const navItems = NAV_BY_ROLE[role];
  const mobileBottomItems = [navItems[0], navItems[2], navItems[3], navItems[4], navItems[5]].filter(Boolean);
  const subPageTitles: Record<string, string> = {
    '/worker/voice-input': 'Voice Experience Input',
    '/worker/evidence': 'Upload Evidence',
    '/worker/analysis': 'AI Skill Check',
  };
  const currentTitle =
    navItems.find((item) => location.pathname === item.to)?.label ||
    subPageTitles[location.pathname] ||
    navItems[0].label;
  const roleInfo = ROLE_META[role];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleSwitchRole = (targetRole: UserRole) => {
    loginAsRole(targetRole);
    navigate(`/${targetRole}/dashboard`);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FB] text-[#0B1F3A] overflow-x-hidden">
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 bg-[#0B1F3A] text-white transition-all duration-200 border-r border-slate-800 sticky top-0 h-screen no-print ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="inline-flex items-center min-w-0">
            {collapsed ? (
              <img src="/icon.svg" alt="SkillPro AI logo" className="w-7 h-7 rounded-lg shrink-0" />
            ) : (
              <SkillProLogo size="sm" tone="light" />
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Role Label */}
        {!collapsed && (
          <div className="px-4 pt-4 pb-2">
            <p className={`text-[11px] font-semibold uppercase tracking-wider ${roleInfo.roleTagClass}`}>
              {roleInfo.label}
            </p>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 px-2.5 py-2 space-y-1 overflow-y-auto" aria-label={`${role} sidebar navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? roleInfo.activeNavClass
                      : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                  } ${collapsed ? 'justify-center' : ''}`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Switcher & Sign Out */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {!collapsed && (
            <div className="grid grid-cols-3 gap-1 bg-white/5 p-1 rounded-xl">
              {(['worker', 'assessor', 'admin'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleSwitchRole(r)}
                  className={`py-1.5 rounded-lg text-[11px] font-semibold capitalize cursor-pointer transition-colors ${
                    role === r ? 'bg-white text-[#0B1F3A]' : 'text-blue-200 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          <Link
            to="/"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-blue-200 hover:text-white hover:bg-white/10 ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Public Website</span>}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-blue-200 hover:text-white hover:bg-red-500/20 cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] truncate">
                {currentTitle}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500 truncate">
                {roleInfo.label} · {session?.displayName || 'Demo Session'}
                {session?.authMode === 'demo' ? ' (Demo Role)' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Connection / AI badge */}
            <span
              className={`hidden lg:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg border ${
                aiConfigured
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
              title="Server Gemini API status"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{aiConfigured ? 'Gemini Connected' : aiConfigured === false ? 'Demo Fallback' : 'Checking AI…'}</span>
            </span>

            {/* Offline Indicator */}
            <span
              className={`hidden sm:inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg border ${
                isOffline
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {isOffline ? <CloudOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Wifi className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />}
              <span>{isOffline ? 'Offline' : 'Online'}</span>
            </span>

            {/* Language Selector */}
            <div className="inline-flex items-center gap-1 border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50">
              <Globe2 className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
              <select
                aria-label="Language"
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
          </div>
        </header>

        {/* Sync queue notice */}
        {offlineQueue.length > 0 && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 no-print">
            <span className="font-medium">
              {offlineQueue.length} local change(s) queued to sync.
            </span>
            {!isOffline && (
              <button
                type="button"
                onClick={handleSyncQueue}
                disabled={syncing}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-700 text-white font-semibold rounded-md cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Syncing…' : 'Sync Now'}</span>
              </button>
            )}
          </div>
        )}

        {toast && (
          <div className="fixed top-20 right-4 z-50 bg-[#0B1F3A] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg max-w-xs no-print">
            {toast}
          </div>
        )}

        {/* Active Page */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-6 md:pb-8">
          <div className="max-w-7xl mx-auto min-w-0">
            <RouteErrorBoundary key={location.pathname} fallbackPath={`/${role}/dashboard`}>
              <Outlet />
            </RouteErrorBoundary>
          </div>
        </main>

        {/* Consistent Compact Dashboard Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 py-4 mb-16 md:mb-0 text-xs text-slate-500 no-print">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p>© 2026 SkillPro AI · MSDE Problem Statement ID 26242</p>
            <div className="flex flex-wrap items-center gap-4 font-medium">
              <Link to="/" className="hover:text-[#0B1F3A]">Home</Link>
              <Link to="/how-it-works" className="hover:text-[#0B1F3A]">How It Works</Link>
              <Link to="/professions" className="hover:text-[#0B1F3A]">Professions</Link>
              <Link to="/contact" className="hover:text-[#0B1F3A]">Support</Link>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-slate-950/60 flex"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] bg-[#0B1F3A] text-white h-full flex flex-col p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <SkillProLogo size="sm" tone="light" />
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 text-blue-200 hover:text-white cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className={`text-[11px] font-semibold uppercase tracking-wider pt-4 pb-2 px-2 ${roleInfo.roleTagClass}`}>
              {roleInfo.label}
            </p>

            <nav className="flex-1 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                        isActive ? roleInfo.activeNavClass : 'text-blue-100 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <div className="grid grid-cols-3 gap-1 bg-white/5 p-1 rounded-xl">
                {(['worker', 'assessor', 'admin'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleSwitchRole(r)}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                      role === r ? 'bg-white text-[#0B1F3A]' : 'text-blue-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <Link
                to="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-blue-200 hover:bg-white/10"
              >
                <Home className="w-4 h-4" />
                <span>Public Website</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-blue-200 hover:bg-red-500/20 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-5 h-16 no-print"
        aria-label="Mobile quick navigation"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
                  isActive ? 'text-blue-700' : 'text-slate-500'
                }`
              }
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="truncate max-w-full px-1">{item.shortLabel}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
