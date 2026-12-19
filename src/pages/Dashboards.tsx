import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CalendarClock,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  Flag,
  FlaskConical,
  MailPlus,
  Megaphone,
  MessageSquare,
  RefreshCw,
  Settings2,
  ShoppingBag,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  EmptyState,
  StatMetric,
  formatShortDate,
} from '../components/ui/Primitives';
import type { ComplaintItem, RoutePath, UserRole } from '../types';

function QuickTile({
  label,
  hint,
  icon: Icon,
  onClick,
}: {
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-indigo-300 hover:bg-[#FAFBFD] transition-colors flex items-start gap-3 cursor-pointer"
    >
      <span className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#3730A3] flex items-center justify-center shrink-0">
        <Icon className="w-[18px] h-[18px]" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#0B192C] truncate">{label}</span>
        <span className="block text-xs text-slate-500 mt-0.5 line-clamp-1">{hint}</span>
      </span>
    </button>
  );
}

export function StudentDashboard() {
  const { db, currentUser, navigate, openCourse, openLab } = useApp();
  if (!currentUser) return null;

  const firstName = currentUser.name.split(' ')[0];
  const myCourses = db.courses;
  const myAttendance = db.attendance.filter((a) => a.studentId === currentUser.id);
  const presentCount = myAttendance.filter((a) => a.status === 'Present').length;
  const attendanceLabel =
    myAttendance.length > 0 ? `${Math.round((presentCount / myAttendance.length) * 100)}%` : '—';

  const submittedIds = new Set(
    db.submissions.filter((s) => s.studentId === currentUser.id).map((s) => s.assignmentId)
  );
  const pendingAssignments = db.assignments.filter((a) => !submittedIds.has(a.id));
  const myGrades = db.grades.filter((g) => g.studentId === currentUser.id && g.published);
  const upcomingEvents = db.events.filter((e) => e.status === 'Upcoming');

  const shortcuts: Array<{ label: string; hint: string; icon: React.ComponentType<{ className?: string }>; route: RoutePath }> = [
    { label: 'Notes & Slides', hint: 'Study files & links', icon: FileSpreadsheet, route: '/resources' },
    { label: 'Schedule', hint: 'Lecture & lab times', icon: CalendarClock, route: '/timetable' },
    { label: 'Ask a Teacher', hint: 'Direct campus inbox', icon: MessageSquare, route: '/messages' },
    { label: 'Campus Events', hint: 'Workshops & RSVPs', icon: Calendar, route: '/events' },
    { label: 'Team Up', hint: 'Find project partners', icon: Users, route: '/teammates' },
    { label: 'Marketplace', hint: 'Books & study gear', icon: ShoppingBag, route: '/marketplace' },
  ];

  return (
    <div className="space-y-7">
      {/* Welcoming Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0B192C] via-[#13284A] to-[#273469] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-xs font-medium text-indigo-200">
            Student Portal · {currentUser.department}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Hi {firstName}, welcome back
          </h1>
          <p className="text-sm text-slate-200/90 leading-relaxed">
            Check your courses, labs, attendance, grades, and campus updates in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-white text-[#0B192C] hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            My Courses
          </button>
          <button
            type="button"
            onClick={() => navigate('/assignments')}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-white/10 border border-white/25 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            Assignments
          </button>
        </div>
      </section>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMetric
          label="Courses"
          value={myCourses.length}
          subtext={`${db.labs.length} linked labs`}
          icon={<BookOpen className="w-[18px] h-[18px]" />}
          onClick={() => navigate('/courses')}
        />
        <StatMetric
          label="Attendance"
          value={attendanceLabel}
          subtext={
            myAttendance.length === 0
              ? 'No classes marked yet'
              : `${presentCount} of ${myAttendance.length} present`
          }
          icon={<ClipboardCheck className="w-[18px] h-[18px]" />}
          onClick={() => navigate('/attendance')}
        />
        <StatMetric
          label="Pending Tasks"
          value={pendingAssignments.length}
          subtext="Assignments to submit"
          icon={<FileCheck2 className="w-[18px] h-[18px]" />}
          onClick={() => navigate('/assignments')}
        />
        <StatMetric
          label="Published Grades"
          value={myGrades.length}
          subtext={myGrades.length === 0 ? 'None posted yet' : 'Official results'}
          icon={<Award className="w-[18px] h-[18px]" />}
          onClick={() => navigate('/grades')}
        />
      </div>

      {/* Quick Shortcuts */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-[#0B192C]">Quick shortcuts</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {shortcuts.map((s) => (
            <QuickTile
              key={s.label}
              label={s.label}
              hint={s.hint}
              icon={s.icon}
              onClick={() => navigate(s.route)}
            />
          ))}
        </div>
      </section>

      {/* Courses & Labs */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0B192C]">My Courses &amp; Labs</h2>
          {myCourses.length > 0 ? (
            <button
              type="button"
              onClick={() => navigate('/labs')}
              className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
            >
              View all labs
            </button>
          ) : null}
        </div>

        {myCourses.length === 0 ? (
          <EmptyState
            title="No courses published yet"
            description="Your Administrator will add the six Computer Science courses and lab modules here soon."
            icon={<BookOpen className="w-5 h-5" />}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myCourses.map((c) => {
              const lab = db.labs.find((l) => l.id === c.labId);
              return (
                <div
                  key={c.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-indigo-300 transition-colors"
                >
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-[#3730A3]">
                      Course {c.orderNumber} · {c.code ?? 'Code pending'}
                    </p>
                    <h3 className="font-display text-[15px] font-bold text-[#0B192C] mt-1 leading-snug">
                      {c.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Teacher: {c.instructorName ?? 'Not assigned yet'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => openCourse(c.id)}
                      className="font-semibold text-[#0B192C] hover:text-[#3730A3] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open course</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    {lab ? (
                      <button
                        type="button"
                        onClick={() => openLab(lab.id)}
                        className="text-slate-600 hover:text-[#3730A3] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>Lab</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B192C]">Latest notices</h2>
            <button
              type="button"
              onClick={() => navigate('/announcements')}
              className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          {db.announcements.length === 0 ? (
            <p className="px-5 py-8 text-sm text-slate-500 text-center">
              No notices posted right now.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {db.announcements.slice(0, 4).map((a) => (
                <div key={a.id} className="px-5 py-3.5">
                  <p className="text-sm font-semibold text-[#0B192C]">{a.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {a.category} · {a.priority} · {formatShortDate(a.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0B192C]">Upcoming events</h2>
            <button
              type="button"
              onClick={() => navigate('/events')}
              className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
            >
              Calendar
            </button>
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="px-5 py-8 text-sm text-slate-500 text-center">
              No upcoming events scheduled yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcomingEvents.slice(0, 3).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => navigate('/events')}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50 cursor-pointer"
                >
                  <p className="font-mono text-xs text-[#3730A3]">{ev.date}</p>
                  <p className="text-sm font-semibold text-[#0B192C] mt-0.5">{ev.title}</p>
                  <p className="text-xs text-slate-500">{ev.venue}</p>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function TeacherDashboard() {
  const { db, currentUser, navigate, openCourse } = useApp();
  if (!currentUser) return null;

  const firstName = currentUser.name.split(' ')[0];
  const assignedCourses = db.courses.filter((c) => c.instructorId === currentUser.id);
  const totalStudents = db.users.filter((u) => u.role === 'student').length;
  const pendingSubmissions = db.submissions.filter((s) => s.status === 'Submitted').length;

  return (
    <div className="space-y-7">
      <section className="rounded-2xl bg-gradient-to-br from-[#0B192C] via-[#13284A] to-[#273469] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-xs font-medium text-indigo-200">
            Teacher Portal · {currentUser.department}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome, {firstName}
          </h1>
          <p className="text-sm text-slate-200/90 leading-relaxed">
            Manage attendance, grades, assignments, labs, and student questions from one calm workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/attendance')}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-white text-[#0B192C] hover:bg-indigo-50 cursor-pointer"
          >
            Mark Attendance
          </button>
          <button
            type="button"
            onClick={() => navigate('/grades')}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-white/10 border border-white/25 text-white hover:bg-white/20 cursor-pointer"
          >
            Enter Grades
          </button>
        </div>
      </section>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMetric
          label="Assigned courses"
          value={assignedCourses.length}
          subtext={`${db.courses.length} total courses`}
          icon={<BookOpen className="w-[18px] h-[18px]" />}
          onClick={() => navigate('/courses')}
        />
        <StatMetric
          label="Students"
          value={totalStudents}
          subtext="Signed-in directory"
          icon={<Users className="w-[18px] h-[18px]" />}
          onClick={() => navigate('/students')}
        />
        <StatMetric
          label="To grade"
          value={pendingSubmissions}
          subtext="Submitted assignments"
          icon={<FileCheck2 className="w-[18px] h-[18px]" />}
          onClick={() => navigate('/submissions')}
        />
        <StatMetric
          label="Attendance logs"
          value={db.attendance.length}
          subtext="Lecture & lab entries"
          icon={<ClipboardCheck className="w-[18px] h-[18px]" />}
          onClick={() => navigate('/attendance')}
        />
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-[#0B192C]">Quick tools</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <QuickTile label="Post Assignment" hint="Create homework or lab" icon={FileCheck2} onClick={() => navigate('/assignments')} />
          <QuickTile label="Manage Labs" hint="Tasks, rooms & manuals" icon={FlaskConical} onClick={() => navigate('/labs')} />
          <QuickTile label="Share Notes" hint="Add slides & guides" icon={FileSpreadsheet} onClick={() => navigate('/resources')} />
          <QuickTile label="Post Notice" hint="Update your class" icon={Megaphone} onClick={() => navigate('/announcements')} />
        </div>
      </section>

      <section className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0B192C]">
            {assignedCourses.length > 0 ? 'Your assigned courses' : 'All department courses'}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
          >
            Open directory
          </button>
        </div>
        {db.courses.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Courses haven&apos;t been initialized yet by Administration.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {(assignedCourses.length > 0 ? assignedCourses : db.courses).map((c) => (
              <div key={c.id} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => openCourse(c.id)}
                    className="font-semibold text-sm text-[#0B192C] hover:text-[#3730A3] text-left cursor-pointer"
                  >
                    {c.orderNumber}. {c.title}
                  </button>
                  <p className="text-xs text-slate-500 font-mono">
                    {c.code ?? 'Code pending'} · {c.enrolledStudentIds.length} students
                  </p>
                </div>
                <span className="text-xs text-slate-500">
                  {c.instructorName ?? 'Unassigned'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

type AdminTab = 'teachers' | 'users' | 'announcements' | 'events' | 'complaints';

export function AdminDashboard() {
  const {
    db,
    currentUser,
    toggleUserStatus,
    updateUserRoleByAdmin,
    addTeacherEmail,
    removeTeacherEmail,
    deleteAnnouncement,
    togglePinAnnouncement,
    deleteEvent,
    approveEvent,
    updateComplaint,
    deleteComplaint,
    initializeCourses,
    refreshData,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('teachers');
  const [initializing, setInitializing] = useState(false);
  const [teacherEmailInput, setTeacherEmailInput] = useState('');
  const [teacherNameInput, setTeacherNameInput] = useState('');
  const [teacherDeptInput, setTeacherDeptInput] = useState('Computer Science');
  const [teacherFormErr, setTeacherFormErr] = useState<string | null>(null);
  const [addingTeacher, setAddingTeacher] = useState(false);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  if (!currentUser) return null;

  const totalStudents = db.users.filter((u) => u.role === 'student').length;
  const totalTeachers = db.users.filter((u) => u.role === 'teacher').length;
  const pendingComplaints = db.complaints.filter((c) => c.status !== 'Resolved').length;

  const handleInitCourses = async () => {
    setInitializing(true);
    await initializeCourses();
    setInitializing(false);
  };

  const handleAddTeacherEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherFormErr(null);
    setAddingTeacher(true);
    const res = await addTeacherEmail({
      email: teacherEmailInput,
      name: teacherNameInput,
      department: teacherDeptInput,
    });
    setAddingTeacher(false);
    if (!res.ok) {
      setTeacherFormErr(res.error ?? 'Could not add teacher email.');
      return;
    }
    setTeacherEmailInput('');
    setTeacherNameInput('');
  };

  return (
    <div className="space-y-7">
      <section className="rounded-2xl bg-gradient-to-br from-[#0B192C] via-[#13284A] to-[#273469] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-xs font-medium text-indigo-200">
            Admin Portal · {currentUser.email}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            University Control Center
          </h1>
          <p className="text-sm text-slate-200/90 leading-relaxed">
            Manage member roles, configure the 6 Computer Science courses &amp; labs, approve events, and track campus feedback.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/admin/academic')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-white text-[#0B192C] hover:bg-indigo-50 cursor-pointer"
          >
            <Settings2 className="w-4 h-4" />
            <span>Courses Setup</span>
          </button>
          <button
            type="button"
            onClick={refreshData}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-white/10 border border-white/25 text-white hover:bg-white/20 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Sync</span>
          </button>
        </div>
      </section>

      {/* Guided First-Time Setup Card for Admin (Explicit click, never auto-seeded!) */}
      {db.courses.length === 0 ? (
        <section className="bg-[#EEF2FF]/80 border border-indigo-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">
              Quick Start: Set up your 6 Computer Science courses &amp; labs
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Creates configurable shells for Operating Systems, Computer Architecture, Mobile App Development,
              Web Technologies, Psychology, and HCI &amp; Computer Graphics — with zero fabricated codes or marks.
            </p>
          </div>
          <button
            type="button"
            onClick={handleInitCourses}
            disabled={initializing}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#3730A3] text-white hover:bg-[#312E81] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
          >
            {initializing ? 'Setting up...' : 'Create 6 CS Courses'}
          </button>
        </section>
      ) : null}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        <StatMetric label="Students" value={totalStudents} />
        <StatMetric label="Teachers" value={totalTeachers} />
        <StatMetric label="Courses" value={db.courses.length} onClick={() => navigate('/admin/academic')} />
        <StatMetric label="Clubs" value={db.societies.length} onClick={() => navigate('/societies')} />
        <StatMetric label="Events" value={db.events.length} onClick={() => navigate('/events')} />
        <StatMetric label="Open Tickets" value={pendingComplaints} onClick={() => navigate('/complaints')} />
      </div>

      {/* Admin Tab Switcher */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
        {(
          [
            { id: 'teachers', label: 'Pre-Approved Teachers', icon: MailPlus },
            { id: 'users', label: 'Members & Roles', icon: Users },
            { id: 'announcements', label: 'Notices', icon: Megaphone },
            { id: 'events', label: 'Events', icon: Calendar },
            { id: 'complaints', label: 'Feedback', icon: Flag },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${
                tab === t.id ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
        {tab === 'teachers' && (
          <div className="p-6 space-y-6">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-[#0B192C]">
                Add Teacher Gmail for Direct Login
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Add a teacher&apos;s Gmail here once. When they open <strong>Teacher Sign In</strong> and continue
                with Google, they go straight into the <strong>Teacher Portal</strong> on their very first login.
              </p>
            </div>

            <form
              onSubmit={handleAddTeacherEmail}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-[#F6F8FB] border border-slate-200/80 rounded-xl p-4"
            >
              <div className="md:col-span-4">
                <label htmlFor="t-email" className="block text-xs font-semibold text-[#0B192C] mb-1">
                  Teacher Gmail / Email
                </label>
                <input
                  id="t-email"
                  type="email"
                  required
                  value={teacherEmailInput}
                  onChange={(e) => setTeacherEmailInput(e.target.value)}
                  placeholder="teacher@gmail.com"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
                />
              </div>
              <div className="md:col-span-3">
                <label htmlFor="t-name" className="block text-xs font-semibold text-[#0B192C] mb-1">
                  Full Name (optional)
                </label>
                <input
                  id="t-name"
                  type="text"
                  value={teacherNameInput}
                  onChange={(e) => setTeacherNameInput(e.target.value)}
                  placeholder="Dr. Ahmed Khan"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
                />
              </div>
              <div className="md:col-span-3">
                <label htmlFor="t-dept" className="block text-xs font-semibold text-[#0B192C] mb-1">
                  Department
                </label>
                <input
                  id="t-dept"
                  type="text"
                  value={teacherDeptInput}
                  onChange={(e) => setTeacherDeptInput(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={addingTeacher}
                  className="w-full h-10 px-4 text-sm font-semibold text-white bg-[#3730A3] hover:bg-[#312E81] rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {addingTeacher ? 'Saving...' : 'Add Teacher'}
                </button>
              </div>
            </form>

            {teacherFormErr ? (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {teacherFormErr}
              </p>
            ) : null}

            {db.teacherEmails.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-xl">
                No pre-approved teacher emails added yet. Add your first teacher&apos;s Gmail above.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                {db.teacherEmails.map((t) => (
                  <div key={t.id} className="px-4 py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B192C] truncate">
                        {t.email}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {t.name ? `${t.name} · ` : ''}{t.department} · Added {t.addedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeTeacherEmail(t.id)}
                      className="text-xs font-semibold text-red-700 hover:underline cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'users' && (
          <div>
            <div className="px-5 py-3.5 bg-[#F6F8FB] border-b border-slate-200/80 text-xs text-slate-600 leading-relaxed">
              New members sign in with Google and start as Students. Use the Role menu below to promote any signed-in member to Teacher or Admin.
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-5">Member</th>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-5">
                        <p className="font-semibold text-[#0B192C]">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600">{u.identifier}</td>
                      <td className="py-3 px-4 text-xs text-slate-700">{u.department}</td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          disabled={u.id === currentUser.id}
                          onChange={(e) => updateUserRoleByAdmin(u.id, e.target.value as UserRole)}
                          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white disabled:opacity-60"
                        >
                          <option value="student">Student</option>
                          <option value="teacher">Teacher</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        <span className={u.accountStatus === 'active' ? 'text-emerald-700' : 'text-red-700'}>
                          {u.accountStatus}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right">
                        {u.id === currentUser.id ? (
                          <span className="text-xs text-slate-400">You</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleUserStatus(u.id)}
                            className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
                          >
                            {u.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'announcements' && (
          <div className="divide-y divide-slate-100">
            {db.announcements.length === 0 ? (
              <p className="px-5 py-10 text-sm text-slate-500 text-center">No notices posted yet.</p>
            ) : (
              db.announcements.map((a) => (
                <div key={a.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-[#0B192C]">{a.title}</p>
                    <p className="text-xs text-slate-500">
                      {a.category} · {a.authorName}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => togglePinAnnouncement(a.id)}
                      className="text-xs font-semibold text-[#3730A3] cursor-pointer"
                    >
                      {a.pinned ? 'Unpin' : 'Pin'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAnnouncement(a.id)}
                      className="text-xs font-semibold text-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'events' && (
          <div className="divide-y divide-slate-100">
            {db.events.length === 0 ? (
              <p className="px-5 py-10 text-sm text-slate-500 text-center">No events created yet.</p>
            ) : (
              db.events.map((ev) => (
                <div key={ev.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-[#0B192C]">{ev.title}</p>
                    <p className="text-xs text-slate-500">
                      {ev.date} · {ev.venue} · {ev.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {ev.status === 'Pending Approval' ? (
                      <button
                        type="button"
                        onClick={() => approveEvent(ev.id)}
                        className="text-xs font-semibold text-emerald-700 cursor-pointer"
                      >
                        Approve
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      className="text-xs font-semibold text-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'complaints' && (
          <div className="divide-y divide-slate-100">
            {db.complaints.length === 0 ? (
              <p className="px-5 py-10 text-sm text-slate-500 text-center">No feedback tickets yet.</p>
            ) : (
              db.complaints.map((c) => (
                <div key={c.id} className="p-5 space-y-2.5">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="font-semibold text-sm text-[#0B192C]">{c.title}</p>
                      <p className="text-xs text-slate-500">
                        {c.category} · {c.submittedByName} · {c.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={c.status}
                        onChange={(e) =>
                          updateComplaint(
                            c.id,
                            e.target.value as ComplaintItem['status'],
                            noteDrafts[c.id] ?? c.adminNote
                          )
                        }
                        className="text-xs border border-slate-300 rounded-lg px-2 py-1"
                      >
                        <option>Submitted</option>
                        <option>In Review</option>
                        <option>Resolved</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteComplaint(c.id)}
                        aria-label="Delete ticket"
                        className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Write a helpful reply note..."
                      value={noteDrafts[c.id] ?? c.adminNote ?? ''}
                      onChange={(e) => setNoteDrafts((p) => ({ ...p, [c.id]: e.target.value }))}
                      className="flex-1 h-9 px-3 text-xs border border-slate-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateComplaint(c.id, c.status, noteDrafts[c.id] ?? c.adminNote ?? '')
                      }
                      className="px-3.5 h-9 text-xs font-semibold rounded-lg bg-[#0B192C] text-white cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
