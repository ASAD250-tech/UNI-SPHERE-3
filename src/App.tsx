import React, { Component } from 'react';
import { ShieldAlert } from 'lucide-react';
import { AppProvider, getDashboardRoute, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { LoadingSkeletonRows, ToastBanner } from './components/ui/Primitives';
import { LandingPage } from './pages/LandingPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { AdminDashboard, StudentDashboard, TeacherDashboard } from './pages/Dashboards';
import { CoursesPage } from './pages/CoursesPage';
import { LabsPage } from './pages/LabsPage';
import {
  AssignmentsPage,
  AttendancePage,
  GradesPage,
  NotificationsPage,
  QuizzesPage,
  ReportsPage,
  StudentsRosterPage,
  SubmissionsPage,
  TimetablePage,
} from './pages/AcademicModulesPage';
import { AdminAcademicPage, AdminAuditPage, AdminCommunityPage } from './pages/AdminEnterprisePages';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { LostFoundPage } from './pages/LostFoundPage';
import { EventsPage } from './pages/EventsPage';
import { SocietiesPage } from './pages/SocietiesPage';
import { TeammatesPage } from './pages/TeammatesPage';
import { MessagesPage } from './pages/MessagesPage';
import { ComplaintsPage } from './pages/ComplaintsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class ErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('UNI SPHERE runtime error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
            <ShieldAlert className="w-8 h-8 text-red-700 mx-auto" />
            <h1 className="font-display text-xl font-bold text-[#0B192C]">Something went wrong</h1>
            <p className="text-sm text-slate-600">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function UnauthorizedPanel({ requiredRole }: { requiredRole: string }) {
  const { currentUser, navigate } = useApp();
  const home = currentUser ? getDashboardRoute(currentUser.role) : '/';
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-lg mx-auto my-8 space-y-4">
      <ShieldAlert className="w-8 h-8 text-amber-700 mx-auto" />
      <h1 className="font-display text-xl font-bold text-[#0B192C]">Access Restricted</h1>
      <p className="text-sm text-slate-600 leading-relaxed">
        This portal section requires <strong className="text-[#0B192C]">{requiredRole}</strong>{' '}
        authorization. Your active session is scoped to the{' '}
        <strong className="text-[#0B192C]">{currentUser?.role ?? 'guest'}</strong> portal.
      </p>
      <button
        type="button"
        onClick={() => navigate(home)}
        className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer"
      >
        Return to My Portal
      </button>
    </div>
  );
}

function AppRouter() {
  const { route, currentUser, isHydrating, toast, clearToast, navigate } = useApp();

  let content: React.ReactNode = null;

  if (route === '/') {
    content = <LandingPage />;
  } else if (route === '/login') {
    content = <LoginPage />;
  } else if (route === '/register') {
    content = <RegisterPage />;
  } else if (!currentUser) {
    content = (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-[#0B192C]">Authentication Required</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Please sign in to access your role-specific UNI SPHERE portal.
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer"
            >
              Go to Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Home
            </button>
          </div>
        </div>
      </div>
    );
  } else {
    let page: React.ReactNode;
    if (isHydrating) {
      page = <LoadingSkeletonRows count={5} />;
    } else {
      switch (route) {
        case '/dashboard/student':
          page =
            currentUser.role === 'student' ? (
              <StudentDashboard />
            ) : (
              <UnauthorizedPanel requiredRole="Student" />
            );
          break;
        case '/dashboard/teacher':
          page =
            currentUser.role === 'teacher' ? (
              <TeacherDashboard />
            ) : (
              <UnauthorizedPanel requiredRole="Teacher" />
            );
          break;
        case '/dashboard/admin':
          page =
            currentUser.role === 'admin' ? (
              <AdminDashboard />
            ) : (
              <UnauthorizedPanel requiredRole="Administrator" />
            );
          break;
        case '/admin/academic':
          page =
            currentUser.role === 'admin' ? (
              <AdminAcademicPage />
            ) : (
              <UnauthorizedPanel requiredRole="Administrator" />
            );
          break;
        case '/admin/community':
          page =
            currentUser.role === 'admin' ? (
              <AdminCommunityPage />
            ) : (
              <UnauthorizedPanel requiredRole="Administrator" />
            );
          break;
        case '/admin/audit':
          page =
            currentUser.role === 'admin' ? (
              <AdminAuditPage />
            ) : (
              <UnauthorizedPanel requiredRole="Administrator" />
            );
          break;
        case '/students':
        case '/submissions':
        case '/reports':
          page =
            currentUser.role === 'teacher' || currentUser.role === 'admin' ? (
              route === '/students' ? (
                <StudentsRosterPage />
              ) : route === '/submissions' ? (
                <SubmissionsPage />
              ) : (
                <ReportsPage />
              )
            ) : (
              <UnauthorizedPanel requiredRole="Faculty or Administrator" />
            );
          break;
        case '/courses':
          page = <CoursesPage />;
          break;
        case '/labs':
          page = <LabsPage />;
          break;
        case '/attendance':
          page = <AttendancePage />;
          break;
        case '/grades':
          page = <GradesPage />;
          break;
        case '/assignments':
          page = <AssignmentsPage />;
          break;
        case '/quizzes':
          page = <QuizzesPage />;
          break;
        case '/timetable':
          page = <TimetablePage />;
          break;
        case '/notifications':
          page = <NotificationsPage />;
          break;
        case '/announcements':
          page = <AnnouncementsPage />;
          break;
        case '/resources':
          page = <ResourcesPage />;
          break;
        case '/marketplace':
          page = <MarketplacePage />;
          break;
        case '/lost-and-found':
          page = <LostFoundPage />;
          break;
        case '/events':
          page = <EventsPage />;
          break;
        case '/societies':
          page = <SocietiesPage />;
          break;
        case '/teammates':
          page = <TeammatesPage />;
          break;
        case '/messages':
          page = <MessagesPage />;
          break;
        case '/complaints':
          page = <ComplaintsPage />;
          break;
        case '/profile':
          page = <ProfilePage />;
          break;
        case '/settings':
          page = <SettingsPage />;
          break;
        default:
          page =
            currentUser.role === 'admin' ? (
              <AdminDashboard />
            ) : currentUser.role === 'teacher' ? (
              <TeacherDashboard />
            ) : (
              <StudentDashboard />
            );
      }
    }
    content = <AppShell>{page}</AppShell>;
  }

  return (
    <>
      {content}
      <ToastBanner toast={toast} onDismiss={clearToast} />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
