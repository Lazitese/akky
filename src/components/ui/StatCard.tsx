import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  meta?: string;
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'brand';
}

const TONE_META: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-slate-500',
  brand: 'text-[#22177a]',
  success: 'text-emerald-700',
  warning: 'text-amber-700',
  danger: 'text-rose-700',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  meta,
  tone = 'default',
}) => {
  return (
    <div className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-2">
      <span className="text-xs font-medium text-slate-500">{label}</span>
      <div className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums tracking-tight text-slate-900">
        {value}
      </div>
      {meta && (
        <span className={`text-xs font-medium ${TONE_META[tone]}`}>{meta}</span>
      )}
    </div>
  );
};
