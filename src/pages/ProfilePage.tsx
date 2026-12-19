import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { PageHeader, getInitials, roleLabel } from '../components/ui/Primitives';

export function ProfilePage() {
  const { currentUser, updateProfile } = useApp();
  const [name, setName] = useState(currentUser?.name ?? '');
  const [department, setDepartment] = useState(currentUser?.department ?? '');
  const [yearOrTitle, setYearOrTitle] = useState(currentUser?.yearOrTitle ?? '');
  const [bio, setBio] = useState(currentUser?.bio ?? '');
  const [skillsInput, setSkillsInput] = useState(currentUser?.skills.join(', ') ?? '');
  const [officeHours, setOfficeHours] = useState(currentUser?.officeHours ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setDepartment(currentUser.department);
    setYearOrTitle(currentUser.yearOrTitle);
    setBio(currentUser.bio);
    setSkillsInput(currentUser.skills.join(', '));
    setOfficeHours(currentUser.officeHours ?? '');
    setPhone(currentUser.phone ?? '');
  }, [currentUser]);

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    updateProfile({
      name: name.trim(),
      department: department.trim(),
      yearOrTitle: yearOrTitle.trim(),
      bio: bio.trim(),
      skills: skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      officeHours: officeHours.trim() || undefined,
      phone: phone.trim() || undefined,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        meta={`${roleLabel(currentUser.role)} · ${currentUser.identifier}`}
        title="User Profile"
        description="Manage how your academic identity, department details, and skills appear across UNI SPHERE."
      />

      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-16 h-16 rounded-xl bg-[#0B192C] text-white font-display text-xl font-bold flex items-center justify-center shrink-0">
          {getInitials(currentUser.name)}
        </div>
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-[#0B192C]">{currentUser.name}</h2>
          <p className="text-sm text-slate-600">{currentUser.yearOrTitle}</p>
          <p className="text-xs text-slate-500 font-mono">
            {currentUser.email} · Joined {currentUser.joinedAt}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <h3 className="font-display text-base font-bold text-[#0B192C]">Edit profile details</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Full name
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>
          <div>
            <label htmlFor="prof-dept" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Department
            </label>
            <input
              id="prof-dept"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-title" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Year / Academic title
            </label>
            <input
              id="prof-title"
              type="text"
              value={yearOrTitle}
              onChange={(e) => setYearOrTitle(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Contact number (optional)
            </label>
            <input
              id="prof-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-bio" className="block text-xs font-semibold text-[#0B192C] mb-1">
            Bio
          </label>
          <textarea
            id="prof-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
          />
        </div>

        <div>
          <label htmlFor="prof-skills" className="block text-xs font-semibold text-[#0B192C] mb-1">
            Skills &amp; research interests (comma separated)
          </label>
          <input
            id="prof-skills"
            type="text"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
          />
        </div>

        {currentUser.role === 'teacher' ? (
          <div>
            <label htmlFor="prof-hours" className="block text-xs font-semibold text-[#0B192C] mb-1">
              Office hours &amp; room
            </label>
            <input
              id="prof-hours"
              type="text"
              value={officeHours}
              onChange={(e) => setOfficeHours(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#3730A3]"
            />
          </div>
        ) : null}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-[#173054] cursor-pointer"
          >
            Save Profile Changes
          </button>
        </div>
      </form>
    </div>
  );
}
