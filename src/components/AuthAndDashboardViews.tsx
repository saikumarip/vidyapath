import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  Download,
  LogOut,
  Plus,
  Square,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { COURSES_CATALOG, SCHOLARSHIPS_CATALOG } from '../data/catalog';
import type { BookmarkItemType, PageKey } from '../types/portal';

const STAGE_OPTIONS = ['After 10th', 'After Intermediate', 'Undergraduate'];
const STREAM_OPTIONS = [
  'MPC',
  'BiPC',
  'Diploma (Polytechnic)',
  'Arts (HEC)',
  'Commerce (MEC/CEC)',
  'B.Tech / Engineering',
  'Medical / Allied Health',
  'Degree / Professional',
];
const EXAM_OPTIONS = [
  'JEE Main & Advanced',
  'NEET UG',
  'CUET UG',
  'TG/AP EAPCET',
  'POLYCET',
  'CLAT',
  'CA Foundation',
  'BITSAT',
];
const STATE_OPTIONS = [
  'Telangana',
  'Andhra Pradesh',
  'Maharashtra',
  'Karnataka',
  'Tamil Nadu',
  'Delhi NCR',
  'Uttar Pradesh',
  'West Bengal',
  'Other State / UT',
];

interface AuthAndDashboardProps {
  onNavigate: (page: PageKey) => void;
}

