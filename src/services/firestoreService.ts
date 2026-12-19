import type { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase/config';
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
  DepartmentRecord,
  GradeRecord,
  LabRecord,
  LostFoundItem,
  MarketplaceListing,
  NotificationItem,
  PreApprovedTeacher,
  QuizRecord,
  SemesterRecord,
  Society,
  SubmissionRecord,
  TeammatePost,
  UserProfile,
  UserRole,
} from '../types';
import { DEFAULT_SETTINGS } from '../data/seedData';

export function createEmptyDatabase(): AppDatabase {
  return {
    users: [],
    teacherEmails: [],
    departments: [],
    semesters: [],
    courses: [],
    labs: [],
    attendance: [],
    assignments: [],
    submissions: [],
    quizzes: [],
    grades: [],
    courseDiscussions: [],
    auditLogs: [],
    announcements: [],
    resources: [],
    marketplace: [],
    lostFound: [],
    events: [],
    societies: [],
    teammates: [],
    conversations: [],
    complaints: [],
    activities: [],
    notifications: [],
    settingsByUser: {},
  };
}

export const CS_COURSE_SHELLS: Array<{
  id: string;
  orderNumber: string;
  title: string;
  labId: string;
  labTitle: string;
  description: string;
  labOverview: string;
}> = [
  {
    id: 'course_os',
    orderNumber: '01',
    title: 'Operating Systems',
    labId: 'lab_os',
    labTitle: 'OS Lab',
    description:
      'Configurable course shell for process management, concurrency, scheduling, memory management, and file systems. Official course code, credit hours, instructor, and syllabus are configured by Administration.',
    labOverview:
      'Separate laboratory module for Operating Systems practical tasks, manuals, lab attendance, submissions, and lab marks.',
  },
  {
    id: 'course_ca',
    orderNumber: '02',
    title: 'Computer Architecture',
    labId: 'lab_ca',
    labTitle: 'Computer Architecture Lab',
    description:
      'Configurable course shell for instruction set architecture, processor datapaths, pipelining, cache hierarchy, and performance analysis.',
    labOverview:
      'Separate laboratory module for Computer Architecture exercises, manuals, lab attendance, submissions, and evaluations.',
  },
  {
    id: 'course_mad',
    orderNumber: '03',
    title: 'Mobile Application Development',
    labId: 'lab_mad',
    labTitle: 'Mobile App Development Lab',
    description:
      'Configurable course shell for mobile interface architecture, state management, device capabilities, networking, and deployment practices.',
    labOverview:
      'Separate laboratory module for hands-on mobile app builds, task instructions, submissions, and instructor feedback.',
  },
  {
    id: 'course_web',
    orderNumber: '04',
    title: 'Web Technologies',
    labId: 'lab_web',
    labTitle: 'Web Technologies Lab',
    description:
      'Configurable course shell for modern web standards, frontend architecture, backend APIs, authentication, databases, and web security.',
    labOverview:
      'Separate laboratory module for Web Technologies practical sessions, source submissions, and lab assessments.',
  },
  {
    id: 'course_psy',
    orderNumber: '05',
    title: 'Psychology',
    labId: 'lab_psy',
    labTitle: 'Practical Activities / Lab',
    description:
      'Configurable course shell for foundational psychological concepts, cognition, human behavior, research ethics, and applied analysis.',
    labOverview:
      'Optional practical activities and seminar lab workspace for observations, exercises, and guided reflections where applicable.',
  },
  {
    id: 'course_hci',
    orderNumber: '06',
    title: 'Human Computer Interaction (HCI) & Computer Graphics',
    labId: 'lab_hci',
    labTitle: 'HCI and Graphics Lab',
    description:
      'Configurable course shell for usability engineering, interaction design, prototyping, 2D/3D rendering pipelines, and visual computing.',
    labOverview:
      'Separate laboratory module for usability studies, graphics rendering tasks, lab manuals, submissions, and practical marks.',
  },
];

