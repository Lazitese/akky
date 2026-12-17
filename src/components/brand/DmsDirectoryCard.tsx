import React from 'react';
import { ChevronRight, type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface DmsDirectoryCardProps {
  variant?: 'cobalt' | 'light';
  icon: LucideIcon;
  title: string;
  subtitle: string;
  scopeBadge: string;
  count: number;
  countLabel?: string;
  onClick: () => void;
  className?: string;
}

/**
 * Interactive directory navigation card for DMS top-level repositories
 * (Subcity Sectors & 14 Woredas), built with accessible button semantics,
 * tactile press feedback, and unified Prosperity Royal Cobalt / Cerulean Sky styling.
 */
export const DmsDirectoryCard: React.FC<DmsDirectoryCardProps> = ({
  variant = 'light',
  icon: Icon,
  title,
  subtitle,
  scopeBadge,
  count,
  countLabel = 'ፋይሎች',
  onClick,
  className,
}) => {
  const isCobalt = variant === 'cobalt';

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border p-5 text-left transition-[transform,border-color,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]',
        isCobalt
          ? 'border-[#172E6E] bg-[#1E3A8A] text-white shadow-xs hover:border-[#0284C7]/60'
          : 'border-slate-200 bg-white text-slate-900 shadow-xs hover:border-[#0284C7]/50',
        className
      )}
    >
      {/* Subtle Prosperity Edge Accent Artwork */}
      <svg
        aria-hidden="true"
        viewBox="0 0 140 96"
        className="pointer-events-none absolute bottom-0 right-0 h-24 w-32 select-none"
      >
        {isCobalt ? (
          <>
            <path d="M140 96 H74 C92 62 114 32 140 6 Z" fill="#0284C7" fillOpacity="0.32" />
            <path d="M140 96 H104 C116 70 128 46 140 24 Z" fill="#FACC15" fillOpacity="0.24" />
          </>
        ) : (
          <>
            <path d="M140 96 H82 C100 66 118 38 140 12 Z" fill="#E2E8F0" fillOpacity="0.55" />
            <path d="M140 96 H110 C121 72 131 50 140 30 Z" fill="#0284C7" fillOpacity="0.16" />
            <path d="M140 96 H125 C131 80 136 64 140 48 Z" fill="#FACC15" fillOpacity="0.45" />
          </>
        )}
      </svg>

      {/* Left: Framed Brand Icon Crest + Title & Scope */}
      <div className="relative z-10 flex min-w-0 items-center gap-3.5">
        <div
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-xl border transition-colors duration-150',
            isCobalt
              ? 'border-white/15 bg-[#152B69] text-[#FACC15] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
              : 'border-[#0284C7]/20 bg-[#0284C7]/[0.08] text-[#0284C7] group-hover:border-[#1E3A8A] group-hover:bg-[#1E3A8A] group-hover:text-[#FACC15]'
          )}
        >
          <Icon className="size-5" strokeWidth={1.7} />
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              className={cn(
                'truncate text-sm font-semibold tracking-tight sm:text-base',
                isCobalt ? 'text-white' : 'text-slate-900'
              )}
            >
              {title}
            </h2>
            <span
              className={cn(
                'rounded-md border px-2 py-0.5 text-[10.5px] font-medium',
                isCobalt
                  ? 'border-[#38BDF8]/30 bg-[#0284C7]/25 text-[#E0F2FE]'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              )}
            >
              {scopeBadge}
            </span>
          </div>
          <p
            className={cn(
              'text-xs leading-snug line-clamp-2 sm:truncate',
              isCobalt ? 'text-blue-100/85' : 'text-slate-500'
            )}
          >
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right: Structured Count Readout + Interactive Arrow Tile */}
      <div className="relative z-10 flex shrink-0 items-center gap-3">
        <div className="flex flex-col items-end">
          <span
            className={cn(
              'font-mono text-2xl font-semibold leading-none tracking-tight tabular-nums',
              isCobalt ? 'text-white' : 'text-slate-900'
            )}
          >
            {count}
          </span>
          <span
            className={cn(
              'mt-1 text-[11px] font-medium',
              isCobalt ? 'text-[#FACC15]' : 'text-slate-500'
            )}
          >
            {countLabel}
          </span>
        </div>

        <span
          aria-hidden="true"
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-lg border transition-[transform,background-color,border-color,color] duration-150 group-hover:translate-x-0.5',
            isCobalt
              ? 'border-white/15 bg-white/10 text-[#FACC15] group-hover:border-[#FACC15] group-hover:bg-[#FACC15] group-hover:text-slate-950'
              : 'border-slate-200 bg-white text-slate-500 group-hover:border-[#1E3A8A] group-hover:bg-[#1E3A8A] group-hover:text-[#FACC15]'
          )}
        >
          <ChevronRight className="size-4" strokeWidth={1.8} />
        </span>
      </div>
    </button>
  );
};
