import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { SkillProLogo } from '../../components/common/SkillProLogo';
import type { UserRole } from '../../types/rpl';

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { signInWithEmail, signInWithGoogle, resetPasswordEmail, loginAsRole, workers, setActiveWorkerId } =
    useSkillPro();

  const initialRoleParam = params.get('role');
  const defaultRole: UserRole =
    initialRoleParam === 'assessor' || initialRoleParam === 'admin' ? initialRoleParam : 'worker';
  const nextPath = params.get('next');

  const [role, setRole] = useState<UserRole>(defaultRole);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);

  const goAfterAuth = (targetRole: UserRole) => {
    if (nextPath && nextPath.startsWith(`/${targetRole}`)) {
      navigate(decodeURIComponent(nextPath), { replace: true });
    } else {
      navigate(`/${targetRole}/dashboard`, { replace: true });
    }
  };

  const isMobileNumber = (value: string) => /^[+\d\s-]{8,15}$/.test(value.trim()) && !value.includes('@');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResetSuccess(null);

    const trimmed = identifier.trim();
    if (!trimmed) {
      setError('Please enter your email address or mobile number.');
      setLoading(false);
      return;
    }

    try {
      if (isMobileNumber(trimmed)) {
        const cleanDigits = trimmed.replace(/\D/g, '').slice(-10);
        const match = workers.find((w) => (w.phone || '').replace(/\D/g, '').endsWith(cleanDigits));
        if (match && role === 'worker') {
          setActiveWorkerId(match.id);
          loginAsRole('worker', match.candidateName, match.phone || `${cleanDigits}@mobile.skillpro.local`);
          goAfterAuth('worker');
          return;
        }
        setError(
          'No registered worker profile matched this mobile number. Please sign in with your email address or create a new account.'
        );
        setLoading(false);
        return;
      }

      await signInWithEmail(trimmed, password, role, rememberMe);
      goAfterAuth(role);
    } catch (err: any) {
      setError(
        err?.message?.includes('auth/')
          ? err.message.replace('Firebase: ', '')
          : 'Could not sign in right now. Check your email/password or use quick demonstration access.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const trimmed = identifier.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Enter your registered email address above first, then click Forgot password.');
      setResetSuccess(null);
      return;
    }
    setResetLoading(true);
    setError(null);
    setResetSuccess(null);
    try {
      await resetPasswordEmail(trimmed);
      setResetSuccess(`Password reset link sent to ${trimmed}. Check your inbox or spam folder.`);
    } catch (err: any) {
      setError(
        err?.message?.includes('auth/')
          ? err.message.replace('Firebase: ', '')
          : 'Could not send reset email right now. Please verify the email address.'
      );
    } finally {
      setResetLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError(null);
    setResetSuccess(null);
    try {
      await signInWithGoogle(role);
      goAfterAuth(role);
    } catch (err: any) {
      setError(err?.message?.replace('Firebase: ', '') || 'Google sign-in popup was cancelled or unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = (targetRole: UserRole) => {
    loginAsRole(targetRole);
    goAfterAuth(targetRole);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Login Card */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="space-y-3">
            <SkillProLogo size="md" tone="dark" showSubtitle />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
                Sign In to Your Account
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Sign in with your email address or registered mobile number.
              </p>
            </div>
          </div>

          {/* Role selector */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Select Account Role
            </span>
            <div className="grid grid-cols-3 gap-2">
              {([
                ['worker', 'Worker'],
                ['assessor', 'Assessor'],
                ['admin', 'Admin'],
              ] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRole(val)}
                  className={`py-2.5 rounded-xl border text-sm font-semibold cursor-pointer transition-colors ${
                    role === val
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="auth-identifier" className="block text-sm font-semibold text-[#0B1F3A]">
                Email or Mobile Number
              </label>
              <input
                id="auth-identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@example.com or 9876543210"
                className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-pass" className="block text-sm font-semibold text-[#0B1F3A]">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-pass"
                  type={showPassword ? 'text' : 'password'}
                  required={!isMobileNumber(identifier)}
                  minLength={6}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[46px] pl-4 pr-12 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 px-3.5 flex items-center text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 accent-blue-700"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                disabled={resetLoading}
                onClick={handleForgotPassword}
                className="font-semibold text-blue-700 hover:underline disabled:opacity-60 cursor-pointer"
              >
                {resetLoading ? 'Sending reset link…' : 'Forgot password?'}
              </button>
            </div>

            {error && (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5" role="alert">
                {error}
              </p>
            )}

            {resetSuccess && (
              <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 inline-flex items-start gap-2 w-full">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{resetSuccess}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 disabled:bg-slate-400 rounded-xl cursor-pointer transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              <span>Sign In</span>
            </button>
          </form>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogle}
            className="w-full min-h-[46px] py-2.5 px-4 border border-slate-300 hover:bg-slate-50 rounded-xl text-sm font-semibold text-[#0B1F3A] cursor-pointer"
          >
            Continue with Google
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 pt-3 border-t border-slate-100">
            <span>New to SkillPro AI?</span>
            <Link to="/register" className="font-semibold text-blue-700 hover:underline">
              Create new account →
            </Link>
          </div>
        </div>

        {/* Demo Quick Access Panel */}
        <div className="lg:col-span-5 bg-[#F5F9FF] border border-blue-100 rounded-3xl p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
              Quick Demonstration Access
            </p>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
              Explore Any Dashboard
            </h2>
            <p className="text-sm text-slate-600">
              Preview sample workspaces with clearly labelled demo data and full role navigation.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleDemo('worker')}
              className="w-full p-4 bg-white border border-blue-200 hover:border-blue-400 rounded-2xl text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3">
                <UserCheck className="w-5 h-5 text-blue-700 shrink-0" />
                <div>
                  <p className="font-semibold text-sm text-[#0B1F3A]">Worker Workspace</p>
                  <p className="text-xs text-slate-500">Assessments, reports & certificates</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleDemo('assessor')}
              className="w-full p-4 bg-white border border-slate-200 hover:border-emerald-400 rounded-2xl text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="font-semibold text-sm text-[#0B1F3A]">Assessor Console</p>
                  <p className="text-xs text-slate-500">Review queue & recommendations</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleDemo('admin')}
              className="w-full p-4 bg-white border border-slate-200 hover:border-slate-400 rounded-2xl text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-[#0B1F3A] shrink-0" />
                <div>
                  <p className="font-semibold text-sm text-[#0B1F3A]">Admin Issuing Console</p>
                  <p className="text-xs text-slate-500">Issue certificates, standards & analytics</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          </div>

          <p className="text-xs text-slate-500 pt-2 border-t border-blue-100">
            Looking to verify an issued certificate?{' '}
            <Link to="/verify-certificate" className="font-semibold text-blue-700 hover:underline">
              Open Public Verification
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
