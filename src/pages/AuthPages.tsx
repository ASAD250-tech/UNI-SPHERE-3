import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_IMAGES } from '../data/assets';
import { BrandLogo, MediaFrame } from '../components/ui/Primitives';
import type { UserRole } from '../types';

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function getRoleFromHash(): UserRole {
  const hash = window.location.hash;
  const qIndex = hash.indexOf('?');
  if (qIndex === -1) return 'student';
  const params = new URLSearchParams(hash.slice(qIndex + 1));
  const role = params.get('role');
  if (role === 'teacher' || role === 'admin' || role === 'student') return role;
  return 'student';
}

const PORTAL_META: Record<
  UserRole,
  {
    label: string;
    heading: string;
    subtitle: string;
    buttonLabel: string;
    noteTitle: string;
    noteBody: string;
    icon: React.ComponentType<{ className?: string }>;
    accentBg: string;
  }
> = {
  student: {
    label: 'Student',
    heading: 'Student Sign In',
    subtitle: 'Open your courses, labs, attendance, grades, assignments, and campus life right away.',
    buttonLabel: 'Continue as Student with Google',
    noteTitle: 'Instant Student access',
    noteBody: 'Any student can sign in with Google and go straight into the Student Portal.',
    icon: GraduationCap,
    accentBg: 'bg-[#EEF2FF] text-[#3730A3]',
  },
  teacher: {
    label: 'Teacher',
    heading: 'Teacher Sign In',
    subtitle: 'For faculty members whose Gmail has been added by University Administration.',
    buttonLabel: 'Continue as Teacher with Google',
    noteTitle: 'Direct Teacher access',
    noteBody:
      'Once Admin adds your Gmail in Pre-Approved Teachers, signing in here takes you straight to the Teacher Portal on your very first login.',
    icon: BookOpenCheck,
    accentBg: 'bg-emerald-50 text-emerald-700',
  },
  admin: {
    label: 'Admin',
    heading: 'Admin Sign In',
    subtitle: 'Authorized university administrators only.',
    buttonLabel: 'Continue as Admin with Google',
    noteTitle: 'Protected Admin Console',
    noteBody:
      'Only authorized administrator emails can enter here to manage courses, labs, teacher emails, and campus operations.',
    icon: ShieldCheck,
    accentBg: 'bg-slate-100 text-[#0B192C]',
  },
};

function AuthSplitLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { navigate } = useApp();
  return (
    <div className="min-h-screen bg-[#F6F8FB] grid grid-cols-1 lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#0B192C] text-white flex-col justify-between p-10 overflow-hidden">
        <div className="absolute inset-0 opacity-35">
          <MediaFrame
            src={CAMPUS_IMAGES.heroCampus}
            alt="UNI SPHERE campus courtyard"
            aspectClass="h-full w-full"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#060F1E]/95 via-[#0B192C]/70 to-[#0B192C]/80" />

        <div className="relative z-10">
          <button type="button" onClick={() => navigate('/')} className="cursor-pointer">
            <BrandLogo inverted />
          </button>
        </div>

        <div className="relative z-10 space-y-5 max-w-md">
          <p className="text-xs font-semibold tracking-wide text-indigo-300">
            One University. Three Separate Portals.
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight leading-tight">
            Choose your role and sign in straight to your workspace.
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-200">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
              <span><strong>Students:</strong> Immediate access with Google Sign-In.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
              <span><strong>Teachers:</strong> Direct first-login access using your Admin-approved Gmail.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
              <span><strong>Admins:</strong> Separate secure login for university control.</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to home</span>
          </button>
          <span className="lg:hidden">
            <BrandLogo size="sm" />
          </span>
        </div>

        <div className="w-full max-w-md mx-auto py-8">{children}</div>

        <p className="text-xs text-slate-500 text-center max-w-md mx-auto leading-relaxed">
          Role access is enforced by Firebase Security Rules. Unauthorized Gmail accounts cannot enter Teacher or Admin portals.
        </p>
      </div>
    </div>
  );
}

