import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_IMAGES } from '../data/assets';
import { EmptyState, MediaFrame, Modal, PageHeader } from '../components/ui/Primitives';
import type { MarketplaceListing } from '../types';

const CATEGORIES: Array<'All' | MarketplaceListing['category']> = [
  'All',
  'Textbooks',
  'Electronics',
  'Study Gear',
  'Dorm',
  'Lab Equipment',
];

export function MarketplacePage() {
  const { db, currentUser, addListing, updateListingStatus, deleteListing, startConversation, navigate } =
    useApp();
  const [category, setCategory] = useState<'All' | MarketplaceListing['category']>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formCat, setFormCat] = useState<MarketplaceListing['category']>('Textbooks');
  const [condition, setCondition] = useState<MarketplaceListing['condition']>('Like New');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('Central Library Café');
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.marketplace
      .filter((m) => (category === 'All' ? true : m.category === category))
      .filter((m) =>
        q ? m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) : true
      );
  }, [db.marketplace, category, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const numPrice = Number(price);
    if (title.trim().length < 4) {
      setError('Please enter a descriptive item title.');
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      setError('Enter a valid non-negative price.');
      return;
    }
    addListing({
      title: title.trim(),
      description: description.trim() || 'Campus pickup available.',
      category: formCat,
      condition,
      price: Math.round(numPrice),
      location: location.trim() || 'On Campus',
      imageUrl: formCat === 'Textbooks' ? CAMPUS_IMAGES.marketplaceTextbooks : undefined,
    });
    setTitle('');
    setDescription('');
    setPrice('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.marketplace.filter((m) => m.status === 'Available').length} available listings`}
        title="Campus Marketplace"
        description="Buy, sell, or trade textbooks, lab kits, electronics, and study essentials directly with fellow students on campus."
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Post Listing</span>
          </button>
        }
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                category === c
                  ? 'bg-white text-[#0B192C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings..."
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#3730A3]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No marketplace listings found"
          description="Try another category or post an item you no longer need."
          actionLabel="Post Listing"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((m) => {
            const isOwner = currentUser?.id === m.sellerId || currentUser?.role === 'admin';
            return (
              <article
                key={m.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                {m.imageUrl ? (
                  <MediaFrame src={m.imageUrl} alt={m.title} aspectClass="aspect-[16/10]" />
                ) : (
                  <div className="aspect-[16/10] bg-[#0B192C] text-white px-6 flex flex-col justify-between py-5">
                    <span className="text-xs text-indigo-200 font-medium">{m.category}</span>
                    <span className="font-display text-lg font-bold leading-snug line-clamp-2">
                      {m.title}
                    </span>
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        {m.category} · {m.condition}
                      </span>
                      <span
                        className={
                          m.status === 'Available'
                            ? 'font-semibold text-emerald-700'
                            : m.status === 'Reserved'
                              ? 'font-semibold text-amber-700'
                              : 'text-slate-400'
                        }
                      >
                        {m.status}
                      </span>
                    </div>
                    <h2 className="font-display text-base font-bold text-[#0B192C] leading-snug">
                      {m.title}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {m.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-xl font-bold text-[#0B192C] tabular-nums">
                        {m.price === 0 ? 'Free' : `$${m.price}`}
                      </span>
                      <span className="text-[11px] text-slate-500 truncate">
                        {m.sellerName} · {m.location}
                      </span>
                    </div>

                    {isOwner ? (
                      <div className="flex items-center justify-between gap-2">
                        <select
                          aria-label={`Availability for ${m.title}`}
                          value={m.status}
                          onChange={(e) =>
                            updateListingStatus(m.id, e.target.value as MarketplaceListing['status'])
                          }
                          className="text-xs border border-slate-200 rounded-md px-2 py-1.5 bg-white focus:outline-none focus:border-[#3730A3]"
                        >
                          <option value="Available">Available</option>
                          <option value="Reserved">Reserved</option>
                          <option value="Sold">Sold</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteListing(m.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          startConversation(
                            m.sellerId,
                            `Marketplace inquiry: ${m.title}`,
                            '',
                            `Hi ${m.sellerName}, is "${m.title}" still available for pickup at ${m.location}?`
                          );
                          navigate('/messages');
                        }}
                        className="w-full py-2 text-xs font-semibold rounded-lg border border-slate-300 text-[#0B192C] hover:border-[#0B192C] transition-colors cursor-pointer"
                      >
                        Message Seller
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
        title="Post Marketplace Listing"
        description="Offer textbooks, equipment, or study gear to fellow campus members."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="mkt-title" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Item title
            </label>
            <input
              id="mkt-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Linear Algebra Done Right (4th Ed.)"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="mkt-price" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Price ($)
              </label>
              <input
                id="mkt-price"
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="30"
                className="w-full h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              />
            </div>
            <div>
              <label htmlFor="mkt-cat" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Category
              </label>
              <select
                id="mkt-cat"
                value={formCat}
                onChange={(e) => setFormCat(e.target.value as MarketplaceListing['category'])}
                className="w-full h-10 px-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mkt-cond" className="block text-xs font-semibold text-[#0B192C] mb-1">
                Condition
              </label>
              <select
                id="mkt-cond"
                value={condition}
                onChange={(e) => setCondition(e.target.value as MarketplaceListing['condition'])}
                className="w-full h-10 px-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
              >
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="mkt-loc" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Preferred campus pickup location
            </label>
            <input
              id="mkt-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>

          <div>
            <label htmlFor="mkt-desc" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Description
            </label>
            <textarea
              id="mkt-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include edition, wear details, or included accessories..."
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
              Publish Listing
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
