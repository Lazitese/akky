import React from 'react';
import { ChevronRight, Download, Eye, type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ProsperityBrandCategoryCardProps {
  title: string;
  tag: string;
  icon: LucideIcon;
  fileCount: number;
  viewsCount: number;
  downloadsCount: number;
  index: number;
  idPrefix?: string;
  countLabel?: string;
  onClick: () => void;
  className?: string;
}

/**
 * Unique Royal Cobalt Prosperity-branded category card for Digital Library & Idea Bank:
 * layered damask watermark, sweeping Cerulean & Sun-Gold flame curves (matching
 * ProsperityHeroBackdrop), faint category watermark glyph, hero file count, and
 * structured Views/Downloads telemetry.
 */
export const ProsperityBrandCategoryCard: React.FC<ProsperityBrandCategoryCardProps> = ({
  title,
  tag,
  icon: Icon,
  fileCount,
  viewsCount,
  downloadsCount,
  index,
  idPrefix = 'brand-cat',
  countLabel = 'ፋይሎች',
  onClick,
  className,
}) => {
  const patternId = `${idPrefix}-damask-${index}`;
  const staggerMs = Math.min(index, 6) * 50;
  const altCurve = index % 2 === 1;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ animationDelay: `${staggerMs}ms` }}
      className={cn(
        'kpi-card-enter group relative flex min-h-[168px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#172E6E] bg-[#1E3A8A] text-left text-white shadow-sm transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:shadow-[0_14px_28px_-10px_rgba(30,58,138,0.45)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]',
        className
      )}
    >
      {/* Top Prosperity Architectural Tri-Color Hairline */}
      <div aria-hidden="true" className="relative z-10 flex h-[3px] w-full shrink-0">
        <div className="flex-[3] bg-[#0284C7]" />
        <div className="flex-[2] bg-[#38BDF8]" />
        <div className="flex-1 bg-[#FACC15]" />
        <div className="w-8 bg-[#F59E0B]" />
      </div>

      {/* Prosperity Brand Damask + Rising Flame Wave SVG Backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 176"
        preserveAspectRatio="xMaxYMid slice"
        className="pointer-events-none absolute inset-0 size-full select-none"
      >
        <defs>
          <pattern
            id={patternId}
            width="38"
            height="38"
            patternUnits="userSpaceOnUse"
          >
            <g fill="#FFFFFF" fillOpacity="0.055" transform="translate(19 19)">
              <path d="M0 -9 C2.5 -5 2.5 -1 0 2.5 C-2.5 -1 -2.5 -5 0 -9Z" />
              <path d="M-7 -3 C-2.5 -3 0 -1 0 3.5 C-4 2.5 -7 0 -7 -3Z" />
              <path d="M7 -3 C2.5 -3 0 -1 0 3.5 C4 2.5 7 0 7 -3Z" />
            </g>
          </pattern>
        </defs>

        {/* Deep Sapphire Sweep Overlay */}
        <path
          d={
            altCurve
              ? 'M145 0 H360 V176 H84 C132 126 156 64 145 0 Z'
              : 'M165 0 H360 V176 H102 C148 124 172 62 165 0 Z'
          }
          fill="#172E6E"
          fillOpacity="0.68"
        />
        <path
          d="M178 0 H360 V176 H118 C162 126 184 64 178 0 Z"
          fill={`url(#${patternId})`}
        />

        {/* Cerulean Sky Arc */}
        <path
          d="M276 176 H244 C256 132 272 90 294 52 C282 94 278 136 276 176 Z"
          fill="#0284C7"
          fillOpacity="0.48"
        />
        <path
          d="M298 176 H270 C280 140 293 102 312 70 C302 108 299 142 298 176 Z"
          fill="#38BDF8"
          fillOpacity="0.42"
        />

        {/* Prosperity Gold & Amber Rising Flame Ribbons tucked cleanly on right edge */}
        <path
          d="M360 176 H312 C326 122 340 68 360 12 Z"
          fill="#FACC15"
          fillOpacity="0.92"
        />
        <path
          d="M360 176 H328 C338 132 348 88 360 44 Z"
          fill="#F59E0B"
          fillOpacity="0.95"
        />
        <path
          d="M360 176 H344 C350 144 355 112 360 80 Z"
          fill="#EA580C"
          fillOpacity="0.9"
        />
      </svg>

      {/* Large Subtle Category Watermark Silhouette */}
      <Icon
        aria-hidden="true"
        strokeWidth={1.2}
        className="pointer-events-none absolute right-14 top-7 size-20 -rotate-6 text-white/[0.08] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 group-hover:text-[#FACC15]/[0.14]"
      />

      {/* Main Card Body */}
      <div className="relative z-10 flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
        {/* Top Header: Icon Crest + Category Tag | Hero File Count */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-[#152B69] text-[#FACC15] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-colors duration-200 group-hover:border-[#FACC15] group-hover:bg-[#FACC15] group-hover:text-[#1E3A8A]">
              <Icon className="size-5" strokeWidth={1.8} />
            </div>
            <div className="min-w-0">
              <span className="inline-block rounded-md border border-[#38BDF8]/30 bg-[#0284C7]/25 px-2 py-0.5 text-[10.5px] font-medium text-[#E0F2FE]">
                {tag}
              </span>
              <h3 className="mt-1.5 text-sm font-semibold leading-snug tracking-tight text-white line-clamp-2 sm:text-[15px]">
                {title}
              </h3>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end rounded-xl border border-white/15 bg-[#152B69]/90 px-2.5 py-1.5">
            <span className="font-mono text-xl font-semibold leading-none tracking-tight text-white tabular-nums">
              {fileCount}
            </span>
            <span className="mt-1 text-[10px] font-semibold text-[#FACC15]">
              {countLabel}
            </span>
          </div>
        </div>

        {/* Bottom Telemetry & Open Cue */}
        <div className="flex items-center justify-between gap-2 border-t border-white/15 pt-3">
          <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-blue-100">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#152B69]/90 px-2 py-1 border border-white/10">
              <Eye className="size-3.5 text-[#38BDF8]" strokeWidth={1.8} />
              <span>{viewsCount}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#152B69]/90 px-2 py-1 border border-white/10">
              <Download className="size-3.5 text-[#FACC15]" strokeWidth={1.8} />
              <span>{downloadsCount}</span>
            </span>
          </div>

          <span className="mr-4 inline-flex items-center gap-1 rounded-lg border border-white/25 bg-[#152B69]/90 px-2.5 py-1 text-[11px] font-semibold text-[#FACC15] transition-colors duration-200 group-hover:border-[#FACC15] group-hover:bg-[#FACC15] group-hover:text-slate-950">
            <span>ክፈት</span>
            <ChevronRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
          </span>
        </div>
      </div>
    </button>
  );
};
