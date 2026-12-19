import type { AppDatabase, AppSettings, CourseRecord, LabRecord } from '../types';
import { CAMPUS_IMAGES } from './assets';

export const DEFAULT_SETTINGS: AppSettings = {
  emailDigest: true,
  eventReminders: true,
  announcementAlerts: true,
  compactDensity: false,
  profileVisibility: 'campus',
};

const CS_COURSES_BASE: Array<{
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
      'Configurable course shell for process management, concurrency, scheduling, memory management, and file systems. Official course code, credits, instructor, and syllabus are configured by Administration.',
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

export function createSeedDatabase(): AppDatabase {
  const enrolledDefault = ['usr_student_1', 'usr_student_2', 'usr_student_3'];

  const courses: CourseRecord[] = CS_COURSES_BASE.map((c) => ({
    id: c.id,
    orderNumber: c.orderNumber,
    title: c.title,
    code: null, // Must be configured by Admin — no fabricated official codes
    creditHours: null, // Must be configured by Admin
    departmentId: 'dept_cs',
    semesterId: 'sem_active',
    description: c.description,
    instructorId: null, // Must be assigned by Admin
    instructorName: null,
    syllabusSummary: '',
    scheduleNote: 'Not yet configured',
    hasLab: true,
    labId: c.labId,
    gradingScheme: {
      configured: false,
      separateLabMarks: true,
    },
    enrolledStudentIds: enrolledDefault,
    status: 'Pending Configuration',
  }));

  const labs: LabRecord[] = CS_COURSES_BASE.map((c) => ({
    id: c.labId,
    courseId: c.id,
    title: c.labTitle,
    overview: c.labOverview,
    instructorId: null,
    instructorName: null,
    schedule: 'Not yet configured',
    room: 'Not yet assigned',
    instructions: 'Lab instructions and PDF manuals will appear once uploaded by the assigned instructor.',
    tasks: [],
  }));

  return {
    teacherEmails: [],
    users: [
      {
        id: 'usr_student_1',
        name: 'Ayesha Rahman',
        email: 'ayesha.rahman@unisphere.edu',
        role: 'student',
        department: 'Computer Science',
        identifier: 'STU-PREVIEW-01',
        yearOrTitle: 'Undergraduate · Computer Science',
        bio: 'Preview student profile for exploring enrolled CS courses, lab workspaces, resources, and campus community.',
        skills: ['TypeScript', 'React', 'Technical Writing'],
        accountStatus: 'active',
        joinedAt: '2026-09-01',
      },
      {
        id: 'usr_student_2',
        name: 'Bilal Tariq',
        email: 'bilal.tariq@unisphere.edu',
        role: 'student',
        department: 'Computer Science',
        identifier: 'STU-PREVIEW-02',
        yearOrTitle: 'Undergraduate · Computer Science',
        bio: 'Preview student account interested in embedded systems, graphics, and robotics.',
        skills: ['C++', 'Python', 'Hardware'],
        accountStatus: 'active',
        joinedAt: '2026-09-01',
      },
      {
        id: 'usr_student_3',
        name: 'Nadia Chen',
        email: 'nadia.chen@unisphere.edu',
        role: 'student',
        department: 'Computer Science',
        identifier: 'STU-PREVIEW-03',
        yearOrTitle: 'Undergraduate · Computer Science',
        bio: 'Preview student account focusing on human-computer interaction and visual communication.',
        skills: ['Figma', 'User Research', 'Accessibility'],
        accountStatus: 'active',
        joinedAt: '2026-09-01',
      },
      {
        id: 'usr_teacher_1',
        name: 'Dr. Omar Farooq',
        email: 'omar.farooq@unisphere.edu',
        role: 'teacher',
        department: 'Computer Science',
        identifier: 'FAC-PREVIEW-01',
        yearOrTitle: 'Faculty Account · Computer Science',
        bio: 'Preview faculty account. Assign specific CS courses and labs from the Admin Academic Management module.',
        skills: ['Systems', 'Software Engineering', 'Advising'],
        officeHours: 'Configure in Profile',
        accountStatus: 'active',
        joinedAt: '2026-08-15',
      },
      {
        id: 'usr_teacher_2',
        name: 'Prof. Elena Martinez',
        email: 'elena.martinez@unisphere.edu',
        role: 'teacher',
        department: 'Computer Science',
        identifier: 'FAC-PREVIEW-02',
        yearOrTitle: 'Faculty Account · Computer Science',
        bio: 'Preview faculty account for teaching, assessments, and student communication.',
        skills: ['HCI', 'Research Methods', 'Statistics'],
        officeHours: 'Configure in Profile',
        accountStatus: 'active',
        joinedAt: '2026-08-15',
      },
      {
        id: 'usr_admin_1',
        name: 'Hannah Al-Mansoor',
        email: 'hannah.admin@unisphere.edu',
        role: 'admin',
        department: 'Office of Academic Operations',
        identifier: 'ADM-PREVIEW-01',
        yearOrTitle: 'Administrator · University Operations',
        bio: 'Preview administrator account responsible for configuring courses, labs, instructors, users, and campus moderation.',
        skills: ['Academic Governance', 'Access Control', 'Operations'],
        accountStatus: 'active',
        joinedAt: '2026-01-10',
      },
    ],

    departments: [
      {
        id: 'dept_cs',
        name: 'Computer Science',
        code: 'CS',
        description: 'Primary configured academic department housing the six core course shells and linked laboratory modules.',
      },
    ],

    semesters: [
      {
        id: 'sem_active',
        name: 'Current Academic Term (Configurable)',
        status: 'Active',
      },
    ],

    courses,
    labs,
    // Strictly empty until recorded by teachers — never invent official attendance or marks
    attendance: [],
    assignments: [],
    submissions: [],
    quizzes: [],
    grades: [],
    courseDiscussions: [],
    auditLogs: [
      {
        id: 'aud_init',
        actionType: 'Course Config',
        actorName: 'System Setup',
        actorRole: 'admin',
        summary: 'Initialized 6 configurable Computer Science course shells and linked laboratory modules with no fabricated codes, credits, or marks.',
        targetPath: '/admin/academic',
        createdAt: '2026-12-18T10:00:00Z',
      },
    ],

    announcements: [
      {
        id: 'ann_1',
        title: 'Final Examination Seating Schedules Will Be Published Here',
        body: 'Administrators and faculty can publish official examination schedules, academic notices, and deadline updates with priority and department tagging.',
        category: 'Examination',
        priority: 'Important',
        authorId: 'usr_admin_1',
        authorName: 'Hannah Al-Mansoor',
        authorRole: 'admin',
        department: 'Office of Academic Operations',
        pinned: true,
        createdAt: '2026-12-17T09:15:00Z',
      },
      {
        id: 'ann_2',
        title: 'Configure Course Codes, Instructors & Grading Schemes',
        body: 'All six Computer Science courses and their corresponding lab sections are ready for administrator configuration under Academic Management.',
        category: 'Administrative',
        priority: 'Standard',
        authorId: 'usr_admin_1',
        authorName: 'Hannah Al-Mansoor',
        authorRole: 'admin',
        department: 'Office of Academic Operations',
        pinned: false,
        createdAt: '2026-12-16T14:40:00Z',
      },
    ],

    resources: [
      {
        id: 'res_1',
        title: 'Academic Writing & Citation Standards Template',
        courseCode: 'General',
        department: 'Computer Science',
        semester: 'Current Term',
        weekLabel: 'Reference',
        type: 'Research Guide',
        fileName: 'Citation_Guide_Template.pdf',
        fileSize: '840 KB',
        description: 'Sample resource entry demonstrating metadata catalog structure. Binary PDF uploads require Firebase Storage (Phase 2).',
        uploadedById: 'usr_teacher_1',
        uploadedByName: 'Dr. Omar Farooq',
        uploadedAt: '2026-12-15',
        downloads: 0,
      },
    ],

    marketplace: [
      {
        id: 'mkt_1',
        title: 'Hardcover Algorithms Textbook & Study Notebook',
        description: 'Sample marketplace listing showing peer-to-peer textbook exchange on campus.',
        category: 'Textbooks',
        condition: 'Like New',
        price: 42,
        sellerId: 'usr_student_1',
        sellerName: 'Ayesha Rahman',
        sellerDepartment: 'Computer Science',
        location: 'North Hall Lobby',
        status: 'Available',
        imageUrl: CAMPUS_IMAGES.marketplaceTextbooks,
        createdAt: '2026-12-17',
      },
      {
        id: 'mkt_2',
        title: 'Breadboard Prototyping Kit & Jumper Wire Set',
        description: 'Used for one semester of practical electronics labs. Includes original storage box.',
        category: 'Lab Equipment',
        condition: 'Good',
        price: 28,
        sellerId: 'usr_student_2',
        sellerName: 'Bilal Tariq',
        sellerDepartment: 'Computer Science',
        location: 'Engineering Wing B',
        status: 'Available',
        createdAt: '2026-12-16',
      },
    ],

    lostFound: [
      {
        id: 'lf_1',
        type: 'Found',
        title: 'Silver Stainless Insulated Water Bottle',
        description: 'Found near the second-floor quiet reading desks facing the courtyard windows.',
        category: 'Other',
        location: 'Central Library, Floor 2',
        dateOccurred: '2026-12-17',
        reporterId: 'usr_student_3',
        reporterName: 'Nadia Chen',
        contactNote: 'Turned in at the Main Circulation Desk.',
        status: 'Open',
        createdAt: '2026-12-17',
      },
    ],

    events: [
      {
        id: 'evt_1',
        title: 'Annual Computing & Design Research Symposium',
        description: 'Keynote talks, faculty panel discussions, and poster demonstrations highlighting student and faculty projects.',
        category: 'Symposium',
        date: '2026-12-23',
        time: '10:00 – 16:30',
        venue: 'Main Auditorium, Academic Center',
        organizer: 'Computer Science Department',
        capacity: 320,
        rsvpUserIds: ['usr_student_1'],
        imageUrl: CAMPUS_IMAGES.eventAuditorium,
        status: 'Upcoming',
      },
      {
        id: 'evt_2',
        title: 'Systems & Web Architecture Workshop',
        description: 'Hands-on session exploring scalable application design, accessibility, and database modeling.',
        category: 'Workshop',
        date: '2026-12-28',
        time: '14:00 – 17:00',
        venue: 'Innovation Lab 102',
        organizer: 'Open Source Collective',
        capacity: 60,
        rsvpUserIds: [],
        imageUrl: CAMPUS_IMAGES.studentInnovation,
        status: 'Upcoming',
      },
    ],

    societies: [
      {
        id: 'soc_1',
        name: 'Open Source & Systems Collective',
        category: 'Technology',
        description: 'Builds student-maintained campus utilities and hosts technical review circles.',
        leadName: 'Ayesha Rahman',
        facultyAdvisor: 'Configurable by Admin',
        meetingSchedule: 'Thursdays · 17:30',
        location: 'North Hall, Lab 204',
        memberIds: ['usr_student_1'],
        pendingRequestIds: [],
        baseMemberCount: 0,
        nextActivity: 'Documentation & Architecture Sprint',
      },
      {
        id: 'soc_2',
        name: 'HCI & Design Research Circle',
        category: 'Academic',
        description: 'Weekly critique sessions focused on usability testing, accessible interfaces, and interactive prototypes.',
        leadName: 'Nadia Chen',
        facultyAdvisor: 'Configurable by Admin',
        meetingSchedule: 'Wednesdays · 15:00',
        location: 'Design Studio 3B',
        memberIds: ['usr_student_3'],
        pendingRequestIds: [],
        baseMemberCount: 0,
        nextActivity: 'Usability Evaluation Roundtable',
      },
    ],

    teammates: [
      {
        id: 'tm_1',
        projectTitle: 'Accessible Campus Wayfinding Companion',
        courseOrEvent: 'HCI & Web Project',
        summary: 'Seeking collaborators to design and build an accessible directory mapping elevators, ramps, and quiet study zones.',
        rolesNeeded: ['Frontend Engineer', 'User Researcher'],
        skills: ['React', 'TypeScript', 'Accessibility'],
        teamSize: '2 / 4 members',
        deadline: '2027-01-15',
        authorId: 'usr_student_1',
        authorName: 'Ayesha Rahman',
        department: 'Computer Science',
        status: 'Recruiting',
        applicantIds: [],
        createdAt: '2026-12-16',
      },
    ],

    conversations: [
      {
        id: 'conv_1',
        subject: 'Course Registration & Lab Schedule Question',
        courseCode: 'CS',
        participantIds: ['usr_student_1', 'usr_teacher_1'],
        participantNames: {
          usr_student_1: 'Ayesha Rahman',
          usr_teacher_1: 'Dr. Omar Farooq',
        },
        participantRoles: {
          usr_student_1: 'student',
          usr_teacher_1: 'teacher',
        },
        unreadFor: [],
        updatedAt: '2026-12-17T15:20:00Z',
        messages: [
          {
            id: 'msg_1',
            senderId: 'usr_student_1',
            senderName: 'Ayesha Rahman',
            senderRole: 'student',
            body: 'Good afternoon Dr. Farooq, when will the official lab schedule be published for the upcoming term?',
            sentAt: '2026-12-17T14:05:00Z',
          },
          {
            id: 'msg_2',
            senderId: 'usr_teacher_1',
            senderName: 'Dr. Omar Farooq',
            senderRole: 'teacher',
            body: 'Once Administration finalizes course codes and room assignments in Academic Management, the lab timetables will appear inside each Lab workspace.',
            sentAt: '2026-12-17T15:20:00Z',
          },
        ],
      },
    ],

    complaints: [
      {
        id: 'cmp_1',
        title: 'Wi-Fi Connectivity Fluctuations in Reading Area',
        category: 'IT & Portal',
        description: 'Sample ticket demonstrating campus feedback tracking and administrative response workflow.',
        location: 'Central Library, Floor 3',
        submittedById: 'usr_student_1',
        submittedByName: 'Ayesha Rahman',
        anonymous: false,
        priority: 'Medium',
        status: 'In Review',
        adminNote: 'Logged for facilities verification.',
        createdAt: '2026-12-15',
        updatedAt: '2026-12-16',
      },
    ],

    activities: [
      {
        id: 'act_1',
        actor: 'System Setup',
        action: 'initialized 6 configurable CS courses & linked labs',
        target: 'Academic Management',
        module: '/courses',
        timestamp: 'Today',
      },
      {
        id: 'act_2',
        actor: 'Hannah Al-Mansoor',
        action: 'published administrative notice',
        target: 'Configure Course Codes & Grading Schemes',
        module: '/announcements',
        timestamp: 'Yesterday',
      },
    ],

    notifications: [
      {
        id: 'ntf_1',
        title: 'Six CS courses ready for configuration',
        detail: 'Official codes, credit hours, instructors, and grading weights can be set in Academic Management.',
        route: '/courses',
        read: false,
        createdAt: 'Today',
      },
      {
        id: 'ntf_2',
        title: 'Local Preview Mode Active',
        detail: 'Phase 2 connects Firebase Authentication, Cloud Firestore, Storage, and Security Rules.',
        route: '/settings',
        read: false,
        createdAt: 'Today',
      },
    ],

    settingsByUser: {},
  };
}
