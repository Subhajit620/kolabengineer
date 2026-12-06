import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import ProjectDetailModal from './components/ProjectDetailModal';
import FloatingQuoteWidget from './components/QuickLeadWidget';
import AdminRoute from './components/AdminRoute';
import { captureUtmParams } from './utils/utm';

import HomePage from './pages/HomePage';

const ExploreProjectsPage = lazy(() => import('./pages/ExploreProjectsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const BlogsPage = lazy(() => import('./pages/BlogsPage'));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const TrackProjectPage = lazy(() => import('./pages/TrackProjectPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));

function PageFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" role="status" aria-label="Loading page">
      <div className="h-44 animate-pulse rounded-3xl bg-slate-200/70" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200/60" />
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200/60" />
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200/60" />
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    captureUtmParams(search);
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col market-shell text-slate-900">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/projects" element={<ExploreProjectsPage />} />
                  <Route path="/blogs" element={<BlogsPage />} />
                  <Route path="/blogs/:slug" element={<BlogDetailPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/hire" element={<Navigate to="/contact" replace />} />
                  <Route path="/share-project" element={<Navigate to="/projects" replace />} />
                  <Route path="/sell" element={<Navigate to="/projects" replace />} />
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/auth" element={<Navigate to="/admin/login" replace />} />
                  <Route
                    path="/admin/dashboard"
                    element={
                      <AdminRoute>
                        <DashboardPage />
                      </AdminRoute>
                    }
                  />
                  <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/track" element={<TrackProjectPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <ProjectDetailModal />
            <FloatingQuoteWidget />
            <Toast />
          </div>
        </BrowserRouter>
      </MotionConfig>
    </AppProvider>
  );
}
