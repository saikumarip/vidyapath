import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Mic, UserPlus } from 'lucide-react';
import { RegisterPageView } from '../../components/skillpro/RegisterPageView';
import { SkillProLogo } from '../../components/common/SkillProLogo';
import {
  LANGUAGE_OPTIONS,
  NON_TECHNICAL_OCCUPATIONS,
  TECHNICAL_OCCUPATIONS,
  getOccupationCategory,
} from '../../data/skillproCatalog';
import { useSkillPro } from '../../context/SkillProContext';
import type { UserRole, WorkerLanguage } from '../../types/rpl';

export function RegisterPage() {
  const navigate = useNavigate();
  const {
    language,
    setLanguage,
    isOffline,
    registerWorker,
    loginAsRole,
    signUpWithEmail,
    session,
  } = useSkillPro();

  const [tab, setTab] = useState<'account' | 'voice'>('account');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [preferredLang, setPreferredLang] = useState<WorkerLanguage>(language);
  const [role, setRole] = useState<UserRole>('worker');
  const [occupation, setOccupation] = useState('Electrician');
  const [customOccupation, setCustomOccupation] = useState('');
  const [yearsExperience, setYearsExperience] = useState(3);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedOccupation = customOccupation.trim() || occupation;

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!mobile.trim() && !email.trim()) {
      setError('Please enter at least a mobile number or email address.');
      return;
    }
    if (email.trim() && password.length < 6) {
      setError('Please choose a password with at least 6 characters.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setLanguage(preferredLang);

    try {
      // Create Firebase Auth user when email & password are provided and online
      if (email.trim() && password.length >= 6 && !isOffline) {
        try {
          await signUpWithEmail(fullName.trim(), email.trim(), password, role);
        } catch (authErr: any) {
          const msg = String(authErr?.message || '');
          if (msg.includes('email-already-in-use')) {
            setError('This email is already registered. Please sign in instead.');
            setSubmitting(false);
            return;
          }
          // Graceful fallback to workspace session if auth service is unavailable
          loginAsRole(role, fullName.trim(), email.trim());
        }
      } else {
        loginAsRole(role, fullName.trim(), email.trim() || `${mobile.replace(/\D/g, '')}@mobile.skillpro.local`);
      }

      if (role === 'worker') {
        await registerWorker({
          candidateName: fullName.trim(),
          phone: mobile.trim(),
          occupation: selectedOccupation,
          category: getOccupationCategory(selectedOccupation),
          yearsExperience: Math.max(0, Math.min(50, Number(yearsExperience) || 1)),
          language: preferredLang,
        });
        navigate('/worker/dashboard');
      } else if (role === 'assessor') {
        navigate('/assessor/dashboard');
      } else {
        navigate('/admin/dashboard');
      }
    } catch (err: any) {
      setError(err?.message || 'Could not complete registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <SkillProLogo size="md" tone="dark" />
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
            Create Your SkillPro AI Account
          </h1>
          <p className="text-sm text-slate-600">
            Simple registration for workers, assessors, and issuing administrators.
          </p>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => setTab('account')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'account' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Account Form
          </button>
          <button
            type="button"
            onClick={() => setTab('voice')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'voice' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600'
            }`}
          >
            <Mic className="w-3.5 h-3.5" /> Voice Quick Start
          </button>
        </div>
      </div>

      {tab === 'voice' ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-6 shadow-xs">
          <RegisterPageView
            language={language}
            onChangeLanguage={setLanguage}
            isOffline={isOffline}
            onComplete={async (draft) => {
              const created = await registerWorker(draft);
              if (!session || session.role !== 'worker') {
                loginAsRole('worker', created.candidateName);
              }
              navigate('/worker/assessment');
            }}
          />
        </div>
      ) : (
        <form
          onSubmit={handleAccountSubmit}
          className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs"
        >
          {/* Role selection */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#0B1F3A]">User Role</label>
            <div className="grid grid-cols-3 gap-2.5">
              {([
                ['worker', 'Worker'],
                ['assessor', 'Assessor'],
                ['admin', 'Admin'],
              ] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRole(val)}
                  className={`py-3 rounded-xl border text-sm font-semibold cursor-pointer transition-colors ${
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="block text-sm font-semibold text-[#0B1F3A]">
                Full Name *
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-mobile" className="block text-sm font-semibold text-[#0B1F3A]">
                Mobile Number *
              </label>
              <input
                id="reg-mobile"
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-sm font-semibold text-[#0B1F3A]">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm focus:border-blue-700 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-pass" className="block text-sm font-semibold text-[#0B1F3A]">
                Password {email.trim() ? '*' : '(optional without email)'}
              </label>
              <div className="relative">
                <input
                  id="reg-pass"
                  type={showPassword ? 'text' : 'password'}
                  required={Boolean(email.trim())}
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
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
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-lang" className="block text-sm font-semibold text-[#0B1F3A]">
              Preferred Language
            </label>
            <select
              id="reg-lang"
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value as WorkerLanguage)}
              className="w-full sm:w-64 min-h-[46px] px-4 rounded-xl border border-slate-300 text-sm bg-white focus:border-blue-700 outline-none"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel} ({opt.label})
                </option>
              ))}
            </select>
          </div>

          {role === 'worker' && (
            <div className="p-5 rounded-2xl bg-[#F5F9FF] border border-blue-100 space-y-4">
              <p className="text-sm font-bold text-[#0B1F3A]">Worker Details</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="reg-occ" className="block text-xs font-semibold text-slate-600 uppercase">
                    Profession / Trade
                  </label>
                  <select
                    id="reg-occ"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                  >
                    <optgroup label="Technical Workers">
                      {TECHNICAL_OCCUPATIONS.map((occ) => (
                        <option key={occ} value={occ}>
                          {occ}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Non-Technical Workers">
                      {NON_TECHNICAL_OCCUPATIONS.map((occ) => (
                        <option key={occ} value={occ}>
                          {occ}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reg-exp" className="block text-xs font-semibold text-slate-600 uppercase">
                    Approximate Experience (Years)
                  </label>
                  <input
                    id="reg-exp"
                    type="number"
                    min={0}
                    max={50}
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-custom-occ" className="block text-xs font-semibold text-slate-600">
                  Or type your occupation in your own words (optional)
                </label>
                <input
                  id="reg-custom-occ"
                  type="text"
                  value={customOccupation}
                  onChange={(e) => setCustomOccupation(e.target.value)}
                  placeholder="e.g. Solar panel fitter, spice seller, nursery gardener"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                />
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 disabled:bg-slate-400 rounded-xl cursor-pointer transition-colors"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              <span>Create Account</span>
            </button>

            <p className="text-sm text-slate-600">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-blue-700 hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
