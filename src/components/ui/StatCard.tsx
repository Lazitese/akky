'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../../lib/utils';

export type StatTone = 'default' | 'success' | 'warning' | 'danger' | 'brand' | 'sky';
export type SparkVariant = 'rise' | 'climb' | 'surge' | 'steady' | 'dip';

interface StatCardProps {
  label: string;
  value: string | number;
  meta?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  trendText?: string;
  compareText?: string;
  tone?: StatTone;
  icon?: LucideIcon;
  sparkVariant?: SparkVariant;
  index?: number;
  progressPercent?: number;
  onClick?: () => void;
  className?: string;
}

interface TonePalette {
  stroke: string;
  accentText: string;
  iconBox: string;
  iconHover: string;
  bar: string;
  cornerSecondary: string;
}

const TONE_PALETTE: Record<StatTone, TonePalette> = {
  brand: {
    stroke: '#1E3A8A',
    accentText: 'text-[#1E3A8A]',
    iconBox: 'border-[#1E3A8A]/20 bg-[#1E3A8A]/[0.07] text-[#1E3A8A]',
    iconHover: 'group-hover:border-[#1E3A8A] group-hover:bg-[#1E3A8A] group-hover:text-[#FACC15]',
    bar: 'bg-[#1E3A8A]',
    cornerSecondary: '#FACC15',
  },
  sky: {
    stroke: '#0284C7',
    accentText: 'text-[#0284C7]',
    iconBox: 'border-[#0284C7]/25 bg-[#0284C7]/[0.08] text-[#0284C7]',
    iconHover: 'group-hover:border-[#1E3A8A] group-hover:bg-[#1E3A8A] group-hover:text-[#FACC15]',
    bar: 'bg-[#0284C7]',
    cornerSecondary: '#0284C7',
  },
  success: {
    stroke: '#0284C7',
    accentText: 'text-[#0284C7]',
    iconBox: 'border-[#0284C7]/25 bg-[#0284C7]/[0.08] text-[#0284C7]',
    iconHover: 'group-hover:border-[#1E3A8A] group-hover:bg-[#1E3A8A] group-hover:text-[#FACC15]',
    bar: 'bg-[#0284C7]',
    cornerSecondary: '#0284C7',
  },
  warning: {
    stroke: '#F59E0B',
    accentText: 'text-[#B45309]',
    iconBox: 'border-[#F59E0B]/30 bg-[#F59E0B]/[0.12] text-[#B45309]',
    iconHover: 'group-hover:border-[#D97706] group-hover:bg-[#D97706] group-hover:text-white',
    bar: 'bg-[#F59E0B]',
    cornerSecondary: '#FACC15',
  },
  danger: {
    stroke: '#E11D48',
    accentText: 'text-rose-700',
    iconBox: 'border-rose-200 bg-rose-50 text-rose-700',
    iconHover: 'group-hover:border-rose-700 group-hover:bg-rose-700 group-hover:text-white',
    bar: 'bg-rose-600',
    cornerSecondary: '#E11D48',
  },
  default: {
    stroke: '#1E3A8A',
    accentText: 'text-[#1E3A8A]',
    iconBox: 'border-slate-200 bg-slate-50 text-[#1E3A8A]',
    iconHover: 'group-hover:border-[#1E3A8A] group-hover:bg-[#1E3A8A] group-hover:text-[#FACC15]',
    bar: 'bg-[#1E3A8A]',
    cornerSecondary: '#0284C7',
  },
};

const TONE_DEFAULT_ICON: Record<StatTone, LucideIcon> = {
  brand: BarChart3,
  sky: CheckCircle2,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertTriangle,
  default: TrendingUp,
};

interface SparkGeometry {
  linePath: string;
  areaPath: string;
  dotX: number;
  dotY: number;
}

