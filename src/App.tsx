import React from 'react';
import { AppShell } from './components/AppShell';
import { ReportModal } from './components/ReportModal';
import { Toast } from './components/Toast';
import { AppProvider, useApp } from './context/AppContext';
import { AdminPage } from './pages/AdminPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoverPlayersPage } from './pages/DiscoverPlayersPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { LoginPage } from './pages/LoginPage';
import { MessagesPage } from './pages/MessagesPage';
import { MyRequestsPage } from './pages/MyRequestsPage';
import { MyTeamsPage } from './pages/MyTeamsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { SignupPage } from './pages/SignupPage';

function AppRoutes() {
  const { route } = useApp();

  if (route === 'login') return <LoginPage />;
  if (route === 'signup') return <SignupPage />;
  if (route === 'forgot-password') return <ForgotPasswordPage />;

  return (
    <AppShell>
      {route === 'dashboard' && <DashboardPage />}
      {route === 'discover' && <DiscoverPlayersPage />}
      {route === 'requests' && <MyRequestsPage />}
      {route === 'teams' && <MyTeamsPage />}
      {route === 'messages' && <MessagesPage />}
      {route === 'profile' && <ProfilePage />}
      {route === 'settings' && <SettingsPage />}
      {route === 'admin' && <AdminPage />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
      <ReportModal />
      <Toast />
    </AppProvider>
  );
}