function RoleLoginCard({
  defaultRole,
  showTabs = true,
}: {
  defaultRole: UserRole;
  showTabs?: boolean;
}) {
  const { signInWithGoogle, isSigningIn, dataError, navigate } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>(defaultRole);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedRole(defaultRole);
    setLocalError(null);
  }, [defaultRole]);

  const meta = PORTAL_META[selectedRole];
  const Icon = meta.icon;
  const activeError = localError || dataError;

  const handleRoleSwitch = (role: UserRole) => {
    setSelectedRole(role);
    setLocalError(null);
    window.location.hash = `/login?role=${role}`;
  };

  const handleGoogle = async () => {
    setLocalError(null);
    const res = await signInWithGoogle(selectedRole);
    if (!res.ok) {
      setLocalError(res.error ?? 'Sign-in could not be completed.');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
      {showTabs ? (
        <div
          className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl"
          role="tablist"
          aria-label="Choose portal role"
        >
          {(['student', 'teacher', 'admin'] as UserRole[]).map((role) => {
            const TabIcon = PORTAL_META[role].icon;
            const active = selectedRole === role;
            return (
              <button
                key={role}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleRoleSwitch(role)}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#0B192C] shadow-xs'
                    : 'text-slate-500 hover:text-[#0B192C]'
                }`}
              >
                <TabIcon className="w-4 h-4 shrink-0" />
                <span>{PORTAL_META[role].label}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="space-y-2">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${meta.accentBg}`}>
          <Icon className="w-5 h-5" />
        </div>
        <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#0B192C]">
          {meta.heading}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">{meta.subtitle}</p>
      </div>

      <button
        type="button"
        onClick={handleGoogle}
        disabled={isSigningIn}
        className="w-full h-12 px-4 inline-flex items-center justify-center gap-3 text-sm font-semibold text-[#0B192C] bg-white border border-slate-300 rounded-xl hover:bg-slate-50 hover:border-[#0B192C] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {isSigningIn ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-[#3730A3]" />
            <span>Checking account...</span>
          </>
        ) : (
          <>
            <GoogleMark />
            <span>{meta.buttonLabel}</span>
          </>
        )}
      </button>

      {activeError ? (
        <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
          {activeError}
        </p>
      ) : null}

      <div className="rounded-xl bg-[#F6F8FB] border border-slate-200/80 p-4 space-y-1">
        <p className="text-xs font-semibold text-[#0B192C]">{meta.noteTitle}</p>
        <p className="text-xs text-slate-600 leading-relaxed">{meta.noteBody}</p>
      </div>

      {selectedRole === 'student' ? (
        <p className="text-xs text-slate-500 text-center">
          Are you a teacher or admin? Switch tabs above for{' '}
          <button
            type="button"
            onClick={() => handleRoleSwitch('teacher')}
            className="font-semibold text-[#3730A3] hover:underline cursor-pointer"
          >
            Teacher
          </button>{' '}
          or{' '}
          <button
            type="button"
            onClick={() => handleRoleSwitch('admin')}
            className="font-semibold text-[#3730A3] hover:underline cursor-pointer"
          >
            Admin
          </button>{' '}
          sign-in.
        </p>
      ) : (
        <p className="text-xs text-slate-500 text-center">
          Looking for the Student Portal?{' '}
          <button
            type="button"
            onClick={() => {
              if (showTabs) handleRoleSwitch('student');
              else window.location.hash = '/login?role=student';
            }}
            className="font-semibold text-[#3730A3] hover:underline cursor-pointer"
          >
            Go to Student Sign In
          </button>
        </p>
      )}
    </div>
  );
}

export function LoginPage() {
  const [role, setRole] = useState<UserRole>(() => getRoleFromHash());

  useEffect(() => {
    const sync = () => setRole(getRoleFromHash());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  return (
    <AuthSplitLayout>
      <RoleLoginCard defaultRole={role} showTabs />
    </AuthSplitLayout>
  );
}

export function RegisterPage() {
  return (
    <AuthSplitLayout>
      <RoleLoginCard defaultRole="student" showTabs />
    </AuthSplitLayout>
  );
}
