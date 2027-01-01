import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './hooks/useAuth';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';

const FeaturesPage = lazy(() =>
  import('./pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage })),
);
const ProgramHamilPage = lazy(() =>
  import('./pages/ProgramHamilPage').then((m) => ({ default: m.ProgramHamilPage })),
);
const KehamilanPage = lazy(() =>
  import('./pages/KehamilanPage').then((m) => ({ default: m.KehamilanPage })),
);
const EducationPage = lazy(() =>
  import('./pages/EducationPage').then((m) => ({ default: m.EducationPage })),
);
const ArticleDetailPage = lazy(() =>
  import('./pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage })),
);
const CommunityPage = lazy(() =>
  import('./pages/CommunityPage').then((m) => ({ default: m.CommunityPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const SecurityDashboardPage = lazy(() =>
  import('./pages/SecurityDashboardPage').then((m) => ({ default: m.SecurityDashboardPage })),
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

function PageLoadingFallback() {
  return (
    <div className="py-20 max-w-5xl mx-auto px-4 space-y-4">
      <div className="h-8 w-56 rounded-xl bg-white animate-pulse" />
      <div className="h-48 w-full rounded-[2rem] bg-white border border-[#E6DED8] animate-pulse" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <MainLayout>
            <Suspense fallback={<PageLoadingFallback />}>
              <Routes>
                {/* Root defaults cleanly to Indonesian editorial home */}
                <Route path="/" element={<Navigate to="/id" replace />} />

                {/* Indonesian (/id/*) */}
                <Route path="/id" element={<HomePage />} />
                <Route path="/id/fitur" element={<FeaturesPage />} />
                <Route path="/id/kesuburan" element={<ProgramHamilPage />} />
                <Route path="/id/program-hamil" element={<ProgramHamilPage />} />
                <Route path="/id/kehamilan" element={<KehamilanPage />} />
                <Route path="/id/edukasi" element={<EducationPage />} />
                <Route path="/id/edukasi/:slug" element={<ArticleDetailPage />} />
                <Route path="/id/komunitas" element={<CommunityPage />} />
                <Route path="/id/tentang-kami" element={<AboutPage />} />
                <Route path="/id/kontak" element={<ContactPage />} />
                <Route path="/id/login" element={<LoginPage />} />
                <Route path="/id/register" element={<RegisterPage />} />
                <Route path="/id/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/id/reset-password" element={<ResetPasswordPage />} />
                <Route path="/id/akun" element={<AccountPage />} />
                <Route path="/id/keamanan" element={<SecurityDashboardPage />} />
                <Route path="/id/kebijakan-privasi" element={<LegalPage variant="privacy" />} />
                <Route path="/id/syarat-ketentuan" element={<LegalPage variant="terms" />} />
                <Route path="/id/disclaimer-medis" element={<LegalPage variant="medical" />} />

                {/* English (/en/*) */}
                <Route path="/en" element={<HomePage />} />
                <Route path="/en/features" element={<FeaturesPage />} />
                <Route path="/en/fertility" element={<ProgramHamilPage />} />
                <Route path="/en/pregnancy" element={<KehamilanPage />} />
                <Route path="/en/education" element={<EducationPage />} />
                <Route path="/en/education/:slug" element={<ArticleDetailPage />} />
                <Route path="/en/community" element={<CommunityPage />} />
                <Route path="/en/about" element={<AboutPage />} />
                <Route path="/en/contact" element={<ContactPage />} />
                <Route path="/en/login" element={<LoginPage />} />
                <Route path="/en/register" element={<RegisterPage />} />
                <Route path="/en/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/en/reset-password" element={<ResetPasswordPage />} />
                <Route path="/en/account" element={<AccountPage />} />
                <Route path="/en/security" element={<SecurityDashboardPage />} />
                <Route path="/en/privacy-policy" element={<LegalPage variant="privacy" />} />
                <Route path="/en/terms" element={<LegalPage variant="terms" />} />
                <Route path="/en/medical-disclaimer" element={<LegalPage variant="medical" />} />

                {/* Backwards-compatible legacy unprefixed routes */}
                <Route path="/fitur" element={<Navigate to="/id/fitur" replace />} />
                <Route path="/program-hamil" element={<Navigate to="/id/kesuburan" replace />} />
                <Route path="/kehamilan" element={<Navigate to="/id/kehamilan" replace />} />
                <Route path="/edukasi" element={<Navigate to="/id/edukasi" replace />} />
                <Route path="/edukasi/:slug" element={<ArticleDetailPage />} />
                <Route path="/komunitas" element={<Navigate to="/id/komunitas" replace />} />
                <Route path="/tentang-kami" element={<Navigate to="/id/tentang-kami" replace />} />
                <Route path="/kontak" element={<Navigate to="/id/kontak" replace />} />
                <Route path="/login" element={<Navigate to="/id/login" replace />} />
                <Route path="/register" element={<Navigate to="/id/register" replace />} />
                <Route path="/forgot-password" element={<Navigate to="/id/forgot-password" replace />} />
                <Route path="/reset-password" element={<Navigate to="/id/reset-password" replace />} />
                <Route path="/akun" element={<Navigate to="/id/akun" replace />} />
                <Route path="/keamanan" element={<Navigate to="/id/keamanan" replace />} />
                <Route path="/kebijakan-privasi" element={<Navigate to="/id/kebijakan-privasi" replace />} />
                <Route path="/syarat-ketentuan" element={<Navigate to="/id/syarat-ketentuan" replace />} />
                <Route path="/disclaimer-medis" element={<Navigate to="/id/disclaimer-medis" replace />} />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </MainLayout>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
