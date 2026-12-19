import React, { useMemo, useState } from 'react';
import { Calendar, Check, MapPin, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_IMAGES } from '../data/assets';
import { EmptyState, MediaFrame, Modal, PageHeader } from '../components/ui/Primitives';
import type { CampusEvent } from '../types';

const CATEGORIES: Array<'All' | CampusEvent['category']> = [
  'All',
  'Symposium',
  'Workshop',
  'Career',
  'Cultural',
  'Sports',
];

export function EventsPage() {
  const { db, currentUser, addEvent, toggleEventRsvp, deleteEvent } = useApp();
  const [category, setCategory] = useState<'All' | CampusEvent['category']>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formCat, setFormCat] = useState<CampusEvent['category']>('Workshop');
  const [date, setDate] = useState('2027-01-18');
  const [time, setTime] = useState('14:00 – 16:00');
  const [venue, setVenue] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [capacity, setCapacity] = useState('80');
  const [error, setError] = useState<string | null>(null);

  const canCreate = currentUser?.role === 'teacher' || currentUser?.role === 'admin';

  const filtered = useMemo(
    () => db.events.filter((e) => (category === 'All' ? true : e.category === category)),
    [db.events, category]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 4 || venue.trim().length < 3) {
      setError('Please enter both an event title and venue.');
      return;
    }
    addEvent({
      title: title.trim(),
      description: description.trim() || 'Open to all university students and faculty.',
      category: formCat,
      date,
      time: time.trim() || 'TBA',
      venue: venue.trim(),
      organizer: organizer.trim() || currentUser?.department || 'University Events',
      capacity: Math.max(10, Number(capacity) || 50),
      imageUrl: formCat === 'Symposium' ? CAMPUS_IMAGES.eventAuditorium : undefined,
    });
    setTitle('');
    setDescription('');
    setVenue('');
    setOrganizer('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.events.length} scheduled events`}
        title="University Events"
        description="Symposia, technical workshops, career clinics, and cultural gatherings with one-click seat reservation."
        action={
          canCreate ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Create Event</span>
            </button>
          ) : null
        }
      />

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

      {filtered.length === 0 ? (
        <EmptyState
          title="No events scheduled in this category"
          description="Check all categories to see upcoming talks and workshops."
          actionLabel="View All Events"
          onAction={() => setCategory('All')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((ev) => {
            const attending = currentUser ? ev.rsvpUserIds.includes(currentUser.id) : false;
            return (
              <article
                key={ev.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                {ev.imageUrl ? (
                  <MediaFrame src={ev.imageUrl} alt={ev.title} aspectClass="aspect-[16/9]" />
                ) : (
                  <div className="aspect-[16/9] bg-gradient-to-br from-[#0B192C] to-[#1D3557] p-6 flex flex-col justify-between text-white">
                    <span className="text-xs font-medium text-indigo-200">{ev.category}</span>
                    <h3 className="font-display text-xl font-bold leading-tight">{ev.title}</h3>
                  </div>
                )}

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#3730A3]">{ev.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.organizer}</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#0B192C]">{ev.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{ev.description}</p>
                    <div className="pt-2 space-y-1 text-xs text-slate-600">
                      <p className="flex items-center gap-2 font-mono tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {ev.date} · {ev.time}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{ev.venue}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {ev.rsvpUserIds.length} / {ev.capacity} registered
                    </span>
                    <div className="flex items-center gap-2">
                      {currentUser?.role === 'admin' ? (
                        <button
                          type="button"
                          onClick={() => deleteEvent(ev.id)}
                          aria-label="Delete event"
                          className="p-2 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => toggleEventRsvp(ev.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          attending
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-[#0B192C] text-white hover:bg-[#173054]'
                        }`}
                      >
                        {attending ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Seat Reserved</span>
                          </>
                        ) : (
                          <span>Reserve Seat</span>
                        )}
                      </button>
                    </div>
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
        title="Schedule Campus Event"
        description="Admins publish immediately; member events go to admin review first."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="ev-title" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Event title
            </label>
            <input
              id="ev-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Faculty Colloquium on Climate Data"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ev-cat" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Category
              </label>
              <select
                id="ev-cat"
                value={formCat}
                onChange={(e) => setFormCat(e.target.value as CampusEvent['category'])}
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
              <label htmlFor="ev-cap" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Capacity
              </label>
              <input
                id="ev-cap"
                type="number"
                min="10"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ev-date" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Date
              </label>
              <input
                id="ev-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
            <div>
              <label htmlFor="ev-time" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Time window
              </label>
              <input
                id="ev-time"
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ev-venue" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Venue
              </label>
              <input
                id="ev-venue"
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Auditorium B"
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
            <div>
              <label htmlFor="ev-org" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Organizer
              </label>
              <input
                id="ev-org"
                type="text"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder="Department or Society"
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ev-desc" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Description
            </label>
            <textarea
              id="ev-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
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
              Publish Event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
