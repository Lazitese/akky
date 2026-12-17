import React from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  HardDrive,
  MoreVertical,
} from 'lucide-react';

interface DmsAnalyticsOverviewStripProps {
  totalDocs: number;
  subcityDocsCount: number;
  woredaDocsCount: number;
  approvedDocsCount: number;
  inReviewDocsCount: number;
  revisionDocsCount: number;
}

interface SparklineCardProps {
  title: string;
  value: number;
  trendDirection: 'up' | 'down';
  trendText: string;
  compareText: string;
  strokeColor: string;
  accentTextClass: string;
  linePath: string;
  areaPath: string;
  dotX: number;
  dotY: number;
}

const MiniSparkline: React.FC<{
  strokeColor: string;
  linePath: string;
  areaPath: string;
  dotX: number;
  dotY: number;
}> = ({ strokeColor, linePath, areaPath, dotX, dotY }) => {
  return (
    <svg
      viewBox="0 0 96 44"
      fill="none"
      aria-hidden="true"
      className="h-10 w-20 shrink-0 overflow-visible"
    >
      <path d={areaPath} fill={strokeColor} fillOpacity="0.11" />
      <path
        d={linePath}
        stroke={strokeColor}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={dotX} cy={dotY} r="5.5" fill={strokeColor} fillOpacity="0.16" />
      <circle
        cx={dotX}
        cy={dotY}
        r="2.75"
        fill="#FFFFFF"
        stroke={strokeColor}
        strokeWidth="1.9"
      />
    </svg>
  );
};

const SparklineKpiCard: React.FC<SparklineCardProps> = ({
  title,
  value,
  trendDirection,
  trendText,
  compareText,
  strokeColor,
  accentTextClass,
  linePath,
  areaPath,
  dotX,
  dotY,
}) => {
  const TrendIcon = trendDirection === 'up' ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="group flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 xl:p-5 transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-slate-300">
      {/* Top Row: Clean Title + Menu Trigger */}
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-slate-600">
          {title}
        </span>
        <MoreVertical
          className="size-4 shrink-0 text-slate-400 transition-colors group-hover:text-slate-600"
          strokeWidth={1.6}
        />
      </div>

      {/* Bottom Split: Left Metric + Delta | Right Brand Sparkline */}
      <div className="flex items-end justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="font-mono text-2xl font-semibold leading-none tracking-tight text-slate-900 tabular-nums sm:text-3xl">
            {value}
          </div>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-tight">
            <span
              className={`inline-flex items-center gap-0.5 font-mono font-semibold tabular-nums ${accentTextClass}`}
            >
              <TrendIcon className="size-3.5 shrink-0" strokeWidth={2} />
              <span>{trendText}</span>
            </span>
            <span className="whitespace-nowrap text-slate-500">{compareText}</span>
          </div>
        </div>

        <MiniSparkline
          strokeColor={strokeColor}
          linePath={linePath}
          areaPath={areaPath}
          dotX={dotX}
          dotY={dotY}
        />
      </div>
    </div>
  );
};

/**
 * Light-mode executive Analytics strip combining Storage telemetry header
 * with 4 crisp Prosperity-branded sparkline KPI cards.
 */
export const DmsAnalyticsOverviewStrip: React.FC<DmsAnalyticsOverviewStripProps> = ({
  totalDocs,
  subcityDocsCount,
  woredaDocsCount,
  approvedDocsCount,
  inReviewDocsCount,
  revisionDocsCount,
}) => {
  const safeTotal = Math.max(1, totalDocs);
  const approvedPct = Math.round((approvedDocsCount / safeTotal) * 100);
  const revisionPct = Math.round((revisionDocsCount / safeTotal) * 100);

  return (
    <div className="flex flex-col gap-5">
      {/* Executive Header with Storage Utilization Telemetry */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#1E3A8A] text-[#FACC15] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
            <BarChart3 className="size-5" strokeWidth={1.7} />
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
                የፋይሎች አጠቃላይ ትንተና
              </h3>
              <span className="rounded-md border border-[#0284C7]/25 bg-[#0284C7]/[0.06] px-2 py-0.5 text-[11px] font-medium text-[#0369A1]">
                ወቅታዊ ትንተና
              </span>
            </div>
            <p className="text-xs text-slate-500">
              በእውነተኛ ጊዜ የተሰበሰበ የማዕከልና የወረዳዎች ሰነድ መረጃ
            </p>
          </div>
        </div>

        {/* Storage Utilization Gauge */}
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#1E3A8A]">
            <HardDrive className="size-3.5" strokeWidth={1.7} />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium text-slate-500">መጠን</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                148.5 MB
              </span>
              <span className="font-mono text-[10.5px] text-slate-400 tabular-nums">
                / 2 GB
              </span>
            </div>
            <div className="h-1.5 w-28 overflow-hidden rounded-sm bg-slate-200">
              <div className="h-full w-[14%] rounded-sm bg-[#0284C7]" />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Light-Mode Sparkline KPI Cards in Prosperity Brand Spectrum */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SparklineKpiCard
          title="ጠቅላላ ሰነዶች"
          value={totalDocs}
          trendDirection="up"
          trendText={`${subcityDocsCount}+${woredaDocsCount}`}
          compareText="HQ + ወረዳ"
          strokeColor="#1E3A8A"
          accentTextClass="text-[#1E3A8A]"
          linePath="M2 36 L14 29 L24 32 L34 21 L44 24 L54 14 L64 17 L76 8 L88 12 L94 7"
          areaPath="M2 36 L14 29 L24 32 L34 21 L44 24 L54 14 L64 17 L76 8 L88 12 L94 7 L94 42 L2 42 Z"
          dotX={64}
          dotY={17}
        />

        <SparklineKpiCard
          title="የጸደቁ ፋይሎች"
          value={approvedDocsCount}
          trendDirection="up"
          trendText={`${approvedPct}%`}
          compareText="ተረጋግጧል"
          strokeColor="#0284C7"
          accentTextClass="text-[#0284C7]"
          linePath="M2 37 C16 34 26 24 40 25 C52 26 60 15 74 13 C82 12 88 8 94 11"
          areaPath="M2 37 C16 34 26 24 40 25 C52 26 60 15 74 13 C82 12 88 8 94 11 L94 42 L2 42 Z"
          dotX={74}
          dotY={13}
        />

        <SparklineKpiCard
          title="ክለሳ / ማሻሻያ"
          value={revisionDocsCount}
          trendDirection="down"
          trendText={`${revisionPct}%`}
          compareText={`${inReviewDocsCount} በግምገማ`}
          strokeColor="#F59E0B"
          accentTextClass="text-[#D97706]"
          linePath="M2 11 L16 17 L26 14 L38 22 L48 19 L62 28 L72 26 L84 34 L94 37"
          areaPath="M2 11 L16 17 L26 14 L38 22 L48 19 L62 28 L72 26 L84 34 L94 37 L94 42 L2 42 Z"
          dotX={62}
          dotY={28}
        />

        <SparklineKpiCard
          title="QR የተመሰጠረ"
          value={totalDocs}
          trendDirection="up"
          trendText="100%"
          compareText="QR የተረጋገጠ"
          strokeColor="#1E3A8A"
          accentTextClass="text-[#1E3A8A]"
          linePath="M2 35 C18 33 28 28 42 22 C54 17 64 20 76 11 C84 7 90 9 94 6"
          areaPath="M2 35 C18 33 28 28 42 22 C54 17 64 20 76 11 C84 7 90 9 94 6 L94 42 L2 42 Z"
          dotX={76}
          dotY={11}
        />
      </div>
    </div>
  );
};