function stripUndefined<T extends object>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export function sanitizeDocId(prefix: string, raw?: string): string {
  const base = (raw || `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`)
    .replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${prefix}_${base}`.slice(0, 120);
}

function toPublicProfile(profile: UserProfile) {
  return {
    id: profile.id,
    name: profile.name,
    role: profile.role,
    department: profile.department,
    identifier: profile.identifier,
    yearOrTitle: profile.yearOrTitle,
    accountStatus: profile.accountStatus,
    updatedAt: new Date().toISOString(),
  };
}

export async function ensureUserProfile(firebaseUser: FirebaseUser): Promise<UserProfile> {
  const uid = firebaseUser.uid;
  const email = (firebaseUser.email || '').trim().toLowerCase();
  const userRef = doc(db, 'users', uid);
  const publicRef = doc(db, 'users_public', uid);
  const isBootstrapped =
    email === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() && firebaseUser.emailVerified;

  // Check Admin-managed pre-approved teacher email allowlist
  let teacherAllowEntry: PreApprovedTeacher | null = null;
  if (!isBootstrapped && email && firebaseUser.emailVerified) {
    try {
      const tSnap = await getDoc(doc(db, 'teacherEmails', email));
      if (tSnap.exists()) {
        teacherAllowEntry = tSnap.data() as PreApprovedTeacher;
      }
    } catch {
      // Non-teacher or rules denied means email is not pre-approved
      teacherAllowEntry = null;
    }
  }

  let existing: UserProfile | null = null;
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      existing = snap.data() as UserProfile;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }

  if (existing) {
    if (isBootstrapped && existing.role !== 'admin') {
      try {
        await updateDoc(userRef, { role: 'admin', updatedAt: new Date().toISOString() });
        await setDoc(publicRef, toPublicProfile({ ...existing, role: 'admin' }), { merge: true });
        await setDoc(doc(db, 'admins', uid), {
          uid,
          email,
          grantedAt: new Date().toISOString(),
        });
        return { ...existing, role: 'admin' };
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    }
    if (teacherAllowEntry && existing.role === 'student') {
      const nextDept = teacherAllowEntry.department || existing.department;
      const upgraded: UserProfile = {
        ...existing,
        role: 'teacher',
        department: nextDept,
        yearOrTitle: existing.yearOrTitle.startsWith('Student')
          ? `Teacher · ${nextDept}`
          : existing.yearOrTitle,
      };
      try {
        await updateDoc(userRef, {
          role: 'teacher',
          department: upgraded.department,
          yearOrTitle: upgraded.yearOrTitle,
          updatedAt: new Date().toISOString(),
        });
        await setDoc(publicRef, toPublicProfile(upgraded), { merge: true });
        return upgraded;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    }
    return existing;
  }

  const assignedRole: UserRole = isBootstrapped
    ? 'admin'
    : teacherAllowEntry
      ? 'teacher'
      : 'student';

  const displayName =
    (teacherAllowEntry?.name && teacherAllowEntry.name.trim()) ||
    (firebaseUser.displayName && firebaseUser.displayName.trim()) ||
    email.split('@')[0] ||
    'Campus Member';

  const dept =
    assignedRole === 'admin'
      ? 'Office of Academic Operations'
      : teacherAllowEntry?.department?.trim() || 'Computer Science';

  const profile: UserProfile = {
    id: uid,
    name: displayName.slice(0, 120),
    email,
    role: assignedRole,
    department: dept,
    identifier:
      assignedRole === 'admin'
        ? 'ADM-001'
        : assignedRole === 'teacher'
          ? `FAC-${uid.slice(0, 6).toUpperCase()}`
          : `STU-${uid.slice(0, 6).toUpperCase()}`,
    yearOrTitle:
      assignedRole === 'admin'
        ? 'University Administrator'
        : assignedRole === 'teacher'
          ? `Teacher · ${dept}`
          : `Student · ${dept}`,
    bio:
      assignedRole === 'admin'
        ? 'Administrator managing users, academic setup, and campus operations.'
        : assignedRole === 'teacher'
          ? 'Faculty account on UNI SPHERE.'
          : 'Student account on UNI SPHERE.',
    skills: [],
    accountStatus: 'active',
    joinedAt: new Date().toISOString().slice(0, 10),
  };

  try {
    await setDoc(userRef, {
      ...profile,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(publicRef, toPublicProfile(profile));
    if (isBootstrapped) {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email,
        grantedAt: new Date().toISOString(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${uid}`);
  }

  return profile;
}