const SPARK_CURVES: Record<SparkVariant, SparkGeometry> = {
  rise: {
    linePath: 'M2 36 L14 29 L24 32 L34 21 L44 24 L54 14 L64 17 L76 8 L88 12 L94 7',
    areaPath: 'M2 36 L14 29 L24 32 L34 21 L44 24 L54 14 L64 17 L76 8 L88 12 L94 7 L94 42 L2 42 Z',
    dotX: 64,
    dotY: 17,
  },
  climb: {
    linePath: 'M2 37 C16 34 26 24 40 25 C52 26 60 15 74 13 C82 12 88 8 94 11',
    areaPath: 'M2 37 C16 34 26 24 40 25 C52 26 60 15 74 13 C82 12 88 8 94 11 L94 42 L2 42 Z',
    dotX: 74,
    dotY: 13,
  },
  dip: {
    linePath: 'M2 11 L16 17 L26 14 L38 22 L48 19 L62 28 L72 26 L84 34 L94 37',
    areaPath: 'M2 11 L16 17 L26 14 L38 22 L48 19 L62 28 L72 26 L84 34 L94 37 L94 42 L2 42 Z',
    dotX: 62,
    dotY: 28,
  },
  steady: {
    linePath: 'M2 32 C14 31 24 21 38 23 C50 25 60 16 74 17 C84 18 89 12 94 10',
    areaPath: 'M2 32 C14 31 24 21 38 23 C50 25 60 16 74 17 C84 18 89 12 94 10 L94 42 L2 42 Z',
    dotX: 74,
    dotY: 17,
  },
  surge: {
    linePath: 'M2 35 C18 33 28 28 42 22 C54 17 64 20 76 11 C84 7 90 9 94 6',
    areaPath: 'M2 35 C18 33 28 28 42 22 C54 17 64 20 76 11 C84 7 90 9 94 6 L94 42 L2 42 Z',
    dotX: 76,
    dotY: 11,
  },
};

const INDEX_VARIANTS: SparkVariant[] = ['rise', 'climb', 'steady', 'surge'];

let clientHydrated = false;

/**
 * Counts leading numbers cleanly (e.g., 16, "68,500", "2 / 14", "86%", "4.2 / 5")
 * without touching initial SSR markup, animating smoothly across client tab switches.
 */
