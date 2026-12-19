import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  CalendarClock,
  ChevronDown,
  ClipboardCheck,
  Compass,
  FileCheck2,
  FileSpreadsheet,
  Flag,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Home,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { RoutePath, UserRole } from '../types';
import { BrandLogo, getInitials, roleLabel } from './ui/Primitives';

interface NavItem {
  label: string;
  route: RoutePath;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

// Strictly isolated per-role navigation with friendly plain-English labels
const STUDENT_NAV: NavGroup[] = [
  {
    label: 'My Studies',
    items: [
      { label: 'Home', route: '/dashboard/student', icon: Home },
      { label: 'Courses', route: '/courses', icon: BookOpen },
      { label: 'Labs', route: '/labs', icon: FlaskConical },
      { label: 'Attendance', route: '/attendance', icon: ClipboardCheck },
      { label: 'Grades', route: '/grades', icon: Award },
      { label: 'Assignments', route: '/assignments', icon: FileCheck2 },
      { label: 'Quizzes', route: '/quizzes', icon: HelpCircle },
      { label: 'Notes & Slides', route: '/resources', icon: FileSpreadsheet },
      { label: 'Schedule', route: '/timetable', icon: CalendarClock },
    ],
  },
  {
    label: 'Campus Life',
    items: [
      { label: 'Notices', route: '/announcements', icon: Megaphone },
      { label: 'Events', route: '/events', icon: Calendar },
      { label: 'Clubs', route: '/societies', icon: GraduationCap },
      { label: 'Team Up', route: '/teammates', icon: Users },
      { label: 'Marketplace', route: '/marketplace', icon: ShoppingBag },
      { label: 'Lost & Found', route: '/lost-and-found', icon: Compass },
      { label: 'Feedback', route: '/complaints', icon: Flag },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Messages', route: '/messages', icon: MessageSquare },
      { label: 'Alerts', route: '/notifications', icon: Bell },
      { label: 'Profile', route: '/profile', icon: User },
      { label: 'Settings', route: '/settings', icon: Settings },
    ],
  },
];

const TEACHER_NAV: NavGroup[] = [
  {
    label: 'Teaching',
    items: [
      { label: 'Home', route: '/dashboard/teacher', icon: Home },
      { label: 'Courses', route: '/courses', icon: BookOpen },
      { label: 'Labs', route: '/labs', icon: FlaskConical },
      { label: 'Students', route: '/students', icon: Users },
      { label: 'Attendance', route: '/attendance', icon: ClipboardCheck },
      { label: 'Grades', route: '/grades', icon: Award },
    ],
  },
  {
    label: 'Coursework',
    items: [
      { label: 'Assignments', route: '/assignments', icon: FileCheck2 },
      { label: 'Quizzes', route: '/quizzes', icon: HelpCircle },
      { label: 'Submissions', route: '/submissions', icon: FileSpreadsheet },
      { label: 'Notes & Slides', route: '/resources', icon: BookOpen },
      { label: 'Notices', route: '/announcements', icon: Megaphone },
      { label: 'Reports', route: '/reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Messages', route: '/messages', icon: MessageSquare },
      { label: 'Alerts', route: '/notifications', icon: Bell },
      { label: 'Profile', route: '/profile', icon: User },
      { label: 'Settings', route: '/settings', icon: Settings },
    ],
  },
];

const ADMIN_NAV: NavGroup[] = [
  {
    label: 'Management',
    items: [
      { label: 'Home', route: '/dashboard/admin', icon: ShieldCheck },
      { label: 'Courses Setup', route: '/admin/academic', icon: BookOpen },
      { label: 'Labs Setup', route: '/labs', icon: FlaskConical },
      { label: 'Attendance', route: '/attendance', icon: ClipboardCheck },
      { label: 'Reports', route: '/reports', icon: BarChart3 },
      { label: 'Audit Logs', route: '/admin/audit', icon: FileSpreadsheet },
    ],
  },
  {
    label: 'Campus',
    items: [
      { label: 'Community Hub', route: '/admin/community', icon: GraduationCap },
      { label: 'Notices', route: '/announcements', icon: Megaphone },
      { label: 'Events', route: '/events', icon: Calendar },
      { label: 'Clubs', route: '/societies', icon: Users },
      { label: 'Marketplace', route: '/marketplace', icon: ShoppingBag },
      { label: 'Lost & Found', route: '/lost-and-found', icon: Compass },
      { label: 'Feedback', route: '/complaints', icon: Flag },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Messages', route: '/messages', icon: MessageSquare },
      { label: 'Alerts', route: '/notifications', icon: Bell },
      { label: 'Profile', route: '/profile', icon: User },
      { label: 'Settings', route: '/settings', icon: Settings },
    ],
  },
];

const PORTAL_TITLE: Record<UserRole, string> = {
  student: 'Student Portal',
  teacher: 'Teacher Portal',
  admin: 'Admin Portal',
};

const ROUTE_TITLES: Record<RoutePath, string> = {
  '/': 'Home',
  '/login': 'Sign In',
  '/register': 'Join UNI SPHERE',
  '/dashboard/student': 'Home',
  '/dashboard/teacher': 'Home',
  '/dashboard/admin': 'Admin Home',
  '/courses': 'Courses',
  '/labs': 'Labs',
  '/attendance': 'Attendance',
  '/grades': 'Grades',
  '/assignments': 'Assignments',
  '/quizzes': 'Quizzes',
  '/resources': 'Notes & Slides',
  '/timetable': 'Schedule',
  '/societies': 'Clubs',
  '/events': 'Events',
  '/teammates': 'Team Up',
  '/marketplace': 'Marketplace',
  '/lost-and-found': 'Lost & Found',
  '/announcements': 'Notices',
  '/complaints': 'Feedback',
  '/messages': 'Messages',
  '/notifications': 'Alerts',
  '/reports': 'Reports',
  '/students': 'Students',
  '/submissions': 'Submissions',
  '/admin/academic': 'Courses Setup',
  '/admin/community': 'Community Hub',
  '/admin/audit': 'Audit Logs',
  '/profile': 'Profile',
  '/settings': 'Settings',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    route,
    navigate,
    openCourse,
    logout,
    refreshData,
    db,
    globalSearch,
    setGlobalSearch,
    markAllNotificationsRead,
    markNotificationRead,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const quickResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const out: { label: string; meta: string; onPick: () => void }[] = [];
    db.courses.forEach((c) => {
      if (c.title.toLowerCase().includes(q) || (c.code ?? '').toLowerCase().includes(q)) {
        out.push({
          label: c.title,
          meta: `Course ${c.orderNumber} · ${c.code ?? 'Unconfigured'}`,
          onPick: () => openCourse(c.id),
        });
      }
    });
    db.announcements.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)) {
        out.push({
          label: a.title,
          meta: `Notice · ${a.category}`,
          onPick: () => navigate('/announcements'),
        });
      }
    });
    db.resources.forEach((r) => {
      if (r.title.toLowerCase().includes(q) || r.courseCode.toLowerCase().includes(q)) {
        out.push({
          label: r.title,
          meta: `Notes · ${r.courseCode}`,
          onPick: () => navigate('/resources'),
        });
      }
    });
    db.events.forEach((ev) => {
      if (ev.title.toLowerCase().includes(q)) {
        out.push({
          label: ev.title,
          meta: `Event · ${ev.date}`,
          onPick: () => navigate('/events'),
        });
      }
    });
    return out.slice(0, 7);
  }, [globalSearch, db, navigate, openCourse]);

  if (!currentUser) return null;

  const homeRoute: RoutePath =
    currentUser.role === 'admin'
      ? '/dashboard/admin'
      : currentUser.role === 'teacher'
        ? '/dashboard/teacher'
        : '/dashboard/student';

  const navGroups: NavGroup[] =
    currentUser.role === 'admin'
      ? ADMIN_NAV
      : currentUser.role === 'teacher'
        ? TEACHER_NAV
        : STUDENT_NAV;

  const unreadCount = db.notifications.filter((n) => !n.read).length;

  const handleNav = (path: RoutePath) => {
    navigate(path);
    setMobileOpen(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0B192C] text-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => handleNav(homeRoute)}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-md"
        >
          <BrandLogo inverted size="sm" />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md cursor-pointer"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-3 border-b border-white/10">
        <p className="text-xs font-semibold text-indigo-300">{PORTAL_TITLE[currentUser.role]}</p>
        <p className="text-[11px] text-slate-400 truncate mt-0.5">{currentUser.department}</p>
      </div>

      <nav
        className="flex-1 overflow-y-auto thin-scroll px-3 py-4 space-y-5"
        aria-label={PORTAL_TITLE[currentUser.role]}
      >
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[11px] font-medium text-slate-400">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = route === item.route;
                const Icon = item.icon;
                return (
                  <li key={`${group.label}-${item.route}`}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.route)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#4338CA] text-white'
                          : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
                      }`}
                    >
                      <Icon className="w-[17px] h-[17px] shrink-0 opacity-90" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => handleNav('/profile')}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white/[0.07] text-left cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-indigo-500/30 border border-indigo-400/30 text-white text-xs font-bold flex items-center justify-center shrink-0">
            {getInitials(currentUser.name)}
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-white truncate">
              {currentUser.name}
            </span>
            <span className="block text-[11px] text-slate-400 truncate">
              {roleLabel(currentUser.role)}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  const mobileTabs: Array<{ label: string; route: RoutePath; icon: React.ComponentType<{ className?: string }> }> = [
    { label: 'Home', route: homeRoute, icon: Home },
    {
      label: currentUser.role === 'admin' ? 'Courses' : 'Courses',
      route: currentUser.role === 'admin' ? '/admin/academic' : '/courses',
      icon: BookOpen,
    },
    { label: 'Messages', route: '/messages', icon: MessageSquare },
    { label: 'Alerts', route: '/notifications', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#060F1E]/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-[274px] max-w-[85vw] h-full shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500 whitespace-nowrap">
              <span>{PORTAL_TITLE[currentUser.role]}</span>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#0B192C] truncate">{ROUTE_TITLES[route]}</span>
            </div>
            <span className="sm:hidden font-display font-bold text-[#0B192C] text-[15px] truncate">
              {ROUTE_TITLES[route]}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div ref={searchRef} className="relative hidden md:block w-60 lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={globalSearch}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search courses, notices, notes..."
                aria-label="Search portal"
                className="w-full h-9 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#3730A3] transition-colors"
              />
              {searchFocused && globalSearch.trim().length > 0 ? (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-lg py-2 z-40">
                  {quickResults.length === 0 ? (
                    <p className="px-4 py-3 text-xs text-slate-500">
                      No matches for &ldquo;{globalSearch.trim()}&rdquo;.
                    </p>
                  ) : (
                    quickResults.map((res, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          res.onPick();
                          setSearchFocused(false);
                          setGlobalSearch('');
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-50 cursor-pointer"
                      >
                        <p className="text-sm font-medium text-[#0B192C] truncate">{res.label}</p>
                        <p className="text-xs text-slate-500">{res.meta}</p>
                      </button>
                    ))
                  )}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              title="Sync latest data"
              aria-label="Sync latest data"
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-[#0B192C] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-[17px] h-[17px] ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Alerts"
                className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-[#0B192C] transition-colors cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 ? (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#3730A3] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#0B192C]">Alerts</span>
                    {unreadCount > 0 ? (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-[#3730A3] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    ) : null}
                  </div>
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {db.notifications.length === 0 ? (
                      <p className="px-4 py-6 text-xs text-slate-500 text-center">
                        You are all caught up.
                      </p>
                    ) : (
                      db.notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            navigate(n.route);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 cursor-pointer ${
                            n.read ? 'opacity-70' : 'bg-[#EEF2FF]/35'
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#0B192C]">{n.title}</p>
                          <p className="text-xs text-slate-600 mt-0.5">{n.detail}</p>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="border-t border-slate-100 p-2 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/notifications');
                      }}
                      className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
                    >
                      Open all alerts
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="w-8 h-8 rounded-lg bg-[#0B192C] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                  {getInitials(currentUser.name)}
                </span>
                <span className="hidden sm:block text-left leading-tight">
                  <span className="block text-xs font-semibold text-[#0B192C] whitespace-nowrap">
                    {currentUser.name}
                  </span>
                  <span className="block text-[11px] text-slate-500 whitespace-nowrap">
                    {roleLabel(currentUser.role)}
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {profileOpen ? (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-lg py-1.5 z-40">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-[#0B192C] truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/profile');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/settings');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Settings
                  </button>
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Friendly Mobile Bottom Quick Navigation */}
      <nav
        aria-label="Quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-[58px] bg-white/95 backdrop-blur-sm border-t border-slate-200 grid grid-cols-5"
      >
        {mobileTabs.map((item) => {
          const Icon = item.icon;
          const active = route === item.route;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                active ? 'text-[#3730A3]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500 cursor-pointer"
        >
          <Menu className="w-[18px] h-[18px]" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
