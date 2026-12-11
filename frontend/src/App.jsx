import React, { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import ToastContainer from './components/ToastContainer'
import { AccessibilityProvider } from './context/AccessibilityContext'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'

import AcademyPage from './pages/AcademyPage'
import ActivityHistoryPage from './pages/ActivityHistoryPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import CommunityPage from './pages/CommunityPage'
import EmergencyPage from './pages/EmergencyPage'
import FamilyCirclePage from './pages/FamilyCirclePage'
import FamilyDashboardPage from './pages/FamilyDashboardPage'
import LandingPage from './pages/LandingPage'
import LanguageSelectionPage from './pages/LanguageSelectionPage'
import LessonDetailPage from './pages/LessonDetailPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage'
import QuizResultsPage from './pages/QuizResultsPage'
import RegisterPage from './pages/RegisterPage'
import SeniorDashboardPage from './pages/SeniorDashboardPage'
import SettingsPage from './pages/SettingsPage'
import TermsPage from './pages/TermsPage'
import TrustCheckPage from './pages/TrustCheckPage'
import TrustCheckResultsPage from './pages/TrustCheckResultsPage'
import VoiceSaathiPage from './pages/VoiceSaathiPage'

function HashRouteSupport() {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const hashMap = {
      '#emergency': '/emergency',
      '#checker': '/trustcheck',
      '#learn': '/academy',
      '#voice': '/voice-saathi',
      '#caregiver': '/family-circle',
      '#home': '/',
    }
    if (location.hash && hashMap[location.hash]) {
      navigate(hashMap[location.hash], { replace: true })
    }
  }, [location.hash, navigate])

  return null
}

export default function App() {
  return (
    <ToastProvider>
      <AccessibilityProvider>
        <AuthProvider>
          <BrowserRouter>
            <HashRouteSupport />
            <Routes>
              {/* Immediate No-Login Senior Overview */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <SeniorDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <SeniorDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Informational & Optional Account Pages (no hardcoded credentials) */}
              <Route path="/welcome" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/language" element={<LanguageSelectionPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />

              {/* Core Modules (immediately usable via fixed senior session) */}
              <Route
                path="/trustcheck"
                element={
                  <ProtectedRoute>
                    <TrustCheckPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trustcheck/results/:id"
                element={
                  <ProtectedRoute>
                    <TrustCheckResultsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/voice-saathi"
                element={
                  <ProtectedRoute>
                    <VoiceSaathiPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/family-circle"
                element={
                  <ProtectedRoute allowedRoles={['senior', 'admin']}>
                    <FamilyCirclePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/family-dashboard"
                element={
                  <ProtectedRoute allowedRoles={['family', 'admin']}>
                    <FamilyDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academy"
                element={
                  <ProtectedRoute>
                    <AcademyPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academy/:slug"
                element={
                  <ProtectedRoute>
                    <LessonDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academy/quiz-results/:attemptId"
                element={
                  <ProtectedRoute>
                    <QuizResultsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/emergency"
                element={
                  <ProtectedRoute>
                    <EmergencyPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/community"
                element={
                  <ProtectedRoute>
                    <CommunityPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/activity"
                element={
                  <ProtectedRoute>
                    <ActivityHistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ToastContainer />
          </BrowserRouter>
        </AuthProvider>
      </AccessibilityProvider>
    </ToastProvider>
  )
}
