import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import {
  INITIAL_SAMPLE_WORKERS,
  INITIAL_STANDARDS,
  createChecklistForStandard,
  findStandardForOccupation,
  getOccupationCategory,
} from '../data/skillproCatalog';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import {
  deleteEvidenceApi,
  deleteWorkerApi,
  fetchStandards,
  fetchWorkers,
  saveStandardApi,
  saveWorkerApi,
  submitAssessorDecisionApi,
  uploadEvidenceApi,
} from '../lib/skillproApi';
import type {
  AiAnalysisResult,
  AssessmentStatus,
  ChecklistEntry,
  EvidenceItem,
  QualificationStandard,
  UserRole,
  WorkerCategory,
  WorkerLanguage,
  WorkerRecord,
} from '../types/rpl';

const CACHE_WORKERS_KEY = 'skillpro_cached_workers_v2';
const CACHE_QUEUE_KEY = 'skillpro_offline_queue_v2';
const CACHE_SESSION_KEY = 'skillpro_session_v1';
const CACHE_LANG_KEY = 'skillpro_lang_v1';

function loadCached<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) {
      return fallback;
    }
    if (Array.isArray(fallback) && parsed.length === 0 && fallback.length > 0 && key === CACHE_WORKERS_KEY) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export interface SkillProSession {
  role: UserRole;
  displayName: string;
  email: string;
  authMode: 'firebase' | 'demo';
  uid?: string;
}

interface RegisterDraft {
  candidateName: string;
  ageGroup?: string;
  phone?: string;
  district?: string;
  occupation: string;
  category?: WorkerCategory;
  yearsExperience: number;
  language: WorkerLanguage;
  workSummary?: string;
  voiceTranscript?: string;
  selectedTasks?: string[];
}

interface SkillProContextValue {
  // Environment & Connectivity
  isOffline: boolean;
  manualOffline: boolean;
  setManualOffline: (val: boolean | ((prev: boolean) => boolean)) => void;
  aiConfigured: boolean | null;
  dataLoading: boolean;
  dataError: string | null;
  syncing: boolean;
  offlineQueue: WorkerRecord[];
  handleSyncQueue: () => Promise<void>;
  refreshAllData: () => Promise<void>;

  // Language
  language: WorkerLanguage;
  setLanguage: (lang: WorkerLanguage) => void;

  // Auth & Role Session
  firebaseUser: User | null;
  authReady: boolean;
  session: SkillProSession | null;
  loginAsRole: (role: UserRole, customName?: string, customEmail?: string) => void;
  signInWithEmail: (email: string, password: string, role: UserRole, rememberMe?: boolean) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  signInWithGoogle: (role: UserRole) => Promise<void>;
  resetPasswordEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;

  // Domain Data
  standards: QualificationStandard[];
  workers: WorkerRecord[];
  activeWorkerId: string;
  setActiveWorkerId: (id: string) => void;
  activeWorker: WorkerRecord;
  occupationFilter: 'all' | WorkerCategory;
  setOccupationFilter: (cat: 'all' | WorkerCategory) => void;

  // Actions
  persistWorker: (updated: WorkerRecord, quiet?: boolean) => Promise<WorkerRecord>;
  registerWorker: (draft: RegisterDraft) => Promise<WorkerRecord>;
  deleteWorker: (workerId: string) => Promise<void>;
  addEvidence: (item: EvidenceItem) => Promise<void>;
  removeEvidence: (item: EvidenceItem) => Promise<void>;
  recordAnalysis: (analysis: AiAnalysisResult) => void;
  submitDecision: (
    workerId: string,
    payload: {
      decision: AssessmentStatus;
      assessorName: string;
      assessorRemarks: string;
      evidenceRequestNote?: string;
      checklist: ChecklistEntry[];
    }
  ) => Promise<WorkerRecord>;
  saveStandard: (standard: QualificationStandard) => Promise<QualificationStandard>;
  showToast: (msg: string) => void;
  toast: string | null;
}

