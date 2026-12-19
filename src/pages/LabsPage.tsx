import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, FlaskConical, Plus, Settings2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal, PageHeader } from '../components/ui/Primitives';

export function LabsPage() {
  const {
    db,
    currentUser,
    selectedLabId,
    setSelectedLabId,
    openCourse,
    updateLabConfig,
    addLabTask,
    navigate,
  } = useApp();

  const [configOpen, setConfigOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);

  const activeLab = db.labs.find((l) => l.id === selectedLabId) ?? null;

  const [schedule, setSchedule] = useState('');
  const [room, setRoom] = useState('');
  const [manualFileName, setManualFileName] = useState('');
  const [instructions, setInstructions] = useState('');

  const [taskTitle, setTaskTitle] = useState('');
  const [taskInstr, setTaskInstr] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('2027-01-15');
  const [taskMax, setTaskMax] = useState('');

  if (!currentUser) return null;

  const canManage = currentUser.role === 'admin' || currentUser.role === 'teacher';

  if (!activeLab) {
    return (
      <div className="space-y-6">
        <PageHeader
          meta="6 Separate Course Laboratory Modules"
          title="Lab Management System"
          description="Each Computer Science course maintains a dedicated laboratory workspace with separate schedules, manuals, tasks, submissions, attendance, and lab marks."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {db.labs.map((lab) => {
            const course = db.courses.find((c) => c.id === lab.courseId);
            return (
              <article
                key={lab.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-indigo-300 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[#3730A3] font-semibold">
                      <FlaskConical className="w-3.5 h-3.5" />
                      Course {course?.orderNumber}
                    </span>
                    <span className="tabular-nums">{lab.tasks.length} tasks</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0B192C] leading-snug">
                    {lab.title}
                  </h2>
                  <p className="text-xs text-slate-500">Parent course: {course?.title}</p>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {lab.overview}
                  </p>
                  <div className="pt-1 text-xs text-slate-500 space-y-1">
                    <p>Instructor: {lab.instructorName ?? 'Not yet assigned'}</p>
                    <p>Schedule: {lab.schedule}</p>
                    <p>Room: {lab.room}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedLabId(lab.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#3730A3] cursor-pointer"
                  >
                    <span>Open Lab</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  {course ? (
                    <button
                      type="button"
                      onClick={() => openCourse(course.id)}
                      className="text-xs font-medium text-slate-600 hover:text-[#3730A3] cursor-pointer"
                    >
                      View Course
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  const parentCourse = db.courses.find((c) => c.id === activeLab.courseId);
  const labGrades = db.grades.filter(
    (g) =>
      g.courseId === activeLab.courseId &&
      g.isLab &&
      (currentUser.role === 'student' ? g.studentId === currentUser.id && g.published : true)
  );
  const labAttendance = db.attendance.filter(
    (a) =>
      a.courseId === activeLab.courseId &&
      a.sessionType === 'Lab' &&
      (currentUser.role === 'student' ? a.studentId === currentUser.id : true)
  );

  const openConfigModal = () => {
    setSchedule(activeLab.schedule);
    setRoom(activeLab.room);
    setManualFileName(activeLab.manualFileName ?? '');
    setInstructions(activeLab.instructions);
    setConfigOpen(true);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateLabConfig(activeLab.id, {
      schedule: schedule.trim() || 'Not yet configured',
      room: room.trim() || 'Not yet assigned',
      manualFileName: manualFileName.trim() || undefined,
      instructions: instructions.trim() || activeLab.instructions,
    });
    setConfigOpen(false);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (taskTitle.trim().length < 3) return;
    addLabTask(activeLab.id, {
      title: taskTitle.trim(),
      instructions: taskInstr.trim() || 'Complete the assigned lab procedure and upload your work.',
      deadline: taskDeadline,
      maxMarks: taskMax ? Number(taskMax) : null,
    });
    setTaskTitle('');
    setTaskInstr('');
    setTaskMax('');
    setTaskOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSelectedLabId(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all labs</span>
        </button>
        {parentCourse ? (
          <button
            type="button"
            onClick={() => openCourse(parentCourse.id)}
            className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
          >
            Open parent course: {parentCourse.title}
          </button>
        ) : null}
      </div>

      <PageHeader
        meta={`Linked to Course ${parentCourse?.orderNumber} · ${parentCourse?.title}`}
        title={activeLab.title}
        description={activeLab.overview}
        action={
          canManage ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openConfigModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-[#0B192C] hover:border-[#0B192C] cursor-pointer"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>Configure Lab</span>
              </button>
              <button
                type="button"
                onClick={() => setTaskOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Lab Task</span>
              </button>
            </div>
          ) : null
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0B192C]">Lab Details</h2>
            <dl className="divide-y divide-slate-100 text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">Lab Instructor</dt>
                <dd className="font-medium text-[#0B192C]">
                  {activeLab.instructorName ?? 'Not yet assigned'}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">Schedule</dt>
                <dd className="font-medium text-[#0B192C]">{activeLab.schedule}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">Room / Facility</dt>
                <dd className="font-medium text-[#0B192C]">{activeLab.room}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">Lab Manual</dt>
                <dd className="font-mono text-xs text-slate-700">
                  {activeLab.manualFileName ?? 'Not yet uploaded'}
                </dd>
              </div>
            </dl>
            <div className="pt-2 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 mb-1">Instructions</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{activeLab.instructions}</p>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0B192C]">
                Lab Attendance &amp; Marks
              </h2>
              <button
                type="button"
                onClick={() => navigate('/attendance')}
                className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
              >
                Attendance
              </button>
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              Recorded lab attendance entries: {labAttendance.length} · Published lab marks:{' '}
              {labGrades.length}
            </p>
            <p className="text-xs text-slate-500">
              Lab marks are tracked separately from lecture grades once grading weights are
              configured.
            </p>
          </section>
        </div>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#0B192C]">
            Lab Tasks &amp; Practical Assignments
          </h2>
          {activeLab.tasks.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No lab tasks have been published yet. Assigned instructors can add practical tasks,
              instructions, and deadlines here.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {activeLab.tasks.map((t) => (
                <div key={t.id} className="py-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-sm font-bold text-[#0B192C]">{t.title}</h3>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      Due {t.deadline}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{t.instructions}</p>
                  <p className="text-[11px] text-slate-400">
                    Max Marks: {t.maxMarks ?? 'Unconfigured'} · Created {t.createdAt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal open={configOpen} onClose={() => setConfigOpen(false)} title={`Configure ${activeLab.title}`}>
        <form onSubmit={handleSaveConfig} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Schedule</label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="e.g. Tuesdays · 14:00 – 17:00"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Lab room</label>
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="e.g. Innovation Lab 204"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">
              Lab manual filename (metadata)
            </label>
            <input
              type="text"
              value={manualFileName}
              onChange={(e) => setManualFileName(e.target.value)}
              placeholder="Lab_Manual.pdf"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Instructions</label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfigOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B192C] rounded-lg cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={taskOpen} onClose={() => setTaskOpen(false)} title="Publish Lab Task">
        <form onSubmit={handleAddTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Task title</label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Lab 01: Environment Setup & Verification"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">Deadline</label>
              <input
                type="date"
                value={taskDeadline}
                onChange={(e) => setTaskDeadline(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1">
                Max marks (optional)
              </label>
              <input
                type="number"
                min="0"
                value={taskMax}
                onChange={(e) => setTaskMax(e.target.value)}
                placeholder="10"
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-1">Instructions</label>
            <textarea
              rows={3}
              value={taskInstr}
              onChange={(e) => setTaskInstr(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTaskOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B192C] rounded-lg cursor-pointer"
            >
              Publish Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
