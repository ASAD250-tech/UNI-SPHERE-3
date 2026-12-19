import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FlaskConical,
  Send,
  Settings2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, PageHeader, formatShortDate, roleLabel } from '../components/ui/Primitives';

type CourseSection =
  | 'overview'
  | 'syllabus'
  | 'instructor'
  | 'materials'
  | 'slides'
  | 'assignments'
  | 'quizzes'
  | 'grades'
  | 'attendance'
  | 'announcements'
  | 'discussions'
  | 'lab';

const SECTIONS: Array<{ id: CourseSection; label: string }> = [
  { id: 'overview', label: 'Overview & Description' },
  { id: 'syllabus', label: 'Course Syllabus' },
  { id: 'instructor', label: 'Instructor' },
  { id: 'materials', label: 'Notes & Materials' },
  { id: 'slides', label: 'Lecture Slides' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'grades', label: 'Marks & Grades' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'discussions', label: 'Discussions' },
  { id: 'lab', label: 'Lab Management' },
];

export function CoursesPage() {
  const {
    db,
    currentUser,
    selectedCourseId,
    setSelectedCourseId,
    openLab,
    navigate,
    addCourseDiscussion,
  } = useApp();

  const [section, setSection] = useState<CourseSection>('overview');
  const [discussionDraft, setDiscussionDraft] = useState('');

  const visibleCourses = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return db.courses;
    if (currentUser.role === 'teacher') {
      const assigned = db.courses.filter((c) => c.instructorId === currentUser.id);
      return assigned.length > 0 ? assigned : db.courses;
    }
    return db.courses.filter((c) => c.enrolledStudentIds.includes(currentUser.id));
  }, [db.courses, currentUser]);

  const activeCourse = db.courses.find((c) => c.id === selectedCourseId) ?? null;

  if (!currentUser) return null;

  if (!activeCourse) {
    const teacherHasAssigned =
      currentUser.role === 'teacher' &&
      db.courses.some((c) => c.instructorId === currentUser.id);

    return (
      <div className="space-y-6">
        <PageHeader
          meta="Computer Science Department · 6 Configurable Courses"
          title={currentUser.role === 'student' ? 'My Courses' : currentUser.role === 'teacher' ? 'My Courses (Teaching)' : 'Course Catalog'}
          description="Official course codes, credit hours, instructors, syllabi, and grading weights are configurable by Administration so no placeholder academic values are presented as official records."
          action={
            currentUser.role === 'admin' ? (
              <button
                type="button"
                onClick={() => navigate('/admin/academic')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
              >
                <Settings2 className="w-4 h-4" />
                <span>Configure Courses</span>
              </button>
            ) : null
          }
        />

        {currentUser.role === 'teacher' && !teacherHasAssigned ? (
          <div className="bg-[#EEF2FF]/70 border border-indigo-200 rounded-xl px-4 py-3 text-xs text-slate-700 leading-relaxed">
            No courses have been formally assigned to your faculty account yet. Showing the six Computer Science course shells below until an Administrator assigns instructors under Academic Management.
          </div>
        ) : null}

        {visibleCourses.length === 0 ? (
          <EmptyState
            title="No courses enrolled yet"
            description="Your enrolled courses will appear here once assigned by Administration."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleCourses.map((course) => {
              const lab = db.labs.find((l) => l.id === course.labId);
              return (
                <article
                  key={course.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-indigo-300 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-[#3730A3]">
                        Course {course.orderNumber}
                      </span>
                      <span
                        className={
                          course.status === 'Pending Configuration'
                            ? 'text-amber-700 font-medium'
                            : 'text-emerald-700 font-medium'
                        }
                      >
                        {course.status}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-lg font-bold text-[#0B192C] leading-snug">
                        {course.title}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500 font-mono">
                        Code: {course.code ?? 'Unconfigured'} · Credits:{' '}
                        {course.creditHours ?? 'Unconfigured'}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {course.description}
                    </p>

                    <div className="pt-1 space-y-1 text-xs text-slate-500">
                      <p>
                        Instructor:{' '}
                        <span className="font-medium text-slate-800">
                          {course.instructorName ?? 'Not yet assigned'}
                        </span>
                      </p>
                      <p>
                        Lab:{' '}
                        <span className="font-medium text-slate-800">
                          {lab?.title ?? 'Separate Lab'}
                        </span>
                      </p>
                      <p className="tabular-nums">
                        Enrolled students: {course.enrolledStudentIds.length}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSection('overview');
                        setSelectedCourseId(course.id);
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#3730A3] cursor-pointer"
                    >
                      <span>Open Course</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    {lab ? (
                      <button
                        type="button"
                        onClick={() => openLab(lab.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#3730A3] cursor-pointer"
                      >
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>Lab</span>
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Dedicated 14-section Course Workspace View
  const lab = db.labs.find((l) => l.id === activeCourse.labId);
  const courseResources = db.resources.filter(
    (r) => r.courseId === activeCourse.id || (activeCourse.code && r.courseCode === activeCourse.code)
  );
  const courseSlides = courseResources.filter((r) => r.type === 'Lecture Slides');
  const courseNotes = courseResources.filter((r) => r.type !== 'Lecture Slides');
  const courseAssignments = db.assignments.filter((a) => a.courseId === activeCourse.id && !a.isLab);
  const courseQuizzes = db.quizzes.filter((q) => q.courseId === activeCourse.id);
  const courseGrades = db.grades.filter(
    (g) =>
      g.courseId === activeCourse.id &&
      (currentUser.role === 'student' ? g.studentId === currentUser.id && g.published : true)
  );
  const courseAttendance = db.attendance.filter(
    (a) =>
      a.courseId === activeCourse.id &&
      (currentUser.role === 'student' ? a.studentId === currentUser.id : true)
  );
  const courseAnnouncements = db.announcements.filter((a) => a.courseId === activeCourse.id);
  const courseDiscussions = db.courseDiscussions.filter((d) => d.courseId === activeCourse.id);

  const handleDiscussionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discussionDraft.trim()) return;
    addCourseDiscussion(activeCourse.id, discussionDraft);
    setDiscussionDraft('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSelectedCourseId(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all courses</span>
        </button>

        {lab ? (
          <button
            type="button"
            onClick={() => openLab(lab.id)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-[#0B192C] hover:border-[#0B192C] cursor-pointer"
          >
            <FlaskConical className="w-3.5 h-3.5 text-[#3730A3]" />
            <span>Open {lab.title}</span>
          </button>
        ) : null}
      </div>

      <PageHeader
        meta={`Course ${activeCourse.orderNumber} · ${activeCourse.code ?? 'Code Unconfigured'} · ${activeCourse.creditHours ? `${activeCourse.creditHours} Credits` : 'Credits Unconfigured'}`}
        title={activeCourse.title}
        description={activeCourse.description}
        action={
          currentUser.role === 'admin' ? (
            <button
              type="button"
              onClick={() => navigate('/admin/academic')}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
            >
              Edit Course Config
            </button>
          ) : null
        }
      />

      {/* Scrollable Course Section Tabs */}
      <div className="border-b border-slate-200 overflow-x-auto thin-scroll">
        <div className="flex items-center gap-1 min-w-max pb-0">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSection(s.id)}
              className={`px-3.5 py-2.5 text-xs sm:text-[13px] font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                section === s.id
                  ? 'border-[#3730A3] text-[#0B192C] font-semibold'
                  : 'border-transparent text-slate-500 hover:text-[#0B192C]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section Content */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        {section === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">Course Overview</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{activeCourse.description}</p>
              <dl className="divide-y divide-slate-100 text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Official Course Code</dt>
                  <dd className="font-mono font-medium text-[#0B192C]">
                    {activeCourse.code ?? 'Not yet configured'}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Credit Hours</dt>
                  <dd className="font-mono font-medium text-[#0B192C]">
                    {activeCourse.creditHours ?? 'Not yet configured'}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Class Schedule</dt>
                  <dd className="font-medium text-[#0B192C]">{activeCourse.scheduleNote}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Enrolled Students</dt>
                  <dd className="font-mono font-medium text-[#0B192C] tabular-nums">
                    {activeCourse.enrolledStudentIds.length}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">Grading Configuration</h2>
              {activeCourse.gradingScheme.configured ? (
                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-500">Assignments</dt>
                    <dd className="font-mono tabular-nums">{activeCourse.gradingScheme.assignmentsWeight ?? 0}%</dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-500">Quizzes</dt>
                    <dd className="font-mono tabular-nums">{activeCourse.gradingScheme.quizzesWeight ?? 0}%</dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-500">Midterm Examination</dt>
                    <dd className="font-mono tabular-nums">{activeCourse.gradingScheme.midtermWeight ?? 0}%</dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-500">Final Examination</dt>
                    <dd className="font-mono tabular-nums">{activeCourse.gradingScheme.finalWeight ?? 0}%</dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-slate-500">Separate Lab Evaluation</dt>
                    <dd className="font-mono tabular-nums">{activeCourse.gradingScheme.labWeight ?? 0}%</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-slate-500 leading-relaxed">
                  No official grading weights have been set yet. Administrators can configure
                  lecture and separate laboratory weights in Academic Management.
                </p>
              )}
            </div>
          </div>
        )}

        {section === 'syllabus' && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">Course Syllabus</h2>
            {activeCourse.syllabusSummary ? (
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {activeCourse.syllabusSummary}
              </p>
            ) : (
              <p className="text-sm text-slate-500">
                Course syllabus has not been uploaded or configured yet. Assigned faculty or
                Administrators can add syllabus details.
              </p>
            )}
          </div>
        )}

        {section === 'instructor' && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">Instructor Information</h2>
            {activeCourse.instructorName ? (
              <div className="text-sm text-slate-700 space-y-1">
                <p className="font-semibold text-[#0B192C] text-base">{activeCourse.instructorName}</p>
                <p>Assigned Faculty · Computer Science Department</p>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No instructor is assigned yet. An Administrator must assign a faculty account under
                Academic Management.
              </p>
            )}
          </div>
        )}

        {section === 'materials' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">
                Course Learning Materials &amp; Lecture Notes
              </h2>
              <button
                type="button"
                onClick={() => navigate('/resources')}
                className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
              >
                Open full resource library
              </button>
            </div>
            {courseNotes.length === 0 ? (
              <p className="text-sm text-slate-500">
                No lecture notes or documents linked to this course yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {courseNotes.map((r) => (
                  <li key={r.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#0B192C]">{r.title}</p>
                      <p className="text-xs text-slate-500">
                        {r.type} · {r.fileName} · {r.uploadedByName}
                      </p>
                    </div>
                    <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {section === 'slides' && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">Lecture Slides</h2>
            {courseSlides.length === 0 ? (
              <p className="text-sm text-slate-500">
                No PowerPoint or PDF lecture slide decks have been uploaded for this course yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {courseSlides.map((r) => (
                  <li key={r.id} className="py-3 text-sm font-medium text-[#0B192C]">
                    {r.title} · <span className="text-xs text-slate-500">{r.fileName}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {section === 'assignments' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">Course Assignments</h2>
              <button
                type="button"
                onClick={() => navigate('/assignments')}
                className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
              >
                Open Assignments Module
              </button>
            </div>
            {courseAssignments.length === 0 ? (
              <p className="text-sm text-slate-500">No assignments posted for this course yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {courseAssignments.map((a) => (
                  <li key={a.id} className="py-3 flex justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#0B192C]">{a.title}</p>
                      <p className="text-xs text-slate-500">
                        Due {a.deadline} · Max Marks: {a.maxMarks ?? 'Unconfigured'}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {section === 'quizzes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">Quizzes</h2>
              <button
                type="button"
                onClick={() => navigate('/quizzes')}
                className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
              >
                Manage Quizzes
              </button>
            </div>
            {courseQuizzes.length === 0 ? (
              <p className="text-sm text-slate-500">No quizzes scheduled for this course yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {courseQuizzes.map((q) => (
                  <li key={q.id} className="py-3 text-sm">
                    <p className="font-semibold text-[#0B192C]">{q.title}</p>
                    <p className="text-xs text-slate-500">
                      {q.scheduledDate} · {q.status} · Max: {q.maxMarks ?? 'Unconfigured'}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {section === 'grades' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">Marks &amp; Grades</h2>
              <button
                type="button"
                onClick={() => navigate('/grades')}
                className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
              >
                Open Full Gradebook
              </button>
            </div>
            {courseGrades.length === 0 ? (
              <p className="text-sm text-slate-500">
                No official grades have been published for this course. Lecture and laboratory marks
                remain separate once configured.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-2">Assessment</th>
                    <th className="py-2">Type</th>
                    <th className="py-2 text-right">Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {courseGrades.map((g) => (
                    <tr key={g.id}>
                      <td className="py-2.5 font-medium text-[#0B192C]">{g.assessmentTitle}</td>
                      <td className="py-2.5 text-xs text-slate-600">{g.assessmentType}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums">
                        {g.obtainedMarks} / {g.maxMarks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {section === 'attendance' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">Attendance</h2>
              <button
                type="button"
                onClick={() => navigate('/attendance')}
                className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
              >
                Open Attendance Module
              </button>
            </div>
            {courseAttendance.length === 0 ? (
              <p className="text-sm text-slate-500">
                No lecture or lab attendance records exist for this course yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {courseAttendance.slice(0, 12).map((rec) => (
                  <li key={rec.id} className="py-2.5 flex justify-between gap-4">
                    <span>
                      <span className="font-mono text-xs text-slate-500">{rec.date}</span> ·{' '}
                      {rec.sessionType} · {rec.studentName}
                    </span>
                    <span className="font-semibold text-[#0B192C] text-xs">{rec.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {section === 'announcements' && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">Course Announcements</h2>
            {courseAnnouncements.length === 0 ? (
              <p className="text-sm text-slate-500">No course-specific announcements posted yet.</p>
            ) : (
              courseAnnouncements.map((a) => (
                <div key={a.id} className="border-t border-slate-100 pt-3">
                  <p className="text-sm font-semibold text-[#0B192C]">{a.title}</p>
                  <p className="text-xs text-slate-600 mt-1">{a.body}</p>
                </div>
              ))
            )}
          </div>
        )}

        {section === 'discussions' && (
          <div className="space-y-5">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">Course Discussions</h2>
            <div className="space-y-3">
              {courseDiscussions.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No discussion posts yet. Ask a course-related question below.
                </p>
              ) : (
                courseDiscussions.map((d) => (
                  <div key={d.id} className="border border-slate-200 rounded-lg p-4">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-[#0B192C]">{d.authorName}</span> ·{' '}
                      {roleLabel(d.authorRole)} · {formatShortDate(d.createdAt)}
                    </p>
                    <p className="text-sm text-slate-700 mt-1.5">{d.body}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleDiscussionSubmit} className="flex gap-2.5">
              <input
                type="text"
                value={discussionDraft}
                onChange={(e) => setDiscussionDraft(e.target.value)}
                placeholder="Post a question or academic note..."
                className="flex-1 h-10 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 h-10 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            </form>
          </div>
        )}

        {section === 'lab' && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">
              {lab?.title ?? 'Linked Laboratory Section'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{lab?.overview}</p>
            {lab ? (
              <button
                type="button"
                onClick={() => openLab(lab.id)}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#3730A3] text-white hover:bg-[#312E81] cursor-pointer"
              >
                <FlaskConical className="w-4 h-4" />
                <span>Open Dedicated Lab Workspace</span>
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
