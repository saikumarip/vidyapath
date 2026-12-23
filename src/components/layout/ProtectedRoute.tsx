import { Link, Navigate, useLocation } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import type { UserRole } from '../../types/rpl';

interface ProtectedRouteProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const { session, loginAsRole, authReady } = useSkillPro();
  const location = useLocation();

  if (!authReady && !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FB] text-slate-600 text-sm">
        Loading workspace…
      </div>
    );
  }

  if (!session) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?role=${allowedRole}&next=${next}`} replace />;
  }

  if (session.role !== allowedRole) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-8 space-y-5 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
              Switch to {allowedRole} workspace?
            </h1>
            <p className="text-sm text-slate-600">
              You are currently signed in as <strong className="capitalize">{session.role}</strong>. This page belongs to the <strong className="capitalize">{allowedRole}</strong> console.
            </p>
          </div>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => loginAsRole(allowedRole)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl cursor-pointer"
            >
              <span className="capitalize">Continue as {allowedRole} (Demo)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to={`/${session.role}/dashboard`}
              className="block w-full py-2.5 text-sm font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-xl"
            >
              Go back to my {session.role} dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
