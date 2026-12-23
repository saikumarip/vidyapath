import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  CloudOff,
  FileText,
  Globe2,
  KeyRound,
  LogOut,
  RefreshCw,
  UserCircle2,
  Wifi,
} from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../../data/skillproCatalog';
import { useSkillPro } from '../../context/SkillProContext';
import type { WorkerLanguage } from '../../types/rpl';

export function WorkerSettingsPage() {
  const navigate = useNavigate();
  const {
    session,
    language,
    setLanguage,
    isOffline,
    manualOffline,
    setManualOffline,
    offlineQueue,
    handleSyncQueue,
    syncing,
    resetPasswordEmail,
    logout,
    showToast,
  } = useSkillPro();

  const [resetStatus, setResetStatus] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  const handlePasswordReset = async () => {
    setResetStatus(null);
    setResetError(null);
    if (!session?.email || session.authMode !== 'firebase') {
      setResetError('Password reset is available for accounts signed in with Firebase email.');
      return;
    }
    try {
      await resetPasswordEmail(session.email);
      setResetStatus(`Password reset link sent to ${session.email}.`);
    } catch (err: any) {
      setResetError(err?.message?.replace('Firebase: ', '') || 'Could not send reset email.');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Settings</h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Manage your language preference, offline sync, and account security.
        </p>
      </div>

      {/* Language Preference */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Globe2 className="w-5 h-5 text-blue-700" />
          <h3 className="font-display font-bold text-base text-[#0B1F3A]">Preferred Language</h3>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => {
                setLanguage(opt.code as WorkerLanguage);
                showToast(`Language changed to ${opt.label}.`);
              }}
              className={`py-3 rounded-xl border text-sm font-semibold cursor-pointer transition-colors ${
                language === opt.code
                  ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {opt.nativeLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Offline & Sync */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isOffline ? <CloudOff className="w-5 h-5 text-amber-700" /> : <Wifi className="w-5 h-5 text-emerald-700" />}
            <div>
              <h3 className="font-display font-bold text-base text-[#0B1F3A]">Offline & Sync</h3>
              <p className="text-xs text-slate-500">
                {offlineQueue.length} local change(s) waiting to sync.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSyncQueue}
            disabled={syncing || isOffline}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing…' : 'Sync Now'}</span>
          </button>
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-2 border-t border-slate-100 w-full">
          <input
            type="checkbox"
            checked={manualOffline}
            onChange={(e) => setManualOffline(e.target.checked)}
            className="w-4 h-4 accent-blue-700"
          />
          <span>Simulate offline mode (saves drafts locally on this device)</span>
        </label>
      </div>

      {/* Account Security */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-[#0B1F3A]" />
          <div>
            <h3 className="font-display font-bold text-base text-[#0B1F3A]">Account & Security</h3>
            <p className="text-xs text-slate-500">
              Signed in as {session?.displayName || 'Worker'} ({session?.email || 'Demo Session'})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handlePasswordReset}
            className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-[#0B1F3A] cursor-pointer"
          >
            Send Password Reset Email
          </button>

          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-semibold text-red-800 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>

        {resetStatus && (
          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {resetStatus}
          </p>
        )}
        {resetError && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
            {resetError}
          </p>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link to="/worker/profile" className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-4 flex items-center gap-2.5 text-sm font-semibold text-[#0B1F3A]">
          <UserCircle2 className="w-4 h-4 text-blue-700" /> My Profile
        </Link>
        <Link to="/worker/report" className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-4 flex items-center gap-2.5 text-sm font-semibold text-[#0B1F3A]">
          <FileText className="w-4 h-4 text-blue-700" /> Assessment Reports
        </Link>
        <Link to="/worker/certificate" className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-4 flex items-center gap-2.5 text-sm font-semibold text-[#0B1F3A]">
          <Award className="w-4 h-4 text-blue-700" /> My Certificates
        </Link>
      </div>
    </div>
  );
}