export const AuthView: React.FC<AuthAndDashboardProps> = ({ onNavigate }) => {
  const {
    firebaseUser,
    authLoading,
    dashboardData,
    signInWithGoogle,
    saveProfile,
  } = useAuth();
  const { showToast } = useToast();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [fullName, setFullName] = useState('');
  const [educationStage, setEducationStage] = useState('After 10th');
  const [preferredStream, setPreferredStream] = useState('MPC');
  const [targetExam, setTargetExam] = useState('JEE Main & Advanced');
  const [stateName, setStateName] = useState('Telangana');

  useEffect(() => {
    if (dashboardData?.user) {
      setFullName(dashboardData.user.fullName || firebaseUser?.displayName || '');
      setEducationStage(dashboardData.user.educationStage || 'After 10th');
      setPreferredStream(dashboardData.user.preferredStream || 'MPC');
      setTargetExam(dashboardData.user.targetExam || 'JEE Main & Advanced');
      setStateName(dashboardData.user.stateName || 'Telangana');
    } else if (firebaseUser?.displayName) {
      setFullName(firebaseUser.displayName);
    }
  }, [dashboardData, firebaseUser]);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
      showToast('Signed in successfully!', { variant: 'success' });
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-blocked') {
        setErrorMsg(
          'Your browser blocked the Google Sign-In popup. Please allow popups for this site and click again.'
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Sign-in popup was closed before finishing. Click the button to try again.');
      } else {
        setErrorMsg(err.message || 'Sign-in could not be completed. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavingProfile(true);
    try {
      await saveProfile({
        fullName,
        educationStage,
        preferredStream,
        targetExam,
        stateName,
      });
      showToast('Student profile saved!', { variant: 'success' });
      onNavigate('dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not save your student registration details.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center text-sm text-slate-600">
        Checking student session...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Informational Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-sky-800 to-emerald-800 text-white p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-sky-100">Student Account Portal</p>
            <h1 className="font-display text-2xl font-bold leading-snug">
              Save courses, track exams, and plan your admissions.
            </h1>
            <p className="text-sm text-sky-100 leading-relaxed">
              Your student profile syncs your bookmarked colleges, scholarships, study checklists,
              and downloaded question papers across every session.
            </p>
          </div>
          <div className="text-xs text-emerald-100 space-y-1.5 border-t border-white/20 pt-4">
            <p>1. Sign in securely with Google</p>
            <p>2. Select your class stage &amp; target stream</p>
            <p>3. Access your personalized Student Dashboard</p>
          </div>
        </div>

        {/* Right Interactive Auth / Registration Form */}
        <div className="md:col-span-7 p-6 sm:p-8 space-y-6">
          {!firebaseUser ? (
            <>
              <div
                role="tablist"
                aria-label="Account access mode"
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
              >
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-white text-sky-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Student Login
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-white text-emerald-800 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  New Registration
                </button>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {authMode === 'login'
                    ? 'Sign in to your Student Account'
                    : 'Register your Student Account'}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  {authMode === 'login'
                    ? 'Continue with your Google account to open your personalized dashboard.'
                    : 'Verify with Google first, then set your academic stage, stream, and target entrance exam.'}
                </p>
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className="w-full h-12 px-5 rounded-lg bg-sky-700 text-white font-semibold text-sm hover:bg-sky-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {signingIn
                  ? 'Connecting account...'
                  : authMode === 'login'
                  ? 'Continue with Google'
                  : 'Register with Google'}
              </button>

              <p className="text-xs text-slate-500">
                After signing in, you can customize your After 10th or Intermediate stream
                preferences anytime from your Student Dashboard.
              </p>
            </>
          ) : (
            <form onSubmit={handleCompleteRegistration} className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                <UserCheck className="w-4 h-4" />
                <span>Signed in as {firebaseUser.email}</span>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Complete Student Registration Profile
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Tailor your dashboard recommendations based on your current stage and goals.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-sky-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Current Academic Stage
                    </label>
                    <select
                      value={educationStage}
                      onChange={(e) => setEducationStage(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-sky-600"
                    >
                      {STAGE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Preferred Stream
                    </label>
                    <select
                      value={preferredStream}
                      onChange={(e) => setPreferredStream(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-sky-600"
                    >
                      {STREAM_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Target Entrance Exam
                    </label>
                    <select
                      value={targetExam}
                      onChange={(e) => setTargetExam(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-sky-600"
                    >
                      {EXAM_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Home State / UT
                    </label>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-sky-600"
                    >
                      {STATE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Skip to Dashboard
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                >
                  {savingProfile ? 'Saving Profile...' : 'Save & Open Dashboard'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const StudentDashboardView: React.FC<AuthAndDashboardProps> = ({ onNavigate }) => {
  const {
    firebaseUser,
    authLoading,
    dashboardData,
    dashboardLoading,
    dashboardError,
    isAdmin,
    signOut,
    saveProfile,
    removeBookmark,
    addStudyGoal,
    toggleStudyGoal,
    deleteStudyGoal,
  } = useAuth();
  const { showToast } = useToast();

  const [bookmarkFilter, setBookmarkFilter] = useState<'all' | BookmarkItemType>('all');
  const [editingProfile, setEditingProfile] = useState(false);
  const [fullName, setFullName] = useState('');
  const [educationStage, setEducationStage] = useState('After 10th');
  const [preferredStream, setPreferredStream] = useState('MPC');
  const [targetExam, setTargetExam] = useState('JEE Main & Advanced');
  const [stateName, setStateName] = useState('Telangana');
  const [profileSaving, setProfileSaving] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskExam, setNewTaskExam] = useState('JEE Main');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [taskSubmitting, setTaskSubmitting] = useState(false);

  useEffect(() => {
    if (dashboardData?.user) {
      setFullName(dashboardData.user.fullName || firebaseUser?.displayName || '');
      setEducationStage(dashboardData.user.educationStage || 'After 10th');
      setPreferredStream(dashboardData.user.preferredStream || 'MPC');
      setTargetExam(dashboardData.user.targetExam || 'JEE Main & Advanced');
      setStateName(dashboardData.user.stateName || 'Telangana');
    }
  }, [dashboardData, firebaseUser]);

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-600">
        Loading your Student Dashboard...
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-slate-900">Student Dashboard</h1>
        <p className="text-slate-600 text-sm sm:text-base">
          Sign in or register your student account to view saved courses, bookmarked scholarships,
          study checklists, and paper downloads.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('auth')}
          className="px-6 py-3 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 cursor-pointer"
        >
          Sign In / Register Student Account
        </button>
      </div>
    );
  }

  const profile = dashboardData?.user;
  const bookmarksList = dashboardData?.bookmarks || [];
  const goalsList = dashboardData?.studyGoals || [];
  const downloadsList = dashboardData?.paperDownloads || [];
  const quizAttemptsList = dashboardData?.quizAttempts || [];

  const recommendedCourses = COURSES_CATALOG.filter((c) => {
    if (!profile) return true;
    if (profile.educationStage === 'After 10th') {
      return c.level === 'After 10th' || c.category === 'Engineering' || c.category === 'Medical';
    }
    return c.level === 'After Intermediate';
  }).slice(0, 3);

  const recommendedScholarships = SCHOLARSHIPS_CATALOG.filter((s) =>
    profile?.educationStage ? s.level === profile.educationStage || s.level === 'After 10th' : true
  ).slice(0, 3);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      await saveProfile({
        fullName,
        educationStage,
        preferredStream,
        targetExam,
        stateName,
      });
      setEditingProfile(false);
      showToast('Student profile updated.', { variant: 'success' });
    } catch (err: any) {
      showToast(err.message || 'Unable to update profile.', { variant: 'error' });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim().length < 2) return;
    setTaskSubmitting(true);
    try {
      await addStudyGoal({
        title: newTaskTitle.trim(),
        examTag: newTaskExam,
        dueDate: newTaskDue,
      });
      setNewTaskTitle('');
      setNewTaskDue('');
      showToast('Added study task to your checklist.', { variant: 'success' });
    } catch (err: any) {
      showToast(err.message || 'Unable to add study goal.', { variant: 'error' });
    } finally {
      setTaskSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Row */}
      <header className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-emerald-700">
            Student Workspace · {profile?.educationStage || 'After 10th'} ·{' '}
            {profile?.preferredStream || 'MPC'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {profile?.fullName || firebaseUser.displayName || 'Student'}
          </h1>
          <p className="text-sm text-slate-600">
            {firebaseUser.email} · Target Exam: {profile?.targetExam || 'JEE Main'} · State:{' '}
            {profile?.stateName || 'Telangana'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
            >
              Open Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditingProfile((prev) => !prev)}
            className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {editingProfile ? 'Cancel Edit' : 'Edit Profile'}
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {dashboardError && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900">
          {dashboardError}
        </div>
      )}

      {editingProfile && (
        <form
          onSubmit={handleProfileSave}
          className="bg-white border border-sky-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-slate-900">
            Update Academic Profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Stage</label>
              <select
                value={educationStage}
                onChange={(e) => setEducationStage(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {STAGE_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Stream</label>
              <select
                value={preferredStream}
                onChange={(e) => setPreferredStream(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {STREAM_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Exam
              </label>
              <select
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {EXAM_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
              <select
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {STATE_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={profileSaving}
              className="px-5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
            >
              {profileSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="font-mono text-2xl font-medium text-sky-800 tabular-nums">
            {bookmarksList.length}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">Saved Items</p>
          <p className="text-xs text-slate-500">Courses, scholarships, exams &amp; colleges</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="font-mono text-2xl font-medium text-emerald-700 tabular-nums">
            {goalsList.filter((g) => g.completed).length} / {goalsList.length}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">Study Goals Completed</p>
          <p className="text-xs text-slate-500">Personal exam preparation checklist</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="font-mono text-2xl font-medium text-sky-800 tabular-nums">
            {downloadsList.length}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">Papers Downloaded</p>
          <p className="text-xs text-slate-500">Previous-year practice archive history</p>
        </div>
      </div>

      {/* Main Workspace Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Study Preparation Checklist */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Exam Preparation Checklist
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Add syllabus targets, mock tests, or scholarship deadlines.
            </p>
          </div>

          <form onSubmit={handleAddGoal} className="space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                required
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="e.g., Solve 2025 JEE Physics Shift 1..."
                aria-label="New study task"
                className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-sky-600"
              />
              <button
                type="submit"
                disabled={taskSubmitting}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Task</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newTaskExam}
                onChange={(e) => setNewTaskExam(e.target.value)}
                placeholder="Exam / Subject tag"
                aria-label="Exam tag"
                className="h-9 px-3 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="date"
                value={newTaskDue}
                onChange={(e) => setNewTaskDue(e.target.value)}
                aria-label="Target date"
                className="h-9 px-3 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </form>

          {dashboardLoading ? (
            <p className="text-xs text-slate-500">Loading checklist...</p>
          ) : goalsList.length === 0 ? (
            <div className="p-6 rounded-lg bg-slate-50 border border-slate-200 text-center text-xs text-slate-600">
              No study tasks yet. Add your first revision milestone above.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {goalsList.map((goal) => (
                <li
                  key={goal.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleStudyGoal(goal.id, !goal.completed)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    {goal.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          goal.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {goal.title}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {goal.examTag}
                        {goal.dueDate ? ` · Due ${goal.dueDate}` : ''}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteStudyGoal(goal.id)}
                    aria-label="Delete study task"
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Saved Bookmarks */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Saved Papers, Colleges &amp; Scholarships
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Filter and manage everything you bookmarked across the portal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('papers')}
              className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
            >
              Browse Papers
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'paper', label: 'Papers' },
                { id: 'syllabus', label: 'Syllabi' },
                { id: 'quiz', label: 'Quizzes' },
                { id: 'resource', label: 'Resources' },
                { id: 'college', label: 'Colleges' },
                { id: 'scholarship', label: 'Scholarships' },
                { id: 'course', label: 'Courses' },
                { id: 'exam', label: 'Exams' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBookmarkFilter(tab.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  bookmarkFilter === tab.id
                    ? 'bg-sky-700 text-white border-sky-700'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {dashboardLoading ? (
            <p className="text-xs text-slate-500">Loading saved items...</p>
          ) : (() => {
            const visibleBookmarks =
              bookmarkFilter === 'all'
                ? bookmarksList
                : bookmarksList.filter((b) => b.itemType === bookmarkFilter);

            if (visibleBookmarks.length === 0) {
              return (
                <div className="p-6 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-3">
                  <p className="text-xs text-slate-600">
                    {bookmarksList.length === 0
                      ? 'You have not saved any papers, resources, colleges, or scholarships yet.'
                      : `No saved items under "${bookmarkFilter}".`}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('papers')}
                      className="px-3 py-1.5 rounded-lg bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Previous Papers
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('scholarships')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Scholarships
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('colleges')}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Colleges
                    </button>
                  </div>
                </div>
              );
            }

            const targetPageMap: Record<BookmarkItemType, PageKey> = {
              paper: 'papers',
              resource: 'resources',
              college: 'colleges',
              scholarship: 'scholarships',
              course: 'courses',
              exam: 'exams',
              syllabus: 'boards',
              quiz: 'quizzes',
            };

            return (
              <ul className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
                {visibleBookmarks.map((bm) => (
                  <li key={bm.id} className="py-3 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate(targetPageMap[bm.itemType] || 'courses')}
                      className="min-w-0 text-left flex-1 cursor-pointer group"
                    >
                      <p className="text-xs font-medium text-emerald-700 capitalize">
                        {bm.itemType}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-800 truncate">
                        {bm.title}
                      </p>
                      {bm.subtitle && (
                        <p className="text-xs text-slate-500 truncate mt-0.5">{bm.subtitle}</p>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBookmark(bm.id)}
                      aria-label="Remove bookmark"
                      className="p-1.5 text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            );
          })()}
        </section>
      </div>

      {/* Personalized Recommendations + Recent Paper Downloads */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Recommended for {profile?.educationStage || 'Your Stage'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('scholarships')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
            >
              All Scholarships
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recommendedCourses.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onNavigate('courses')}
                className="text-left p-4 rounded-lg bg-slate-50 border border-slate-200 hover:border-sky-400 transition-colors cursor-pointer"
              >
                <p className="text-xs font-medium text-sky-700">
                  Course · {c.category} · {c.duration}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{c.title}</p>
                <p className="mt-1 text-xs text-slate-500">{c.entranceExam}</p>
              </button>
            ))}
            {recommendedScholarships.slice(0, 1).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate('scholarships')}
                className="text-left p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 hover:border-emerald-400 transition-colors cursor-pointer"
              >
                <p className="text-xs font-medium text-emerald-700">
                  Scholarship · {s.providerType}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{s.title}</p>
                <p className="mt-1 text-xs text-slate-600 tabular-nums">{s.amount}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Recent Paper Downloads
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('papers')}
                className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                Download Papers
              </button>
            </div>
            {downloadsList.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                Downloaded previous-year question papers will be logged here automatically.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {downloadsList.slice(0, 4).map((dl) => (
                  <li key={dl.id} className="py-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{dl.paperTitle}</p>
                      <p className="text-slate-500">{dl.examName}</p>
                    </div>
                    <Download className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Recent Quiz Scores
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('quizzes')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                Take Quiz
              </button>
            </div>
            {quizAttemptsList.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                Complete any board quiz to track accuracy and scores here.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {quizAttemptsList.slice(0, 4).map((qa) => (
                  <li key={qa.id} className="py-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{qa.quizTitle}</p>
                      <p className="text-slate-500">
                        {qa.boardCode} · Class {qa.classLevel} · {qa.subjectName}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-emerald-700 shrink-0 tabular-nums">
                      {qa.score}/{qa.totalQuestions} ({qa.accuracyPercent}%)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
