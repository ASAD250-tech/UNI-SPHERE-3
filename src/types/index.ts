export type UserRole = 'student' | 'teacher' | 'admin';

export type RoutePath =
  | '/'
  | '/login'
  | '/register'
  | '/dashboard/student'
  | '/dashboard/teacher'
  | '/dashboard/admin'
  | '/courses'
  | '/labs'
  | '/attendance'
  | '/grades'
  | '/assignments'
  | '/quizzes'
  | '/resources'
  | '/timetable'
  | '/societies'
  | '/events'
  | '/teammates'
  | '/marketplace'
  | '/lost-and-found'
  | '/announcements'
  | '/complaints'
  | '/messages'
  | '/notifications'
  | '/reports'
  | '/students'
  | '/submissions'
  | '/admin/academic'
  | '/admin/community'
  | '/admin/audit'
  | '/profile'
  | '/settings';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  identifier: string;
  yearOrTitle: string;
  bio: string;
  skills: string[];
  officeHours?: string;
  phone?: string;
  accountStatus: 'active' | 'suspended';
  joinedAt: string;
}

export interface DepartmentRecord {
  id: string;
  name: string;
  code: string;
  description: string;
}

export interface SemesterRecord {
  id: string;
  name: string;
  status: 'Active' | 'Upcoming' | 'Archived';
  startDate?: string;
  endDate?: string;
}

export interface GradingScheme {
  configured: boolean;
  assignmentsWeight?: number;
  quizzesWeight?: number;
  midtermWeight?: number;
  finalWeight?: number;
  labWeight?: number;
  separateLabMarks: boolean;
}

export interface CourseRecord {
  id: string;
  orderNumber: string; // e.g. '01' .. '06'
  title: string;
  code: string | null; // Unconfigured until set by Administrator
  creditHours: number | null; // Unconfigured until set by Administrator
  departmentId: string;
  semesterId: string;
  description: string;
  instructorId: string | null;
  instructorName: string | null;
  syllabusSummary: string;
  scheduleNote: string;
  hasLab: boolean;
  labId: string;
  gradingScheme: GradingScheme;
  enrolledStudentIds: string[];
  status: 'Pending Configuration' | 'Configured' | 'Active';
}

export interface LabTask {
  id: string;
  title: string;
  instructions: string;
  deadline: string;
  maxMarks: number | null;
  attachmentName?: string;
  createdAt: string;
}

export interface LabRecord {
  id: string;
  courseId: string;
  title: string;
  overview: string;
  instructorId: string | null;
  instructorName: string | null;
  schedule: string;
  room: string;
  manualFileName?: string;
  instructions: string;
  tasks: LabTask[];
}

export interface AttendanceRecord {
  id: string;
  courseId: string;
  sessionType: 'Lecture' | 'Lab';
  date: string; // YYYY-MM-DD
  studentId: string;
  studentName: string;
  status: 'Present' | 'Absent' | 'Late';
  markedById: string;
  markedByName: string;
  note?: string;
  updatedAt: string;
}

export interface AssignmentRecord {
  id: string;
  courseId: string;
  isLab: boolean;
  title: string;
  description: string;
  maxMarks: number | null;
  deadline: string;
  attachmentName?: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
}

export interface SubmissionRecord {
  id: string;
  assignmentId: string;
  courseId: string;
  isLab: boolean;
  studentId: string;
  studentName: string;
  fileName: string;
  notes: string;
  submittedAt: string;
  obtainedMarks: number | null;
  feedback?: string;
  gradedByName?: string;
  status: 'Submitted' | 'Graded';
}

export interface QuizRecord {
  id: string;
  courseId: string;
  title: string;
  description: string;
  maxMarks: number | null;
  scheduledDate: string;
  durationMinutes: number | null;
  status: 'Draft' | 'Scheduled' | 'Completed';
  createdByName: string;
}

export interface GradeRecord {
  id: string;
  courseId: string;
  studentId: string;
  studentName: string;
  assessmentType: 'Assignment' | 'Quiz' | 'Midterm' | 'Final Examination' | 'Lab Assessment' | 'Practical Work';
  assessmentTitle: string;
  obtainedMarks: number;
  maxMarks: number;
  isLab: boolean;
  published: boolean;
  feedback?: string;
  enteredById: string;
  enteredByName: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actionType: 'Grade Change' | 'Attendance Correction' | 'Role Change' | 'Course Config' | 'Lab Config' | 'Admin Action';
  actorName: string;
  actorRole: UserRole;
  summary: string;
  targetPath: string;
  createdAt: string;
}

export interface CourseDiscussionPost {
  id: string;
  courseId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  body: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: 'Academic' | 'Campus' | 'Examination' | 'Administrative' | 'Scholarship';
  priority: 'Standard' | 'Important' | 'Urgent';
  courseId?: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  department: string;
  pinned: boolean;
  createdAt: string;
}