const SkillProContext = createContext<SkillProContextValue | null>(null);

export const SkillProProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const browserOnline = useOnlineStatus();
  const [manualOffline, setManualOffline] = useState(false);
  const isOffline = !browserOnline || manualOffline;

  const [language, setLanguageState] = useState<WorkerLanguage>(() =>
    loadCached<WorkerLanguage>(CACHE_LANG_KEY, 'en')
  );
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<SkillProSession | null>(() =>
    loadCached<SkillProSession | null>(CACHE_SESSION_KEY, null)
  );

  const [standards, setStandards] = useState<QualificationStandard[]>(INITIAL_STANDARDS);
  const [workers, setWorkers] = useState<WorkerRecord[]>(() =>
    loadCached<WorkerRecord[]>(CACHE_WORKERS_KEY, INITIAL_SAMPLE_WORKERS)
  );
  const [offlineQueue, setOfflineQueue] = useState<WorkerRecord[]>(() =>
    loadCached<WorkerRecord[]>(CACHE_QUEUE_KEY, [])
  );
  const [activeWorkerId, setActiveWorkerId] = useState<string>(() => {
    const cached = loadCached<WorkerRecord[]>(CACHE_WORKERS_KEY, INITIAL_SAMPLE_WORKERS);
    return cached[0]?.id || INITIAL_SAMPLE_WORKERS[0].id;
  });
  const [occupationFilter, setOccupationFilter] = useState<'all' | WorkerCategory>('all');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 4000);
  }, []);

  const setLanguage = useCallback((lang: WorkerLanguage) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(CACHE_LANG_KEY, JSON.stringify(lang));
    } catch {
      // ignore
    }
  }, []);

  // Persist session locally so page refresh keeps user inside role workspace
  useEffect(() => {
    try {
      if (session) {
        window.localStorage.setItem(CACHE_SESSION_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(CACHE_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [session]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        setSession((prev) => {
          const role: UserRole = prev?.role || 'worker';
          const displayName = user.displayName || user.email?.split('@')[0] || 'SkillPro User';
          const email = user.email || '';
          if (
            prev &&
            prev.role === role &&
            prev.displayName === displayName &&
            prev.email === email &&
            prev.authMode === 'firebase' &&
            prev.uid === user.uid
          ) {
            return prev;
          }
          return {
            role,
            displayName,
            email,
            authMode: 'firebase',
            uid: user.uid,
          };
        });
      }
    });
    return () => unsub();
  }, []);

  // Load initial health, standards, and workers from backend PostgreSQL API
  const refreshAllData = useCallback(async () => {
    if (isOffline) {
      setDataLoading(false);
      return;
    }
    setDataLoading(true);
    setDataError(null);

    const fetchWithRetry = async <T,>(fn: () => Promise<T>, label: string): Promise<T | null> => {
      try {
        return await fn();
      } catch {
        // Retry once after a brief pause in case the dev server was restarting
        await new Promise((resolve) => window.setTimeout(resolve, 900));
        try {
          return await fn();
        } catch (err) {
          console.warn(`${label} unavailable, using cached data:`, err);
          return null;
        }
      }
    };

    try {
      const [healthRes, stds, wrks] = await Promise.all([
        fetchWithRetry(
          () => fetch('/api/health').then((r) => (r.ok ? r.json() : null)),
          'Health check'
        ),
        fetchWithRetry(() => fetchStandards(), 'Standards fetch'),
        fetchWithRetry(() => fetchWorkers(), 'Workers fetch'),
      ]);
      if (healthRes && typeof healthRes.aiConfigured === 'boolean') {
        setAiConfigured(healthRes.aiConfigured);
      } else {
        setAiConfigured(false);
      }
      if (stds && stds.length > 0) setStandards(stds);
      if (wrks && wrks.length > 0) {
        setWorkers(wrks);
        setActiveWorkerId((prev) => (wrks.some((w) => w.id === prev) ? prev : wrks[0].id));
      } else if (wrks === null) {
        setDataError('Could not refresh records from server. Showing cached data.');
      }
    } finally {
      setDataLoading(false);
    }
  }, [isOffline]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Cache workers locally without huge base64 strings
  useEffect(() => {
    try {
      const compact = (Array.isArray(workers) ? workers : []).map((w) => ({
        ...w,
        evidence: (Array.isArray(w.evidence) ? w.evidence : []).map((e) => ({
          ...e,
          dataUrl: e.dataUrl && e.dataUrl.startsWith('/src/') ? e.dataUrl : undefined,
        })),
      }));
      window.localStorage.setItem(CACHE_WORKERS_KEY, JSON.stringify(compact));
    } catch {
      // ignore quota
    }
  }, [workers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CACHE_QUEUE_KEY, JSON.stringify(offlineQueue));
    } catch {
      // ignore
    }
  }, [offlineQueue]);

  const activeWorker = useMemo(
    () => workers.find((w) => w.id === activeWorkerId) || workers[0] || INITIAL_SAMPLE_WORKERS[0],
    [workers, activeWorkerId]
  );

  // Auth Helpers
  const loginAsRole = useCallback((role: UserRole, customName?: string, customEmail?: string) => {
    const defaultNames: Record<UserRole, string> = {
      worker: activeWorker?.candidateName || 'Ramesh Kumar',
      assessor: 'Dr. Kavita Rao',
      admin: 'MSDE Program Admin',
    };
    const defaultEmails: Record<UserRole, string> = {
      worker: 'worker-demo@skillpro.local',
      assessor: 'assessor-demo@skillpro.gov.in',
      admin: 'admin-demo@skillpro.gov.in',
    };
    setSession({
      role,
      displayName: customName?.trim() || defaultNames[role],
      email: customEmail?.trim() || defaultEmails[role],
      authMode: 'demo',
    });
  }, [activeWorker?.candidateName]);

  const signInWithEmail = useCallback(async (email: string, password: string, role: UserRole, rememberMe = true) => {
    await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence).catch(() => {});
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    setSession({
      role,
      displayName: cred.user.displayName || email.split('@')[0],
      email: cred.user.email || email,
      authMode: 'firebase',
      uid: cred.user.uid,
    });
  }, []);

  const resetPasswordEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string, role: UserRole) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() }).catch(() => {});
      }
      setSession({
        role,
        displayName: name.trim() || email.split('@')[0],
        email: cred.user.email || email,
        authMode: 'firebase',
        uid: cred.user.uid,
      });
    },
    []
  );

  const signInWithGoogle = useCallback(async (role: UserRole) => {
    const cred = await signInWithPopup(auth, googleAuthProvider);
    setSession({
      role,
      displayName: cred.user.displayName || cred.user.email?.split('@')[0] || 'User',
      email: cred.user.email || '',
      authMode: 'firebase',
      uid: cred.user.uid,
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      if (auth.currentUser) {
        await firebaseSignOut(auth);
      }
    } catch {
      // ignore
    }
    setSession(null);
    showToast('Signed out of SkillPro AI.');
  }, [showToast]);

  // Persistence helpers
  const persistWorker = useCallback(
    async (updated: WorkerRecord, quiet = false): Promise<WorkerRecord> => {
      setWorkers((prev) => {
        const exists = prev.some((w) => w.id === updated.id);
        return exists ? prev.map((w) => (w.id === updated.id ? updated : w)) : [updated, ...prev];
      });
      setActiveWorkerId(updated.id);

      if (isOffline) {
        const queued: WorkerRecord = { ...updated, syncState: 'queued_offline' };
        setWorkers((prev) => prev.map((w) => (w.id === queued.id ? queued : w)));
        setOfflineQueue((prev) => [queued, ...prev.filter((q) => q.id !== queued.id)]);
        if (!quiet) showToast('Saved safely on your device. Will sync when online.');
        return queued;
      }

      try {
        const saved = await saveWorkerApi({ ...updated, syncState: 'synced' }, session?.role || 'worker');
        setWorkers((prev) => prev.map((w) => (w.id === saved.id ? saved : w)));
        if (!quiet) showToast('Saved and synced to database.');
        return saved;
      } catch {
        const queued: WorkerRecord = { ...updated, syncState: 'queued_offline' };
        setOfflineQueue((prev) => [queued, ...prev.filter((q) => q.id !== queued.id)]);
        if (!quiet) showToast('Saved on device — queued to sync later.');
        return queued;
      }
    },
    [isOffline, session?.role, showToast]
  );

  const handleSyncQueue = useCallback(async () => {
    if (isOffline) {
      showToast('You are offline right now. Turn on internet to sync.');
      return;
    }
    if (offlineQueue.length === 0) {
      showToast('All records are already synced.');
      return;
    }
    setSyncing(true);
    let syncedCount = 0;
    const remaining: WorkerRecord[] = [];
    for (const item of offlineQueue) {
      try {
        const saved = await saveWorkerApi({ ...item, syncState: 'synced' }, session?.role || 'worker');
        setWorkers((prev) => {
          const exists = prev.some((w) => w.id === saved.id);
          return exists ? prev.map((w) => (w.id === saved.id ? saved : w)) : [saved, ...prev];
        });
        syncedCount += 1;
      } catch {
        remaining.push(item);
      }
    }
    setOfflineQueue(remaining);
    setSyncing(false);
    showToast(`Synced ${syncedCount} saved record(s).`);
  }, [isOffline, offlineQueue, session?.role, showToast]);

  useEffect(() => {
    if (!isOffline && offlineQueue.length > 0 && !syncing) {
      handleSyncQueue();
    }
  }, [isOffline]);

  const registerWorker = useCallback(
    async (draft: RegisterDraft): Promise<WorkerRecord> => {
      const std = findStandardForOccupation(draft.occupation, standards);
      const id = `RPL-${draft.occupation.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X')}-${Date.now().toString().slice(-4)}`;
      const newWorker: WorkerRecord = {
        id,
        ownerUid: firebaseUser?.uid || '',
        candidateName: draft.candidateName,
        ageGroup: draft.ageGroup,
        phone: draft.phone,
        district: draft.district,
        occupation: draft.occupation,
        category: draft.category || getOccupationCategory(draft.occupation),
        yearsExperience: draft.yearsExperience,
        language: draft.language,
        workSummary: draft.workSummary || '',
        voiceTranscript: draft.voiceTranscript || '',
        qaResponses: [],
        selectedTasks: draft.selectedTasks || [],
        selectedTools: [],
        safetyPractices: [],
        checklist: createChecklistForStandard(std),
        evidence: [],
        assessmentStatus: 'draft',
        syncState: isOffline ? 'queued_offline' : 'synced',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return persistWorker(newWorker, false);
    },
    [firebaseUser?.uid, isOffline, persistWorker, standards]
  );

  const deleteWorker = useCallback(
    async (workerId: string) => {
      if (!isOffline) {
        await deleteWorkerApi(workerId, session?.role || 'admin');
      }
      setWorkers((prev) => {
        const next = prev.filter((w) => w.id !== workerId);
        if (activeWorkerId === workerId && next.length > 0) {
          setActiveWorkerId(next[0].id);
        }
        return next;
      });
      showToast('Worker record removed.');
    },
    [activeWorkerId, isOffline, session?.role, showToast]
  );

  const addEvidence = useCallback(
    async (item: EvidenceItem) => {
      if (!activeWorker) return;
      if (!isOffline) {
        try {
          const saved = await uploadEvidenceApi(activeWorker.id, item, session?.role || 'worker');
          setWorkers((prev) =>
            prev.map((w) => (w.id === activeWorker.id ? { ...w, evidence: [saved, ...w.evidence] } : w))
          );
          showToast('Evidence uploaded and saved.');
          return;
        } catch {
          // fallback to local draft
        }
      }
      await persistWorker(
        { ...activeWorker, evidence: [item, ...activeWorker.evidence], updatedAt: new Date().toISOString() },
        true
      );
      showToast('Evidence saved locally on your device.');
    },
    [activeWorker, isOffline, persistWorker, session?.role, showToast]
  );

  const removeEvidence = useCallback(
    async (item: EvidenceItem) => {
      if (!activeWorker) return;
      if (item.dbId && !isOffline) {
        await deleteEvidenceApi(activeWorker.id, item.dbId, session?.role || 'worker').catch(() => {});
      }
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === activeWorker.id ? { ...w, evidence: w.evidence.filter((e) => e.id !== item.id) } : w
        )
      );
      showToast('Evidence removed.');
    },
    [activeWorker, isOffline, session?.role, showToast]
  );

  const recordAnalysis = useCallback(
    (analysis: AiAnalysisResult) => {
      if (!activeWorker) return;
      const nextStatus: AssessmentStatus = [
        'approved',
        'bridge_training',
        'rejected',
        'evidence_requested',
      ].includes(activeWorker.assessmentStatus)
        ? activeWorker.assessmentStatus
        : 'ai_analyzed';
      const updated: WorkerRecord = {
        ...activeWorker,
        aiAnalysis: analysis,
        assessmentStatus: nextStatus,
        updatedAt: new Date().toISOString(),
      };
      setWorkers((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
      showToast(
        analysis.mode === 'live_ai'
          ? 'Live Gemini AI skill report is ready.'
          : 'Skill summary generated (Demonstration Mode).'
      );
    },
    [activeWorker, showToast]
  );

  const submitDecision = useCallback(
    async (
      workerId: string,
      payload: {
        decision: AssessmentStatus;
        assessorName: string;
        assessorRemarks: string;
        evidenceRequestNote?: string;
        checklist: ChecklistEntry[];
      }
    ): Promise<WorkerRecord> => {
      const updated = await submitAssessorDecisionApi(workerId, payload, 'assessor');
      setWorkers((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
      showToast('Final assessor decision saved.');
      return updated;
    },
    [showToast]
  );

  const saveStandard = useCallback(
    async (standard: QualificationStandard): Promise<QualificationStandard> => {
      const saved = await saveStandardApi(standard, 'admin');
      setStandards((prev) => {
        const exists = prev.some((s) => s.code === saved.code);
        return exists ? prev.map((s) => (s.code === saved.code ? saved : s)) : [...prev, saved];
      });
      showToast(`Saved NSQF standard ${saved.qpCode || saved.code}.`);
      return saved;
    },
    [showToast]
  );

  const value: SkillProContextValue = {
    isOffline,
    manualOffline,
    setManualOffline,
    aiConfigured,
    dataLoading,
    dataError,
    syncing,
    offlineQueue,
    handleSyncQueue,
    refreshAllData,
    language,
    setLanguage,
    firebaseUser,
    authReady,
    session,
    loginAsRole,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    resetPasswordEmail,
    logout,
    standards,
    workers,
    activeWorkerId,
    setActiveWorkerId,
    activeWorker,
    occupationFilter,
    setOccupationFilter,
    persistWorker,
    registerWorker,
    deleteWorker,
    addEvidence,
    removeEvidence,
    recordAnalysis,
    submitDecision,
    saveStandard,
    showToast,
    toast,
  };

  return <SkillProContext.Provider value={value}>{children}</SkillProContext.Provider>;
};

export function useSkillPro() {
  const ctx = useContext(SkillProContext);
  if (!ctx) throw new Error('useSkillPro must be used inside SkillProProvider');
  return ctx;
}
