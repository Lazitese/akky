import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

type StatTone = 'default' | 'success' | 'warning' | 'danger' | 'brand' | 'sky';

interface StatCardProps {
  label: string;
  value: string | number;
  meta?: string;
  tone?: StatTone;
  icon?: LucideIcon;
  progressPercent?: number;
  className?: string;
}

const TONE_META: Record<StatTone, string> = {
  default: 'text-slate-600',
  brand: 'text-[#1E3A8A]',
  sky: 'text-[#0284C7]',
  success: 'text-[#0284C7]',
  warning: 'text-[#D97706]',
  danger: 'text-rose-700',
};

const TONE_ICON_BOX: Record<StatTone, string> = {
  default: 'bg-slate-100 text-slate-700 border-slate-200',
  brand: 'bg-[#1E3A8A]/[0.08] text-[#1E3A8A] border-[#1E3A8A]/15',
  sky: 'bg-[#0284C7]/[0.08] text-[#0284C7] border-[#0284C7]/20',
  success: 'bg-[#0284C7]/[0.08] text-[#0284C7] border-[#0284C7]/20',
  warning: 'bg-[#F59E0B]/[0.12] text-[#B45309] border-[#F59E0B]/25',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
};

const TONE_BAR: Record<StatTone, string> = {
  default: 'bg-slate-500',
  brand: 'bg-[#1E3A8A]',
  sky: 'bg-[#0284C7]',
  success: 'bg-[#0284C7]',
  warning: 'bg-[#F59E0B]',
  danger: 'bg-rose-600',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  meta,
  tone = 'default',
  icon: Icon,
  progressPercent,
  className,
}) => {
  const clampedProgress =
    typeof progressPercent === 'number'
      ? Math.max(0, Math.min(100, progressPercent))
      : undefined;

  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-slate-300',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-slate-500">{label}</span>
        {Icon && (
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-lg border',
              TONE_ICON_BOX[tone]
            )}
          >
            <Icon className="size-4" strokeWidth={1.6} />
          </span>
        )}
      </div>

      <div className="font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
        {value}
      </div>

      {(meta || clampedProgress !== undefined) && (
        <div className="flex flex-col gap-2">
          {clampedProgress !== undefined && (
            <div className="h-1.5 w-full overflow-hidden rounded-sm bg-slate-100">
              <div
                className={cn('h-full rounded-sm transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]', TONE_BAR[tone])}
                style={{ width: `${clampedProgress}%` }}
              />
            </div>
          )}
          {meta && (
            <span className={cn('text-xs font-medium', TONE_META[tone])}>{meta}</span>
          )}
        </div>
      )}
    </div>
  );
};
