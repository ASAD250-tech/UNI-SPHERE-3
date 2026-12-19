import React from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/ui/Primitives';

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-semibold text-[#0B192C]">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
          checked ? 'bg-[#3730A3]' : 'bg-slate-300'
        }`}
      >
        <span
          className={`block w-4.5 h-4.5 bg-white rounded-full shadow-xs transition-transform ${
            checked ? 'translate-x-5.5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const { currentSettings, updateSettings, refreshData, currentUser } = useApp();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings"
        description="Control your alerts, directory privacy, and live cloud sync preferences."
      />

      {/* Notification Preferences */}
      <section className="bg-white border border-slate-200 rounded-2xl px-6 py-5">
        <h2 className="font-display text-base font-bold text-[#0B192C] pb-2 border-b border-slate-100">
          Alerts &amp; Reminders
        </h2>
        <div className="divide-y divide-slate-100">
          <ToggleRow
            label="Announcement alerts"
            description="Highlight important academic and exam notices in your Alerts bell."
            checked={currentSettings.announcementAlerts}
            onChange={(val) => updateSettings({ announcementAlerts: val })}
          />
          <ToggleRow
            label="Event reminders"
            description="Keep upcoming events you reserved a seat for front and center."
            checked={currentSettings.eventReminders}
            onChange={(val) => updateSettings({ eventReminders: val })}
          />
          <ToggleRow
            label="Weekly digest preference"
            description="Saved to your account for institutional email summaries."
            checked={currentSettings.emailDigest}
            onChange={(val) => updateSettings({ emailDigest: val })}
          />
        </div>
      </section>

      {/* Privacy & Directory */}
      <section className="bg-white border border-slate-200 rounded-2xl px-6 py-5 space-y-4">
        <h2 className="font-display text-base font-bold text-[#0B192C]">
          Profile visibility
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'campus' as const, title: 'Whole campus', desc: 'Visible to all signed-in members' },
            { id: 'department' as const, title: 'Department only', desc: `${currentUser?.department ?? 'Your department'}` },
            { id: 'private' as const, title: 'Restricted', desc: 'Only faculty & administration' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateSettings({ profileVisibility: opt.id })}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                currentSettings.profileVisibility === opt.id
                  ? 'border-[#3730A3] bg-[#EEF2FF]/55'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-semibold text-[#0B192C]">{opt.title}</p>
              <p className="text-xs text-slate-500 mt-1">{opt.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Cloud Services Status */}
      <section className="bg-white border border-slate-200 rounded-2xl px-6 py-5 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-bold text-[#0B192C]">
            Cloud Connection
          </h2>
          <button
            type="button"
            onClick={refreshData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-[#0B192C] hover:border-[#0B192C] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync now</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100 text-sm">
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-slate-600">Google Sign-In (Firebase Auth)</span>
            <span className="text-xs font-semibold text-emerald-700">Connected</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-slate-600">Cloud Firestore Database</span>
            <span className="text-xs font-semibold text-emerald-700">Connected</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-4">
            <span className="text-slate-600">File Attachments</span>
            <span className="text-xs font-medium text-slate-600">Links &amp; metadata</span>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-[#F6F8FB] border border-slate-200/80 px-4 py-3 text-xs text-slate-600 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#3730A3] shrink-0 mt-0.5" />
          <p>
            Your preferences and records save directly to Cloud Firestore. Administrators are encouraged
            to review and tighten Firestore Security Rules before rolling out broadly across all campus users.
          </p>
        </div>
      </section>
    </div>
  );
}