async function safeGetList<T>(
  path: string,
  refQuery: ReturnType<typeof query>
): Promise<T[]> {
  try {
    const snap = await getDocs(refQuery);
    return snap.docs.map((d) => d.data() as T);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function loadPortalDatabase(user: UserProfile): Promise<AppDatabase> {
  const isAdmin = user.role === 'admin';
  const isStaff = user.role === 'admin' || user.role === 'teacher';

  const [
    usersPublic,
    adminUsers,
    teacherEmails,
    departments,
    semesters,
    courses,
    labs,
    attendance,
    assignments,
    submissions,
    quizzes,
    grades,
    courseDiscussions,
    announcements,
    resources,
    marketplace,
    lostFound,
    events,
    societies,
    teammates,
    conversations,
    complaints,
    auditLogs,
    notifications,
    userSettingsSnap,
  ] = await Promise.all([
    safeGetList<Partial<UserProfile>>(
      'users_public',
      query(collection(db, 'users_public'), limit(150))
    ),
    isAdmin
      ? safeGetList<UserProfile>('users', query(collection(db, 'users'), limit(150)))
      : Promise.resolve([]),
    isAdmin
      ? safeGetList<PreApprovedTeacher>(
          'teacherEmails',
          query(collection(db, 'teacherEmails'), limit(150))
        )
      : Promise.resolve([]),
    safeGetList<DepartmentRecord>(
      'departments',
      query(collection(db, 'departments'), limit(50))
    ),
    safeGetList<SemesterRecord>(
      'semesters',
      query(collection(db, 'semesters'), limit(20))
    ),
    safeGetList<CourseRecord>(
      'courses',
      query(collection(db, 'courses'), limit(50))
    ),
    safeGetList<LabRecord>('labs', query(collection(db, 'labs'), limit(50))),
    safeGetList<AttendanceRecord>(
      'attendance',
      isStaff
        ? query(collection(db, 'attendance'), limit(200))
        : query(
            collection(db, 'attendance'),
            where('studentId', '==', user.id),
            limit(150)
          )
    ),
    safeGetList<AssignmentRecord>(
      'assignments',
      query(collection(db, 'assignments'), limit(100))
    ),
    safeGetList<SubmissionRecord>(
      'submissions',
      isStaff
        ? query(collection(db, 'submissions'), limit(150))
        : query(
            collection(db, 'submissions'),
            where('studentId', '==', user.id),
            limit(100)
          )
    ),
    safeGetList<QuizRecord>('quizzes', query(collection(db, 'quizzes'), limit(100))),
    safeGetList<GradeRecord>(
      'grades',
      isStaff
        ? query(collection(db, 'grades'), limit(200))
        : query(
            collection(db, 'grades'),
            where('studentId', '==', user.id),
            where('published', '==', true),
            limit(150)
          )
    ),
    safeGetList<CourseDiscussionPost>(
      'courseDiscussions',
      query(collection(db, 'courseDiscussions'), limit(120))
    ),
    safeGetList<Announcement>(
      'announcements',
      query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(80))
    ),
    safeGetList<AcademicResource>(
      'resources',
      query(collection(db, 'resources'), limit(100))
    ),
    safeGetList<MarketplaceListing>(
      'marketplace',
      query(collection(db, 'marketplace'), limit(100))
    ),
    safeGetList<LostFoundItem>(
      'lostFound',
      query(collection(db, 'lostFound'), limit(100))
    ),
    safeGetList<CampusEvent>('events', query(collection(db, 'events'), limit(80))),
    safeGetList<Society>('societies', query(collection(db, 'societies'), limit(60))),
    safeGetList<TeammatePost>(
      'teammates',
      query(collection(db, 'teammates'), limit(80))
    ),
    safeGetList<ConversationThread>(
      'conversations',
      isAdmin
        ? query(collection(db, 'conversations'), limit(60))
        : query(
            collection(db, 'conversations'),
            where('participantIds', 'array-contains', user.id),
            limit(60)
          )
    ),
    safeGetList<ComplaintItem>(
      'complaints',
      isAdmin
        ? query(collection(db, 'complaints'), limit(100))
        : query(
            collection(db, 'complaints'),
            where('submittedById', '==', user.id),
            limit(60)
          )
    ),
    isAdmin
      ? safeGetList<AuditLogEntry>(
          'auditLogs',
          query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(100))
        )
      : Promise.resolve([]),
    safeGetList<NotificationItem>(
      'notifications',
      isAdmin
        ? query(collection(db, 'notifications'), limit(80))
        : query(
            collection(db, 'notifications'),
            where('userId', '==', user.id),
            limit(60)
          )
    ),
    getDoc(doc(db, 'settings', user.id)).catch(() => null),
  ]);

  // Merge user directory cleanly without leaking private PII to non-admins
  const mergedUsersMap = new Map<string, UserProfile>();
  if (isAdmin && adminUsers.length > 0) {
    adminUsers.forEach((u) => mergedUsersMap.set(u.id, u));
  } else {
    usersPublic.forEach((pub) => {
      if (!pub.id) return;
      mergedUsersMap.set(pub.id, {
        id: pub.id,
        name: pub.name || 'Campus Member',
        email: pub.id === user.id ? user.email : '',
        role: pub.role || 'student',
        department: pub.department || 'Computer Science',
        identifier: pub.identifier || '',
        yearOrTitle: pub.yearOrTitle || '',
        bio: '',
        skills: [],
        accountStatus: pub.accountStatus || 'active',
        joinedAt: '',
      });
    });
  }
  mergedUsersMap.set(user.id, user);

  const settingsData =
    userSettingsSnap && userSettingsSnap.exists()
      ? ({ ...DEFAULT_SETTINGS, ...(userSettingsSnap.data() as Partial<AppSettings>) })
      : DEFAULT_SETTINGS;

  // Sort courses deterministically by orderNumber
  courses.sort((a, b) => a.orderNumber.localeCompare(b.orderNumber));
  conversations.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  complaints.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    users: Array.from(mergedUsersMap.values()),
    teacherEmails,
    departments,
    semesters,
    courses,
    labs,
    attendance,
    assignments,
    submissions,
    quizzes,
    grades,
    courseDiscussions,
    auditLogs,
    announcements,
    resources,
    marketplace,
    lostFound,
    events,
    societies,
    teammates,
    conversations,
    complaints,
    activities: [],
    notifications,
    settingsByUser: {
      [user.id]: settingsData,
    },
  };
}