function useCountUpMetric(value: string | number): string {
  const targetStr = String(value);
  const [display, setDisplay] = useState<string>(() => targetStr);
  const prevTargetRef = useRef<string>(targetStr);

  useEffect(() => {
    const firstMount = !clientHydrated;
    clientHydrated = true;

    const match = targetStr.trim().match(/^(\d[\d,]*(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplay(targetStr);
      prevTargetRef.current = targetStr;
      return;
    }

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(targetStr);
      prevTargetRef.current = targetStr;
      return;
    }

    const rawNum = match[1];
    const suffix = match[2] ?? '';
    const hasCommas = rawNum.includes(',');
    const decimalPart = rawNum.includes('.') ? rawNum.split('.')[1] : '';
    const decimals = decimalPart.length;
    const endValue = parseFloat(rawNum.replace(/,/g, ''));

    if (!Number.isFinite(endValue) || endValue === 0) {
      setDisplay(targetStr);
      prevTargetRef.current = targetStr;
      return;
    }

    // Avoid initial SSR flash on cold load; animate full 0 -> target on tab transitions & updates
    if (firstMount && prevTargetRef.current === targetStr) {
      setDisplay(targetStr);
      return;
    }

    prevTargetRef.current = targetStr;
    const duration = 420;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);

      if (t >= 1) {
        setDisplay(targetStr);
        return;
      }

      const current = endValue * eased;
      const formatted = decimals > 0
        ? current.toFixed(decimals)
        : hasCommas
          ? Math.round(current).toLocaleString('en-US')
          : String(Math.round(current));

      setDisplay(`${formatted}${suffix}`);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [targetStr]);

  return display;
}

function resolveSparkVariant(
  explicit: SparkVariant | undefined,
  tone: StatTone,
  trendDirection: 'up' | 'down' | 'neutral' | undefined,
  index: number
): SparkVariant {
  if (explicit) return explicit;
  if (trendDirection === 'down' || tone === 'danger' || tone === 'warning') {
    return 'dip';
  }
  return INDEX_VARIANTS[Math.abs(index) % INDEX_VARIANTS.length];
}

/**
 * Unified Prosperity executive KPI card matching Digital Mahder visual grammar:
 * subtle top-right architectural corner fold, interactive icon crest, eased tabular readout,
 * contextual delta/meta footer, and GPU-animated sparkline wave.
 */
export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  meta,
  trendDirection,
  trendText,
  compareText,
  tone = 'default',
  icon,
  sparkVariant,
  index = 0,
  progressPercent,
  onClick,
  className,
}) => {
  const palette = TONE_PALETTE[tone];
  const Icon = icon ?? TONE_DEFAULT_ICON[tone];
  const variant = resolveSparkVariant(sparkVariant, tone, trendDirection, index);
  const spark = SPARK_CURVES[variant];
  const animatedValue = useCountUpMetric(value);

  const clampedProgress =
    typeof progressPercent === 'number'
      ? Math.max(0, Math.min(100, progressPercent))
      : undefined;

  const effectiveTrendDir =
    trendDirection ?? (tone === 'danger' || tone === 'warning' ? 'down' : 'up');
  const TrendIcon = effectiveTrendDir === 'down' ? ArrowDownRight : ArrowUpRight;

  const staggerMs = Math.min(index, 6) * 55;

  const content = (
    <>
      {/* Subtle Top-Right Prosperity Architectural Fold */}
      <svg
        aria-hidden="true"
        viewBox="0 0 96 64"
        className="pointer-events-none absolute right-0 top-0 h-16 w-24 select-none opacity-80 transition-opacity duration-200 group-hover:opacity-100"
      >
        <path
          d="M96 0 H28 C48 22 70 42 96 58 Z"
          fill="#1E3A8A"
          fillOpacity="0.035"
          className="transition-[fill-opacity] duration-200 group-hover:[fill-opacity:0.075]"
        />
        <path
          d="M96 0 H62 C74 16 85 30 96 42 Z"
          fill={palette.cornerSecondary}
          fillOpacity="0.08"
          className="transition-[fill-opacity] duration-200 group-hover:[fill-opacity:0.16]"
        />
      </svg>

      {/* Top Row: Clean Title + Framed Prosperity Icon Crest */}
      <div className="relative z-10 flex items-center justify-between gap-2.5">
        <span className="truncate text-xs font-semibold text-slate-600">
          {label}
        </span>
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-xl border transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]',
            palette.iconBox,
            palette.iconHover
          )}
        >
          <Icon className="size-4" strokeWidth={1.7} />
        </span>
      </div>

      {/* Bottom Split: Left Metric & Trend/Meta | Right Animated Sparkline */}
      <div className="relative z-10 flex items-end justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="font-mono text-2xl font-semibold leading-none tracking-tight text-slate-900 tabular-nums sm:text-[28px]">
            {animatedValue}
          </div>

          {clampedProgress !== undefined && (
            <div className="h-1.5 w-full overflow-hidden rounded-sm bg-slate-100">
              <div
                className={cn('kpi-bar-reveal h-full rounded-sm', palette.bar)}
                style={{
                  width: `${clampedProgress}%`,
                  animationDelay: `${staggerMs + 140}ms`,
                }}
              />
            </div>
          )}

          {trendText ? (
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-tight">
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 font-mono font-semibold tabular-nums',
                  palette.accentText
                )}
              >
                <TrendIcon className="size-3.5 shrink-0" strokeWidth={2} />
                <span>{trendText}</span>
              </span>
              {(compareText || meta) && (
                <span className="truncate text-slate-500">{compareText ?? meta}</span>
              )}
            </div>
          ) : (
            meta && (
              <div className="flex items-center gap-1.5 text-[11px] leading-tight">
                <span
                  aria-hidden="true"
                  className={cn('h-2.5 w-0.5 shrink-0 rounded-sm', palette.bar)}
                />
                <span className={cn('truncate font-medium', palette.accentText)}>
                  {meta}
                </span>
              </div>
            )
          )}
        </div>

        {/* Animated MiniSparkline SVG */}
        <svg
          viewBox="0 0 96 44"
          fill="none"
          aria-hidden="true"
          className="h-10 w-16 shrink-0 overflow-visible origin-bottom-right transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.05] xl:w-20"
        >
          <path
            d={spark.areaPath}
            fill={palette.stroke}
            fillOpacity="0.11"
            className="kpi-spark-area"
            style={{ animationDelay: `${staggerMs + 160}ms` }}
          />
          <path
            d={spark.linePath}
            pathLength={100}
            stroke={palette.stroke}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="kpi-spark-path"
            style={{ animationDelay: `${staggerMs + 90}ms` }}
          />
          <circle
            cx={spark.dotX}
            cy={spark.dotY}
            r="5.5"
            fill={palette.stroke}
            fillOpacity="0.14"
            className="kpi-spark-area"
            style={{ animationDelay: `${staggerMs + 220}ms` }}
          />
          <circle
            cx={spark.dotX}
            cy={spark.dotY}
            r="2.75"
            fill="#FFFFFF"
            stroke={palette.stroke}
            strokeWidth="1.9"
            className="kpi-spark-area"
            style={{ animationDelay: `${staggerMs + 220}ms` }}
          />
        </svg>
      </div>
    </>
  );

  const shellClasses = cn(
    'kpi-card-enter group relative flex w-full flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:border-[#0284C7]/45 hover:shadow-[0_10px_24px_-8px_rgba(30,58,138,0.12)] xl:p-5',
    onClick && 'cursor-pointer active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]',
    className
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={shellClasses}
        style={{ animationDelay: `${staggerMs}ms` }}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={shellClasses}
      style={{ animationDelay: `${staggerMs}ms` }}
    >
      {content}
    </div>
  );
};
