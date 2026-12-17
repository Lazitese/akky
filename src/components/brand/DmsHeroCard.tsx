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
  cobalt: 'text-white',
  sky: 'text-[#38BDF8]',
  amber: 'text-[#FACC15]',
};

/**
 * Composable modern Digital Archive (Mahder) Hero Card.
 * Prosperity Royal Cobalt surface (#1E3A8A) layered with translucent crown damask,
 * Cerulean Sky sweeping wave, rising Gold/Amber/Sky flame curves, structured metrics,
 * and tactile Sun-Gold primary CTA.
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
        'relative overflow-hidden rounded-2xl border border-[#172E6E] bg-[#1E3A8A] text-white shadow-xs transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#0284C7]/60',
        className
      )}
    >
      {/* Top Architectural Prosperity Accent Line */}
      <div aria-hidden="true" className="flex h-[3px] w-full">
        <div className="flex-[3] bg-[#0284C7]" />
        <div className="flex-[2] bg-[#38BDF8]" />
        <div className="flex-1 bg-[#FACC15]" />
        <div className="w-12 bg-[#F59E0B]" />
      </div>

      {/* Right-Anchored Prosperity Damask & Rising Flame Artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-36 opacity-35 sm:w-[380px] sm:opacity-100 lg:w-[460px] select-none overflow-hidden"
      >
        <svg viewBox="0 0 460 220" preserveAspectRatio="xMaxYMid slice" className="size-full">
          <defs>
            <pattern
              id="hero-cobalt-damask"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g fill="#FFFFFF" fillOpacity="0.065" transform="translate(20 20)">
                <path d="M0 -9 C2.5 -5 2.5 -1 0 2.5 C-2.5 -1 -2.5 -5 0 -9Z" />
                <path d="M-7 -3 C-2.5 -3 0 -1 0 3.5 C-4 2.5 -7 0 -7 -3Z" />
                <path d="M7 -3 C2.5 -3 0 -1 0 3.5 C4 2.5 7 0 7 -3Z" />
              </g>
            </pattern>
          </defs>

          {/* Translucent Cerulean Sweeping Architectural Wave + Crown Damask */}
          <path
            d="M150 0 H460 V220 H44 C112 158 156 86 150 0 Z"
            fill="#172E6E"
            fillOpacity="0.72"
          />
          <path
            d="M188 0 H460 V220 H98 C164 158 200 86 188 0 Z"
            fill="url(#hero-cobalt-damask)"
          />
          <path
            d="M275 0 H460 V220 H205 C255 154 282 82 275 0 Z"
            fill="#0284C7"
            fillOpacity="0.28"
          />

          {/* Vibrant Rising Prosperity Flame Blades Along Far Right Edge */}
          <path
            d="M460 220 H364 C389 144 416 74 460 10 Z"
            fill="#FACC15"
          />
          <path
            d="M460 220 H398 C417 154 436 96 460 46 Z"
            fill="#F59E0B"
          />
          <path
            d="M460 220 H424 C436 168 448 122 460 82 Z"
            fill="#EA580C"
            fillOpacity="0.9"
          />
          <path
            d="M376 220 H326 C339 166 358 118 386 76 C373 126 372 172 376 220 Z"
            fill="#38BDF8"
          />
          <path
            d="M364 220 H338 C346 182 357 146 372 114 C364 150 363 186 364 220 Z"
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
            <div className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-2.5 py-1 backdrop-blur-[2px]">
              <span className="flex size-5 shrink-0 items-center justify-center rounded bg-white p-0.5">
                <img
                  src="/prosperity-logo.png"
                  alt="ብልፅግና ፓርቲ"
                  className="size-full object-contain"
                />
              </span>
              <span className="text-[11px] font-medium text-white">
                ብልፅግና ፓርቲ · አቃቂ ቃሊቲ
              </span>
            </div>

            <span className="rounded-md border border-[#38BDF8]/35 bg-[#0284C7]/25 px-2.5 py-1 text-[11px] font-medium text-[#E0F2FE]">
              {eyebrow}
            </span>
          </div>

          {/* Commanding Brand Crest + Headline */}
          <div className="flex items-center gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#152B69] text-[#FACC15] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
              <Icon className="size-5" strokeWidth={1.6} />
            </div>
            <h1 className="truncate text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {title}
            </h1>
          </div>

          <p className="text-sm leading-relaxed text-blue-100/90">
            {subtitle}
          </p>
        </div>

        {/* Right: Structured Live Metrics + Tactile Primary Action */}
        <div className="flex shrink-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          {metrics.length > 0 && (
            <div className="flex items-center justify-around gap-4 rounded-xl border border-white/15 bg-[#152B69]/90 px-4 py-2.5 shadow-xs backdrop-blur-[2px]">
              {metrics.map((metric, idx) => (
                <React.Fragment key={metric.label}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="h-6 w-px shrink-0 bg-white/15" />
                  )}
                  <div className="flex flex-col items-start">
                    <span
                      className={cn(
                        'text-base font-semibold tabular-nums leading-tight',
                        metric.accent ? ACCENT_CLASS_MAP[metric.accent] : 'text-white'
                      )}
                    >
                      {metric.value}
                    </span>
                    <span className="text-[11px] font-normal text-blue-100/75 whitespace-nowrap">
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
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#F59E0B] bg-[#FACC15] px-5 text-xs font-semibold text-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-[transform,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#FDE047] active:scale-[0.97] sm:text-sm"
          >
            <Upload className="size-4 text-[#1E3A8A]" strokeWidth={2} />
            <span>{actionLabel}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
