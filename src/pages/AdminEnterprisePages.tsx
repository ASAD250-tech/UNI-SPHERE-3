import React, { useState } from 'react';
import { Check, Settings2, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal, PageHeader, formatShortDate } from '../components/ui/Primitives';
import type { CourseRecord } from '../types';

export function AdminAcademicPage() {
  const { db, configureCourse, toggleEnrollment, openCourse } = useApp();
  const [editing, setEditing] = useState<CourseRecord | null>(null);

  const [code, setCode] = useState('');
  const [credits, setCredits] = useState('');
  const [instructorId, setInstructorId] = useState('');
  const [scheduleNote, setScheduleNote] = useState('');
  const [syllabusSummary, setSyllabusSummary] = useState('');
  const [assignW, setAssignW] = useState('');
  const [quizW, setQuizW] = useState('');
  const [midW, setMidW] = useState('');
  const [finalW, setFinalW] = useState('');
  const [labW, setLabW] = useState('');

  const teachers = db.users.filter((u) => u.role === 'teacher');
  const students = db.users.filter((u) => u.role === 'student');

  const openConfig = (course: CourseRecord) => {
    setEditing(course);
    setCode(course.code ?? '');
    setCredits(course.creditHours ? String(course.creditHours) : '');
    setInstructorId(course.instructorId ?? '');
    setScheduleNote(course.scheduleNote);
    setSyllabusSummary(course.syllabusSummary);
    setAssignW(course.gradingScheme.assignmentsWeight ? String(course.gradingScheme.assignmentsWeight) : '');
    setQuizW(course.gradingScheme.quizzesWeight ? String(course.gradingScheme.quizzesWeight) : '');
    setMidW(course.gradingScheme.midtermWeight ? String(course.gradingScheme.midtermWeight) : '');
    setFinalW(course.gradingScheme.finalWeight ? String(course.gradingScheme.finalWeight) : '');
    setLabW(course.gradingScheme.labWeight ? String(course.gradingScheme.labWeight) : '');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const teacher = teachers.find((t) => t.id === instructorId);
    const hasWeights = Boolean(assignW || quizW || midW || finalW || labW);
    configureCourse(editing.id, {
      code: code.trim() || null,
      creditHours: credits ? Number(credits) : null,
      instructorId: teacher?.id ?? null,
      instructorName: teacher?.name ?? null,
      scheduleNote: scheduleNote.trim() || 'Not yet configured',
      syllabusSummary: syllabusSummary.trim(),
      gradingScheme: {
        configured: hasWeights,
        assignmentsWeight: assignW ? Number(assignW) : 0,
        quizzesWeight: quizW ? Number(quizW) : 0,
        midtermWeight: midW ? Number(midW) : 0,
        finalWeight: finalW ? Number(finalW) : 0,
        labWeight: labW ? Number(labW) : 0,
        separateLabMarks: true,
      },
      status: code.trim() || teacher ? 'Active' : 'Configured',
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Departments, Semesters, Courses & Enrollment"
        title="Academic Management"
        description="Configure official course codes, credit hours, instructors, syllabi, grading weights, and enrollments for the six Computer Science courses."
      />

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
            <tr>
              <th className="py-3 px-5">Course</th>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Credits</th>
              <th className="py-3 px-4">Instructor</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {db.courses.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/60">
                <td className="py-3.5 px-5">
                  <button
                    type="button"
                    onClick={() => openCourse(c.id)}
                    className="font-semibold text-[#0B192C] hover:text-[#3730A3] text-left cursor-pointer"
                  >
                    {c.orderNumber}. {c.title}
                  </button>
                </td>
                <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                  {c.code ?? 'Unconfigured'}
                </td>
                <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                  {c.creditHours ?? '—'}
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-700">
                  {c.instructorName ?? 'Unassigned'}
                </td>
                <td className="py-3.5 px-4 text-xs font-medium text-slate-600">{c.status}</td>
                <td className="py-3.5 px-5 text-right">
                  <button
                    type="button"
                    onClick={() => openConfig(c)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                    <span>Configure</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Configure ${editing?.title ?? ''}`}
        description="Leave fields blank until official university values are approved."
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Course code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Official code"
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Credit hours</label>
              <input
                type="number"
                min="1"
                max="6"
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                placeholder="e.g. 3 or 4"
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Assigned instructor</label>
              <select
                value={instructorId}
                onChange={(e) => setInstructorId(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              >
                <option value="">Unassigned</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Lecture schedule</label>
            <input
              type="text"
              value={scheduleNote}
              onChange={(e) => setScheduleNote(e.target.value)}
              placeholder="e.g. Mon & Wed · 09:00 – 10:30"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Syllabus summary</label>
            <textarea
              rows={3}
              value={syllabusSummary}
              onChange={(e) => setSyllabusSummary(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-[#0B192C] mb-2">
              Grading Scheme Weights (%) — Optional
            </p>
            <div className="grid grid-cols-5 gap-2">
              <input type="number" placeholder="Assign" value={assignW} onChange={(e) => setAssignW(e.target.value)} className="h-9 px-2 text-xs font-mono border border-slate-300 rounded-lg" />
              <input type="number" placeholder="Quiz" value={quizW} onChange={(e) => setQuizW(e.target.value)} className="h-9 px-2 text-xs font-mono border border-slate-300 rounded-lg" />
              <input type="number" placeholder="Mid" value={midW} onChange={(e) => setMidW(e.target.value)} className="h-9 px-2 text-xs font-mono border border-slate-300 rounded-lg" />
              <input type="number" placeholder="Final" value={finalW} onChange={(e) => setFinalW(e.target.value)} className="h-9 px-2 text-xs font-mono border border-slate-300 rounded-lg" />
              <input type="number" placeholder="Lab" value={labW} onChange={(e) => setLabW(e.target.value)} className="h-9 px-2 text-xs font-mono border border-slate-300 rounded-lg" />
            </div>
          </div>

          {editing ? (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-[#0B192C] mb-2">Student Enrollment</p>
              <div className="flex flex-wrap gap-2">
                {students.map((st) => {
                  const enrolled = editing.enrolledStudentIds.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        toggleEnrollment(editing.id, st.id);
                        setEditing((prev) =>
                          prev
                            ? {
                                ...prev,
                                enrolledStudentIds: enrolled
                                  ? prev.enrolledStudentIds.filter((id) => id !== st.id)
                                  : [...prev.enrolledStudentIds, st.id],
                              }
                            : null
                        );
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                        enrolled
                          ? 'bg-[#0B192C] text-white border-[#0B192C]'
                          : 'bg-white text-slate-600 border-slate-300'
                      }`}
                    >
                      {st.name} {enrolled ? '✓' : '+'}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B192C] rounded-lg cursor-pointer"
            >
              Save Course Configuration
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function AdminCommunityPage() {
  const { db, approveEvent, deleteEvent, deleteListing } = useApp();
  const pendingEvents = db.events.filter((e) => e.status === 'Pending Approval');
  const flaggedListings = db.marketplace.filter((m) => m.reported);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Community Moderation"
        description="Approve pending campus events, review flagged marketplace listings, and monitor student community organizations."
      />

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#0B192C]">
          Pending event approvals ({pendingEvents.length})
        </h2>
        {pendingEvents.length === 0 ? (
          <p className="text-sm text-slate-500">All campus events are reviewed.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingEvents.map((ev) => (
              <div key={ev.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#0B192C]">{ev.title}</p>
                  <p className="text-xs text-slate-500">
                    {ev.date} · {ev.venue} · {ev.organizer}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => approveEvent(ev.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-700 text-white cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteEvent(ev.id)}
                    className="p-1.5 text-slate-400 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#0B192C]">
          Reported marketplace listings ({flaggedListings.length})
        </h2>
        {flaggedListings.length === 0 ? (
          <p className="text-sm text-slate-500">No marketplace listings are currently flagged.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {flaggedListings.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#0B192C]">{m.title}</p>
                  <p className="text-xs text-slate-500">Seller: {m.sellerName} · ${m.price}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteListing(m.id)}
                  className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 rounded-lg cursor-pointer"
                >
                  Remove Listing
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function AdminAuditPage() {
  const { db } = useApp();
  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.auditLogs.length} logged events`}
        title="Security & Audit Logs"
        description="Chronological record of grade entries, attendance updates, course configurations, role changes, and administrative actions."
      />
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500">
            <tr>
              <th className="py-3 px-5">Action Type</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Summary</th>
              <th className="py-3 px-5 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {db.auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="py-3 px-5 text-xs font-semibold text-[#3730A3] whitespace-nowrap">
                  {log.actionType}
                </td>
                <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                  {log.actorName} ({log.actorRole})
                </td>
                <td className="py-3 px-4 text-xs text-slate-600">{log.summary}</td>
                <td className="py-3 px-5 text-right font-mono text-xs text-slate-400 whitespace-nowrap">
                  {formatShortDate(log.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
