import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../firebase/config';
import {
  createEmptyDatabase,
  ensureUserProfile,
  fsAddTeacherEmail,
  fsDeleteDoc,
  fsRemoveTeacherEmail,
  fsSaveAttendanceBatch,
  fsSaveDoc,
  fsSaveSettings,
  fsToggleUserStatus,
  fsUpdateDoc,
  fsUpdateUserProfile,
  fsUpdateUserRole,
  initializeSixCsCourses,
  loadPortalDatabase,
  sanitizeDocId,
} from '../services/firestoreService';
import type {
  AcademicResource,
  Announcement,
  AppDatabase,
  AppSettings,
  AssignmentRecord,
  AttendanceRecord,
  AuditLogEntry,
  CampusEvent,
  ComplaintItem,
  ConversationThread,
  CourseDiscussionPost,
  CourseRecord,
  GradeRecord,
  LabRecord,
  LabTask,
  LostFoundItem,
  MarketplaceListing,
  PreApprovedTeacher,
  QuizRecord,
  RoutePath,
  SubmissionRecord,
  TeammatePost,
  UserProfile,
  UserRole,
} from '../types';
import { DEFAULT_SETTINGS } from '../data/seedData';

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'success' | 'info' | 'error';
}

interface AppContextValue {
  db: AppDatabase;
  currentUser: UserProfile | null;
  route: RoutePath;
  selectedCourseId: string | null;
  selectedLabId: string | null;
  isHydrating: boolean;
  isSigningIn: boolean;
  dataError: string | null;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  navigate: (path: RoutePath) => void;
  openCourse: (courseId: string) => void;
  openLab: (labId: string) => void;
  setSelectedCourseId: (id: string | null) => void;
  setSelectedLabId: (id: string | null) => void;
  signInWithGoogle: (expectedRole?: UserRole) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshData: () => Promise<void>;
  initializeCourses: () => Promise<void>;
  addTeacherEmail: (input: { email: string; name: string; department: string }) => Promise<{ ok: boolean; error?: string }>;
  removeTeacherEmail: (emailId: string) => Promise<void>;
  toast: ToastMessage | null;
  showToast: (title: string, tone?: ToastMessage['tone']) => void;
  clearToast: () => void;

  // Academic & LMS actions
  configureCourse: (
    courseId: string,
    updates: Partial<
      Pick<
        CourseRecord,
        | 'code'
        | 'creditHours'
        | 'description'
        | 'syllabusSummary'
        | 'scheduleNote'
        | 'instructorId'
        | 'instructorName'
        | 'gradingScheme'
        | 'status'
      >
    >
  ) => void;
  toggleEnrollment: (courseId: string, studentId: string) => void;
  updateLabConfig: (
    labId: string,
    updates: Partial<
      Pick<
        LabRecord,
        'schedule' | 'room' | 'instructions' | 'manualFileName' | 'instructorId' | 'instructorName'
      >
    >
  ) => void;
  addLabTask: (labId: string, task: Omit<LabTask, 'id' | 'createdAt'>) => void;
  saveAttendanceBatch: (
    courseId: string,
    sessionType: 'Lecture' | 'Lab',
    date: string,
    entries: Array<{
      studentId: string;
      studentName: string;
      status: AttendanceRecord['status'];
      note?: string;
    }>
  ) => void;
  createAssignment: (
    input: Omit<AssignmentRecord, 'id' | 'createdById' | 'createdByName' | 'createdAt'>
  ) => void;
  submitAssignment: (
    input: Omit<
      SubmissionRecord,
      'id' | 'studentId' | 'studentName' | 'submittedAt' | 'obtainedMarks' | 'status'
    >
  ) => void;
  gradeSubmission: (submissionId: string, obtainedMarks: number, feedback: string) => void;
  createQuiz: (input: Omit<QuizRecord, 'id' | 'createdByName'>) => void;
  saveGradeEntry: (
    input: Omit<GradeRecord, 'id' | 'enteredById' | 'enteredByName' | 'updatedAt'>
  ) => void;
  toggleGradePublished: (gradeId: string) => void;
  addCourseDiscussion: (courseId: string, body: string) => void;

