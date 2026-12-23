import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SkillProProvider } from './context/SkillProContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ProfessionsPage } from './pages/public/ProfessionsPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { VerifyCertificatePage } from './pages/public/VerifyCertificatePage';

// Worker Pages
import { WorkerDashboardPage } from './pages/worker/WorkerDashboardPage';
import { WorkerProfilePage } from './pages/worker/WorkerProfilePage';
import { WorkerAssessmentPage } from './pages/worker/WorkerAssessmentPage';
import { WorkerMyAssessmentsPage } from './pages/worker/WorkerMyAssessmentsPage';
import { WorkerVoiceInputPage } from './pages/worker/WorkerVoiceInputPage';
import { WorkerEvidencePage } from './pages/worker/WorkerEvidencePage';
import { WorkerAnalysisPage } from './pages/worker/WorkerAnalysisPage';
import { WorkerReportPage } from './pages/worker/WorkerReportPage';
import { WorkerCertificatePage } from './pages/worker/WorkerCertificatePage';
import { WorkerRecommendationsPage } from './pages/worker/WorkerRecommendationsPage';
import { WorkerSettingsPage } from './pages/worker/WorkerSettingsPage';

// Assessor Pages
import { AssessorDashboardPage } from './pages/assessor/AssessorDashboardPage';
import { AssessorApplicationsPage } from './pages/assessor/AssessorApplicationsPage';
import { AssessorReviewPage } from './pages/assessor/AssessorReviewPage';
import { AssessorPracticalPage } from './pages/assessor/AssessorPracticalPage';
import { AssessorDecisionsPage } from './pages/assessor/AssessorDecisionsPage';
import { AssessorCertificatesPage } from './pages/assessor/AssessorCertificatesPage';
import { AssessorReportsPage } from './pages/assessor/AssessorReportsPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminWorkersPage } from './pages/admin/AdminWorkersPage';
import { AdminAssessorsPage } from './pages/admin/AdminAssessorsPage';
import { AdminCertificatesPage } from './pages/admin/AdminCertificatesPage';
import { AdminTradesPage } from './pages/admin/AdminTradesPage';
import { AdminStandardsPage } from './pages/admin/AdminStandardsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <SkillProProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/professions" element={<ProfessionsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
          </Route>

          {/* WORKER ROUTES */}
          <Route
            path="/worker"
            element={
              <ProtectedRoute allowedRole="worker">
                <DashboardLayout role="worker" />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/worker/dashboard" replace />} />
            <Route path="dashboard" element={<WorkerDashboardPage />} />
            <Route path="profile" element={<WorkerProfilePage />} />
            <Route path="assessment" element={<WorkerAssessmentPage />} />
            <Route path="assessments" element={<WorkerMyAssessmentsPage />} />
            <Route path="voice-input" element={<WorkerVoiceInputPage />} />
            <Route path="evidence" element={<WorkerEvidencePage />} />
            <Route path="analysis" element={<WorkerAnalysisPage />} />
            <Route path="report" element={<WorkerReportPage />} />
            <Route path="certificate" element={<WorkerCertificatePage />} />
            <Route path="recommendations" element={<WorkerRecommendationsPage />} />
            <Route path="settings" element={<WorkerSettingsPage />} />
          </Route>

          {/* ASSESSOR ROUTES */}
          <Route
            path="/assessor"
            element={
              <ProtectedRoute allowedRole="assessor">
                <DashboardLayout role="assessor" />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/assessor/dashboard" replace />} />
            <Route path="dashboard" element={<AssessorDashboardPage />} />
            <Route path="applications" element={<AssessorApplicationsPage />} />
            <Route path="review" element={<AssessorReviewPage />} />
            <Route path="assessment" element={<AssessorPracticalPage />} />
            <Route path="decisions" element={<AssessorDecisionsPage />} />
            <Route path="certificates" element={<AssessorCertificatesPage />} />
            <Route path="reports" element={<AssessorReportsPage />} />
          </Route>

          {/* ADMIN ROUTES */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <DashboardLayout role="admin" />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="workers" element={<AdminWorkersPage />} />
            <Route path="assessors" element={<AdminAssessorsPage />} />
            <Route path="certificates" element={<AdminCertificatesPage />} />
            <Route path="trades" element={<AdminTradesPage />} />
            <Route path="standards" element={<AdminStandardsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SkillProProvider>
  );
}
