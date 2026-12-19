import React, { useMemo, useState } from 'react';
import { Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, Modal, PageHeader, formatShortDate } from '../components/ui/Primitives';
import type { Announcement } from '../types';

const CATEGORIES: Array<'All' | Announcement['category']> = [
  'All',
  'Academic',
  'Examination',
  'Campus',
  'Scholarship',
  'Administrative',
];

export function AnnouncementsPage() {
  const { db, currentUser, addAnnouncement, deleteAnnouncement, togglePinAnnouncement } = useApp();
  const [category, setCategory] = useState<'All' | Announcement['category']>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [formCat, setFormCat] = useState<Announcement['category']>('Academic');
  const [priority, setPriority] = useState<Announcement['priority']>('Standard');
  const [pinned, setPinned] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const canPublish = currentUser?.role === 'teacher' || currentUser?.role === 'admin';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...db.announcements]
      .filter((a) => (category === 'All' ? true : a.category === category))
      .filter((a) =>
        q
          ? a.title.toLowerCase().includes(q) ||
            a.body.toLowerCase().includes(q) ||
            a.department.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [db.announcements, category, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 5) {
      setFormError('Title must be at least 5 characters.');
      return;
    }
    if (body.trim().length < 15) {
      setFormError('Please provide a clear announcement message (at least 15 characters).');
      return;
    }
    addAnnouncement({
      title: title.trim(),
      body: body.trim(),
      category: formCat,
      priority,
      department: currentUser?.department ?? 'General',
      pinned,
    });
    setTitle('');
    setBody('');
    setPinned(false);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.announcements.length} notices published`}
        title="Announcements"
        description="Official university notices, examination schedules, and department updates ordered by pin status and priority."
        action={
          canPublish ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Notice</span>
            </button>
          ) : null
        }
      />

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                category === c ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter notices..."
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#3730A3]"
          />
        </div>
      </div>

      {/* Notices Feed */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No announcements match your filter"
          description="Try selecting a different category or clearing your search query."
          actionLabel="Clear Filters"
          onAction={() => {
            setCategory('All');
            setSearch('');
          }}
        />
      ) : (
        <div className="space-y-3.5">
          {filtered.map((a) => {
            const canManage =
              currentUser?.role === 'admin' || currentUser?.id === a.authorId;
            return (
              <article
                key={a.id}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {a.pinned ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#3730A3]">
                        <Pin className="w-3 h-3" />
                        Pinned
                      </span>
                    ) : null}
                    {a.pinned ? <span aria-hidden="true">·</span> : null}
                    <span className="font-medium text-slate-700">{a.category}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        a.priority === 'Urgent'
                          ? 'font-semibold text-red-700'
                          : a.priority === 'Important'
                            ? 'font-semibold text-amber-700'
                            : 'text-slate-500'
                      }
                    >
                      {a.priority} priority
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatShortDate(a.createdAt)}</span>
                  </div>

                  {canManage ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePinAnnouncement(a.id)}
                        className="text-xs font-medium text-slate-600 hover:text-[#3730A3] cursor-pointer"
                      >
                        {a.pinned ? 'Unpin' : 'Pin'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAnnouncement(a.id)}
                        aria-label="Delete announcement"
                        className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>

                <h2 className="font-display text-lg font-bold text-[#0B192C] leading-snug">
                  {a.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-4xl">{a.body}</p>
                <p className="pt-1 text-xs text-slate-500">
                  Posted by <span className="font-medium text-slate-700">{a.authorName}</span> ·{' '}
                  {a.department}
                </p>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish Campus Announcement"
        description="Visible immediately to signed-in campus members."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="ann-title" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Headline
            </label>
            <input
              id="ann-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lab 7 Submission Window Updated"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ann-cat" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Category
              </label>
              <select
                id="ann-cat"
                value={formCat}
                onChange={(e) => setFormCat(e.target.value as Announcement['category'])}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ann-pri" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Priority
              </label>
              <select
                id="ann-pri"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Announcement['priority'])}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              >
                <option value="Standard">Standard</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ann-body" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Message body
            </label>
            <textarea
              id="ann-body"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write complete details, deadlines, and contact guidance..."
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="rounded border-slate-300 text-[#3730A3]"
            />
            Pin this announcement to the top of the feed
          </label>

          {formError ? <p className="text-xs text-red-700 font-medium">{formError}</p> : null}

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
              Publish
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
