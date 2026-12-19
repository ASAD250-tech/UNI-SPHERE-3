import React, { useState } from 'react';
import { X, Image as ImageIcon, AlertCircle, CheckCircle2, Info, Inbox } from 'lucide-react';

export function BrandLogo({ inverted = false, size = 'md' }: { inverted?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const iconDim = size === 'sm' ? 22 : size === 'lg' ? 30 : 26;
  const textClass =
    size === 'sm'
      ? 'text-[15px] tracking-[-0.02em]'
      : size === 'lg'
        ? 'text-[22px] tracking-[-0.025em]'
        : 'text-[17px] tracking-[-0.02em]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={inverted ? '#4338CA' : '#0B192C'}
        />
        <circle
          cx="16"
          cy="16"
          r="8.5"
          stroke="#FFFFFF"
          strokeWidth="1.75"
        />
        <ellipse
          cx="16"
          cy="16"
          rx="4"
          ry="8.5"
          stroke={inverted ? '#C7D2FE' : '#818CF8'}
          strokeWidth="1.5"
        />
        <line
          x1="7.5"
          y1="16"
          x2="24.5"
          y2="16"
          stroke={inverted ? '#C7D2FE' : '#818CF8'}
          strokeWidth="1.5"
        />
      </svg>
      <span
        className={`font-display font-bold ${textClass} ${inverted ? 'text-white' : 'text-[#0B192C]'}`}
      >
        UNI SPHERE
      </span>
    </span>
  );
}

export function MediaFrame({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-gradient-to-br from-[#0B192C] via-[#173054] to-[#273469] flex flex-col items-center justify-center gap-2 text-white/80 px-4 text-center ${className}`}
      >
        <ImageIcon className="w-6 h-6 text-white/60" />
        {fallbackTitle ? (
          <span className="text-xs font-medium text-white/85 line-clamp-2">{fallbackTitle}</span>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-slate-100 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300"
      />
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
  meta,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  meta?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80">
      <div className="space-y-1 max-w-2xl">
        {meta ? (
          <p className="text-xs font-medium text-slate-500 tabular-nums">{meta}</p>
        ) : null}
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#0B192C]">
          {title}
        </h1>
        <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">{description}</p>
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2.5 shrink-0">{action}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl px-6 py-12 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#3730A3] flex items-center justify-center mb-3.5">
        {icon ?? <Inbox className="w-5 h-5" />}
      </div>
      <h3 className="font-display text-base font-bold text-[#0B192C]">{title}</h3>
      <p className="text-sm text-slate-500 mt-1.5 max-w-md leading-relaxed">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#3730A3] text-white hover:bg-[#312E81] transition-colors cursor-pointer whitespace-nowrap"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function LoadingSkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-20 rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-4 animate-pulse"
        >
          <div className="w-11 h-11 rounded-xl bg-slate-100 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 bg-slate-100 rounded w-1/3" />
            <div className="h-3 bg-slate-100 rounded w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: 'md' | 'lg';
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060F1E]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${size === 'lg' ? 'max-w-2xl' : 'max-w-lg'} bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B192C]">{title}</h2>
            {description ? <p className="text-xs text-slate-500 mt-0.5">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto thin-scroll">{children}</div>
      </div>
    </div>
  );
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: { id: string; title: string; tone: 'success' | 'info' | 'error' } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const Icon =
    toast.tone === 'error' ? AlertCircle : toast.tone === 'info' ? Info : CheckCircle2;
  const toneClasses =
    toast.tone === 'error'
      ? 'bg-red-950 text-white border-red-800'
      : toast.tone === 'info'
        ? 'bg-[#0B192C] text-white border-slate-700'
        : 'bg-[#0B192C] text-white border-indigo-500/40';

  return (
    <div
      className={`fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg max-w-sm ${toneClasses}`}
      role="status"
      aria-live="polite"
    >
      <Icon className={`w-4 h-4 shrink-0 ${toast.tone === 'error' ? 'text-red-300' : 'text-indigo-300'}`} />
      <p className="text-sm font-medium leading-snug">{toast.title}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 text-slate-400 hover:text-white cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function StatMetric({
  label,
  value,
  subtext,
  icon,
  onClick,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}) {
  const inner = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
        <p className="mt-1.5 font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#0B192C] tabular-nums">
          {value}
        </p>
        {subtext ? <p className="mt-1 text-xs text-slate-500 leading-snug">{subtext}</p> : null}
      </div>
      {icon ? (
        <span className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#3730A3] flex items-center justify-center shrink-0">
          {icon}
        </span>
      ) : null}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full text-left bg-white border border-slate-200/90 rounded-2xl p-5 hover:border-indigo-300 hover:bg-[#FAFBFD] transition-colors cursor-pointer"
      >
        {inner}
      </button>
    );
  }

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5">{inner}</div>
  );
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function roleLabel(role: 'student' | 'teacher' | 'admin'): string {
  if (role === 'teacher') return 'Teacher';
  if (role === 'admin') return 'Admin';
  return 'Student';
}
