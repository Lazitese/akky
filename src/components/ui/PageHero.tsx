import React from 'react';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  meta?: string;
  actions?: React.ReactNode;
}

export const PageHero: React.FC<PageHeroProps> = ({
  title,
  subtitle,
  meta,
  actions,
}) => {
  return (
    <section className="rounded-xl bg-[#22177a] text-white px-5 py-5 sm:px-6 sm:py-6 border border-[#1a1163]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          {meta && (
            <div className="text-xs font-medium text-amber-300">
              {meta}
            </div>
          )}
          <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </section>
  );
};