export interface AcademicResource {
  id: string;
  title: string;
  courseId?: string;
  courseCode: string;
  department: string;
  semester: string;
  weekLabel?: string;
  type: 'Lecture Notes' | 'Lecture Slides' | 'Past Paper' | 'Lab Manual' | 'Syllabus' | 'Research Guide' | 'External Link';
  fileName: string;
  fileSize: string;
  externalUrl?: string;
  description: string;
  uploadedById: string;
  uploadedByName: string;
  uploadedAt: string;
  downloads: number;
}

export interface MarketplaceListing {
  id: string;
  title: string;
  description: string;
  category: 'Textbooks' | 'Electronics' | 'Study Gear' | 'Dorm' | 'Lab Equipment';
  condition: 'New' | 'Like New' | 'Good' | 'Fair';
  price: number;
  sellerId: string;
  sellerName: string;
  sellerDepartment: string;
  location: string;
  status: 'Available' | 'Reserved' | 'Sold';
  reported?: boolean;
  imageUrl?: string;
  createdAt: string;
}

export interface LostFoundItem {
  id: string;
  type: 'Lost' | 'Found';
  title: string;
  description: string;
  category: 'ID Card' | 'Electronics' | 'Books' | 'Keys' | 'Apparel' | 'Other';
  location: string;
  dateOccurred: string;
  reporterId: string;
  reporterName: string;
  contactNote: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  category: 'Symposium' | 'Workshop' | 'Career' | 'Cultural' | 'Sports';
  date: string;
  time: string;
  venue: string;
  organizer: string;
  capacity: number;
  rsvpUserIds: string[];
  imageUrl?: string;
  status: 'Upcoming' | 'Pending Approval' | 'Completed' | 'Cancelled';
}

export interface Society {
  id: string;
  name: string;
  category: 'Technology' | 'Academic' | 'Arts' | 'Service' | 'Sports';
  description: string;
  leadName: string;
  facultyAdvisor: string;
  meetingSchedule: string;
  location: string;
  memberIds: string[];
  pendingRequestIds: string[];
  baseMemberCount: number;
  nextActivity: string;
}

export interface TeammatePost {
  id: string;
  projectTitle: string;
  courseOrEvent: string;
  summary: string;
  rolesNeeded: string[];
  skills: string[];
  teamSize: string;
  deadline: string;
  authorId: string;
  authorName: string;
  department: string;
  status: 'Recruiting' | 'Full';
  applicantIds: string[];
  createdAt: string;
}

export interface MessageItem {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  sentAt: string;
}

export interface ConversationThread {
  id: string;
  subject: string;
  courseCode?: string;
  participantIds: string[];
  participantNames: Record<string, string>;
  participantRoles: Record<string, UserRole>;
  unreadFor: string[];
  messages: MessageItem[];
  updatedAt: string;
}

export interface ComplaintItem {
  id: string;
  title: string;
  category: 'Facilities' | 'Academic' | 'IT & Portal' | 'Hostel' | 'Library' | 'Other';
  description: string;
  location?: string;
  submittedById: string;
  submittedByName: string;
  anonymous: boolean;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Submitted' | 'In Review' | 'Resolved';
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  module: RoutePath;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  title: string;
  detail: string;
  route: RoutePath;
  read: boolean;
  createdAt: string;
}

export interface AppSettings {
  emailDigest: boolean;
  eventReminders: boolean;
  announcementAlerts: boolean;
  compactDensity: boolean;
  profileVisibility: 'campus' | 'department' | 'private';
}

export interface PreApprovedTeacher {
  id: string;
  email: string;
  name: string;
  department: string;
  addedByName: string;
  addedAt: string;
}

export interface AppDatabase {
  users: UserProfile[];
  teacherEmails: PreApprovedTeacher[];
  departments: DepartmentRecord[];
  semesters: SemesterRecord[];
  courses: CourseRecord[];
  labs: LabRecord[];
  attendance: AttendanceRecord[];
  assignments: AssignmentRecord[];
  submissions: SubmissionRecord[];
  quizzes: QuizRecord[];
  grades: GradeRecord[];
  courseDiscussions: CourseDiscussionPost[];
  auditLogs: AuditLogEntry[];
  announcements: Announcement[];
  resources: AcademicResource[];
  marketplace: MarketplaceListing[];
  lostFound: LostFoundItem[];
  events: CampusEvent[];
  societies: Society[];
  teammates: TeammatePost[];
  conversations: ConversationThread[];
  complaints: ComplaintItem[];
  activities: ActivityEntry[];
  notifications: NotificationItem[];
  settingsByUser: Record<string, AppSettings>;
}
