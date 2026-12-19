import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, Modal, PageHeader } from '../components/ui/Primitives';

export function TeammatesPage() {
  const { db, currentUser, addTeammatePost, toggleTeammateInterest, deleteTeammatePost } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [projectTitle, setProjectTitle] = useState('');
  const [courseOrEvent, setCourseOrEvent] = useState('');
  const [summary, setSummary] = useState('');
  const [rolesInput, setRolesInput] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [teamSize, setTeamSize] = useState('2 / 4 members');
  const [deadline, setDeadline] = useState('2027-01-25');
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.teammates.filter((p) =>
      q
        ? p.projectTitle.toLowerCase().includes(q) ||
          p.courseOrEvent.toLowerCase().includes(q) ||
          p.skills.some((s) => s.toLowerCase().includes(q)) ||
          p.rolesNeeded.some((r) => r.toLowerCase().includes(q))
        : true
    );
  }, [db.teammates, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (projectTitle.trim().length < 5 || summary.trim().length < 15) {
      setError('Please include a clear project title and brief summary.');
      return;
    }
    const rolesNeeded = rolesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const skills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    addTeammatePost({
      projectTitle: projectTitle.trim(),
      courseOrEvent: courseOrEvent.trim() || 'Independent Project',
      summary: summary.trim(),
      rolesNeeded: rolesNeeded.length > 0 ? rolesNeeded : ['Collaborator'],
      skills: skills.length > 0 ? skills : ['Research'],
      teamSize: teamSize.trim() || '2 / 4 members',
      deadline,
    });
    setProjectTitle('');
    setCourseOrEvent('');
    setSummary('');
    setRolesInput('');
    setSkillsInput('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.teammates.filter((t) => t.status === 'Recruiting').length} open calls`}
        title="Project Teammates"
        description="Recruit collaborators across departments for senior capstones, hackathons, research studies, and design studios."
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Post Request</span>
          </button>
        }
      />

      <div className="relative w-full sm:w-80">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by role, course, or skill..."
          className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#3730A3]"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No project teammate calls found"
          description="Try clearing your search or publish your own project idea to find collaborators."
          actionLabel="Post Request"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((p) => {
            const applied = currentUser ? p.applicantIds.includes(currentUser.id) : false;
            const isOwner = currentUser?.id === p.authorId || currentUser?.role === 'admin';
            return (
              <article
                key={p.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-[#3730A3]">{p.courseOrEvent}</span>
                      {' · '}
                      {p.teamSize}
                      {' · '}
                      Apply by <span className="font-mono tabular-nums">{p.deadline}</span>
                    </p>
                    <h2 className="font-display text-lg font-bold text-[#0B192C]">
                      {p.projectTitle}
                    </h2>
                  </div>
                  <span
                    className={`text-xs font-semibold shrink-0 ${
                      p.status === 'Recruiting' ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed max-w-4xl">{p.summary}</p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
                  <div className="space-y-1 text-xs text-slate-600">
                    <p>
                      <span className="text-slate-400">Roles needed:</span>{' '}
                      <span className="font-medium text-[#0B192C]">{p.rolesNeeded.join(', ')}</span>
                    </p>
                    <p>
                      <span className="text-slate-400">Skills:</span> {p.skills.join(' · ')}
                    </p>
                    <p className="text-slate-400">
                      Lead: {p.authorName} ({p.department}) · {p.applicantIds.length} interested
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isOwner ? (
                      <button
                        type="button"
                        onClick={() => deleteTeammatePost(p.id)}
                        aria-label="Remove project request"
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleTeammateInterest(p.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          applied
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-[#0B192C] text-white hover:bg-[#173054]'
                        }`}
                      >
                        {applied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Interest Sent</span>
                          </>
                        ) : (
                          <span>Express Interest</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Post Teammate Request"
        description="Describe your project goal and the skills you are looking for."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="tm-title" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Project title
            </label>
            <input
              id="tm-title"
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g. Offline Campus Study Planner"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tm-course" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Course or competition
              </label>
              <input
                id="tm-course"
                type="text"
                value={courseOrEvent}
                onChange={(e) => setCourseOrEvent(e.target.value)}
                placeholder="CS-401 Capstone"
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
            <div>
              <label htmlFor="tm-size" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Current team size
              </label>
              <input
                id="tm-size"
                type="text"
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tm-summary" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Summary
            </label>
            <textarea
              id="tm-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Explain what your team is building and weekly expectations..."
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tm-roles" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Roles needed (comma separated)
              </label>
              <input
                id="tm-roles"
                type="text"
                value={rolesInput}
                onChange={(e) => setRolesInput(e.target.value)}
                placeholder="Backend Dev, Designer"
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
            <div>
              <label htmlFor="tm-skills" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Skills (comma separated)
              </label>
              <input
                id="tm-skills"
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="React, Python, Figma"
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tm-deadline" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Target formation date
            </label>
            <input
              id="tm-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          {error ? <p className="text-xs font-medium text-red-700">{error}</p> : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B192C] rounded-lg hover:bg-[#173054] cursor-pointer"
            >
              Publish Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
