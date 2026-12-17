import React, { useState, useMemo } from 'react';
import {
  Users,
  MapPin,
  Megaphone,
  Plus,
  Search,
  Eye,
  Building2,
  LocateFixed,
  CalendarRange,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { User } from '../../types/auth';
import {
  MeetingAgenda,
  MeetingRecord,
  MeetingStatus,
  MeetingType,
  RegisteredVenue,
} from '../../types/meetings';
import { WOREDA_COMPLETION_STATS } from '../../data/mockMeetings';
import { ChartPieDonutActive } from '../charts/ChartPieDonutActive';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { ProsperityCardShell } from '../ui/ProsperityCardShell';

interface MeetingsDashboardProps {
  currentUser: User;
  meetings: MeetingRecord[];
  venues: RegisteredVenue[];
  agendas: MeetingAgenda[];
  onOpenRegisterVenue: () => void;
  onOpenSubmitMeeting: (type: MeetingType) => void;
  onOpenMeetingDetail: (meeting: MeetingRecord) => void;
  onOpenAgendaBroadcast: (type: MeetingType) => void;
  onApproveVenue: (venueId: string) => void;
  onOpenLeaderPortal?: () => void;
}

const STATUS_BADGE: Record<MeetingStatus, string> = {
  የጸደቀ: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'በህብረት ግምገማ': 'bg-slate-100 text-[#22177a] border-slate-200',
  'በወረዳ ግምገማ': 'bg-blue-50 text-blue-700 border-blue-200',
  'ማሻሻያ የተጠየቀ': 'bg-amber-50 text-amber-700 border-amber-200',
  'ጥሰት/ማስጠንቀቂያ': 'bg-rose-50 text-rose-700 border-rose-200',
  ያልተካሄደ: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const MeetingsDashboard: React.FC<MeetingsDashboardProps> = ({
  currentUser,
  meetings,
  venues,
  agendas,
  onOpenRegisterVenue,
  onOpenSubmitMeeting,
  onOpenMeetingDetail,
  onOpenAgendaBroadcast,
  onApproveVenue,
  onOpenLeaderPortal,
}) => {
  const isFamilyLeader = currentUser.role === 'FAMILY_LEADER';
  const isHibretLeader = currentUser.role === 'HIBRET_LEADER';
  const isWoredaRole =
    currentUser.role === 'WOREDA_SUPER_ADMIN' || currentUser.role === 'WOREDA_SECTOR_ADMIN';
  const isSubcityRole =
    currentUser.role === 'SUBCITY_SUPER_ADMIN' || currentUser.role === 'SUBCITY_SECTOR_ADMIN';

  const [adminTab, setAdminTab] = useState<'FAMILY_MONTHLY' | 'HIBRET_QUARTERLY' | 'VENUES'>(
    'FAMILY_MONTHLY'
  );
  const [hibretTab, setHibretTab] = useState<'INBOX' | 'MY_CONFERENCE'>('INBOX');
  const [statusFilter, setStatusFilter] = useState<string>('ሁሉም');
  const [searchQuery, setSearchQuery] = useState('');

  const myVenue = useMemo(() => {
    if (isFamilyLeader) {
      return venues.find((v) => v.entityType === 'FAMILY' && v.entityId === currentUser.familyId);
    }
    if (isHibretLeader) {
      return venues.find((v) => v.entityType === 'HIBRET' && v.entityId === currentUser.hibretId);
    }
    return undefined;
  }, [venues, isFamilyLeader, isHibretLeader, currentUser.familyId, currentUser.hibretId]);

  const activeFamilyAgenda = agendas.find((a) => a.meetingType === 'FAMILY_MONTHLY');
  const activeHibretAgenda = agendas.find((a) => a.meetingType === 'HIBRET_QUARTERLY');

  const scopedMeetings = useMemo(() => {
    if (isFamilyLeader) {
      return meetings.filter(
        (m) => m.meetingType === 'FAMILY_MONTHLY' && m.familyId === currentUser.familyId
      );
    }
    if (isHibretLeader) {
      return meetings.filter((m) => m.hibretId === currentUser.hibretId);
    }
    if (isWoredaRole && currentUser.woredaId) {
      return meetings.filter((m) => m.woredaId === currentUser.woredaId);
    }
    return meetings;
  }, [meetings, isFamilyLeader, isHibretLeader, isWoredaRole, currentUser]);

  const scopedVenues = useMemo(() => {
    if (isWoredaRole && currentUser.woredaId) {
      return venues.filter((v) => v.woredaId === currentUser.woredaId);
    }
    return venues;
  }, [venues, isWoredaRole, currentUser.woredaId]);

  const topIssues = useMemo(() => {
    const counts: Record<string, number> = {};
    scopedMeetings.forEach((m) => {
      m.keyIssues.forEach((issue) => {
        counts[issue] = (counts[issue] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [scopedMeetings]);

  const renderMeetingRow = (m: MeetingRecord, idx = 0) => (
    <ProsperityCardShell
      key={m.id}
      index={idx}
      accentColor={m.gpsStatus === 'VERIFIED' ? '#0284C7' : '#E11D48'}
      onClick={() => onOpenMeetingDetail(m)}
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${STATUS_BADGE[m.status]}`}
            >
              {m.status}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                m.gpsStatus === 'VERIFIED' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              {m.gpsStatus === 'VERIFIED'
                ? `GPS ${m.distanceMeters}m`
                : `ከቦታው ውጭ (${m.distanceMeters}m)`}
            </span>
          </div>
          <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
            {m.meetingDate}
          </span>
        </div>

        <div>
          <div className="font-semibold text-sm text-slate-900 line-clamp-1">
            {m.familyName ? `${m.familyName} · ` : ''}
            {m.hibretName}
          </div>
          <div className="text-xs text-slate-500 truncate mt-0.5">
            {m.woredaName} · {m.leaderName}
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500">ምልዓተ-ጉባኤ</span>
            <span className="font-semibold font-mono tabular-nums text-[#1E3A8A]">
              {m.attendedMembers}/{m.totalMembers} ({m.quorumPercent}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-sm bg-slate-100">
            <div
              style={{ width: `${Math.min(100, m.quorumPercent)}%` }}
              className={`h-full rounded-sm ${
                m.gpsStatus === 'VERIFIED' ? 'bg-[#0284C7]' : 'bg-rose-600'
              }`}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenMeetingDetail(m);
          }}
          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 group-hover:bg-[#1E3A8A] group-hover:text-white group-hover:border-[#1E3A8A] text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>ዝርዝር እይ</span>
        </button>
      </div>
    </ProsperityCardShell>
  );

  // Fallback inline views for Family/Hibret roles if accessed directly
  if (isFamilyLeader || isHibretLeader) {
    const isFam = isFamilyLeader;
    const activeAgenda = isFam ? activeFamilyAgenda : activeHibretAgenda;
    const meetingType: MeetingType = isFam ? 'FAMILY_MONTHLY' : 'HIBRET_QUARTERLY';

    return (
      <div className="space-y-6 animate-fadeIn">
        <PageHero
          icon={CalendarRange}
          meta={isFam ? 'የቤተሰብ አስተባባሪ' : 'የህብረት አስተባባሪ'}
          title={isFam ? currentUser.familyName || 'ቤተሰብ' : currentUser.hibretName || 'ህብረት'}
          subtitle={`${currentUser.woredaName} · ${currentUser.name}`}
          actions={
            <>
              <button
                onClick={onOpenRegisterVenue}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <LocateFixed className="w-4 h-4" />
                <span>{myVenue ? 'GPS ቦታ አዘምን' : 'GPS ቦታ መዝግብ'}</span>
              </button>
              <button
                onClick={() => onOpenSubmitMeeting(meetingType)}
                className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>ስብሰባ ጀምር</span>
              </button>
            </>
          }
        />

        {activeAgenda && (
          <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-2">
            <div className="text-xs font-medium text-[#22177a]">{activeAgenda.periodLabel}</div>
            <h3 className="text-sm font-semibold text-slate-900">{activeAgenda.title}</h3>
            <p className="text-xs text-slate-600">{activeAgenda.summary}</p>
          </div>
        )}

        {!isFam && (
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200 w-fit">
            <button
              onClick={() => setHibretTab('INBOX')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                hibretTab === 'INBOX' ? 'bg-[#22177a] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              የቤተሰቦች ማጽደቂያ
            </button>
            <button
              onClick={() => setHibretTab('MY_CONFERENCE')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                hibretTab === 'MY_CONFERENCE'
                  ? 'bg-[#22177a] text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              የህብረት ኮንፈረንስ
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {scopedMeetings.map((m, idx) => renderMeetingRow(m, idx))}
        </div>
      </div>
    );
  }

  // Subcity & Woreda Executive Meeting Dashboard
  const activeTypeMeetings = scopedMeetings.filter((m) =>
    adminTab === 'HIBRET_QUARTERLY'
      ? m.meetingType === 'HIBRET_QUARTERLY'
      : m.meetingType === 'FAMILY_MONTHLY'
  );

  const filteredMeetings = activeTypeMeetings.filter((m) => {
    const matchesStatus = statusFilter === 'ሁሉም' || m.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.woredaName.toLowerCase().includes(q) ||
      m.hibretName.toLowerCase().includes(q) ||
      (m.familyName || '').toLowerCase().includes(q) ||
      m.leaderName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const approvedCount = activeTypeMeetings.filter((m) => m.status === 'የጸደቀ').length;
  const pendingCount = activeTypeMeetings.filter(
    (m) => m.status === 'በህብረት ግምገማ' || m.status === 'በወረዳ ግምገማ'
  ).length;
  const anomalyCount = activeTypeMeetings.filter(
    (m) => m.gpsStatus === 'OUT_OF_ZONE' || m.status === 'ጥሰት/ማስጠንቀቂያ'
  ).length;
  const avgQuorum = activeTypeMeetings.length
    ? Math.round(
        activeTypeMeetings.reduce((acc, m) => acc + m.quorumPercent, 0) /
          activeTypeMeetings.length
      )
    : 0;

  const donutData = [
    { category: 'approved', count: Math.max(1, approvedCount * 120), fill: '#10b981' },
    { category: 'review', count: Math.max(1, pendingCount * 95), fill: '#22177a' },
    { category: 'anomaly', count: Math.max(1, anomalyCount * 35), fill: '#e11d48' },
    { category: 'pending', count: 48, fill: '#f59e0b' },
  ];

  const donutConfig = {
    count: { label: 'ብዛት' },
    approved: { label: 'የጸደቁ', color: '#10b981' },
    review: { label: 'በግምገማ ላይ', color: '#22177a' },
    anomaly: { label: 'የGPS ጥሰት', color: '#e11d48' },
    pending: { label: 'ያልተካሄዱ', color: '#f59e0b' },
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Unified Solid Brand Hero */}
      <PageHero
        icon={CalendarRange}
        meta={isSubcityRole ? 'ክፍለ ከተማ · 14 ወረዳዎች' : currentUser.woredaName}
        title="የስብሰባ እና ኮንፈረንስ አስተዳደር"
        subtitle="የ2,697 ቤተሰቦች ወርሃዊ ስብሰባ እና የ467 ህብረቶች የሩብ ዓመት ኮንፈረንስ ክትትል"
        actions={
          <>
            {onOpenLeaderPortal && (
              <button
                onClick={onOpenLeaderPortal}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <Users className="w-4 h-4" />
                <span>የቤተሰብ/ህብረት ፖርታል</span>
              </button>
            )}
            <button
              onClick={() =>
                onOpenAgendaBroadcast(
                  adminTab === 'HIBRET_QUARTERLY' ? 'HIBRET_QUARTERLY' : 'FAMILY_MONTHLY'
                )
              }
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Megaphone className="w-4 h-4" />
              <span>አጀንዳ አውርድ / SMS</span>
            </button>
          </>
        }
      />

      {/* Clean Segment Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200">
        {[
          { id: 'FAMILY_MONTHLY' as const, label: 'የቤተሰብ ወርሃዊ ስብሰባ (2,697)', icon: Users },
          { id: 'HIBRET_QUARTERLY' as const, label: 'የህብረት ኮንፈረንስ (467)', icon: Building2 },
          { id: 'VENUES' as const, label: `የተመዘገቡ GPS ቦታዎች (${scopedVenues.length})`, icon: MapPin },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = adminTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id)}
              className={`flex-1 min-w-[160px] px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors ${
                active
                  ? 'bg-[#22177a] text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {adminTab === 'VENUES' ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">የተመዘገቡ ቋሚ የስብሰባ GPS ቦታዎች</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              በቤተሰብ እና ህብረት አስተባባሪዎች የተመዘገቡ ቋሚ መጋጠሚያዎች
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scopedVenues.map((v) => (
              <div
                key={v.id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-slate-500">
                      {v.entityType === 'FAMILY' ? 'ቤተሰብ' : 'ህብረት'} · {v.woredaName}
                    </span>
                    <h4 className="font-semibold text-sm text-slate-900 mt-0.5 truncate">
                      {v.entityName}
                    </h4>
                    <p className="text-xs text-slate-600">{v.venueName}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-medium border shrink-0 ${
                      v.status === 'የጸደቀ'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {v.status}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-mono tabular-nums text-slate-500">
                    {v.lat}, {v.lng} (≤{v.radiusMeters}m)
                  </span>
                  {v.status === 'በማጽደቅ ላይ' ? (
                    <button
                      onClick={() => onApproveVenue(v.id)}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors"
                    >
                      አጽድቅ
                    </button>
                  ) : (
                    <span className="text-slate-400">{v.registeredBy}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* 4 Unified Animated Prosperity KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label={adminTab === 'FAMILY_MONTHLY' ? 'የተካሄዱ ስብሰባዎች' : 'የተካሄዱ ኮንፈረንሶች'}
              value={adminTab === 'FAMILY_MONTHLY' ? '2,318' : '412'}
              trendDirection="up"
              trendText={adminTab === 'FAMILY_MONTHLY' ? '86%' : '88%'}
              compareText={adminTab === 'FAMILY_MONTHLY' ? 'ከ 2,697 ቤተሰቦች' : 'ከ 467 ህብረቶች'}
              tone="sky"
              icon={CalendarRange}
              sparkVariant="rise"
              index={0}
            />
            <StatCard
              label="በግምገማ ላይ ያሉ"
              value={pendingCount}
              meta="የህብረት / ወረዳ ማጽደቂያ ወረፋ"
              tone="brand"
              icon={Clock}
              sparkVariant="climb"
              index={1}
            />
            <StatCard
              label="አማካይ ምልዓተ-ጉባኤ"
              value={`${avgQuorum}%`}
              meta="50%+ ተገኝነት ተረጋግጧል"
              tone="brand"
              icon={Users}
              sparkVariant="steady"
              index={2}
            />
            <StatCard
              label="የGPS ጥሰት ማስጠንቀቂያ"
              value={anomalyCount}
              meta="ከተመዘገበው ቦታ ውጭ የተላኩ"
              tone="danger"
              icon={AlertTriangle}
              sparkVariant="dip"
              index={3}
            />
          </div>

          {/* Analytics Row: Donut + Woreda Ranking + Top 5 Issues */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <ChartPieDonutActive
              data={donutData}
              config={donutConfig}
              title="የስብሰባዎች ሁኔታ ስርጭት"
              description="የጸደቁ፣ በግምገማ ላይ ያሉ እና የGPS ጥሰት"
              footerTrend="86% በሰዓቱ ተልኳል"
              footerSubtitle="በGPS እና 50%+ ምልዓተ-ጉባኤ የተረጋገጡ"
            />

            <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
              <div className="border-b border-slate-100 pb-3 mb-3">
                <h4 className="font-semibold text-sm text-slate-900">የወረዳዎች አፈጻጸም ደረጃ</h4>
                <p className="text-xs text-slate-500">የወረዳዎች የስብሰባ መቶኛ</p>
              </div>
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {WOREDA_COMPLETION_STATS.slice(0, 8).map((row) => {
                  const pct = adminTab === 'FAMILY_MONTHLY' ? row.familyPct : row.hibretPct;
                  return (
                    <div key={row.woreda} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{row.woreda}</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-sm overflow-hidden">
                        <div style={{ width: `${pct}%` }} className="h-full bg-[#1E3A8A] rounded-sm" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-3 mb-3">
                  <h4 className="font-semibold text-sm text-slate-900">
                    በዚህ ወር የተነሱ 5 ዋና ዋና ጉዳዮች
                  </h4>
                  <p className="text-xs text-slate-500">ከስብሰባ ሪፖርቶች የተጠቃለሉ</p>
                </div>
                <div className="space-y-2">
                  {topIssues.map(([issue, count], idx) => (
                    <div
                      key={issue}
                      className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 h-5 rounded-md bg-[#1E3A8A] text-white font-mono text-[11px] font-semibold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="font-medium text-slate-800 truncate">{issue}</span>
                      </div>
                      <span className="font-mono tabular-nums text-slate-500 shrink-0">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Search & 3-Column Meeting Cards Grid */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ፈልግ"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/60 text-xs focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['ሁሉም', 'የጸደቀ', 'በህብረት ግምገማ', 'በወረዳ ግምገማ', 'ጥሰት/ማስጠንቀቂያ'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                      statusFilter === st
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredMeetings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-xs text-slate-500">
                በተመረጠው ማጣሪያ የተገኘ ሪፖርት የለም
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredMeetings.map((m, idx) => renderMeetingRow(m, idx))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
