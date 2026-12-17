import React from 'react';
import { Landmark, type LucideIcon } from 'lucide-react';
import { ProsperityHeroBackdrop } from '../brand/ProsperityHeroBackdrop';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  meta?: string;
  actions?: React.ReactNode;
  icon?: LucideIcon;
}

/**
 * Shared module hero matching the Prosperity Royal Cobalt (#1E3A8A) Digital Mahder design:
 * top Cerulean/Gold crown bar, right-anchored damask + flame artwork, /prosperity-logo.png
 * lockup, framed Gold-on-Cobalt module crest, and contrasted action bar.
 */
export const PageHero: React.FC<PageHeroProps> = ({
  title,
  subtitle,
  meta,
  actions,
  icon: Icon = Landmark,
}) => {
  const headingId = React.useId();

  return (
    <section className="relative overflow-hidden rounded-2xl border border-[#172E6E] bg-[#1E3A8A] text-white shadow-xs transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#0284C7]/60">
      <ProsperityHeroBackdrop patternId={`page-hero-damask-${headingId.replace(/:/g, '')}`} />

      <div className="relative z-10 flex flex-col justify-between gap-5 p-5 sm:p-7 lg:flex-row lg:items-center">
        {/* Left: Prosperity Lockup + Crest Icon + Title & Subtitle */}
        <div className="flex max-w-2xl flex-col gap-3">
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

            {meta && (
              <span className="rounded-md border border-[#38BDF8]/35 bg-[#0284C7]/25 px-2.5 py-1 text-[11px] font-medium text-[#E0F2FE]">
                {meta}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#152B69] text-[#FACC15] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
              <Icon className="size-5" strokeWidth={1.6} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {title}
            </h1>
          </div>

          {subtitle && (
            <p className="text-sm leading-relaxed text-blue-100/90">
              {subtitle}
            </p>
          )}
        </div>

        {/* Right: Contrasted Action Group */}
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2 rounded-xl border border-white/15 bg-[#152B69]/85 p-2 shadow-xs backdrop-blur-[2px] self-start lg:self-center">
            {actions}
          </div>
        )}
      </div>
    </section>
  );
};