  // Community & Admin actions
  addAnnouncement: (
    input: Omit<Announcement, 'id' | 'authorId' | 'authorName' | 'authorRole' | 'createdAt'>
  ) => void;
  deleteAnnouncement: (id: string) => void;
  togglePinAnnouncement: (id: string) => void;
  addResource: (
    input: Omit<
      AcademicResource,
      'id' | 'uploadedById' | 'uploadedByName' | 'uploadedAt' | 'downloads'
    >
  ) => void;
  incrementDownload: (id: string) => void;
  deleteResource: (id: string) => void;
  addListing: (
    input: Omit<
      MarketplaceListing,
      'id' | 'sellerId' | 'sellerName' | 'sellerDepartment' | 'status' | 'createdAt'
    >
  ) => void;
  updateListingStatus: (id: string, status: MarketplaceListing['status']) => void;
  reportListing: (id: string) => void;
  deleteListing: (id: string) => void;
  addLostFound: (
    input: Omit<LostFoundItem, 'id' | 'reporterId' | 'reporterName' | 'status' | 'createdAt'>
  ) => void;
  toggleLostFoundStatus: (id: string) => void;
  deleteLostFound: (id: string) => void;
  addEvent: (input: Omit<CampusEvent, 'id' | 'rsvpUserIds' | 'status'>) => void;
  approveEvent: (id: string) => void;
  toggleEventRsvp: (id: string) => void;
  deleteEvent: (id: string) => void;
  toggleSocietyMembership: (id: string) => void;
  addTeammatePost: (
    input: Omit<
      TeammatePost,
      'id' | 'authorId' | 'authorName' | 'department' | 'status' | 'applicantIds' | 'createdAt'
    >
  ) => void;
  toggleTeammateInterest: (id: string) => void;
  deleteTeammatePost: (id: string) => void;
  sendMessage: (threadId: string, body: string) => void;
  startConversation: (
    recipientId: string,
    subject: string,
    courseCode: string,
    body: string
  ) => string | null;
  markThreadRead: (threadId: string) => void;
  addComplaint: (
    input: Omit<
      ComplaintItem,
      'id' | 'submittedById' | 'submittedByName' | 'status' | 'createdAt' | 'updatedAt'
    >
  ) => void;
  updateComplaint: (id: string, status: ComplaintItem['status'], adminNote?: string) => void;
  deleteComplaint: (id: string) => void;
  updateProfile: (
    updates: Partial<
      Pick<
        UserProfile,
        'name' | 'department' | 'yearOrTitle' | 'bio' | 'skills' | 'officeHours' | 'phone'
      >
    >
  ) => void;
  toggleUserStatus: (userId: string) => void;
  updateUserRoleByAdmin: (userId: string, role: UserRole) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  currentSettings: AppSettings;
}

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/login',
  '/register',
  '/dashboard/student',
  '/dashboard/teacher',
  '/dashboard/admin',
  '/courses',
  '/labs',
  '/attendance',
  '/grades',
  '/assignments',
  '/quizzes',
  '/resources',
  '/timetable',
  '/societies',
  '/events',
  '/teammates',
  '/marketplace',
  '/lost-and-found',
  '/announcements',
  '/complaints',
  '/messages',
  '/notifications',
  '/reports',
  '/students',
  '/submissions',
  '/admin/academic',
  '/admin/community',
  '/admin/audit',
  '/profile',
  '/settings',
];

function parseHashRoute(): RoutePath {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const clean = raw.split('?')[0] as RoutePath;
  return VALID_ROUTES.includes(clean) ? clean : '/';
}

export function getDashboardRoute(role: UserRole): RoutePath {
  if (role === 'teacher') return '/dashboard/teacher';
  if (role === 'admin') return '/dashboard/admin';
  return '/dashboard/student';
}

function readableErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('Quota limit exceeded') || raw.includes('resource-exhausted')) {
    return 'Firestore free-tier quota reached. Please upgrade the project billing plan to continue.';
  }
  if (raw.includes('Missing or insufficient permissions') || raw.includes('permission-denied')) {
    return 'You do not have permission for that action.';
  }
  if (raw.includes('popup-closed-by-user')) {
    return 'Sign-in window was closed before finishing.';
  }
  if (raw.includes('popup-blocked')) {
    return 'Pop-up was blocked by the browser. Please allow pop-ups and try again.';
  }
  if (raw.includes('unauthorized-domain')) {
    return 'This preview domain is not yet authorized in Firebase Authentication.';
  }
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed.error) return readableErrorMessage(parsed.error);
  } catch {
    // plain message
  }
  return 'Could not save changes right now. Please try again.';
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<AppDatabase>(() => createEmptyDatabase());
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [route, setRoute] = useState<RoutePath>(() => parseHashRoute());
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLabId, setSelectedLabId] = useState<string | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const validatingSignInRef = useRef(false);

  const showToast = useCallback((title: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast_${Date.now()}`;
    setToast({ id, title, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4000);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const navigate = useCallback((path: RoutePath) => {
    window.location.hash = path === '/' ? '' : path;
    setRoute(path);
    if (path !== '/courses') setSelectedCourseId(null);
    if (path !== '/labs') setSelectedLabId(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const openCourse = useCallback((courseId: string) => {
    setSelectedCourseId(courseId);
    window.location.hash = '/courses';
    setRoute('/courses');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const openLab = useCallback((labId: string) => {
    setSelectedLabId(labId);
    window.location.hash = '/labs';
    setRoute('/labs');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (validatingSignInRef.current) return;
      if (!fbUser) {
        setCurrentUser(null);
        setDb(createEmptyDatabase());
        setDataError(null);
        setIsHydrating(false);
        return;
      }

      setIsHydrating(true);
      setDataError(null);
      try {
        const profile = await ensureUserProfile(fbUser);
        if (profile.accountStatus === 'suspended') {
          await signOut(auth);
          setCurrentUser(null);
          setDb(createEmptyDatabase());
          setDataError('This account has been suspended by Administration.');
          setIsHydrating(false);
          return;
        }
        setCurrentUser(profile);
        const loaded = await loadPortalDatabase(profile);
        setDb(loaded);
        const currentHash = parseHashRoute();
        if (currentHash === '/login' || currentHash === '/register') {
          window.location.hash = getDashboardRoute(profile.role);
          setRoute(getDashboardRoute(profile.role));
        }
      } catch (err) {
        const msg = readableErrorMessage(err);
        setDataError(msg);
        showToast(msg, 'error');
      } finally {
        setIsHydrating(false);
      }
    });
    return () => unsub();
  }, [showToast]);

  const signInWithGoogle = useCallback(
    async (expectedRole?: UserRole): Promise<{ ok: boolean; error?: string }> => {
      setIsSigningIn(true);
      setDataError(null);
      validatingSignInRef.current = true;
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        const profile = await ensureUserProfile(cred.user);

        if (profile.accountStatus === 'suspended') {
          await signOut(auth);
          const errText = 'This account is suspended by Administration.';
          setDataError(errText);
          return { ok: false, error: errText };
        }

        if (expectedRole === 'teacher' && profile.role === 'student') {
          await signOut(auth);
          setCurrentUser(null);
          setDb(createEmptyDatabase());
          const errText =
            'This Gmail is not listed as a Teacher email yet. Ask your Admin to add it under "Pre-Approved Teachers", or sign in using Student Login.';
          setDataError(errText);
          return { ok: false, error: errText };
        }

        if (expectedRole === 'admin' && profile.role !== 'admin') {
          await signOut(auth);
          setCurrentUser(null);
          setDb(createEmptyDatabase());
          const errText =
            'This Gmail does not have Administrator access. Please use Student Login or Teacher Login instead.';
          setDataError(errText);
          return { ok: false, error: errText };
        }

        setCurrentUser(profile);
        const loaded = await loadPortalDatabase(profile);
        setDb(loaded);
        navigate(getDashboardRoute(profile.role));
        showToast(`Welcome, ${profile.name.split(' ')[0]}!`);
        return { ok: true };
      } catch (err) {
        const msg = readableErrorMessage(err);
        showToast(msg, 'error');
        return { ok: false, error: msg };
      } finally {
        validatingSignInRef.current = false;
        setIsSigningIn(false);
      }
    },
    [navigate, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } finally {
      setCurrentUser(null);
      setDb(createEmptyDatabase());
      setSelectedCourseId(null);
      setSelectedLabId(null);
      navigate('/');
      showToast('Signed out', 'info');
    }
  }, [navigate, showToast]);

  const refreshData = useCallback(async () => {
    if (!currentUser) return;
    setDataError(null);
    try {
      const loaded = await loadPortalDatabase(currentUser);
      setDb(loaded);
      showToast('Synced latest data', 'info');
    } catch (err) {
      const msg = readableErrorMessage(err);
      setDataError(msg);
      showToast(msg, 'error');
    }
  }, [currentUser, showToast]);

  const appendAudit = useCallback(
    (actionType: AuditLogEntry['actionType'], summary: string, targetPath: string) => {
      if (!currentUser || currentUser.role === 'student') return;
      const entry: AuditLogEntry = {
        id: sanitizeDocId('aud'),
        actionType,
        actorName: currentUser.name,
        actorRole: currentUser.role,
        summary,
        targetPath,
        createdAt: new Date().toISOString(),
      };
      setDb((prev) => ({ ...prev, auditLogs: [entry, ...prev.auditLogs.slice(0, 99)] }));
      fsSaveDoc('auditLogs', entry).catch(() => {
        // Non-blocking audit log write
      });
    },
    [currentUser]
  );

  const initializeCourses = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      const result = await initializeSixCsCourses(currentUser);
      setDb((prev) => ({
        ...prev,
        departments: [result.department],
        semesters: [result.semester],
        courses: result.courses,
        labs: result.labs,
        societies: prev.societies.length > 0 ? prev.societies : result.societies,
      }));
      showToast('Created 6 Computer Science course shells and linked labs');
    } catch (err) {
      showToast(readableErrorMessage(err), 'error');
    }
  }, [currentUser, showToast]);

  const addTeacherEmail = useCallback(
    async (input: { email: string; name: string; department: string }): Promise<{ ok: boolean; error?: string }> => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only Admin can add teacher emails.' };
      }
      const cleanEmail = input.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid Gmail or institutional email.' };
      }
      const entry: PreApprovedTeacher = {
        id: cleanEmail,
        email: cleanEmail,
        name: input.name.trim(),
        department: input.department.trim() || 'Computer Science',
        addedByName: currentUser.name,
        addedAt: new Date().toISOString().slice(0, 10),
      };
      try {
        await fsAddTeacherEmail(entry);
        setDb((prev) => ({
          ...prev,
          teacherEmails: [
            entry,
            ...prev.teacherEmails.filter((t) => t.id !== cleanEmail),
          ],
        }));
        appendAudit('Role Change', `Pre-approved teacher email ${cleanEmail}`, '/dashboard/admin');
        showToast(`Added ${cleanEmail} as pre-approved teacher`);
        return { ok: true };
      } catch (err) {
        const msg = readableErrorMessage(err);
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
    },
    [currentUser, appendAudit, showToast]
  );

  const removeTeacherEmail = useCallback(
    async (emailId: string) => {
      if (!currentUser || currentUser.role !== 'admin') return;
      try {
        await fsRemoveTeacherEmail(emailId);
        setDb((prev) => ({
          ...prev,
          teacherEmails: prev.teacherEmails.filter((t) => t.id !== emailId),
        }));
        appendAudit('Role Change', `Removed pre-approved teacher email ${emailId}`, '/dashboard/admin');
        showToast('Removed teacher email', 'info');
      } catch (err) {
        showToast(readableErrorMessage(err), 'error');
      }
    },
    [currentUser, appendAudit, showToast]
  );

  const configureCourse = useCallback(
    (
      courseId: string,
      updates: Partial<
        Pick<
          CourseRecord,
          | 'code'
          | 'creditHours'
          | 'description'
          | 'syllabusSummary'
          | 'scheduleNote'
          | 'instructorId'
          | 'instructorName'
          | 'gradingScheme'
          | 'status'
        >
      >
    ) => {
      if (!currentUser || currentUser.role === 'student') return;
      const target = db.courses.find((c) => c.id === courseId);
      if (!target) return;
      const next: CourseRecord = { ...target, ...updates };
      if (updates.status === undefined && (next.code || next.instructorId || next.creditHours)) {
        next.status = 'Configured';
      }
      const allowedUpdates: Record<string, unknown> =
        currentUser.role === 'admin'
          ? { ...updates, status: next.status, updatedAt: new Date().toISOString() }
          : {
              description: next.description,
              syllabusSummary: next.syllabusSummary,
              scheduleNote: next.scheduleNote,
              updatedAt: new Date().toISOString(),
            };

      fsUpdateDoc('courses', courseId, allowedUpdates)
        .then(async () => {
          if (currentUser.role === 'admin' && updates.instructorId !== undefined) {
            const linkedLab = db.labs.find((l) => l.courseId === courseId);
            if (linkedLab) {
              await fsUpdateDoc('labs', linkedLab.id, {
                instructorId: updates.instructorId ?? null,
                instructorName: updates.instructorName ?? null,
                updatedAt: new Date().toISOString(),
              });
            }
          }
          setDb((prev) => ({
            ...prev,
            courses: prev.courses.map((c) => (c.id === courseId ? next : c)),
            labs:
              currentUser.role === 'admin' && updates.instructorId !== undefined
                ? prev.labs.map((l) =>
                    l.courseId === courseId
                      ? {
                          ...l,
                          instructorId: updates.instructorId ?? null,
                          instructorName: updates.instructorName ?? null,
                        }
                      : l
                  )
                : prev.labs,
          }));
          appendAudit('Course Config', `Updated course ${next.title}`, '/admin/academic');
          showToast('Course settings saved');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.courses, db.labs, appendAudit, showToast]
  );

  const toggleEnrollment = useCallback(
    (courseId: string, studentId: string) => {
      if (currentUser?.role !== 'admin') return;
      const target = db.courses.find((c) => c.id === courseId);
      if (!target) return;
      const exists = target.enrolledStudentIds.includes(studentId);
      const nextIds = exists
        ? target.enrolledStudentIds.filter((id) => id !== studentId)
        : [...target.enrolledStudentIds, studentId];

      fsUpdateDoc('courses', courseId, {
        enrolledStudentIds: nextIds,
        updatedAt: new Date().toISOString(),
      })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            courses: prev.courses.map((c) =>
              c.id === courseId ? { ...c, enrolledStudentIds: nextIds } : c
            ),
          }));
          appendAudit('Course Config', `Updated enrollment on ${target.title}`, '/admin/academic');
          showToast('Enrollment updated');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.courses, appendAudit, showToast]
  );

  const updateLabConfig = useCallback(
    (
      labId: string,
      updates: Partial<
        Pick<
          LabRecord,
          'schedule' | 'room' | 'instructions' | 'manualFileName' | 'instructorId' | 'instructorName'
        >
      >
    ) => {
      if (!currentUser || currentUser.role === 'student') return;
      fsUpdateDoc('labs', labId, { ...updates, updatedAt: new Date().toISOString() })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            labs: prev.labs.map((l) => (l.id === labId ? { ...l, ...updates } : l)),
          }));
          appendAudit('Lab Config', `Updated lab ${labId}`, '/labs');
          showToast('Lab settings saved');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, appendAudit, showToast]
  );

  const addLabTask = useCallback(
    (labId: string, task: Omit<LabTask, 'id' | 'createdAt'>) => {
      if (!currentUser || currentUser.role === 'student') return;
      const lab = db.labs.find((l) => l.id === labId);
      if (!lab) return;
      const item: LabTask = {
        ...task,
        id: sanitizeDocId('task'),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const nextTasks = [item, ...lab.tasks];
      fsUpdateDoc('labs', labId, { tasks: nextTasks, updatedAt: new Date().toISOString() })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            labs: prev.labs.map((l) => (l.id === labId ? { ...l, tasks: nextTasks } : l)),
          }));
          showToast('Lab task published');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.labs, showToast]
  );

  const saveAttendanceBatch = useCallback(
    (
      courseId: string,
      sessionType: 'Lecture' | 'Lab',
      date: string,
      entries: Array<{
        studentId: string;
        studentName: string;
        status: AttendanceRecord['status'];
        note?: string;
      }>
    ) => {
      if (!currentUser || currentUser.role === 'student') return;
      const now = new Date().toISOString();
      const batchRecords: AttendanceRecord[] = entries.map((entry) => {
        const docId = sanitizeDocId('att', `${courseId}_${sessionType}_${date}_${entry.studentId}`);
        return {
          id: docId,
          courseId,
          sessionType,
          date,
          studentId: entry.studentId,
          studentName: entry.studentName,
          status: entry.status,
          markedById: currentUser.id,
          markedByName: currentUser.name,
          note: entry.note,
          updatedAt: now,
        };
      });

      fsSaveAttendanceBatch(batchRecords)
        .then(() => {
          setDb((prev) => {
            const byId = new Map(prev.attendance.map((r) => [r.id, r]));
            batchRecords.forEach((r) => byId.set(r.id, r));
            return { ...prev, attendance: Array.from(byId.values()) };
          });
          appendAudit(
            'Attendance Correction',
            `Saved ${sessionType} attendance for ${date} (${entries.length} students)`,
            '/attendance'
          );
          showToast(`Saved ${sessionType} attendance for ${date}`);
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, appendAudit, showToast]
  );

  const createAssignment = useCallback(
    (input: Omit<AssignmentRecord, 'id' | 'createdById' | 'createdByName' | 'createdAt'>) => {
      if (!currentUser || currentUser.role === 'student') return;
      const item: AssignmentRecord = {
        ...input,
        id: sanitizeDocId('asg'),
        createdById: currentUser.id,
        createdByName: currentUser.name,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      fsSaveDoc('assignments', item)
        .then(() => {
          setDb((prev) => ({ ...prev, assignments: [item, ...prev.assignments] }));
          showToast('Assignment published');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const submitAssignment = useCallback(
    (
      input: Omit<
        SubmissionRecord,
        'id' | 'studentId' | 'studentName' | 'submittedAt' | 'obtainedMarks' | 'status'
      >
    ) => {
      if (!currentUser) return;
      const now = new Date().toISOString();
      const existing = db.submissions.find(
        (s) => s.assignmentId === input.assignmentId && s.studentId === currentUser.id
      );
      const item: SubmissionRecord = {
        ...input,
        id: existing?.id || sanitizeDocId('sub', `${input.assignmentId}_${currentUser.id}`),
        studentId: currentUser.id,
        studentName: currentUser.name,
        submittedAt: now,
        obtainedMarks: null,
        status: 'Submitted',
      };
      fsSaveDoc('submissions', item)
        .then(() => {
          setDb((prev) => {
            const next = prev.submissions.filter((s) => s.id !== item.id);
            return { ...prev, submissions: [item, ...next] };
          });
          showToast('Submission recorded in Firestore');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.submissions, showToast]
  );

  const gradeSubmission = useCallback(
    (submissionId: string, obtainedMarks: number, feedback: string) => {
      if (!currentUser || currentUser.role === 'student') return;
      fsUpdateDoc('submissions', submissionId, {
        obtainedMarks,
        feedback,
        gradedByName: currentUser.name,
        status: 'Graded',
      })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            submissions: prev.submissions.map((s) =>
              s.id === submissionId
                ? { ...s, obtainedMarks, feedback, gradedByName: currentUser.name, status: 'Graded' }
                : s
            ),
          }));
          appendAudit('Grade Change', `Graded submission ${submissionId} (${obtainedMarks})`, '/submissions');
          showToast('Submission grade saved');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, appendAudit, showToast]
  );

  const createQuiz = useCallback(
    (input: Omit<QuizRecord, 'id' | 'createdByName'>) => {
      if (!currentUser || currentUser.role === 'student') return;
      const item: QuizRecord = {
        ...input,
        id: sanitizeDocId('qz'),
        createdByName: currentUser.name,
      };
      fsSaveDoc('quizzes', item)
        .then(() => {
          setDb((prev) => ({ ...prev, quizzes: [item, ...prev.quizzes] }));
          showToast('Quiz scheduled');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const saveGradeEntry = useCallback(
    (input: Omit<GradeRecord, 'id' | 'enteredById' | 'enteredByName' | 'updatedAt'>) => {
      if (!currentUser || currentUser.role === 'student') return;
      const item: GradeRecord = {
        ...input,
        id: sanitizeDocId('grd'),
        enteredById: currentUser.id,
        enteredByName: currentUser.name,
        updatedAt: new Date().toISOString(),
      };
      fsSaveDoc('grades', item)
        .then(() => {
          setDb((prev) => ({ ...prev, grades: [item, ...prev.grades] }));
          appendAudit(
            'Grade Change',
            `Recorded ${input.obtainedMarks}/${input.maxMarks} for ${input.studentName} (${input.assessmentTitle})`,
            '/grades'
          );
          showToast('Grade saved');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, appendAudit, showToast]
  );

  const toggleGradePublished = useCallback(
    (gradeId: string) => {
      if (!currentUser || currentUser.role === 'student') return;
      const target = db.grades.find((g) => g.id === gradeId);
      if (!target) return;
      const nextPub = !target.published;
      fsUpdateDoc('grades', gradeId, { published: nextPub, updatedAt: new Date().toISOString() })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            grades: prev.grades.map((g) => (g.id === gradeId ? { ...g, published: nextPub } : g)),
          }));
          appendAudit(
            'Grade Change',
            `${nextPub ? 'Published' : 'Unpublished'} grade ${gradeId}`,
            '/grades'
          );
          showToast(nextPub ? 'Grade published to student' : 'Grade hidden as draft');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.grades, appendAudit, showToast]
  );

  const addCourseDiscussion = useCallback(
    (courseId: string, body: string) => {
      if (!currentUser || !body.trim()) return;
      const item: CourseDiscussionPost = {
        id: sanitizeDocId('disc'),
        courseId,
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        body: body.trim(),
        createdAt: new Date().toISOString(),
      };
      fsSaveDoc('courseDiscussions', item)
        .then(() => {
          setDb((prev) => ({
            ...prev,
            courseDiscussions: [...prev.courseDiscussions, item],
          }));
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const addAnnouncement = useCallback(
    (input: Omit<Announcement, 'id' | 'authorId' | 'authorName' | 'authorRole' | 'createdAt'>) => {
      if (!currentUser || currentUser.role === 'student') return;
      const item: Announcement = {
        ...input,
        id: sanitizeDocId('ann'),
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        createdAt: new Date().toISOString(),
      };
      fsSaveDoc('announcements', item)
        .then(() => {
          setDb((prev) => ({ ...prev, announcements: [item, ...prev.announcements] }));
          showToast('Announcement published');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const deleteAnnouncement = useCallback(
    (id: string) => {
      fsDeleteDoc('announcements', id)
        .then(() => {
          setDb((prev) => ({
            ...prev,
            announcements: prev.announcements.filter((a) => a.id !== id),
          }));
          showToast('Announcement removed', 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [showToast]
  );

  const togglePinAnnouncement = useCallback(
    (id: string) => {
      const target = db.announcements.find((a) => a.id === id);
      if (!target) return;
      const nextPin = !target.pinned;
      fsUpdateDoc('announcements', id, { pinned: nextPin })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            announcements: prev.announcements.map((a) =>
              a.id === id ? { ...a, pinned: nextPin } : a
            ),
          }));
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [db.announcements, showToast]
  );

  const addResource = useCallback(
    (
      input: Omit<
        AcademicResource,
        'id' | 'uploadedById' | 'uploadedByName' | 'uploadedAt' | 'downloads'
      >
    ) => {
      if (!currentUser) return;
      const item: AcademicResource = {
        ...input,
        id: sanitizeDocId('res'),
        uploadedById: currentUser.id,
        uploadedByName: currentUser.name,
        uploadedAt: new Date().toISOString().slice(0, 10),
        downloads: 0,
      };
      fsSaveDoc('resources', item)
        .then(() => {
          setDb((prev) => ({ ...prev, resources: [item, ...prev.resources] }));
          showToast('Resource entry saved');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const incrementDownload = useCallback(
    (id: string) => {
      const target = db.resources.find((r) => r.id === id);
      if (!target) return;
      const nextCount = target.downloads + 1;
      fsUpdateDoc('resources', id, { downloads: nextCount })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            resources: prev.resources.map((r) =>
              r.id === id ? { ...r, downloads: nextCount } : r
            ),
          }));
          showToast('Recorded download count (attach an external link or enable Storage for binary files)', 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [db.resources, showToast]
  );

  const deleteResource = useCallback(
    (id: string) => {
      fsDeleteDoc('resources', id)
        .then(() => {
          setDb((prev) => ({ ...prev, resources: prev.resources.filter((r) => r.id !== id) }));
          showToast('Resource removed', 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [showToast]
  );

  const addListing = useCallback(
    (
      input: Omit<
        MarketplaceListing,
        'id' | 'sellerId' | 'sellerName' | 'sellerDepartment' | 'status' | 'createdAt'
      >
    ) => {
      if (!currentUser) return;
      const item: MarketplaceListing = {
        ...input,
        id: sanitizeDocId('mkt'),
        sellerId: currentUser.id,
        sellerName: currentUser.name,
        sellerDepartment: currentUser.department,
        status: 'Available',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      fsSaveDoc('marketplace', item)
        .then(() => {
          setDb((prev) => ({ ...prev, marketplace: [item, ...prev.marketplace] }));
          showToast('Listing posted');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const updateListingStatus = useCallback(
    (id: string, status: MarketplaceListing['status']) => {
      fsUpdateDoc('marketplace', id, { status })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            marketplace: prev.marketplace.map((m) => (m.id === id ? { ...m, status } : m)),
          }));
          showToast(`Listing marked as ${status}`, 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [showToast]
  );

  const reportListing = useCallback(
    (id: string) => {
      fsUpdateDoc('marketplace', id, { reported: true })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            marketplace: prev.marketplace.map((m) => (m.id === id ? { ...m, reported: true } : m)),
          }));
          showToast('Listing flagged for admin review', 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [showToast]
  );

  const deleteListing = useCallback(
    (id: string) => {
      fsDeleteDoc('marketplace', id)
        .then(() => {
          setDb((prev) => ({ ...prev, marketplace: prev.marketplace.filter((m) => m.id !== id) }));
          showToast('Listing removed', 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [showToast]
  );

  const addLostFound = useCallback(
    (
      input: Omit<LostFoundItem, 'id' | 'reporterId' | 'reporterName' | 'status' | 'createdAt'>
    ) => {
      if (!currentUser) return;
      const item: LostFoundItem = {
        ...input,
        id: sanitizeDocId('lf'),
        reporterId: currentUser.id,
        reporterName: currentUser.name,
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      fsSaveDoc('lostFound', item)
        .then(() => {
          setDb((prev) => ({ ...prev, lostFound: [item, ...prev.lostFound] }));
          showToast(`${item.type} report posted`);
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const toggleLostFoundStatus = useCallback(
    (id: string) => {
      const target = db.lostFound.find((l) => l.id === id);
      if (!target) return;
      const nextStatus = target.status === 'Open' ? 'Resolved' : 'Open';
      fsUpdateDoc('lostFound', id, { status: nextStatus })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            lostFound: prev.lostFound.map((l) =>
              l.id === id ? { ...l, status: nextStatus } : l
            ),
          }));
          showToast(`Marked as ${nextStatus}`, 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [db.lostFound, showToast]
  );

  const deleteLostFound = useCallback(
    (id: string) => {
      fsDeleteDoc('lostFound', id)
        .then(() => {
          setDb((prev) => ({ ...prev, lostFound: prev.lostFound.filter((l) => l.id !== id) }));
          showToast('Report removed', 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [showToast]
  );

  const addEvent = useCallback(
    (input: Omit<CampusEvent, 'id' | 'rsvpUserIds' | 'status'>) => {
      if (!currentUser) return;
      const item: CampusEvent = {
        ...input,
        id: sanitizeDocId('evt'),
        rsvpUserIds: [],
        status: currentUser.role === 'admin' ? 'Upcoming' : 'Pending Approval',
      };
      fsSaveDoc('events', item)
        .then(() => {
          setDb((prev) => ({ ...prev, events: [item, ...prev.events] }));
          showToast(
            item.status === 'Upcoming'
              ? 'Event published'
              : 'Event submitted for admin approval'
          );
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const approveEvent = useCallback(
    (id: string) => {
      if (currentUser?.role !== 'admin') return;
      fsUpdateDoc('events', id, { status: 'Upcoming' })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            events: prev.events.map((e) => (e.id === id ? { ...e, status: 'Upcoming' } : e)),
          }));
          appendAudit('Admin Action', `Approved event ${id}`, '/admin/community');
          showToast('Event approved');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, appendAudit, showToast]
  );

  const toggleEventRsvp = useCallback(
    (id: string) => {
      if (!currentUser) return;
      const ev = db.events.find((e) => e.id === id);
      if (!ev) return;
      const exists = ev.rsvpUserIds.includes(currentUser.id);
      const nextIds = exists
        ? ev.rsvpUserIds.filter((uid) => uid !== currentUser.id)
        : [...ev.rsvpUserIds, currentUser.id];
      fsUpdateDoc('events', id, { rsvpUserIds: nextIds })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            events: prev.events.map((e) => (e.id === id ? { ...e, rsvpUserIds: nextIds } : e)),
          }));
          showToast(!exists ? 'Seat reserved' : 'RSVP cancelled', !exists ? 'success' : 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.events, showToast]
  );

  const deleteEvent = useCallback(
    (id: string) => {
      fsDeleteDoc('events', id)
        .then(() => {
          setDb((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
          showToast('Event removed', 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [showToast]
  );

  const toggleSocietyMembership = useCallback(
    (id: string) => {
      if (!currentUser) return;
      const soc = db.societies.find((s) => s.id === id);
      if (!soc) return;
      const exists = soc.memberIds.includes(currentUser.id);
      const nextIds = exists
        ? soc.memberIds.filter((uid) => uid !== currentUser.id)
        : [...soc.memberIds, currentUser.id];
      fsUpdateDoc('societies', id, { memberIds: nextIds })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            societies: prev.societies.map((s) => (s.id === id ? { ...s, memberIds: nextIds } : s)),
          }));
          showToast(!exists ? 'Joined society' : 'Left society', !exists ? 'success' : 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.societies, showToast]
  );

  const addTeammatePost = useCallback(
    (
      input: Omit<
        TeammatePost,
        'id' | 'authorId' | 'authorName' | 'department' | 'status' | 'applicantIds' | 'createdAt'
      >
    ) => {
      if (!currentUser) return;
      const item: TeammatePost = {
        ...input,
        id: sanitizeDocId('tm'),
        authorId: currentUser.id,
        authorName: currentUser.name,
        department: currentUser.department,
        status: 'Recruiting',
        applicantIds: [],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      fsSaveDoc('teammates', item)
        .then(() => {
          setDb((prev) => ({ ...prev, teammates: [item, ...prev.teammates] }));
          showToast('Project request posted');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const toggleTeammateInterest = useCallback(
    (id: string) => {
      if (!currentUser) return;
      const post = db.teammates.find((p) => p.id === id);
      if (!post) return;
      const exists = post.applicantIds.includes(currentUser.id);
      const nextIds = exists
        ? post.applicantIds.filter((uid) => uid !== currentUser.id)
        : [...post.applicantIds, currentUser.id];
      fsUpdateDoc('teammates', id, { applicantIds: nextIds })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            teammates: prev.teammates.map((p) =>
              p.id === id ? { ...p, applicantIds: nextIds } : p
            ),
          }));
          showToast(!exists ? 'Request sent' : 'Request withdrawn', !exists ? 'success' : 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.teammates, showToast]
  );

  const deleteTeammatePost = useCallback(
    (id: string) => {
      fsDeleteDoc('teammates', id)
        .then(() => {
          setDb((prev) => ({ ...prev, teammates: prev.teammates.filter((p) => p.id !== id) }));
          showToast('Project post removed', 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [showToast]
  );

  const sendMessage = useCallback(
    (threadId: string, body: string) => {
      if (!currentUser || !body.trim()) return;
      const target = db.conversations.find((t) => t.id === threadId);
      if (!target) return;
      const nextMsg = {
        id: sanitizeDocId('msg'),
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        body: body.trim(),
        sentAt: new Date().toISOString(),
      };
      const nextMessages = [...target.messages, nextMsg];
      const nextUnread = target.participantIds.filter((pid) => pid !== currentUser.id);
      const now = nextMsg.sentAt;
      fsUpdateDoc('conversations', threadId, {
        messages: nextMessages,
        unreadFor: nextUnread,
        updatedAt: now,
      })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            conversations: prev.conversations.map((t) =>
              t.id === threadId
                ? { ...t, messages: nextMessages, unreadFor: nextUnread, updatedAt: now }
                : t
            ),
          }));
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.conversations, showToast]
  );

  const startConversation = useCallback(
    (recipientId: string, subject: string, courseCode: string, body: string): string | null => {
      if (!currentUser) return null;
      const recipient = db.users.find((u) => u.id === recipientId);
      if (!recipient) return null;
      const threadId = sanitizeDocId('conv');
      const now = new Date().toISOString();
      const newThread: ConversationThread = {
        id: threadId,
        subject: subject.trim(),
        courseCode: courseCode.trim() || undefined,
        participantIds: [currentUser.id, recipient.id],
        participantNames: { [currentUser.id]: currentUser.name, [recipient.id]: recipient.name },
        participantRoles: { [currentUser.id]: currentUser.role, [recipient.id]: recipient.role },
        unreadFor: [recipient.id],
        updatedAt: now,
        messages: [
          {
            id: sanitizeDocId('msg'),
            senderId: currentUser.id,
            senderName: currentUser.name,
            senderRole: currentUser.role,
            body: body.trim(),
            sentAt: now,
          },
        ],
      };
      fsSaveDoc('conversations', newThread)
        .then(() => {
          setDb((prev) => ({ ...prev, conversations: [newThread, ...prev.conversations] }));
          showToast(`Message sent to ${recipient.name}`);
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
      return threadId;
    },
    [currentUser, db.users, showToast]
  );

  const markThreadRead = useCallback(
    (threadId: string) => {
      if (!currentUser) return;
      const target = db.conversations.find((t) => t.id === threadId);
      if (!target || !target.unreadFor.includes(currentUser.id)) return;
      const nextUnread = target.unreadFor.filter((uid) => uid !== currentUser.id);
      fsUpdateDoc('conversations', threadId, { unreadFor: nextUnread }).catch(() => {});
      setDb((prev) => ({
        ...prev,
        conversations: prev.conversations.map((t) =>
          t.id === threadId ? { ...t, unreadFor: nextUnread } : t
        ),
      }));
    },
    [currentUser, db.conversations]
  );

  const addComplaint = useCallback(
    (
      input: Omit<
        ComplaintItem,
        'id' | 'submittedById' | 'submittedByName' | 'status' | 'createdAt' | 'updatedAt'
      >
    ) => {
      if (!currentUser) return;
      const today = new Date().toISOString().slice(0, 10);
      const item: ComplaintItem = {
        ...input,
        id: sanitizeDocId('cmp'),
        submittedById: currentUser.id,
        submittedByName: input.anonymous ? 'Anonymous Member' : currentUser.name,
        status: 'Submitted',
        createdAt: today,
        updatedAt: today,
      };
      fsSaveDoc('complaints', item)
        .then(() => {
          setDb((prev) => ({ ...prev, complaints: [item, ...prev.complaints] }));
          showToast('Feedback ticket submitted');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const updateComplaint = useCallback(
    (id: string, status: ComplaintItem['status'], adminNote?: string) => {
      const today = new Date().toISOString().slice(0, 10);
      fsUpdateDoc('complaints', id, {
        status,
        ...(adminNote !== undefined ? { adminNote } : {}),
        updatedAt: today,
      })
        .then(() => {
          setDb((prev) => ({
            ...prev,
            complaints: prev.complaints.map((c) =>
              c.id === id ? { ...c, status, adminNote: adminNote ?? c.adminNote, updatedAt: today } : c
            ),
          }));
          appendAudit('Admin Action', `Updated ticket ${id} to ${status}`, '/complaints');
          showToast(`Status updated to ${status}`);
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [appendAudit, showToast]
  );

  const deleteComplaint = useCallback(
    (id: string) => {
      fsDeleteDoc('complaints', id)
        .then(() => {
          setDb((prev) => ({ ...prev, complaints: prev.complaints.filter((c) => c.id !== id) }));
          showToast('Ticket removed', 'info');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (
      updates: Partial<
        Pick<
          UserProfile,
          'name' | 'department' | 'yearOrTitle' | 'bio' | 'skills' | 'officeHours' | 'phone'
        >
      >
    ) => {
      if (!currentUser) return;
      fsUpdateUserProfile(currentUser, updates)
        .then(() => {
          const nextUser = { ...currentUser, ...updates };
          setCurrentUser(nextUser);
          setDb((prev) => ({
            ...prev,
            users: prev.users.map((u) => (u.id === currentUser.id ? nextUser : u)),
          }));
          showToast('Profile saved');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, showToast]
  );

  const toggleUserStatus = useCallback(
    (userId: string) => {
      if (currentUser?.role !== 'admin') return;
      const target = db.users.find((u) => u.id === userId);
      if (!target) return;
      const nextStatus = target.accountStatus === 'active' ? 'suspended' : 'active';
      fsToggleUserStatus(target, nextStatus)
        .then(() => {
          setDb((prev) => ({
            ...prev,
            users: prev.users.map((u) =>
              u.id === userId ? { ...u, accountStatus: nextStatus } : u
            ),
          }));
          appendAudit('Role Change', `Set ${target.name} status to ${nextStatus}`, '/dashboard/admin');
          showToast(`Account marked ${nextStatus}`);
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.users, appendAudit, showToast]
  );

  const updateUserRoleByAdmin = useCallback(
    (userId: string, role: UserRole) => {
      if (currentUser?.role !== 'admin') return;
      const target = db.users.find((u) => u.id === userId);
      if (!target) return;
      fsUpdateUserRole(target, role)
        .then(() => {
          setDb((prev) => ({
            ...prev,
            users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
          }));
          appendAudit('Role Change', `Changed role of ${target.name} to ${role}`, '/dashboard/admin');
          showToast(`Updated ${target.name} to ${role}`);
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, db.users, appendAudit, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    const unread = db.notifications.filter((n) => !n.read);
    unread.forEach((n) => {
      fsUpdateDoc('notifications', n.id, { read: true }).catch(() => {});
    });
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [db.notifications]);

  const markNotificationRead = useCallback((id: string) => {
    fsUpdateDoc('notifications', id, { read: true }).catch(() => {});
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const currentSettings: AppSettings = useMemo(() => {
    if (!currentUser) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(db.settingsByUser[currentUser.id] ?? {}) };
  }, [currentUser, db.settingsByUser]);

  const updateSettings = useCallback(
    (updates: Partial<AppSettings>) => {
      if (!currentUser) return;
      const next = { ...currentSettings, ...updates };
      fsSaveSettings(currentUser.id, next)
        .then(() => {
          setDb((prev) => ({
            ...prev,
            settingsByUser: { ...prev.settingsByUser, [currentUser.id]: next },
          }));
          showToast('Settings saved');
        })
        .catch((err) => showToast(readableErrorMessage(err), 'error'));
    },
    [currentUser, currentSettings, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        db,
        currentUser,
        route,
        selectedCourseId,
        selectedLabId,
        isHydrating,
        isSigningIn,
        dataError,
        globalSearch,
        setGlobalSearch,
        navigate,
        openCourse,
        openLab,
        setSelectedCourseId,
        setSelectedLabId,
        signInWithGoogle,
        logout,
        refreshData,
        initializeCourses,
        addTeacherEmail,
        removeTeacherEmail,
        toast,
        showToast,
        clearToast,
        configureCourse,
        toggleEnrollment,
        updateLabConfig,
        addLabTask,
        saveAttendanceBatch,
        createAssignment,
        submitAssignment,
        gradeSubmission,
        createQuiz,
        saveGradeEntry,
        toggleGradePublished,
        addCourseDiscussion,
        addAnnouncement,
        deleteAnnouncement,
        togglePinAnnouncement,
        addResource,
        incrementDownload,
        deleteResource,
        addListing,
        updateListingStatus,
        reportListing,
        deleteListing,
        addLostFound,
        toggleLostFoundStatus,
        deleteLostFound,
        addEvent,
        approveEvent,
        toggleEventRsvp,
        deleteEvent,
        toggleSocietyMembership,
        addTeammatePost,
        toggleTeammateInterest,
        deleteTeammatePost,
        sendMessage,
        startConversation,
        markThreadRead,
        addComplaint,
        updateComplaint,
        deleteComplaint,
        updateProfile,
        toggleUserStatus,
        updateUserRoleByAdmin,
        markAllNotificationsRead,
        markNotificationRead,
        updateSettings,
        currentSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
