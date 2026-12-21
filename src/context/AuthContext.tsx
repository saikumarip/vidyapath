import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import type { BookmarkItemType, DashboardPayload } from '../types/portal';

interface ProfileInput {
  fullName: string;
  educationStage: string;
  preferredStream: string;
  targetExam: string;
  stateName: string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  authLoading: boolean;
  dashboardData: DashboardPayload | null;
  dashboardLoading: boolean;
  dashboardError: string | null;
  isAdmin: boolean;
  authorizedFetch: (url: string, options?: RequestInit) => Promise<any>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshDashboard: () => Promise<void>;
  saveProfile: (input: ProfileInput) => Promise<void>;
  toggleBookmark: (payload: {
    itemType: BookmarkItemType;
    itemId: string;
    title: string;
    subtitle: string;
  }) => Promise<boolean>;
  removeBookmark: (bookmarkId: number) => Promise<void>;
  addStudyGoal: (payload: { title: string; examTag: string; dueDate: string }) => Promise<void>;
  toggleStudyGoal: (goalId: number, completed: boolean) => Promise<void>;
  deleteStudyGoal: (goalId: number) => Promise<void>;
  logPaperDownload: (payload: { paperId: string; paperTitle: string; examName: string }) => Promise<void>;
  logQuizAttempt: (payload: {
    quizId: string;
    quizTitle: string;
    boardCode: string;
    classLevel: string;
    subjectName: string;
    score: number;
    totalQuestions: number;
    accuracyPercent: number;
    sourceType: string;
  }) => Promise<void>;
  isBookmarked: (itemType: string, itemId: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardPayload | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const authorizedFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Please sign in to access your student account.');
      }
      const token = await currentUser.getIdToken();
      const headers = new Headers(options.headers);
      headers.set('Authorization', `Bearer ${token}`);
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }

      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Request failed. Please try again.');
      }
      return data;
    },
    []
  );

  const refreshDashboard = useCallback(async () => {
    if (!auth.currentUser) {
      setDashboardData(null);
      return;
    }
    setDashboardLoading(true);
    setDashboardError(null);
    try {
      const data: DashboardPayload = await authorizedFetch('/api/student/dashboard');
      setDashboardData(data);
    } catch (err: any) {
      setDashboardError(err.message || 'Unable to load dashboard data.');
    } finally {
      setDashboardLoading(false);
    }
  }, [authorizedFetch]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
      if (user) {
        await refreshDashboard();
      } else {
        setDashboardData(null);
        setDashboardError(null);
      }
    });
    return () => unsubscribe();
  }, [refreshDashboard]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleAuthProvider);
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setDashboardData(null);
  }, []);

  const saveProfile = useCallback(
    async (input: ProfileInput) => {
      const data = await authorizedFetch('/api/student/profile', {
        method: 'PUT',
        body: JSON.stringify(input),
      });
      setDashboardData((prev) =>
        prev
          ? { ...prev, user: data.user }
          : { user: data.user, bookmarks: [], studyGoals: [], paperDownloads: [] }
      );
    },
    [authorizedFetch]
  );

  const toggleBookmark = useCallback(
    async (payload: {
      itemType: BookmarkItemType;
      itemId: string;
      title: string;
      subtitle: string;
    }) => {
      const result = await authorizedFetch('/api/student/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await refreshDashboard();
      return Boolean(result.saved);
    },
    [authorizedFetch, refreshDashboard]
  );

  const removeBookmark = useCallback(
    async (bookmarkId: number) => {
      await authorizedFetch(`/api/student/bookmarks/${bookmarkId}`, {
        method: 'DELETE',
      });
      setDashboardData((prev) =>
        prev
          ? { ...prev, bookmarks: prev.bookmarks.filter((b) => b.id !== bookmarkId) }
          : prev
      );
    },
    [authorizedFetch]
  );

  const addStudyGoal = useCallback(
    async (payload: { title: string; examTag: string; dueDate: string }) => {
      const result = await authorizedFetch('/api/student/goals', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setDashboardData((prev) =>
        prev ? { ...prev, studyGoals: [result.goal, ...prev.studyGoals] } : prev
      );
    },
    [authorizedFetch]
  );

  const toggleStudyGoal = useCallback(
    async (goalId: number, completed: boolean) => {
      const result = await authorizedFetch(`/api/student/goals/${goalId}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      });
      if (result.goal) {
        setDashboardData((prev) =>
          prev
            ? {
                ...prev,
                studyGoals: prev.studyGoals.map((g) => (g.id === goalId ? result.goal : g)),
              }
            : prev
        );
      }
    },
    [authorizedFetch]
  );

  const deleteStudyGoal = useCallback(
    async (goalId: number) => {
      await authorizedFetch(`/api/student/goals/${goalId}`, {
        method: 'DELETE',
      });
      setDashboardData((prev) =>
        prev
          ? { ...prev, studyGoals: prev.studyGoals.filter((g) => g.id !== goalId) }
          : prev
      );
    },
    [authorizedFetch]
  );

  const logPaperDownload = useCallback(
    async (payload: { paperId: string; paperTitle: string; examName: string }) => {
      if (!auth.currentUser) return;
      try {
        const result = await authorizedFetch('/api/student/downloads', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setDashboardData((prev) =>
          prev
            ? { ...prev, paperDownloads: [result.download, ...prev.paperDownloads] }
            : prev
        );
      } catch (err) {
        console.error('Failed to record paper download:', err);
      }
    },
    [authorizedFetch]
  );

  const logQuizAttempt = useCallback(
    async (payload: {
      quizId: string;
      quizTitle: string;
      boardCode: string;
      classLevel: string;
      subjectName: string;
      score: number;
      totalQuestions: number;
      accuracyPercent: number;
      sourceType: string;
    }) => {
      if (!auth.currentUser) return;
      try {
        const result = await authorizedFetch('/api/student/quiz-attempts', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setDashboardData((prev) =>
          prev
            ? {
                ...prev,
                quizAttempts: [result.attempt, ...(prev.quizAttempts || [])],
              }
            : prev
        );
      } catch (err) {
        console.error('Failed to record quiz attempt:', err);
      }
    },
    [authorizedFetch]
  );

  const isBookmarked = useCallback(
    (itemType: string, itemId: string) => {
      if (!dashboardData) return false;
      return dashboardData.bookmarks.some(
        (b) => b.itemType === itemType && b.itemId === itemId
      );
    },
    [dashboardData]
  );

  const isAdmin = dashboardData?.user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        authLoading,
        dashboardData,
        dashboardLoading,
        dashboardError,
        isAdmin,
        authorizedFetch,
        signInWithGoogle,
        signOut,
        refreshDashboard,
        saveProfile,
        toggleBookmark,
        removeBookmark,
        addStudyGoal,
        toggleStudyGoal,
        deleteStudyGoal,
        logPaperDownload,
        logQuizAttempt,
        isBookmarked,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
