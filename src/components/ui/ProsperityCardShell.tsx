import React from 'react';
import { cn } from '../../lib/utils';

interface ProsperityCardShellProps {
  children: React.ReactNode;
  index?: number;
  accentColor?: string;
  onClick?: () => void;
  as?: 'div' | 'button';
  className?: string;
}

/**
 * Shared File-Mahder-aligned card shell for module grids across all sidebar views:
 * subtle top-right Prosperity architectural corner fold, staggered GPU entrance,
 * crisp Cobalt hover border elevation, and uniform 2xl radius.
 */
export const ProsperityCardShell: React.FC<ProsperityCardShellProps> = ({
  children,
  index = 0,
  accentColor = '#0284C7',
  onClick,
  as = 'div',
  className,
}) => {
  const staggerMs = Math.min(index, 8) * 45;

  const baseClasses = cn(
    'kpi-card-enter group relative flex w-full flex-col justify-between gap-3.5 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:border-[#0284C7]/50 hover:shadow-[0_10px_24px_-8px_rgba(30,58,138,0.12)] xl:p-5',
    onClick && 'cursor-pointer',
    as === 'button' &&
      'active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]',
    className
  );

  const cornerArtwork = (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 64"
      className="pointer-events-none absolute right-0 top-0 h-16 w-24 select-none opacity-80 transition-opacity duration-200 group-hover:opacity-100"
    >
      <path
        d="M96 0 H30 C50 22 72 42 96 56 Z"
        fill="#1E3A8A"
        fillOpacity="0.03"
        className="transition-[fill-opacity] duration-200 group-hover:[fill-opacity:0.065]"
      />
      <path
        d="M96 0 H64 C75 16 86 28 96 40 Z"
        fill={accentColor}
        fillOpacity="0.075"
        className="transition-[fill-opacity] duration-200 group-hover:[fill-opacity:0.15]"
      />
    </svg>
  );

  if (as === 'button') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={baseClasses}
        style={{ animationDelay: `${staggerMs}ms` }}
      >
        {cornerArtwork}
        <div className="relative z-10 flex w-full flex-1 flex-col justify-between gap-3.5">
          {children}
        </div>
      </button>
    );
  }

  return (
    <div
      onClick={onClick}
      className={baseClasses}
      style={{ animationDelay: `${staggerMs}ms` }}
    >
      {cornerArtwork}
      <div className="relative z-10 flex flex-1 flex-col justify-between gap-3.5">
        {children}
      </div>
    </div>
  );
};
