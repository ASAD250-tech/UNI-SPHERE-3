import React, { useMemo, useState } from 'react';
import { MapPin, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, Modal, PageHeader } from '../components/ui/Primitives';
import type { LostFoundItem } from '../types';

export function LostFoundPage() {
  const { db, currentUser, addLostFound, toggleLostFoundStatus, deleteLostFound } = useApp();
  const [filter, setFilter] = useState<'All' | 'Lost' | 'Found' | 'Resolved'>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [type, setType] = useState<'Lost' | 'Found'>('Lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LostFoundItem['category']>('Other');
  const [location, setLocation] = useState('');
  const [dateOccurred, setDateOccurred] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [contactNote, setContactNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.lostFound
      .filter((item) => {
        if (filter === 'Resolved') return item.status === 'Resolved';
        if (filter === 'Lost') return item.type === 'Lost' && item.status === 'Open';
        if (filter === 'Found') return item.type === 'Found' && item.status === 'Open';
        return true;
      })
      .filter((item) =>
        q
          ? item.title.toLowerCase().includes(q) ||
            item.location.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q)
          : true
      );
  }, [db.lostFound, filter, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 4 || location.trim().length < 3) {
      setError('Please enter both an item title and campus location.');
      return;
    }
    addLostFound({
      type,
      title: title.trim(),
      category,
      location: location.trim(),
      dateOccurred,
      description: description.trim() || 'No additional details provided.',
      contactNote: contactNote.trim() || 'Contact via UNI SPHERE messages.',
    });
    setTitle('');
    setLocation('');
    setDescription('');
    setContactNote('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.lostFound.filter((i) => i.status === 'Open').length} open reports`}
        title="Lost and Found"
        description="Report misplaced belongings or log items recovered across lecture halls, labs, and residence areas."
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Report Item</span>
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {(['All', 'Lost', 'Found', 'Resolved'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                filter === tab ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search item or location..."
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#3730A3]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No reports match this view"
          description="File a new lost or found report so the campus community can help reconnect the item."
          actionLabel="Report Item"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const canManage =
              currentUser?.role === 'admin' || currentUser?.id === item.reporterId;
            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        item.status === 'Resolved'
                          ? 'text-slate-500'
                          : item.type === 'Lost'
                            ? 'text-red-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {item.status === 'Resolved' ? `${item.type} · Resolved` : item.type}
                    </span>
                    <span className="text-slate-400 font-mono tabular-nums">{item.dateOccurred}</span>
                  </div>
                  <h2 className="font-display text-base font-bold text-[#0B192C]">{item.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {item.location} · {item.category}
                    </span>
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-500 truncate">{item.contactNote}</p>
                  {canManage ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleLostFoundStatus(item.id)}
                        className="text-xs font-semibold text-[#3730A3] hover:underline cursor-pointer"
                      >
                        {item.status === 'Open' ? 'Mark Resolved' : 'Reopen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLostFound(item.id)}
                        aria-label="Delete report"
                        className="p-1 text-slate-400 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submit Lost or Found Report"
        description="Provide clear identifiers and pickup instructions."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-200/70 rounded-lg">
            {(['Lost', 'Found'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`py-2 text-sm font-semibold rounded-md cursor-pointer ${
                  type === t ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
                }`}
              >
                {t} Item
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="lf-title" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Item name
            </label>
            <input
              id="lf-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Black Leather Wallet or Lab Notebook"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lf-cat" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Category
              </label>
              <select
                id="lf-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as LostFoundItem['category'])}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              >
                <option>ID Card</option>
                <option>Electronics</option>
                <option>Books</option>
                <option>Keys</option>
                <option>Apparel</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="lf-date" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Date
              </label>
              <input
                id="lf-date"
                type="date"
                value={dateOccurred}
                onChange={(e) => setDateOccurred(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lf-loc" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Location
            </label>
            <input
              id="lf-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Central Library, Floor 2"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div>
            <label htmlFor="lf-desc" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Description
            </label>
            <textarea
              id="lf-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Distinctive marks, color, or contents..."
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div>
            <label htmlFor="lf-contact" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Handover / contact instructions
            </label>
            <input
              id="lf-contact"
              type="text"
              value={contactNote}
              onChange={(e) => setContactNote(e.target.value)}
              placeholder="e.g. Dropped off at Security Desk A"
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
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
