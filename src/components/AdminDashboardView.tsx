import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Edit3,
  FileUp,
  Globe,
  Layers,
  ShieldCheck,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { AdminOverviewPayload, PageKey, PlatformItemRecord } from '../types/portal';

interface AdminDashboardViewProps {
  onNavigate: (page: PageKey) => void;
}

type AdminTab = 'papers' | 'syllabus' | 'resources' | 'quizzes' | 'platform' | 'users';

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read the selected PDF file.'));
    reader.readAsDataURL(file);
  });
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onNavigate }) => {
  const { firebaseUser, authLoading, isAdmin, authorizedFetch } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('papers');
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [uploadedPapers, setUploadedPapers] = useState<any[]>([]);
  const [syllabiList, setSyllabiList] = useState<any[]>([]);
  const [resourcesList, setResourcesList] = useState<any[]>([]);
  const [quizzesList, setQuizzesList] = useState<any[]>([]);
  const [platformItems, setPlatformItems] = useState<PlatformItemRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Paper Upload / Edit Form
  const [editingPaperId, setEditingPaperId] = useState<number | null>(null);
  const [paperTitle, setPaperTitle] = useState('');
  const [paperBoardCode, setPaperBoardCode] = useState('CBSE');
  const [paperState, setPaperState] = useState('All India');
  const [paperFolder, setPaperFolder] = useState<
    '10th SSC' | 'Intermediate' | 'Polytechnic' | 'CBSE' | 'ICSE' | 'ISC' | 'Entrance Exams'
  >('CBSE');
  const [paperExam, setPaperExam] = useState('CBSE Class 10th Board Exam');
  const [paperLevel, setPaperLevel] = useState<'10th' | '11th' | '12th' | 'Diploma' | 'Entrance'>('10th');
  const [paperStream, setPaperStream] = useState('General');
  const [paperYear, setPaperYear] = useState('2025');
  const [paperType, setPaperType] = useState('Previous Year Paper');
  const [paperCode, setPaperCode] = useState('');
  const [paperShift, setPaperShift] = useState('Official Set');
  const [paperSubjects, setPaperSubjects] = useState('Mathematics');
  const [paperMedium, setPaperMedium] = useState('English');
  const [paperExamType, setPaperExamType] = useState('Board Examination');
  const [paperQuestions, setPaperQuestions] = useState('38');
  const [paperDuration, setPaperDuration] = useState('3 Hours');
  const [paperExternalUrl, setPaperExternalUrl] = useState('');
  const [paperAnswerKeyUrl, setPaperAnswerKeyUrl] = useState('');
  const [paperSolutionsUrl, setPaperSolutionsUrl] = useState('');
  const [paperExamDate, setPaperExamDate] = useState('');
  const [paperSourceWebsite, setPaperSourceWebsite] = useState('CBSE Official (cbse.gov.in)');
  const [paperSourceType, setPaperSourceType] = useState<'Official' | 'Third-Party Archive' | 'Admin Uploaded'>('Official');
  const [paperFile, setPaperFile] = useState<File | null>(null);
  const [submittingPaper, setSubmittingPaper] = useState(false);

  // Syllabus Upload / Edit Form
  const [editingSylId, setEditingSylId] = useState<number | null>(null);
  const [sylBoardCode, setSylBoardCode] = useState('CBSE');
  const [sylClassLevel, setSylClassLevel] = useState('10th');
  const [sylStreamName, setSylStreamName] = useState('General');
  const [sylSubjectName, setSylSubjectName] = useState('');
  const [sylSubjectCode, setSylSubjectCode] = useState('');
  const [sylSession, setSylSession] = useState('2025-26');
  const [sylRevisionYear, setSylRevisionYear] = useState('2025');
  const [sylChaptersText, setSylChaptersText] = useState('');
  const [sylPractical, setSylPractical] = useState('');
  const [sylPdfUrl, setSylPdfUrl] = useState('');
  const [sylWebsite, setSylWebsite] = useState('https://cbseacademic.nic.in/');
  const [submittingSyl, setSubmittingSyl] = useState(false);

  // Study Resource Form
  const [editingResId, setEditingResId] = useState<number | null>(null);
  const [resTitle, setResTitle] = useState('');
  const [resBoardCode, setResBoardCode] = useState('CBSE');
  const [resCategory, setResCategory] = useState('Study Materials');
  const [resClassLevel, setResClassLevel] = useState('12th');
  const [resStream, setResStream] = useState('Science');
  const [resSubject, setResSubject] = useState('Physics');
  const [resLanguage, setResLanguage] = useState('English');
  const [resDesc, setResDesc] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resFile, setResFile] = useState<File | null>(null);
  const [submittingRes, setSubmittingRes] = useState(false);

  // Quiz Upload / Edit Form
  const [editingQuizId, setEditingQuizId] = useState<number | null>(null);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizBoardCode, setQuizBoardCode] = useState('CBSE');
  const [quizClassLevel, setQuizClassLevel] = useState('10th');
  const [quizStreamName, setQuizStreamName] = useState('General');
  const [quizSubjectName, setQuizSubjectName] = useState('Science');
  const [quizChapterName, setQuizChapterName] = useState('');
  const [quizDifficulty, setQuizDifficulty] = useState('Standard');
  const [quizDuration, setQuizDuration] = useState('15');
  const [quizDesc, setQuizDesc] = useState('');
  const [quizQuestionText, setQuizQuestionText] = useState('');
  const [quizOptionsText, setQuizOptionsText] = useState('Option A | Option B | Option C | Option D');
  const [quizAnswerText, setQuizAnswerText] = useState('Option A');
  const [quizExplanationText, setQuizExplanationText] = useState('');
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // Platform Item Form
  const [platType, setPlatType] = useState<'scholarship' | 'college' | 'announcement'>('scholarship');
  const [platTitle, setPlatTitle] = useState('');
  const [platProviderOrCity, setPlatProviderOrCity] = useState('');
  const [platCategory, setPlatCategory] = useState('Government');
  const [platMetric, setPlatMetric] = useState('');
  const [platEligibility, setPlatEligibility] = useState('');
  const [platUrl, setPlatUrl] = useState('');
  const [submittingPlat, setSubmittingPlat] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [ov, papersData, sylData, resData, quizData, platData] = await Promise.all([
        authorizedFetch('/api/admin/overview'),
        fetch('/api/papers/uploaded').then((r) => r.json()),
        fetch('/api/syllabus').then((r) => r.json()),
        fetch('/api/resources').then((r) => r.json()),
        fetch('/api/quizzes').then((r) => r.json()),
        fetch('/api/platform-info').then((r) => r.json()),
      ]);
      setOverview(ov);
      setUploadedPapers(papersData.papers || []);
      setSyllabiList((sylData.syllabi || []).filter((s: any) => s.isCustomUploaded));
      setResourcesList(resData.resources || []);
      setQuizzesList((quizData.quizzes || []).filter((q: any) => q.isCustomUploaded));
      setPlatformItems(platData.items || []);
    } catch (err: any) {
      showToast(err.message || 'Unable to load admin workspace.', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [authorizedFetch, isAdmin, showToast]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-600">
        Verifying administrator session...
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-sky-700 mx-auto" />
        <h1 className="font-display text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-sm sm:text-base text-slate-600">
          Sign in with an authorized administrator account to upload, edit, and delete multi-board
          papers, syllabi, study resources, quizzes, and platform listings.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('auth')}
          className="px-6 py-3 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 cursor-pointer"
        >
          Sign In to Admin Account
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-amber-600 mx-auto" />
        <h1 className="font-display text-3xl font-bold text-slate-900">Administrator Access Required</h1>
        <p className="text-sm text-slate-600">
          Your account ({firebaseUser.email}) currently has a Student role. Only verified portal
          administrators can upload or modify educational resources.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="px-5 py-2.5 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 cursor-pointer"
        >
          Return to Student Dashboard
        </button>
      </div>
    );
  }

  const resetPaperForm = () => {
    setEditingPaperId(null);
    setPaperTitle('');
    setPaperCode('');
    setPaperExamDate('');
    setPaperFile(null);
    setPaperExternalUrl('');
    setPaperAnswerKeyUrl('');
    setPaperSolutionsUrl('');
  };

  const handleUploadOrUpdatePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPaperId && !paperFile && !paperExternalUrl.trim()) {
      showToast('Please select a PDF file (max 5 MB) or enter a verified direct PDF URL.', {
        variant: 'error',
      });
      return;
    }
    if (paperFile && paperFile.size > 5 * 1024 * 1024) {
      showToast('PDF file size must be 5 MB or less.', { variant: 'error' });
      return;
    }

    setSubmittingPaper(true);
    try {
      const pdfBase64 = paperFile ? await readFileAsBase64(paperFile) : '';
      const bodyPayload = {
        title: paperTitle,
        boardCode: paperBoardCode,
        stateName: paperState,
        folderGroup: paperFolder,
        examName: paperExam,
        classLevel: paperLevel,
        streamOrBranch: paperStream,
        year: Number(paperYear),
        paperType,
        paperCode,
        examDate: paperExamDate.trim(),
        shiftOrSet: paperShift,
        subjectFocus: paperSubjects,
        medium: paperMedium,
        examType: paperExamType,
        totalQuestions: Number(paperQuestions),
        duration: paperDuration,
        fileName: paperFile?.name || '',
        pdfBase64,
        externalPdfUrl: paperExternalUrl.trim(),
        answerKeyUrl: paperAnswerKeyUrl.trim(),
        solutionsPdfUrl: paperSolutionsUrl.trim(),
        sourceWebsite: paperSourceWebsite.trim(),
        sourceType: paperSourceType,
      };

      if (editingPaperId) {
        await authorizedFetch(`/api/admin/papers/${editingPaperId}`, {
          method: 'PUT',
          body: JSON.stringify(bodyPayload),
        });
        showToast('Question paper updated in Cloud SQL!', { variant: 'success' });
      } else {
        await authorizedFetch('/api/admin/papers', {
          method: 'POST',
          body: JSON.stringify(bodyPayload),
        });
        showToast('Question paper saved to Cloud SQL and published live!', { variant: 'success' });
      }
      resetPaperForm();
      await loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save question paper.', { variant: 'error' });
    } finally {
      setSubmittingPaper(false);
    }
  };

  const handleEditPaper = (p: any) => {
    setEditingPaperId(p.id);
    setPaperTitle(p.title || '');
    setPaperBoardCode(p.boardCode || 'CBSE');
    setPaperState(p.stateName || 'All India');
    setPaperFolder(p.folderGroup || 'CBSE');
    setPaperExam(p.examName || '');
    setPaperLevel(p.classLevel || '10th');
    setPaperStream(p.streamOrBranch || 'General');
    setPaperYear(String(p.year || 2025));
    setPaperType(p.paperType || 'Previous Year Paper');
    setPaperCode(p.paperCode || '');
    setPaperExamDate(p.examDate || '');
    setPaperShift(p.shiftOrSet || 'Official Set');
    setPaperSubjects(p.subjectFocus || '');
    setPaperMedium(p.medium || 'English');
    setPaperExamType(p.examType || 'Board Examination');
    setPaperQuestions(String(p.totalQuestions || 38));
    setPaperDuration(p.duration || '3 Hours');
    setPaperExternalUrl(p.externalPdfUrl || '');
    setPaperAnswerKeyUrl(p.answerKeyUrl || '');
    setPaperSolutionsUrl(p.solutionsPdfUrl || '');
    setPaperSourceWebsite(p.sourceWebsite || '');
    setPaperSourceType(p.sourceType || 'Official');
  };

  const handleSaveSyllabus = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingSyl(true);
    try {
      const chapters = sylChaptersText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [unit, topicsStr] = line.split(':');
          return {
            unitOrChapter: unit?.trim() || 'Unit',
            topics: topicsStr
              ? topicsStr
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean)
              : [unit?.trim() || 'Core topics'],
          };
        });

      const payload = {
        boardCode: sylBoardCode,
        classLevel: sylClassLevel,
        streamName: sylStreamName,
        subjectName: sylSubjectName,
        subjectCode: sylSubjectCode,
        academicSession: sylSession,
        revisionYear: Number(sylRevisionYear),
        chapters,
        practicalSyllabus: sylPractical,
        curriculumPdfUrl: sylPdfUrl.trim(),
        officialWebsite: sylWebsite.trim(),
      };

      if (editingSylId) {
        await authorizedFetch(`/api/admin/syllabus/${editingSylId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Syllabus entry updated!', { variant: 'success' });
      } else {
        await authorizedFetch('/api/admin/syllabus', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Syllabus entry published to Education Boards Hub!', { variant: 'success' });
      }
      setEditingSylId(null);
      setSylSubjectName('');
      setSylSubjectCode('');
      setSylChaptersText('');
      setSylPractical('');
      setSylPdfUrl('');
      await loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save syllabus entry.', { variant: 'error' });
    } finally {
      setSubmittingSyl(false);
    }
  };

  const handlePublishOrUpdateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resFile && resFile.size > 5 * 1024 * 1024) {
      showToast('Resource PDF size must be 5 MB or less.', { variant: 'error' });
      return;
    }
    setSubmittingRes(true);
    try {
      const pdfBase64 = resFile ? await readFileAsBase64(resFile) : '';
      const payload = {
        title: resTitle,
        boardCode: resBoardCode,
        category: resCategory,
        classLevel: resClassLevel,
        streamName: resStream,
        subject: resSubject,
        language: resLanguage,
        description: resDesc,
        externalUrl: resUrl,
        fileName: resFile?.name || '',
        pdfBase64,
      };
      if (editingResId) {
        await authorizedFetch(`/api/admin/resources/${editingResId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Study resource updated!', { variant: 'success' });
      } else {
        await authorizedFetch('/api/admin/resources', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Study resource published!', { variant: 'success' });
      }
      setEditingResId(null);
      setResTitle('');
      setResDesc('');
      setResUrl('');
      setResFile(null);
      await loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to publish study resource.', { variant: 'error' });
    } finally {
      setSubmittingRes(false);
    }
  };

  const handleSaveQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingQuiz(true);
    try {
      const opts = quizOptionsText
        .split('|')
        .map((o) => o.trim())
        .filter(Boolean);
      const safeOpts = opts.length >= 2 ? opts : ['Option A', 'Option B', 'Option C', 'Option D'];
      const safeAns = safeOpts.includes(quizAnswerText.trim()) ? quizAnswerText.trim() : safeOpts[0];
      const questions = [
        {
          qNumber: 1,
          topic: quizChapterName || quizSubjectName,
          question: quizQuestionText.trim(),
          options: safeOpts,
          answer: safeAns,
          explanation: quizExplanationText.trim() || 'Review the syllabus concept.',
        },
      ];

      const payload = {
        title: quizTitle,
        boardCode: quizBoardCode,
        classLevel: quizClassLevel,
        streamName: quizStreamName,
        subjectName: quizSubjectName,
        chapterName: quizChapterName || 'Full Syllabus',
        description: quizDesc || `${quizBoardCode} Class ${quizClassLevel} ${quizSubjectName} practice quiz`,
        difficulty: quizDifficulty,
        durationMinutes: Number(quizDuration) || 15,
        questions,
      };

      if (editingQuizId) {
        await authorizedFetch(`/api/admin/quizzes/${editingQuizId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Quiz updated!', { variant: 'success' });
      } else {
        await authorizedFetch('/api/admin/quizzes', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Quiz published to Interactive Board Quizzes!', { variant: 'success' });
      }
      setEditingQuizId(null);
      setQuizTitle('');
      setQuizQuestionText('');
      setQuizExplanationText('');
      await loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to publish quiz.', { variant: 'error' });
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handlePublishPlatformItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingPlat(true);
    try {
      await authorizedFetch('/api/admin/platform-info', {
        method: 'POST',
        body: JSON.stringify({
          itemType: platType,
          title: platTitle,
          category: platCategory,
          locationOrProvider: platProviderOrCity,
          highlightMetric: platMetric,
          eligibilityOrCourses: platEligibility,
          officialUrl: platUrl,
        }),
      });
      setPlatTitle('');
      setPlatProviderOrCity('');
      setPlatMetric('');
      setPlatEligibility('');
      setPlatUrl('');
      showToast('Platform record added and published live!', { variant: 'success' });
      await loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to publish platform record.', { variant: 'error' });
    } finally {
      setSubmittingPlat(false);
    }
  };

  const handleDeletePaper = async (id: number) => {
    await authorizedFetch(`/api/admin/papers/${id}`, { method: 'DELETE' });
    showToast('Uploaded paper removed.', { variant: 'success' });
    await loadAdminData();
  };

  const handleDeleteSyllabus = async (id: number) => {
    await authorizedFetch(`/api/admin/syllabus/${id}`, { method: 'DELETE' });
    showToast('Syllabus entry deleted.', { variant: 'success' });
    await loadAdminData();
  };

  const handleDeleteResource = async (id: number) => {
    await authorizedFetch(`/api/admin/resources/${id}`, { method: 'DELETE' });
    showToast('Study resource removed.', { variant: 'success' });
    await loadAdminData();
  };

  const handleDeleteQuiz = async (id: number) => {
    await authorizedFetch(`/api/admin/quizzes/${id}`, { method: 'DELETE' });
    showToast('Quiz deleted.', { variant: 'success' });
    await loadAdminData();
  };

  const handleDeletePlatformItem = async (id: number) => {
    await authorizedFetch(`/api/admin/platform-info/${id}`, { method: 'DELETE' });
    showToast('Platform item removed.', { variant: 'success' });
    await loadAdminData();
  };

  const handleToggleUserRole = async (userId: number, nextRole: 'student' | 'admin') => {
    try {
      await authorizedFetch(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      showToast(`Updated account role to ${nextRole}.`, { variant: 'success' });
      await loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Unable to update user role.', { variant: 'error' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-emerald-700">
            Multi-Board Content &amp; Database Management · {firebaseUser.email}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Admin Dashboard (Upload, Update &amp; Delete)
          </h1>
          <p className="text-sm text-slate-600">
            Manage AP State Board, CBSE, ICSE &amp; ISC question papers, syllabi, study materials,
            textbooks, quizzes, and scholarship/college listings in PostgreSQL.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAdminData}
          disabled={loading}
          className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start lg:self-auto cursor-pointer"
        >
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </header>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Students', value: overview?.stats.totalUsers ?? 0, tone: 'text-sky-800' },
          {
            label: 'DB Papers',
            value: overview?.stats.uploadedPapersCount ?? uploadedPapers.length,
            tone: 'text-emerald-700',
          },
          {
            label: 'DB Syllabi',
            value: overview?.stats.syllabusEntriesCount ?? syllabiList.length,
            tone: 'text-sky-800',
          },
          {
            label: 'DB Resources',
            value: overview?.stats.studyResourcesCount ?? resourcesList.length,
            tone: 'text-emerald-700',
          },
          {
            label: 'DB Quizzes',
            value: overview?.stats.quizzesCount ?? quizzesList.length,
            tone: 'text-sky-800',
          },
          {
            label: 'Paper Downloads',
            value: overview?.stats.totalDownloads ?? 0,
            tone: 'text-emerald-700',
          },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <p className={`font-mono text-2xl font-medium tabular-nums ${stat.tone}`}>
              {stat.value}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-700">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Admin Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
      >
        {[
          { id: 'papers' as AdminTab, label: 'Papers (Upload/Edit)', icon: FileUp },
          { id: 'syllabus' as AdminTab, label: 'Board Syllabi', icon: Layers },
          { id: 'resources' as AdminTab, label: 'Study Materials & Books', icon: BookOpen },
          { id: 'quizzes' as AdminTab, label: 'Quizzes', icon: Trophy },
          { id: 'platform' as AdminTab, label: 'Platform Info', icon: Globe },
          { id: 'users' as AdminTab, label: 'Accounts & Roles', icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-sky-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Upload / Update Question Papers */}
      {activeTab === 'papers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleUploadOrUpdatePaper}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editingPaperId ? `Edit Paper #${editingPaperId}` : 'Upload / Publish Question Paper'}
              </h2>
              {editingPaperId && (
                <button
                  type="button"
                  onClick={resetPaperForm}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel Edit</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Paper Title
                </label>
                <input
                  type="text"
                  required
                  value={paperTitle}
                  onChange={(e) => setPaperTitle(e.target.value)}
                  placeholder="e.g., CBSE Class 12 Physics Set 1 2025 Question Paper"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Education Board
                  </label>
                  <select
                    value={paperBoardCode}
                    onChange={(e) => {
                      const b = e.target.value;
                      setPaperBoardCode(b);
                      if (b === 'CBSE') {
                        setPaperFolder('CBSE');
                        setPaperState('All India');
                        setPaperSourceWebsite('CBSE Official (cbse.gov.in)');
                      } else if (b === 'ICSE') {
                        setPaperFolder('ICSE');
                        setPaperLevel('10th');
                        setPaperState('All India');
                        setPaperSourceWebsite('CISCE Official (cisce.org)');
                      } else if (b === 'ISC') {
                        setPaperFolder('ISC');
                        setPaperLevel('12th');
                        setPaperState('All India');
                        setPaperSourceWebsite('CISCE Official (cisce.org)');
                      } else if (b === 'AP_BOARD') {
                        setPaperFolder('10th SSC');
                        setPaperState('Andhra Pradesh');
                        setPaperSourceWebsite('BSEAP / BIEAP');
                      } else {
                        setPaperFolder('Entrance Exams');
                        setPaperLevel('Entrance');
                        setPaperExam('AP EAPCET');
                        setPaperState('Andhra Pradesh');
                        setPaperStream('Engineering (MPC)');
                        setPaperQuestions('160');
                        setPaperSourceWebsite('APSCHE / TGCHE Official');
                      }
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="CBSE">CBSE Board</option>
                    <option value="ICSE">ICSE Board (Class 10)</option>
                    <option value="ISC">ISC Board (11th &amp; 12th)</option>
                    <option value="AP_BOARD">AP State Board</option>
                    <option value="ENTRANCE">Entrance Exam (AP/TG EAPCET, JEE)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Paper Type
                  </label>
                  <select
                    value={paperType}
                    onChange={(e) => setPaperType(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Previous Year Paper">Previous Year Paper</option>
                    <option value="Master Question Paper">Master Question Paper</option>
                    <option value="Solutions Paper">Solutions Paper</option>
                    <option value="Sample Paper">Official Sample Paper</option>
                    <option value="Specimen Paper">Specimen Paper</option>
                    <option value="Model Paper">Official Model Paper</option>
                    <option value="Answer Key">Answer Key Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                  <select
                    value={paperLevel}
                    onChange={(e) => setPaperLevel(e.target.value as any)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="10th">Class 10</option>
                    <option value="11th">Class 11</option>
                    <option value="12th">Class 12</option>
                    <option value="Diploma">Diploma / POLYCET</option>
                    <option value="Entrance">Entrance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stream</label>
                  <input
                    type="text"
                    value={paperStream}
                    onChange={(e) => setPaperStream(e.target.value)}
                    placeholder="Science / MPC"
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Year</label>
                  <input
                    type="number"
                    required
                    min={2010}
                    max={2030}
                    value={paperYear}
                    onChange={(e) => setPaperYear(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={paperSubjects}
                    onChange={(e) => setPaperSubjects(e.target.value)}
                    placeholder="Physics / Mathematics / Accountancy"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Paper Code / Set
                  </label>
                  <input
                    type="text"
                    value={paperCode}
                    onChange={(e) => setPaperCode(e.target.value)}
                    placeholder="e.g., 55/1/1 or Set A"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Exam Name
                  </label>
                  <input
                    type="text"
                    required
                    value={paperExam}
                    onChange={(e) => setPaperExam(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Medium</label>
                  <select
                    value={paperMedium}
                    onChange={(e) => setPaperMedium(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Telugu">Telugu</option>
                    <option value="English & Telugu">English &amp; Telugu</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State / Region</label>
                  <select
                    value={paperState}
                    onChange={(e) => setPaperState(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="All India">All India</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Telangana">Telangana</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Shift / Session
                  </label>
                  <input
                    type="text"
                    value={paperShift}
                    onChange={(e) => setPaperShift(e.target.value)}
                    placeholder="Shift 1 (9 AM - 12 PM)"
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Exam Date (Optional)
                  </label>
                  <input
                    type="text"
                    value={paperExamDate}
                    onChange={(e) => setPaperExamDate(e.target.value)}
                    placeholder="e.g., 12 May 2026"
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {!editingPaperId && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Upload PDF File (max 5 MB, Cloud SQL)
                  </label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setPaperFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-800"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Verified Direct PDF URL (https://...)
                </label>
                <input
                  type="url"
                  value={paperExternalUrl}
                  onChange={(e) => setPaperExternalUrl(e.target.value)}
                  placeholder="https://cets.apsche.ap.gov.in/... or https://cbseacademic.nic.in/..."
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Answer Key URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={paperAnswerKeyUrl}
                    onChange={(e) => setPaperAnswerKeyUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Solutions PDF URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={paperSolutionsUrl}
                    onChange={(e) => setPaperSolutionsUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingPaper}
              className="w-full h-11 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
            >
              {submittingPaper
                ? 'Saving...'
                : editingPaperId
                  ? 'Save Paper Changes'
                  : 'Publish Question Paper'}
            </button>
          </form>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Database Question Papers ({uploadedPapers.length})
            </h2>
            {uploadedPapers.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-lg border border-slate-200">
                No custom database papers added yet. Use the form on the left to upload or update papers.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {uploadedPapers.map((p) => (
                  <li key={p.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-emerald-700">
                        {p.boardCode || 'AP_BOARD'} · Class {p.classLevel} · {p.paperType || 'Paper'} · {p.year}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 truncate">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {p.subjectFocus} {p.paperCode ? `· Code ${p.paperCode}` : ''} · {p.fileSize}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditPaper(p)}
                        aria-label="Edit paper"
                        className="p-2 text-slate-500 hover:text-sky-700 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePaper(p.id)}
                        aria-label="Delete paper"
                        className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Tab 2: Board Syllabi */}
      {activeTab === 'syllabus' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveSyllabus}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editingSylId ? `Edit Syllabus #${editingSylId}` : 'Add Board Syllabus Entry'}
              </h2>
              {editingSylId && (
                <button
                  type="button"
                  onClick={() => setEditingSylId(null)}
                  className="text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Board</label>
                <select
                  value={sylBoardCode}
                  onChange={(e) => setSylBoardCode(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="CBSE">CBSE</option>
                  <option value="ICSE">ICSE</option>
                  <option value="ISC">ISC</option>
                  <option value="AP_BOARD">AP State Board</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                <select
                  value={sylClassLevel}
                  onChange={(e) => setSylClassLevel(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="10th">Class 10</option>
                  <option value="11th">Class 11</option>
                  <option value="12th">Class 12</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  value={sylSubjectName}
                  onChange={(e) => setSylSubjectName(e.target.value)}
                  placeholder="e.g., Computer Science"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stream</label>
                <input
                  type="text"
                  value={sylStreamName}
                  onChange={(e) => setSylStreamName(e.target.value)}
                  placeholder="Science / Commerce"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject Code</label>
                <input
                  type="text"
                  value={sylSubjectCode}
                  onChange={(e) => setSylSubjectCode(e.target.value)}
                  placeholder="083"
                  className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Session</label>
                <input
                  type="text"
                  value={sylSession}
                  onChange={(e) => setSylSession(e.target.value)}
                  placeholder="2025-26"
                  className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Revised</label>
                <input
                  type="number"
                  value={sylRevisionYear}
                  onChange={(e) => setSylRevisionYear(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Chapters &amp; Topics (One per line: Unit Name: Topic 1, Topic 2)
              </label>
              <textarea
                rows={4}
                required
                value={sylChaptersText}
                onChange={(e) => setSylChaptersText(e.target.value)}
                placeholder={'Unit 1 Python Revision: Functions, File Handling, CSV\nUnit 2 Computer Networks: Protocols, Topology\nUnit 3 Database SQL: Joins, Group By'}
                className="w-full p-3 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Practical Syllabus (Optional)
              </label>
              <input
                type="text"
                value={sylPractical}
                onChange={(e) => setSylPractical(e.target.value)}
                placeholder="30 Marks Lab Practical + Project"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Official Curriculum PDF URL
              </label>
              <input
                type="url"
                value={sylPdfUrl}
                onChange={(e) => setSylPdfUrl(e.target.value)}
                placeholder="https://cbseacademic.nic.in/..."
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={submittingSyl}
              className="w-full h-11 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 disabled:opacity-60 cursor-pointer"
            >
              {submittingSyl ? 'Saving...' : editingSylId ? 'Update Syllabus' : 'Publish Syllabus'}
            </button>
          </form>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Admin-Added Syllabi in Cloud SQL ({syllabiList.length})
            </h2>
            {syllabiList.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-lg border border-slate-200">
                18 core syllabi across AP, CBSE, ICSE, and ISC are active by default. Add custom
                elective or updated session syllabi using the form on the left.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {syllabiList.map((s) => (
                  <li key={s.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-emerald-700">
                        {s.boardName} · Class {s.classLevel} · {s.streamName} · {s.academicSession}
                      </p>
                      <p className="text-sm font-semibold text-slate-900">{s.subjectName}</p>
                      <p className="text-xs text-slate-500">{s.chapters?.length || 0} Units</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSylId(s.dbId);
                          setSylBoardCode(s.boardCode);
                          setSylClassLevel(s.classLevel);
                          setSylStreamName(s.streamName);
                          setSylSubjectName(s.subjectName);
                          setSylSubjectCode(s.subjectCode || '');
                          setSylSession(s.academicSession);
                          setSylRevisionYear(String(s.revisionYear));
                          setSylPractical(s.practicalSyllabus || '');
                          setSylPdfUrl(s.curriculumPdfUrl || '');
                          setSylChaptersText(
                            (s.chapters || [])
                              .map((c: any) => `${c.unitOrChapter}: ${(c.topics || []).join(', ')}`)
                              .join('\n')
                          );
                        }}
                        className="p-2 text-slate-500 hover:text-sky-700 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSyllabus(s.dbId)}
                        className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Tab 3: Study Resources */}
      {activeTab === 'resources' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handlePublishOrUpdateResource}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editingResId ? `Edit Study Resource #${editingResId}` : 'Publish Study Material / Textbook'}
              </h2>
              {editingResId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingResId(null);
                    setResTitle('');
                    setResDesc('');
                    setResUrl('');
                  }}
                  className="text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  placeholder="e.g., CBSE Class 12 Electrochemistry Formula Sheet"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Board</label>
                  <select
                    value={resBoardCode}
                    onChange={(e) => setResBoardCode(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="ALL">All Boards</option>
                    <option value="CBSE">CBSE</option>
                    <option value="ICSE">ICSE</option>
                    <option value="ISC">ISC</option>
                    <option value="AP_BOARD">AP Board</option>
                    <option value="EAPCET">AP &amp; TG EAPCET</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={resCategory}
                    onChange={(e) => setResCategory(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="Study Materials">Study Materials</option>
                    <option value="Textbooks">Textbooks</option>
                    <option value="Notes">Notes</option>
                    <option value="Formula Sheet">Formula Sheet</option>
                    <option value="Syllabus">Syllabus</option>
                    <option value="Learning Guide">Learning Guide</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                  <select
                    value={resClassLevel}
                    onChange={(e) => setResClassLevel(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="10th">10th</option>
                    <option value="11th">11th</option>
                    <option value="12th">12th</option>
                    <option value="Entrance">Entrance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={resSubject}
                    onChange={(e) => setResSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Language</label>
                  <input
                    type="text"
                    value={resLanguage}
                    onChange={(e) => setResLanguage(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Summary / Notes Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={resDesc}
                  onChange={(e) => setResDesc(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  External PDF / NCERT URL (https://...)
                </label>
                <input
                  type="url"
                  value={resUrl}
                  onChange={(e) => setResUrl(e.target.value)}
                  placeholder="https://ncert.nic.in/..."
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              {!editingResId && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Optional PDF Attachment (max 5 MB)
                  </label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setResFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-800"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submittingRes}
              className="w-full h-11 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 disabled:opacity-60 cursor-pointer"
            >
              {submittingRes
                ? 'Saving...'
                : editingResId
                  ? 'Update Study Resource'
                  : 'Publish Study Resource'}
            </button>
          </form>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Admin-Published Study Resources ({resourcesList.length})
            </h2>
            {resourcesList.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-lg border border-slate-200">
                No custom study resources added yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {resourcesList.map((r) => (
                  <li key={r.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-emerald-700">
                        {r.boardCode || 'ALL'} · {r.category} · {r.classLevel} · {r.subject}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 truncate">{r.title}</p>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{r.description}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingResId(r.id);
                          setResTitle(r.title);
                          setResBoardCode(r.boardCode || 'ALL');
                          setResCategory(r.category);
                          setResClassLevel(r.classLevel);
                          setResStream(r.streamName || 'General');
                          setResSubject(r.subject);
                          setResLanguage(r.language || 'English');
                          setResDesc(r.description);
                          setResUrl(r.externalUrl || '');
                        }}
                        className="p-2 text-slate-500 hover:text-sky-700 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteResource(r.id)}
                        className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Tab 4: Quizzes */}
      {activeTab === 'quizzes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveQuiz}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editingQuizId ? `Edit Quiz #${editingQuizId}` : 'Publish Custom Board Quiz'}
              </h2>
              {editingQuizId && (
                <button
                  type="button"
                  onClick={() => setEditingQuizId(null)}
                  className="text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Quiz Title</label>
                <input
                  type="text"
                  required
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder="e.g., ICSE Class 10 Calorimetry Quick Quiz"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Board</label>
                  <select
                    value={quizBoardCode}
                    onChange={(e) => setQuizBoardCode(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="CBSE">CBSE</option>
                    <option value="ICSE">ICSE</option>
                    <option value="ISC">ISC</option>
                    <option value="AP_BOARD">AP Board</option>
                    <option value="EAPCET">AP &amp; TG EAPCET</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                  <select
                    value={quizClassLevel}
                    onChange={(e) => setQuizClassLevel(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="10th">10th</option>
                    <option value="11th">11th</option>
                    <option value="12th">12th</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Entrance">Entrance (EAPCET)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={quizSubjectName}
                    onChange={(e) => setQuizSubjectName(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Chapter</label>
                  <input
                    type="text"
                    value={quizChapterName}
                    onChange={(e) => setQuizChapterName(e.target.value)}
                    placeholder="Specific Heat & Latent Heat"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                  <select
                    value={quizDifficulty}
                    onChange={(e) => setQuizDifficulty(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="Foundation">Foundation</option>
                    <option value="Standard">Standard</option>
                    <option value="Board-Challenge">Board-Challenge</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Question 1</label>
                <textarea
                  rows={2}
                  required
                  value={quizQuestionText}
                  onChange={(e) => setQuizQuestionText(e.target.value)}
                  placeholder="Enter MCQ question stem..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  4 Options (separated by | )
                </label>
                <input
                  type="text"
                  required
                  value={quizOptionsText}
                  onChange={(e) => setQuizOptionsText(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Correct Option (Exact text)
                  </label>
                  <input
                    type="text"
                    required
                    value={quizAnswerText}
                    onChange={(e) => setQuizAnswerText(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    value={quizDuration}
                    onChange={(e) => setQuizDuration(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Explanation</label>
                <input
                  type="text"
                  value={quizExplanationText}
                  onChange={(e) => setQuizExplanationText(e.target.value)}
                  placeholder="Step-by-step solution explanation..."
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingQuiz}
              className="w-full h-11 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
            >
              {submittingQuiz ? 'Saving...' : editingQuizId ? 'Update Quiz' : 'Publish Quiz'}
            </button>
          </form>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Admin-Curated Quizzes in Cloud SQL ({quizzesList.length})
            </h2>
            {quizzesList.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-lg border border-slate-200">
                18 curated quizzes across AP, CBSE, ICSE, and ISC are live. Use the form on the left
                to publish additional custom quizzes.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {quizzesList.map((q) => (
                  <li key={q.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-emerald-700">
                        {q.boardName} · Class {q.classLevel} · {q.subjectName} · {q.difficulty}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 truncate">{q.title}</p>
                      <p className="text-xs text-slate-500">
                        {q.questions?.length || 0} Qs · {q.durationMinutes} min
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuiz(q.dbId)}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Tab 5: Platform Info */}
      {activeTab === 'platform' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handlePublishPlatformItem}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-slate-900">
              Add Scholarship, College, or Notice
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Record Type</label>
                <select
                  value={platType}
                  onChange={(e) => setPlatType(e.target.value as any)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="scholarship">Scholarship Listing</option>
                  <option value="college">College Listing</option>
                  <option value="announcement">Portal Announcement</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={platTitle}
                  onChange={(e) => setPlatTitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={platCategory}
                  onChange={(e) => setPlatCategory(e.target.value)}
                  placeholder="Category"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  value={platProviderOrCity}
                  onChange={(e) => setPlatProviderOrCity(e.target.value)}
                  placeholder="Provider / City"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <input
                type="text"
                value={platMetric}
                onChange={(e) => setPlatMetric(e.target.value)}
                placeholder="Award / Fees / Window"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                value={platEligibility}
                onChange={(e) => setPlatEligibility(e.target.value)}
                placeholder="Eligibility or details"
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="url"
                value={platUrl}
                onChange={(e) => setPlatUrl(e.target.value)}
                placeholder="https://..."
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submittingPlat}
              className="w-full h-11 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
            >
              {submittingPlat ? 'Publishing...' : 'Publish to Portal'}
            </button>
          </form>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Live Admin Platform Updates ({platformItems.length})
            </h2>
            {platformItems.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center bg-slate-50 rounded-lg border border-slate-200">
                No custom scholarships, colleges, or notices published yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {platformItems.map((item) => (
                  <li key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-sky-700 capitalize">{item.itemType}</p>
                      <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePlatformItem(item.id)}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Tab 6: Accounts & Roles */}
      {activeTab === 'users' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Registered Student &amp; Admin Accounts
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Student / User</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Stage &amp; Stream</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(overview?.users || []).map((u) => (
                  <tr key={u.id}>
                    <td className="py-3.5 px-5 font-semibold text-slate-900">
                      {u.fullName || 'Unnamed User'}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-600">{u.email}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {u.educationStage} · {u.preferredStream}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold capitalize">
                      <span className={u.role === 'admin' ? 'text-emerald-700' : 'text-sky-800'}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleUserRole(u.id, u.role === 'admin' ? 'student' : 'admin')
                        }
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        {u.role === 'admin' ? 'Set Student' : 'Grant Admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
