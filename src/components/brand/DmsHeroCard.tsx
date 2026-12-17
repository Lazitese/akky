import React from 'react';
import { Upload, type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface DmsHeroMetric {
  label: string;
  value: number | string;
  accent?: 'cobalt' | 'sky' | 'amber';
}

interface DmsHeroCardProps {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
  metrics?: DmsHeroMetric[];
  className?: string;
}

const ACCENT_CLASS_MAP: Record<NonNullable<DmsHeroMetric['accent']>, string> = {
  cobalt: 'text-[#1E3A8A]',
  sky: 'text-[#0284C7]',
  amber: 'text-[#D97706]',
};

/**
 * Composable modern Digital Archive (Mahder) Hero Card.
 * Built on crisp pure-white stationery surface with Prosperity tri-color crown hairline,
 * geometric damask + flame edge ribbons, structured tabular metrics, and tactile Cobalt CTA.
 */
export const DmsHeroCard: React.FC<DmsHeroCardProps> = ({
  icon: Icon,
  eyebrow,
  title,
  subtitle,
  actionLabel,
  onAction,
  metrics = [],
  className,
}) => {
  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xs transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#1E3A8A]/25',
        className
      )}
    >
      {/* Top Architectural Prosperity Brand Bar */}
      <div aria-hidden="true" className="flex h-1 w-full">
        <div className="flex-[4] bg-[#1E3A8A]" />
        <div className="flex-[2] bg-[#0284C7]" />
        <div className="flex-1 bg-[#FACC15]" />
        <div className="w-10 bg-[#F59E0B]" />
      </div>

      {/* Right-Anchored Prosperity Stationery Damask & Rising Flame Curves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-36 opacity-35 sm:w-[360px] sm:opacity-100 lg:w-[440px] select-none overflow-hidden"
      >
        <svg viewBox="0 0 440 220" preserveAspectRatio="xMaxYMid slice" className="size-full">
          <defs>
            <pattern
              id="hero-prosperity-damask"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g fill="#94A3B8" fillOpacity="0.12" transform="translate(20 20)">
                <path d="M0 -9 C2.5 -5 2.5 -1 0 2.5 C-2.5 -1 -2.5 -5 0 -9Z" />
                <path d="M-7 -3 C-2.5 -3 0 -1 0 3.5 C-4 2.5 -7 0 -7 -3Z" />
                <path d="M7 -3 C2.5 -3 0 -1 0 3.5 C4 2.5 7 0 7 -3Z" />
              </g>
            </pattern>
          </defs>

          {/* Soft Sweeping Silver-Gray Wave Carrying Subtle Damask Texture */}
          <path
            d="M140 0 H440 V220 H44 C108 158 148 86 140 0 Z"
            fill="#F8FAFC"
          />
          <path
            d="M180 0 H440 V220 H96 C158 158 192 86 180 0 Z"
            fill="url(#hero-prosperity-damask)"
          />
          <path
            d="M250 0 H440 V220 H188 C236 154 260 82 250 0 Z"
            fill="#E2E8F0"
            fillOpacity="0.45"
          />

          {/* Vibrant Rising Prosperity Flame Blades Along Far Right Edge */}
          <path
            d="M440 220 H348 C372 146 398 76 440 12 Z"
            fill="#FACC15"
          />
          <path
            d="M440 220 H382 C400 156 418 98 440 48 Z"
            fill="#F59E0B"
          />
          <path
            d="M440 220 H406 C418 170 429 124 440 84 Z"
            fill="#EA580C"
            fillOpacity="0.88"
          />
          <path
            d="M360 220 H312 C324 166 342 118 368 78 C356 126 356 172 360 220 Z"
            fill="#0EA5E9"
          />
          <path
            d="M348 220 H322 C330 182 341 146 356 116 C348 152 347 186 348 220 Z"
            fill="#0284C7"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 flex flex-col justify-between gap-6 p-5 sm:p-7 lg:flex-row lg:items-center">
        {/* Left: Prosperity Lockup + Icon + Headline + Description */}
        <div className="flex max-w-2xl flex-col gap-3">
          {/* Clean Brand Eyebrow Row */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1">
              <img
                src="/prosperity-logo.png"
                alt="ብልፅግና ፓርቲ"
                className="size-4 shrink-0 object-contain"
              />
              <span className="text-[11px] font-medium text-[#1E3A8A]">
                ብልፅግና ፓርቲ · አቃቂ ቃሊቲ
              </span>
            </div>

            <span className="rounded-md border border-[#0284C7]/25 bg-[#0284C7]/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#0369A1]">
              {eyebrow}
            </span>
          </div>

          {/* Commanding Brand Crest + Headline */}
          <div className="flex items-center gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1E3A8A] text-[#FBBF24] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
              <Icon className="size-5" strokeWidth={1.6} />
            </div>
            <h1 className="truncate text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              {title}
            </h1>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            {subtitle}
          </p>
        </div>

        {/* Right: Structured Live Metrics + Tactile Primary Action */}
        <div className="flex shrink-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          {metrics.length > 0 && (
            <div className="flex items-center justify-around gap-4 rounded-xl border border-slate-200/90 bg-white/95 px-4 py-2.5 shadow-xs backdrop-blur-[2px]">
              {metrics.map((metric, idx) => (
                <React.Fragment key={metric.label}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="h-6 w-px shrink-0 bg-slate-200" />
                  )}
                  <div className="flex flex-col items-start">
                    <span
                      className={cn(
                        'text-base font-semibold tabular-nums leading-tight',
                        metric.accent ? ACCENT_CLASS_MAP[metric.accent] : 'text-slate-900'
                      )}
                    >
                      {metric.value}
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 whitespace-nowrap">
                      {metric.label}
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={onAction}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#172E6E] bg-[#1E3A8A] px-5 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-[transform,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#172E6E] active:scale-[0.97] sm:text-sm"
          >
            <Upload className="size-4 text-[#FBBF24]" strokeWidth={1.8} />
            <span>{actionLabel}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
