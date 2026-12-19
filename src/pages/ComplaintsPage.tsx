import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, Modal, PageHeader } from '../components/ui/Primitives';
import type { ComplaintItem } from '../types';

export function ComplaintsPage() {
  const { db, currentUser, addComplaint, updateComplaint } = useApp();
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintItem['status']>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ComplaintItem['category']>('Facilities');
  const [priority, setPriority] = useState<ComplaintItem['priority']>('Medium');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const visible = useMemo(() => {
    return db.complaints
      .filter((c) => {
        if (currentUser?.role === 'admin') return true;
        return c.submittedById === currentUser?.id || !c.anonymous;
      })
      .filter((c) => (statusFilter === 'All' ? true : c.status === statusFilter));
  }, [db.complaints, currentUser, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 5 || description.trim().length < 15) {
      setError('Please enter a descriptive title and at least 15 characters of detail.');
      return;
    }
    addComplaint({
      title: title.trim(),
      category,
      priority,
      location: location.trim() || undefined,
      description: description.trim(),
      anonymous,
    });
    setTitle('');
    setLocation('');
    setDescription('');
    setAnonymous(false);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.complaints.filter((c) => c.status !== 'Resolved').length} active tickets`}
        title="Complaints & Feedback"
        description="Submit facility maintenance issues, academic concerns, or portal suggestions and track administrative review updates."
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Feedback</span>
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        {(['All', 'Submitted', 'In Review', 'Resolved'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              statusFilter === s
                ? 'bg-white text-[#0B192C] shadow-xs'
                : 'text-slate-600 hover:text-[#0B192C]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No feedback tickets in this status"
          description="Submit a new report if you notice a campus issue or have a constructive suggestion."
          actionLabel="Submit Feedback"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {visible.map((c) => (
            <article key={c.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#0B192C]">{c.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Priority: {c.priority}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{c.createdAt}</span>
                </div>

                {currentUser?.role === 'admin' ? (
                  <select
                    aria-label={`Update status for ${c.title}`}
                    value={c.status}
                    onChange={(e) =>
                      updateComplaint(c.id, e.target.value as ComplaintItem['status'], c.adminNote)
                    }
                    className="text-xs border border-slate-300 rounded-md px-2.5 py-1 bg-white"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="In Review">In Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                ) : (
                  <span
                    className={`text-xs font-semibold ${
                      c.status === 'Resolved'
                        ? 'text-emerald-700'
                        : c.status === 'In Review'
                          ? 'text-[#3730A3]'
                          : 'text-slate-600'
                    }`}
                  >
                    {c.status}
                  </span>
                )}
              </div>

              <h2 className="font-display text-lg font-bold text-[#0B192C]">{c.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{c.description}</p>
              <p className="text-xs text-slate-500">
                Submitted by {c.submittedByName}
                {c.location ? ` · Location: ${c.location}` : ''}
              </p>

              {c.adminNote ? (
                <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-700 bg-slate-50 rounded-lg px-4 py-3">
                  <span className="font-semibold text-[#0B192C]">Administrative response: </span>
                  {c.adminNote}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submit Complaint or Feedback"
        description="Tickets appear in the Administration Console for review."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cmp-title" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Subject
            </label>
            <input
              id="cmp-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Air conditioning fault in Lab 204"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cmp-cat" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Category
              </label>
              <select
                id="cmp-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintItem['category'])}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              >
                <option>Facilities</option>
                <option>Academic</option>
                <option>IT &amp; Portal</option>
                <option>Hostel</option>
                <option>Library</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="cmp-pri" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Priority
              </label>
              <select
                id="cmp-pri"
                value={priority}
                onChange={(e) => setPriority(e.target.value as ComplaintItem['priority'])}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="cmp-loc" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Location (optional)
            </label>
            <input
              id="cmp-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Building & room number"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div>
            <label htmlFor="cmp-desc" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Detailed description
            </label>
            <textarea
              id="cmp-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="rounded border-slate-300 text-[#3730A3]"
            />
            Hide my name from the displayed ticket summary
          </label>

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
              Submit Ticket
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
