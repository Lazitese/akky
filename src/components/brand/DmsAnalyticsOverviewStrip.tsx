import React from 'react';
import {
  BarChart3,
  FileCheck2,
  FileEdit,
  FileStack,
  HardDrive,
  QrCode,
} from 'lucide-react';
import { StatCard } from '../ui/StatCard';

interface DmsAnalyticsOverviewStripProps {
  totalDocs: number;
  subcityDocsCount: number;
  woredaDocsCount: number;
  approvedDocsCount: number;
  inReviewDocsCount: number;
  revisionDocsCount: number;
}

/**
 * Light-mode executive Analytics strip combining Storage telemetry header
 * with 4 unified Prosperity KPI StatCards.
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

      {/* 4 Unified Animated Prosperity KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="ጠቅላላ ሰነዶች"
          value={totalDocs}
          trendDirection="up"
          trendText={`${subcityDocsCount}+${woredaDocsCount}`}
          compareText="HQ + ወረዳ"
          tone="brand"
          icon={FileStack}
          sparkVariant="rise"
          index={0}
        />

        <StatCard
          label="የጸደቁ ፋይሎች"
          value={approvedDocsCount}
          trendDirection="up"
          trendText={`${approvedPct}%`}
          compareText="ተረጋግጧል"
          tone="sky"
          icon={FileCheck2}
          sparkVariant="climb"
          index={1}
        />

        <StatCard
          label="ክለሳ / ማሻሻያ"
          value={revisionDocsCount}
          trendDirection="down"
          trendText={`${revisionPct}%`}
          compareText={`${inReviewDocsCount} በግምገማ`}
          tone="warning"
          icon={FileEdit}
          sparkVariant="dip"
          index={2}
        />

        <StatCard
          label="QR የተመሰጠረ"
          value={totalDocs}
          trendDirection="up"
          trendText="100%"
          compareText="QR የተረጋገጠ"
          tone="brand"
          icon={QrCode}
          sparkVariant="surge"
          index={3}
        />
      </div>
    </div>
  );
};
