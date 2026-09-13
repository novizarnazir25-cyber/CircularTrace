import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const normalized = status ? status.toUpperCase() : 'RECORDED';
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-semibold';

  if (normalized === 'VERIFIED') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 ${sizeClasses}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
        🟢 Verified
      </span>
    );
  }

  if (normalized === 'PUBLISHED') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-sky-50 text-sky-700 border border-sky-300 ${sizeClasses}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-sky-600"></span>
        🔵 Published
      </span>
    );
  }

  if (normalized === 'REVISION_REQUIRED' || normalized === 'REJECTED') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-300 ${sizeClasses}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-rose-600"></span>
        🔴 Revision Required
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 ${sizeClasses}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
      🟠 Recorded
    </span>
  );
};