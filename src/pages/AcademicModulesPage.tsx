import React, { useMemo, useState } from 'react';
import { Bell, CheckCircle2, Plus, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, Modal, PageHeader, StatMetric, formatShortDate } from '../components/ui/Primitives';
import type { AttendanceRecord, GradeRecord, QuizRecord } from '../types';

export function AttendancePage() {
  const { db, currentUser, saveAttendanceBatch } = useApp();
  const [courseId, setCourseId] = useState(db.courses[0]?.id ?? '');
  const [sessionType, setSessionType] = useState<'Lecture' | 'Lab'>('Lecture');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [draft, setDraft] = useState<Record<string, AttendanceRecord['status']>>({});

  if (!currentUser) return null;

  const isStaff = currentUser.role === 'teacher' || currentUser.role === 'admin';
  const selectedCourse = db.courses.find((c) => c.id === courseId) ?? db.courses[0];
  const enrolledStudents = selectedCourse
    ? db.users.filter((u) => u.role === 'student' && selectedCourse.enrolledStudentIds.includes(u.id))
    : [];

  const getCurrentStatus = (studentId: string): AttendanceRecord['status'] => {
    if (draft[studentId]) return draft[studentId];
    const existing = db.attendance.find(
      (r) =>
        r.courseId === courseId &&
        r.sessionType === sessionType &&
        r.date === date &&
        r.studentId === studentId
    );
    return existing?.status ?? 'Present';
  };

  const handleSave = () => {
    if (!selectedCourse || enrolledStudents.length === 0) return;
    saveAttendanceBatch(
      selectedCourse.id,
      sessionType,
      date,
      enrolledStudents.map((st) => ({
        studentId: st.id,
        studentName: st.name,
        status: getCurrentStatus(st.id),
      }))
    );
    setDraft({});
  };

  // Student summary view
  if (!isStaff) {
    const myRecords = db.attendance.filter((r) => r.studentId === currentUser.id);
    const present = myRecords.filter((r) => r.status === 'Present').length;
    const rate = myRecords.length > 0 ? `${Math.round((present / myRecords.length) * 100)}%` : '—';

    return (
      <div className="space-y-6">
        <PageHeader
          meta="Read-Only Academic Record"
          title="My Attendance"
          description="Official attendance entries recorded by faculty for lecture and laboratory sessions. Students cannot modify attendance records."
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatMetric label="Overall attendance" value={rate} subtext={myRecords.length === 0 ? 'No sessions recorded yet' : `${present} of ${myRecords.length} present`} />
          <StatMetric label="Lecture sessions" value={myRecords.filter((r) => r.sessionType === 'Lecture').length} />
          <StatMetric label="Lab sessions" value={myRecords.filter((r) => r.sessionType === 'Lab').length} />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-display text-base font-bold text-[#0B192C]">Attendance by course</h2>
          </div>
          {db.courses.length === 0 ? (
            <EmptyState title="No enrolled courses" description="Enrollments are managed by Administration." />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="py-3 px-5">Course</th>
                  <th className="py-3 px-4 text-right">Present</th>
                  <th className="py-3 px-4 text-right">Absent</th>
                  <th className="py-3 px-4 text-right">Late</th>
                  <th className="py-3 px-5 text-right">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.courses.map((c) => {
                  const recs = myRecords.filter((r) => r.courseId === c.id);
                  const p = recs.filter((r) => r.status === 'Present').length;
                  const a = recs.filter((r) => r.status === 'Absent').length;
                  const l = recs.filter((r) => r.status === 'Late').length;
                  return (
                    <tr key={c.id}>
                      <td className="py-3 px-5 font-medium text-[#0B192C]">{c.title}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{p}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{a}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{l}</td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-600">
                        {recs.length > 0 ? `${Math.round((p / recs.length) * 100)}%` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Duplicate-Safe Session Ledger"
        title="Attendance Management"
        description="Select a course, session type (Lecture or Lab), and date. Saving updates existing entries instead of creating duplicates."
        action={
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save Attendance</span>
          </button>
        }
      />

      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0B192C] mb-1">Course</label>
          <select
            value={courseId}
            onChange={(e) => {
              setCourseId(e.target.value);
              setDraft({});
            }}
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
          >
            {db.courses.map((c) => (
              <option key={c.id} value={c.id}>
                Course {c.orderNumber}: {c.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B192C] mb-1">Session type</label>
          <select
            value={sessionType}
            onChange={(e) => {
              setSessionType(e.target.value as 'Lecture' | 'Lab');
              setDraft({});
            }}
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
          >
            <option value="Lecture">Lecture</option>
            <option value="Lab">Lab</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B192C] mb-1">Session date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setDraft({});
            }}
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {enrolledStudents.length === 0 ? (
          <EmptyState
            title="No enrolled students"
            description="Assign students to this course from Admin Academic Management."
          />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
              <tr>
                <th className="py-3 px-5">Student</th>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-5 text-right">Status ({sessionType} · {date})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enrolledStudents.map((st) => {
                const status = getCurrentStatus(st.id);
                return (
                  <tr key={st.id}>
                    <td className="py-3 px-5 font-semibold text-[#0B192C]">{st.name}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">{st.identifier}</td>
                    <td className="py-3 px-5 text-right">
                      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                        {(['Present', 'Absent', 'Late'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setDraft((prev) => ({ ...prev, [st.id]: opt }))}
                            className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                              status === opt
                                ? opt === 'Present'
                                  ? 'bg-emerald-700 text-white'
                                  : opt === 'Absent'
                                    ? 'bg-red-700 text-white'
                                    : 'bg-amber-600 text-white'
                                : 'text-slate-600 hover:text-[#0B192C]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function GradesPage() {
  const { db, currentUser, saveGradeEntry, toggleGradePublished } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  const [courseId, setCourseId] = useState(db.courses[0]?.id ?? '');
  const [studentId, setStudentId] = useState(
    db.users.find((u) => u.role === 'student')?.id ?? ''
  );
  const [assessmentType, setAssessmentType] = useState<GradeRecord['assessmentType']>('Assignment');
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [obtainedMarks, setObtainedMarks] = useState('');
  const [maxMarks, setMaxMarks] = useState('100');
  const [feedback, setFeedback] = useState('');
  const [published, setPublished] = useState(false);

  if (!currentUser) return null;

  const isStaff = currentUser.role === 'teacher' || currentUser.role === 'admin';
  const rows = isStaff
    ? db.grades
    : db.grades.filter((g) => g.studentId === currentUser.id && g.published);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const student = db.users.find((u) => u.id === studentId);
    const obtained = Number(obtainedMarks);
    const max = Number(maxMarks);
    if (!student || !assessmentTitle.trim() || !Number.isFinite(obtained) || !Number.isFinite(max) || max <= 0) {
      return;
    }
    saveGradeEntry({
      courseId,
      studentId: student.id,
      studentName: student.name,
      assessmentType,
      assessmentTitle: assessmentTitle.trim(),
      obtainedMarks: obtained,
      maxMarks: max,
      isLab: assessmentType === 'Lab Assessment' || assessmentType === 'Practical Work',
      published,
      feedback: feedback.trim() || undefined,
    });
    setAssessmentTitle('');
    setObtainedMarks('');
    setFeedback('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={isStaff ? 'Audit-Logged Marks Ledger' : 'Published Academic Results'}
        title={isStaff ? 'Marks & Grades Management' : 'Marks & Results'}
        description="Official assessments are never fabricated. Lecture and laboratory marks remain separated and every grade edit is logged for oversight."
        action={
          isStaff ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Record Marks</span>
            </button>
          ) : null
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          title="No marks published yet"
          description={
            isStaff
              ? 'Use Record Marks to enter real assessment outcomes with full audit trail logging.'
              : 'Your officially published assignment, quiz, exam, and separate lab results will appear here.'
          }
          actionLabel={isStaff ? 'Record First Entry' : undefined}
          onAction={isStaff ? () => setModalOpen(true) : undefined}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
              <tr>
                <th className="py-3 px-5">Course</th>
                {isStaff ? <th className="py-3 px-4">Student</th> : null}
                <th className="py-3 px-4">Assessment</th>
                <th className="py-3 px-4">Track</th>
                <th className="py-3 px-4 text-right">Score</th>
                {isStaff ? <th className="py-3 px-5 text-right">Visibility</th> : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((g) => {
                const c = db.courses.find((course) => course.id === g.courseId);
                return (
                  <tr key={g.id}>
                    <td className="py-3 px-5 font-medium text-[#0B192C]">{c?.title ?? g.courseId}</td>
                    {isStaff ? <td className="py-3 px-4 text-slate-700">{g.studentName}</td> : null}
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#0B192C]">{g.assessmentTitle}</p>
                      <p className="text-xs text-slate-500">{g.assessmentType}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {g.isLab ? 'Laboratory' : 'Lecture'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                      {g.obtainedMarks} / {g.maxMarks}
                    </td>
                    {isStaff ? (
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => toggleGradePublished(g.id)}
                          className={`text-xs font-semibold cursor-pointer ${
                            g.published ? 'text-emerald-700' : 'text-[#3730A3]'
                          }`}
                        >
                          {g.published ? 'Published' : 'Draft · Publish'}
                        </button>
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Assessment Marks">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Course</label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              >
                {db.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Student</label>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              >
                {db.users
                  .filter((u) => u.role === 'student')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Type</label>
              <select
                value={assessmentType}
                onChange={(e) => setAssessmentType(e.target.value as GradeRecord['assessmentType'])}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              >
                <option>Assignment</option>
                <option>Quiz</option>
                <option>Midterm</option>
                <option>Final Examination</option>
                <option>Lab Assessment</option>
                <option>Practical Work</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Title</label>
              <input
                type="text"
                value={assessmentTitle}
                onChange={(e) => setAssessmentTitle(e.target.value)}
                placeholder="e.g. Quiz 1"
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Obtained</label>
              <input
                type="number"
                value={obtainedMarks}
                onChange={(e) => setObtainedMarks(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Max marks</label>
              <input
                type="number"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Feedback</label>
            <textarea
              rows={2}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            Publish immediately to student portal
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B192C] rounded-lg cursor-pointer"
            >
              Save Grade
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function AssignmentsPage() {
  const { db, currentUser, createAssignment, submitAssignment } = useApp();
  const [createOpen, setCreateOpen] = useState(false);
  const [submitTargetId, setSubmitTargetId] = useState<string | null>(null);

  const [courseId, setCourseId] = useState(db.courses[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('2027-01-20');
  const [maxMarks, setMaxMarks] = useState('');
  const [isLab, setIsLab] = useState(false);

  const [fileName, setFileName] = useState('');
  const [notes, setNotes] = useState('');

  if (!currentUser) return null;
  const isStaff = currentUser.role === 'teacher' || currentUser.role === 'admin';

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) return;
    createAssignment({
      courseId,
      isLab,
      title: title.trim(),
      description: description.trim() || 'Follow attached rubric and submit before the deadline.',
      deadline,
      maxMarks: maxMarks ? Number(maxMarks) : null,
    });
    setTitle('');
    setDescription('');
    setMaxMarks('');
    setCreateOpen(false);
  };

  const handleSubmitWork = (e: React.FormEvent) => {
    e.preventDefault();
    const target = db.assignments.find((a) => a.id === submitTargetId);
    if (!target || !fileName.trim()) return;
    submitAssignment({
      assignmentId: target.id,
      courseId: target.courseId,
      isLab: target.isLab,
      fileName: fileName.trim(),
      notes: notes.trim(),
    });
    setFileName('');
    setNotes('');
    setSubmitTargetId(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.assignments.length} assignments posted`}
        title="Assignments"
        description="Course and lab assignments with deadlines, submission tracking, and instructor feedback."
        action={
          isStaff ? (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Create Assignment</span>
            </button>
          ) : null
        }
      />

      {db.assignments.length === 0 ? (
        <EmptyState
          title="No assignments posted yet"
          description={
            isStaff
              ? 'Create your first lecture or lab assignment with a deadline and rubric notes.'
              : 'New course and lab assignments published by faculty will appear here.'
          }
          actionLabel={isStaff ? 'Create Assignment' : undefined}
          onAction={isStaff ? () => setCreateOpen(true) : undefined}
        />
      ) : (
        <div className="space-y-3.5">
          {db.assignments.map((a) => {
            const c = db.courses.find((course) => course.id === a.courseId);
            const mySub = db.submissions.find(
              (s) => s.assignmentId === a.id && s.studentId === currentUser.id
            );
            return (
              <article
                key={a.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-[#3730A3]">{c?.title}</span> ·{' '}
                    {a.isLab ? 'Lab Assignment' : 'Lecture Assignment'} · Due{' '}
                    <span className="font-mono tabular-nums">{a.deadline}</span>
                  </p>
                  <h2 className="font-display text-base font-bold text-[#0B192C]">{a.title}</h2>
                  <p className="text-xs text-slate-600">{a.description}</p>
                  <p className="text-[11px] text-slate-400">
                    Max Marks: {a.maxMarks ?? 'Unconfigured'} · Posted by {a.createdByName}
                  </p>
                </div>

                {!isStaff ? (
                  <div className="shrink-0 text-right space-y-1">
                    <button
                      type="button"
                      onClick={() => setSubmitTargetId(a.id)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
                    >
                      {mySub ? 'Update Submission' : 'Submit Work'}
                    </button>
                    {mySub ? (
                      <p className="text-[11px] text-emerald-700 font-medium">
                        {mySub.status === 'Graded'
                          ? `Graded: ${mySub.obtainedMarks}/${a.maxMarks ?? '?'}`
                          : `Submitted: ${mySub.fileName}`}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Assignment">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Course</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
            >
              {db.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Deadline</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Max marks</label>
              <input
                type="number"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Instructions</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input type="checkbox" checked={isLab} onChange={(e) => setIsLab(e.target.checked)} />
            Mark as Laboratory assignment
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B192C] rounded-lg cursor-pointer"
            >
              Publish
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(submitTargetId)}
        onClose={() => setSubmitTargetId(null)}
        title="Submit Assignment"
        description="Records your file name and notes directly to Cloud Firestore."
      >
        <form onSubmit={handleSubmitWork} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Submission filename</label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="Assignment_Solution.pdf"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSubmitTargetId(null)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#3730A3] rounded-lg cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function SubmissionsPage() {
  const { db, gradeSubmission } = useApp();
  const [marksDraft, setMarksDraft] = useState<Record<string, string>>({});
  const [feedbackDraft, setFeedbackDraft] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.submissions.length} submissions received`}
        title="Student Submissions"
        description="Review submitted coursework, enter marks, and send structured feedback to students."
      />

      {db.submissions.length === 0 ? (
        <EmptyState
          title="No student submissions yet"
          description="Submitted lecture and lab assignments will appear here for grading."
        />
      ) : (
        <div className="space-y-4">
          {db.submissions.map((s) => {
            const asg = db.assignments.find((a) => a.id === s.assignmentId);
            return (
              <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#0B192C]">
                      {s.studentName} · <span className="font-normal text-slate-600">{asg?.title}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      File: {s.fileName} · Submitted {formatShortDate(s.submittedAt)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#3730A3]">{s.status}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <input
                    type="number"
                    placeholder={`Marks (max ${asg?.maxMarks ?? '?'})`}
                    value={marksDraft[s.id] ?? (s.obtainedMarks !== null ? String(s.obtainedMarks) : '')}
                    onChange={(e) => setMarksDraft((p) => ({ ...p, [s.id]: e.target.value }))}
                    className="h-9 px-3 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Instructor feedback..."
                    value={feedbackDraft[s.id] ?? s.feedback ?? ''}
                    onChange={(e) => setFeedbackDraft((p) => ({ ...p, [s.id]: e.target.value }))}
                    className="sm:col-span-2 h-9 px-3 text-xs border border-slate-300 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = Number(marksDraft[s.id] ?? s.obtainedMarks ?? 0);
                      gradeSubmission(s.id, val, feedbackDraft[s.id] ?? s.feedback ?? '');
                    }}
                    className="h-9 px-4 text-xs font-semibold rounded-lg bg-[#0B192C] text-white cursor-pointer"
                  >
                    Save Grade
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function QuizzesPage() {
  const { db, currentUser, createQuiz } = useApp();
  const [open, setOpen] = useState(false);
  const [courseId, setCourseId] = useState(db.courses[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2027-01-12');
  const [maxMarks, setMaxMarks] = useState('');
  const [duration, setDuration] = useState('20');
  const [status, setStatus] = useState<QuizRecord['status']>('Scheduled');

  const isStaff = currentUser?.role === 'teacher' || currentUser?.role === 'admin';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createQuiz({
      courseId,
      title: title.trim(),
      description: 'Course quiz assessment.',
      maxMarks: maxMarks ? Number(maxMarks) : null,
      scheduledDate: date,
      durationMinutes: duration ? Number(duration) : null,
      status,
    });
    setTitle('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quizzes"
        description="Scheduled course quizzes and assessment timelines across Computer Science courses."
        action={
          isStaff ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule Quiz</span>
            </button>
          ) : null
        }
      />

      {db.quizzes.length === 0 ? (
        <EmptyState
          title="No quizzes scheduled yet"
          description="Upcoming course quizzes will appear here once scheduled by faculty."
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {db.quizzes.map((q) => {
            const c = db.courses.find((course) => course.id === q.courseId);
            return (
              <div key={q.id} className="p-5 flex justify-between items-center gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#3730A3]">{c?.title}</p>
                  <p className="font-display text-base font-bold text-[#0B192C]">{q.title}</p>
                  <p className="text-xs text-slate-500 font-mono">
                    {q.scheduledDate} · {q.durationMinutes ?? '?'} min · Max: {q.maxMarks ?? 'TBD'}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-600">{q.status}</span>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Schedule Quiz">
        <form onSubmit={handleAdd} className="space-y-4">
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg">
            {db.courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <input type="text" placeholder="Quiz title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg" />
          <div className="grid grid-cols-3 gap-2">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-10 px-2 text-xs border border-slate-300 rounded-lg" />
            <input type="number" placeholder="Max" value={maxMarks} onChange={(e) => setMaxMarks(e.target.value)} className="h-10 px-3 text-xs border border-slate-300 rounded-lg" />
            <input type="number" placeholder="Min" value={duration} onChange={(e) => setDuration(e.target.value)} className="h-10 px-3 text-xs border border-slate-300 rounded-lg" />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value as QuizRecord['status'])} className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg">
            <option>Draft</option>
            <option>Scheduled</option>
            <option>Completed</option>
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm border border-slate-200 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-[#0B192C] rounded-lg cursor-pointer">Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function TimetablePage() {
  const { db, openCourse, openLab } = useApp();
  return (
    <div className="space-y-6">
      <PageHeader
        meta="Configurable Weekly Schedule"
        title="Academic Timetable"
        description="Displays lecture and separate laboratory timings as configured by Administration for the six Computer Science courses."
      />

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
            <tr>
              <th className="py-3 px-5">Course</th>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Lecture Schedule</th>
              <th className="py-3 px-4">Lab Schedule</th>
              <th className="py-3 px-5">Room</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {db.courses.map((c) => {
              const lab = db.labs.find((l) => l.id === c.labId);
              return (
                <tr key={c.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-5">
                    <button
                      type="button"
                      onClick={() => openCourse(c.id)}
                      className="font-semibold text-[#0B192C] hover:text-[#3730A3] text-left cursor-pointer"
                    >
                      {c.title}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-500">
                    {c.code ?? 'Unconfigured'}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">{c.scheduleNote}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">
                    {lab ? (
                      <button
                        type="button"
                        onClick={() => openLab(lab.id)}
                        className="hover:text-[#3730A3] underline-offset-2 hover:underline cursor-pointer"
                      >
                        {lab.schedule}
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-3.5 px-5 text-xs text-slate-500">{lab?.room ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StudentsRosterPage() {
  const { db } = useApp();
  const students = useMemo(() => db.users.filter((u) => u.role === 'student'), [db.users]);

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${students.length} enrolled students`}
        title="My Students"
        description="View students enrolled in Computer Science courses and monitor individual attendance or submission records."
      />
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
            <tr>
              <th className="py-3 px-5">Student</th>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Department</th>
              <th className="py-3 px-5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((st) => (
              <tr key={st.id}>
                <td className="py-3 px-5">
                  <p className="font-semibold text-[#0B192C]">{st.name}</p>
                  <p className="text-xs text-slate-500">{st.email}</p>
                </td>
                <td className="py-3 px-4 font-mono text-xs text-slate-600">{st.identifier}</td>
                <td className="py-3 px-4 text-xs text-slate-700">{st.department}</td>
                <td className="py-3 px-5 text-right text-xs font-medium text-emerald-700">
                  {st.accountStatus}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ReportsPage() {
  const { db } = useApp();
  const totalAttendance = db.attendance.length;
  const presentCount = db.attendance.filter((a) => a.status === 'Present').length;
  const avgAttendance =
    totalAttendance > 0 ? `${Math.round((presentCount / totalAttendance) * 100)}%` : '—';

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Derived From Recorded Data Only"
        title="Academic Performance & Attendance Reports"
        description="Real-time summary metrics calculated strictly from recorded attendance entries, submissions, and entered grades."
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMetric label="Attendance entries" value={totalAttendance} />
        <StatMetric label="Average attendance" value={avgAttendance} />
        <StatMetric label="Published grades" value={db.grades.filter((g) => g.published).length} />
        <StatMetric label="Total submissions" value={db.submissions.length} />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
            <tr>
              <th className="py-3 px-5">Course</th>
              <th className="py-3 px-4 text-right">Enrolled</th>
              <th className="py-3 px-4 text-right">Attendance Records</th>
              <th className="py-3 px-4 text-right">Assignments</th>
              <th className="py-3 px-5 text-right">Grades Entered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {db.courses.map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-5 font-medium text-[#0B192C]">{c.title}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{c.enrolledStudentIds.length}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {db.attendance.filter((a) => a.courseId === c.id).length}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {db.assignments.filter((a) => a.courseId === c.id).length}
                </td>
                <td className="py-3 px-5 text-right font-mono tabular-nums">
                  {db.grades.filter((g) => g.courseId === c.id).length}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function NotificationsPage() {
  const { db, markAllNotificationsRead, markNotificationRead, navigate } = useApp();
  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        meta={`${db.notifications.filter((n) => !n.read).length} unread`}
        title="Notifications"
        description="Updates covering course configuration, announcements, assignments, events, and campus messaging."
        action={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-[#0B192C] hover:border-[#0B192C] cursor-pointer"
          >
            Mark All Read
          </button>
        }
      />

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {db.notifications.length === 0 ? (
          <EmptyState title="You're all caught up" description="No notifications yet." />
        ) : (
          db.notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                markNotificationRead(n.id);
                navigate(n.route);
              }}
              className={`w-full text-left px-5 py-4 flex items-start gap-3.5 hover:bg-slate-50 cursor-pointer ${
                n.read ? 'opacity-70' : 'bg-[#EEF2FF]/35'
              }`}
            >
              <Bell className="w-4 h-4 text-[#3730A3] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#0B192C]">{n.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">{n.detail}</p>
                <p className="text-[11px] text-slate-400 mt-1">{n.createdAt}</p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