// Explicit one-click Admin initialization of the 6 unfabricated CS courses & linked labs
export async function initializeSixCsCourses(actor: UserProfile): Promise<{
  department: DepartmentRecord;
  semester: SemesterRecord;
  courses: CourseRecord[];
  labs: LabRecord[];
  societies: Society[];
}> {
  const batch = writeBatch(db);
  const now = new Date().toISOString();

  const department: DepartmentRecord = {
    id: 'dept_cs',
    name: 'Computer Science',
    code: 'CS',
    description:
      'Primary configured department housing the six core course shells and linked laboratory modules.',
  };

  const semester: SemesterRecord = {
    id: 'sem_active',
    name: 'Current Academic Term (Configurable)',
    status: 'Active',
  };

  batch.set(doc(db, 'departments', department.id), department, { merge: true });
  batch.set(doc(db, 'semesters', semester.id), semester, { merge: true });

  const courses: CourseRecord[] = [];
  const labs: LabRecord[] = [];

  CS_COURSE_SHELLS.forEach((shell) => {
    const course: CourseRecord = {
      id: shell.id,
      orderNumber: shell.orderNumber,
      title: shell.title,
      code: null,
      creditHours: null,
      departmentId: department.id,
      semesterId: semester.id,
      description: shell.description,
      instructorId: null,
      instructorName: null,
      syllabusSummary: '',
      scheduleNote: 'Not yet configured',
      hasLab: true,
      labId: shell.labId,
      gradingScheme: {
        configured: false,
        separateLabMarks: true,
      },
      enrolledStudentIds: [],
      status: 'Pending Configuration',
    };
    const lab: LabRecord = {
      id: shell.labId,
      courseId: shell.id,
      title: shell.labTitle,
      overview: shell.labOverview,
      instructorId: null,
      instructorName: null,
      schedule: 'Not yet configured',
      room: 'Not yet assigned',
      instructions:
        'Lab instructions and manuals will appear once uploaded by the assigned instructor.',
      tasks: [],
    };
    courses.push(course);
    labs.push(lab);
    batch.set(doc(db, 'courses', course.id), { ...course, updatedAt: now }, { merge: true });
    batch.set(doc(db, 'labs', lab.id), { ...lab, updatedAt: now }, { merge: true });
  });

  const societies: Society[] = [
    {
      id: 'soc_opensource',
      name: 'Open Source & Systems Collective',
      category: 'Technology',
      description: 'Student-led technical community hosting workshops and project sprints.',
      leadName: actor.name,
      facultyAdvisor: 'Configurable by Admin',
      meetingSchedule: 'To be scheduled',
      location: 'Campus Lab',
      memberIds: [],
      pendingRequestIds: [],
      baseMemberCount: 0,
      nextActivity: 'Semester Welcome Session',
    },
    {
      id: 'soc_hci',
      name: 'HCI & Design Research Circle',
      category: 'Academic',
      description: 'Peer group focused on usability, accessibility, and interactive design.',
      leadName: actor.name,
      facultyAdvisor: 'Configurable by Admin',
      meetingSchedule: 'To be scheduled',
      location: 'Design Studio',
      memberIds: [],
      pendingRequestIds: [],
      baseMemberCount: 0,
      nextActivity: 'UX Critique Meetup',
    },
  ];
  societies.forEach((soc) => {
    batch.set(doc(db, 'societies', soc.id), soc, { merge: true });
  });

  const auditId = sanitizeDocId('aud');
  batch.set(doc(db, 'auditLogs', auditId), {
    id: auditId,
    actionType: 'Course Config',
    actorName: actor.name,
    actorRole: actor.role,
    summary:
      'Initialized 6 configurable Computer Science course shells and linked laboratory modules.',
    targetPath: '/admin/academic',
    createdAt: now,
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'courses/initialize');
  }

  return { department, semester, courses, labs, societies };
}

