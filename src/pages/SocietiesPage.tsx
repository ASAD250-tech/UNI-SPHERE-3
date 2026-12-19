import React, { useMemo, useState } from 'react';
import { Calendar, Check, MapPin, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, PageHeader } from '../components/ui/Primitives';
import type { Society } from '../types';

const CATEGORIES: Array<'All' | Society['category']> = [
  'All',
  'Technology',
  'Academic',
  'Arts',
  'Service',
  'Sports',
];

export function SocietiesPage() {
  const { db, currentUser, toggleSocietyMembership } = useApp();
  const [category, setCategory] = useState<'All' | Society['category']>('All');

  const filtered = useMemo(
    () => db.societies.filter((s) => (category === 'All' ? true : s.category === category)),
    [db.societies, category]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${db.societies.length} active societies`}
        title="Societies"
        description="Join academic circles, engineering collectives, editorial guilds, and civic outreach teams recognized on campus."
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
          title="No societies in this category"
          description="Browse all campus societies to explore active organizations."
          actionLabel="Show All"
          onAction={() => setCategory('All')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((soc) => {
            const joined = currentUser ? soc.memberIds.includes(currentUser.id) : false;
            const totalMembers = soc.baseMemberCount + soc.memberIds.length;
            return (
              <article
                key={soc.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#3730A3]">{soc.category}</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {totalMembers} members
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0B192C]">{soc.name}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{soc.description}</p>

                  <div className="pt-2 space-y-1 text-xs text-slate-600">
                    <p>
                      <span className="text-slate-400">Student lead:</span>{' '}
                      <span className="font-medium text-slate-800">{soc.leadName}</span> ·{' '}
                      <span className="text-slate-400">Advisor:</span> {soc.facultyAdvisor}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{soc.meetingSchedule}</span>
                      <span aria-hidden="true">·</span>
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{soc.location}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Next: <span className="font-medium text-[#0B192C]">{soc.nextActivity}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleSocietyMembership(soc.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      joined
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-[#0B192C] text-white hover:bg-[#173054]'
                    }`}
                  >
                    {joined ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Joined</span>
                      </>
                    ) : (
                      <span>Join Society</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
