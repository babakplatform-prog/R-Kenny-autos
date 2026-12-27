import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { DealershipPage } from './pages/DealershipPage';
import { VehicleDetailPage } from './pages/VehicleDetailPage';
import { RidesPage } from './pages/RidesPage';
import { LogisticsPage } from './pages/LogisticsPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { PartnerDashboardPage } from './pages/PartnerDashboardPage';
import { AccountPage } from './pages/AccountPage';
import { WalletPage } from './pages/WalletPage';
import { AdminPage } from './pages/AdminPage';
import { LegalPage } from './pages/LegalPage';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/dealership" element={<DealershipPage />} />
              <Route path="/listing/:id" element={<VehicleDetailPage />} />
              <Route path="/rides" element={<RidesPage />} />
              <Route path="/logistics" element={<LogisticsPage />} />
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/partner" element={<PartnerDashboardPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/wallet" element={<WalletPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/privacy" element={<LegalPage kind="privacy" />} />
              <Route path="/terms" element={<LegalPage kind="terms" />} />
              <Route path="/delete-account" element={<LegalPage kind="delete" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </AppProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