export async function fsSaveDoc<T extends { id: string }>(
  colName: string,
  data: T,
  operation: OperationType = OperationType.CREATE
): Promise<void> {
  const path = `${colName}/${data.id}`;
  try {
    await setDoc(doc(db, colName, data.id), stripUndefined(data));
  } catch (err) {
    handleFirestoreError(err, operation, path);
  }
}

export async function fsUpdateDoc(
  colName: string,
  id: string,
  updates: Record<string, unknown>
): Promise<void> {
  const path = `${colName}/${id}`;
  try {
    await updateDoc(doc(db, colName, id), stripUndefined(updates));
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fsDeleteDoc(colName: string, id: string): Promise<void> {
  const path = `${colName}/${id}`;
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fsSaveAttendanceBatch(
  records: AttendanceRecord[]
): Promise<void> {
  const batch = writeBatch(db);
  records.forEach((rec) => {
    batch.set(doc(db, 'attendance', rec.id), stripUndefined(rec));
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'attendance');
  }
}

export async function fsUpdateUserRole(
  targetUser: UserProfile,
  nextRole: UserRole
): Promise<void> {
  const now = new Date().toISOString();
  const batch = writeBatch(db);
  batch.update(doc(db, 'users', targetUser.id), { role: nextRole, updatedAt: now });
  batch.set(
    doc(db, 'users_public', targetUser.id),
    toPublicProfile({ ...targetUser, role: nextRole }),
    { merge: true }
  );
  if (nextRole === 'admin') {
    batch.set(doc(db, 'admins', targetUser.id), {
      uid: targetUser.id,
      email: targetUser.email,
      grantedAt: now,
    });
  } else {
    batch.delete(doc(db, 'admins', targetUser.id));
  }
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUser.id}`);
  }
}

export async function fsUpdateUserProfile(
  targetUser: UserProfile,
  updates: Partial<
    Pick<
      UserProfile,
      'name' | 'department' | 'yearOrTitle' | 'bio' | 'skills' | 'officeHours' | 'phone'
    >
  >
): Promise<void> {
  const now = new Date().toISOString();
  const batch = writeBatch(db);
  batch.update(doc(db, 'users', targetUser.id), {
    ...stripUndefined(updates),
    updatedAt: now,
  });
  const publicUpdates: Record<string, unknown> = { updatedAt: now };
  if (updates.name !== undefined) publicUpdates.name = updates.name;
  if (updates.department !== undefined) publicUpdates.department = updates.department;
  if (updates.yearOrTitle !== undefined) publicUpdates.yearOrTitle = updates.yearOrTitle;
  batch.update(doc(db, 'users_public', targetUser.id), publicUpdates);
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUser.id}`);
  }
}

export async function fsToggleUserStatus(
  targetUser: UserProfile,
  nextStatus: 'active' | 'suspended'
): Promise<void> {
  const now = new Date().toISOString();
  const batch = writeBatch(db);
  batch.update(doc(db, 'users', targetUser.id), {
    accountStatus: nextStatus,
    updatedAt: now,
  });
  batch.update(doc(db, 'users_public', targetUser.id), {
    accountStatus: nextStatus,
    updatedAt: now,
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUser.id}`);
  }
}

export async function fsSaveSettings(
  userId: string,
  settings: AppSettings
): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', userId), stripUndefined(settings), { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `settings/${userId}`);
  }
}

export async function fsAddTeacherEmail(entry: PreApprovedTeacher): Promise<void> {
  const emailKey = entry.email.trim().toLowerCase();
  try {
    await setDoc(doc(db, 'teacherEmails', emailKey), {
      ...stripUndefined(entry),
      id: emailKey,
      email: emailKey,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `teacherEmails/${emailKey}`);
  }
}

export async function fsRemoveTeacherEmail(emailId: string): Promise<void> {
  const key = emailId.trim().toLowerCase();
  try {
    await deleteDoc(doc(db, 'teacherEmails', key));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `teacherEmails/${key}`);
  }
}
