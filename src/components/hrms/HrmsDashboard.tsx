import React, { useState, useMemo } from 'react';
import {
  UserCheck,
  UserPlus,
  Award,
  Compass,
  Search,
  CheckCircle2,
  MapPin,
  QrCode,
  Building2,
  BarChart3,
  Clock,
  ThumbsUp,
  XCircle,
  IdCard,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { User } from '../../types/auth';
import {
  MemberProfile,
  MemberTier,
  SupporterApplication,
  TaskAssignment,
} from '../../types/hrms';
import { ChartPieDonutActive } from '../charts/ChartPieDonutActive';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { ProsperityCardShell } from '../ui/ProsperityCardShell';

interface HrmsDashboardProps {
  currentUser: User;
  members: MemberProfile[];
  supporterApps: SupporterApplication[];
  tasks: TaskAssignment[];
  onOpenRegisterMember: () => void;
  onOpenPublicSupporterForm: () => void;
  onOpenNominateCadre: (member: MemberProfile) => void;
  onApproveSupporter: (appId: string) => void;
  onRejectSupporter: (appId: string) => void;
  onOpenAssignTask: () => void;
  onOpenTaskDetail: (task: TaskAssignment) => void;
}

type HrmsTab = 'DIRECTORY' | 'SUPPORTERS' | 'CADRES' | 'TASKS' | 'ANALYTICS';

const TIER_BADGE: Record<MemberTier, string> = {
  'ልዩ የኮር እጩ አመራር': 'bg-[#1E3A8A] text-[#FACC15] border-[#1E3A8A]',
  'ተኪ ዕጩ አመራር': 'bg-[#0284C7]/[0.08] text-[#1E3A8A] border-[#0284C7]/25',
  'ግንባር ቀደም አባል': 'bg-amber-50 text-amber-800 border-amber-200',
  'ነባር አባል': 'bg-slate-100 text-slate-700 border-slate-200',
  'ደጋፊ አባል': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const HrmsDashboard: React.FC<HrmsDashboardProps> = ({
  currentUser,
  members,
  supporterApps,
  tasks,
  onOpenRegisterMember,
  onOpenPublicSupporterForm,
  onOpenNominateCadre,
  onApproveSupporter,
  onRejectSupporter,
  onOpenAssignTask,
  onOpenTaskDetail,
}) => {
  const [activeTab, setActiveTab] = useState<HrmsTab>('DIRECTORY');
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('ሁሉም');
  const [woredaFilter, setWoredaFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [cadreSubFilter, setCadreSubFilter] = useState<
    'ALL' | 'ልዩ የኮር እጩ አመራር' | 'ተኪ ዕጩ አመራር' | 'ግንባር ቀደም አባል'
  >('ALL');

  const isWoredaRole =
    currentUser.role === 'WOREDA_SUPER_ADMIN' || currentUser.role === 'WOREDA_SECTOR_ADMIN';

  const scopedMembers = useMemo(() => {
    if (isWoredaRole && currentUser.woredaId) {
      return members.filter((m) => m.woredaId === currentUser.woredaId);
    }
    return members;
  }, [members, isWoredaRole, currentUser.woredaId]);

  const scopedApps = useMemo(() => {
    if (isWoredaRole && currentUser.woredaId) {
      return supporterApps.filter((a) => a.woredaId === currentUser.woredaId);
    }
    return supporterApps;
  }, [supporterApps, isWoredaRole, currentUser.woredaId]);

  const scopedTasks = useMemo(() => {
    if (isWoredaRole && currentUser.woredaId) {
      return tasks.filter((t) => t.woredaId === currentUser.woredaId);
    }
    return tasks;
  }, [tasks, isWoredaRole, currentUser.woredaId]);

  const coreCount = scopedMembers.filter((m) => m.tier === 'ልዩ የኮር እጩ አመራር').length;
  const successorCount = scopedMembers.filter((m) => m.tier === 'ተኪ ዕጩ አመራር').length;
  const outstandingCount = scopedMembers.filter((m) => m.tier === 'ግንባር ቀደም አባል').length;
  const specialCadreTotal = coreCount + successorCount + outstandingCount;
  const pendingAppsCount = scopedApps.filter((a) => a.status === 'በማጣራት ላይ').length;
  const gpsReportedTasks = scopedTasks.filter((t) => Boolean(t.gpsCheckIn)).length;

  const woredaOptions = useMemo(() => {
    const map = new Map<string, string>();
    scopedMembers.forEach((m) => map.set(m.woredaId, m.woredaName));
    return Array.from(map.entries());
  }, [scopedMembers]);

  const filteredMembers = scopedMembers.filter((m) => {
    const matchesTier = tierFilter === 'ሁሉም' || m.tier === tierFilter;
    const matchesWoreda = woredaFilter === 'ALL' || m.woredaId === woredaFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      m.fullName.toLowerCase().includes(q) ||
      m.partyMemberId.toLowerCase().includes(q) ||
      m.woredaName.toLowerCase().includes(q) ||
      m.phone.includes(q);
    return matchesTier && matchesWoreda && matchesQ;
  });

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedMembers = filteredMembers.slice((safePage - 1) * pageSize, safePage * pageSize);

  const specialCadres = scopedMembers.filter((m) => {
    const isSpecial =
      m.tier === 'ልዩ የኮር እጩ አመራር' ||
      m.tier === 'ተኪ ዕጩ አመራር' ||
      m.tier === 'ግንባር ቀደም አባል';
    if (!isSpecial) return false;
    return cadreSubFilter === 'ALL' || m.tier === cadreSubFilter;
  });

  const socialBaseDonutData = [
    { category: 'youth', count: 24500, fill: '#1E3A8A' },
    { category: 'women', count: 19200, fill: '#0284C7' },
    { category: 'civil', count: 11800, fill: '#10b981' },
    { category: 'merchants', count: 8200, fill: '#f59e0b' },
    { category: 'scholars', count: 4800, fill: '#64748b' },
  ];

  const socialBaseConfig = {
    count: { label: 'የአባላት ብዛት' },
    youth: { label: 'ወጣቶች', color: '#1E3A8A' },
    women: { label: 'ሴቶች', color: '#0284C7' },
    civil: { label: 'መንግስት ሰራተኞች', color: '#10b981' },
    merchants: { label: 'ነጋዴዎች', color: '#f59e0b' },
    scholars: { label: 'ምሁራን', color: '#64748b' },
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Unified Solid Brand Hero */}
      <PageHero
        icon={IdCard}
        meta={isWoredaRole ? currentUser.woredaName : 'ክፍለ ከተማ · 14 ወረዳዎች'}
        title="የአመራርና አባላት መረጃ ቋት እና ስምሪት"
        subtitle="ነባር አባላት፣ የደጋፊ አባላት ምልመላ፣ የልዩ አመራር ልየታ እና የመስክ ስምሪት"
        actions={
          <>
            <button
              onClick={onOpenPublicSupporterForm}
              className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <QrCode className="w-4 h-4" />
              <span>የህዝብ ማመልከቻ ቅጽ</span>
            </button>
            <button
              onClick={onOpenAssignTask}
              className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <Compass className="w-4 h-4" />
              <span>አዲስ ስምሪት</span>
            </button>
            {isWoredaRole && (
              <button
                onClick={onOpenRegisterMember}
                className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>አዲስ አባል / ደጋፊ</span>
              </button>
            )}
          </>
        }
      />

      {/* 4 Unified Animated Prosperity KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="ጠቅላላ ነባር አባላት"
          value="68,500"
          trendDirection="up"
          trendText="14 ወረዳዎች"
          compareText="ድግግሞሽ የጸዳ"
          tone="brand"
          icon={UserCheck}
          sparkVariant="rise"
          index={0}
        />
        <StatCard
          label="ደጋፊ ምልመላ ወረፋ"
          value={pendingAppsCount}
          meta="በማጣራት ላይ ያሉ ማመልከቻዎች"
          tone="sky"
          icon={UserPlus}
          sparkVariant="climb"
          index={1}
        />
        <StatCard
          label="ልዩ አመራርና ግንባር ቀደም"
          value={specialCadreTotal}
          meta={`ኮር ${coreCount} · ተኪ ${successorCount} · ግንባር ቀደም ${outstandingCount}`}
          tone="warning"
          icon={Award}
          sparkVariant="steady"
          index={2}
        />
        <StatCard
          label="የመስክ ስምሪት"
          value={scopedTasks.length}
          trendDirection="up"
          trendText={`${Math.round((gpsReportedTasks / Math.max(1, scopedTasks.length)) * 100)}%`}
          compareText={`${gpsReportedTasks} በGPS ሪፖርት ተልኳል`}
          tone="brand"
          icon={Compass}
          sparkVariant="surge"
          index={3}
        />
      </div>

      {/* 5 Clean Navigation Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 overflow-x-auto shadow-xs">
        {[
          { id: 'DIRECTORY' as HrmsTab, label: `ነባር አባላት (${scopedMembers.length})`, icon: UserCheck },
          { id: 'SUPPORTERS' as HrmsTab, label: `ደጋፊ ምልመላ (${pendingAppsCount})`, icon: UserPlus },
          { id: 'CADRES' as HrmsTab, label: `ልዩ አመራርና ግንባር ቀደም (${specialCadreTotal})`, icon: Award },
          { id: 'TASKS' as HrmsTab, label: `ስምሪት (${scopedTasks.length})`, icon: Compass },
          { id: 'ANALYTICS' as HrmsTab, label: 'ትንተና', icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                active
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ACTIVE MEMBERS DIRECTORY (70k-Ready Scannable Data Table) */}
      {activeTab === 'DIRECTORY' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="በስም፣ መለያ ቁጥር ወይም ስልክ ፈልግ"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/60 text-xs focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              {!isWoredaRole && (
                <select
                  value={woredaFilter}
                  onChange={(e) => {
                    setWoredaFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/60 text-xs text-slate-700 focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
                >
                  <option value="ALL">ሁሉም ወረዳዎች</option>
                  {woredaOptions.map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['ሁሉም', 'ልዩ የኮር እጩ አመራር', 'ተኪ ዕጩ አመራር', 'ግንባር ቀደም አባል', 'ነባር አባል'].map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTierFilter(t);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                      tierFilter === t
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Compact Structured Table for Large Member Lists (~70k Ready) */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-3.5 font-semibold whitespace-nowrap">መለያ ቁጥር</th>
                  <th className="py-3 px-3.5 font-semibold whitespace-nowrap">ሙሉ ስም</th>
                  <th className="py-3 px-3.5 font-semibold whitespace-nowrap">የአባልነት ምድብ</th>
                  <th className="py-3 px-3.5 font-semibold whitespace-nowrap">ወረዳ እና ህብረት</th>
                  <th className="py-3 px-3.5 font-semibold whitespace-nowrap">ስልክ</th>
                  <th className="py-3 px-3.5 font-semibold text-right whitespace-nowrap">ተገኝነት / መዋጮ</th>
                  <th className="py-3 px-3.5 font-semibold text-right whitespace-nowrap">ድርጊት</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedMembers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-xs text-slate-500">
                      በተመረጠው ማጣሪያ የተገኘ አባል የለም
                    </td>
                  </tr>
                ) : (
                  paginatedMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/90 transition-colors">
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span className="font-mono text-[11px] font-semibold text-[#1E3A8A] bg-[#1E3A8A]/[0.06] px-2 py-0.5 rounded-md tabular-nums">
                          {m.partyMemberId}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{m.fullName}</div>
                        <div className="text-[11px] text-slate-400">
                          {m.gender} · {m.age} ዓመት · {m.socialBase}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${TIER_BADGE[m.tier]}`}>
                          {m.tier}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <div className="font-medium text-slate-800">{m.woredaName}</div>
                        <div className="text-[11px] text-slate-400">
                          {m.hibretName} · {m.familyName}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap font-mono text-slate-600 tabular-nums">
                        {m.phone}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap text-right font-mono tabular-nums">
                        <span className="font-semibold text-[#1E3A8A]">{m.attendanceRate}%</span>
                        <span className="text-slate-300 mx-1">/</span>
                        <span className="font-medium text-[#0284C7]">{m.duesPaidPercent}%</span>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap text-right">
                        <button
                          onClick={() => onOpenNominateCadre(m)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#1E3A8A] hover:text-white hover:border-[#1E3A8A] text-slate-700 text-[11px] font-medium inline-flex items-center gap-1 transition-colors"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>ልየታ</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* 70k Scale Pagination Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-xs text-slate-500">
            <div className="font-mono tabular-nums">
              የተገኙ <span className="font-semibold text-slate-900">{filteredMembers.length}</span> ናሙናዎች (ከ 68,500 አባላት መዝገብ) · ገጽ {safePage}/{totalPages}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-[#1E3A8A]"
              >
                <option value={10}>10 / ገጽ</option>
                <option value={25}>25 / ገጽ</option>
                <option value={50}>50 / ገጽ</option>
              </select>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUPPORTER RECRUITMENT (3-Column Grid) */}
      {activeTab === 'SUPPORTERS' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">የደጋፊ አባላት ምልመላ</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                በህዝብ ቅጽ ያመለከቱ እና በወረዳ ፖርታል የገቡ ደጋፊዎች
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onOpenPublicSupporterForm}
                className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <QrCode className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>የህዝብ ቅጽ ክፈት</span>
              </button>
              {isWoredaRole && (
                <button
                  onClick={onOpenRegisterMember}
                  className="px-3.5 py-2 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span>በወረዳ አስገባ</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {scopedApps.map((app, idx) => (
              <ProsperityCardShell key={app.id} index={idx}>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium border bg-slate-50 text-slate-700 border-slate-200 inline-flex items-center gap-1">
                      {app.source.includes('Self-Service') ? (
                        <QrCode className="w-3 h-3 text-[#0284C7]" />
                      ) : (
                        <Building2 className="w-3 h-3 text-[#1E3A8A]" />
                      )}
                      {app.source}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                        app.status === 'ጸድቆ ነባር አባል ሆኗል'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : app.status === 'ውድቅ የተደረገ'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {app.fullName}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {app.woredaName} · {app.socialBase} · {app.phone}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span className="font-mono text-[11px] text-slate-400">{app.submittedAt}</span>
                  {app.status === 'በማጣራት ላይ' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onRejectSupporter(app.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-600 text-xs font-medium inline-flex items-center gap-1 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>ውድቅ</span>
                      </button>
                      <button
                        onClick={() => onApproveSupporter(app.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors"
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-[#FACC15]" />
                        <span>አጽድቅ</span>
                      </button>
                    </div>
                  )}
                </div>
              </ProsperityCardShell>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SPECIAL CADRE & OUTSTANDING MEMBERS (3-Column Grid) */}
      {activeTab === 'CADRES' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                ልዩ የኮር እጩ፣ ተኪ ዕጩ እና ግንባር ቀደም አባላት
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                በአመራር ምዘና የተለዩ ልዩ አመራሮችና ግንባር ቀደም አባላት
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'ሁሉም' },
                  { id: 'ልዩ የኮር እጩ አመራር', label: `ኮር እጩ (${coreCount})` },
                  { id: 'ተኪ ዕጩ አመራር', label: `ተኪ ዕጩ (${successorCount})` },
                  { id: 'ግንባር ቀደም አባል', label: `ግንባር ቀደም (${outstandingCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setCadreSubFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                    cadreSubFilter === f.id
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {specialCadres.map((m, idx) => (
              <ProsperityCardShell key={m.id} index={idx} accentColor="#FACC15">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${TIER_BADGE[m.tier]}`}>
                      {m.tier}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {m.partyMemberId}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 truncate">{m.fullName}</h4>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {m.woredaName} · {m.hibretName} · {m.educationLevel}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100">
                  <span className="font-medium text-emerald-700 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    የተመዘነ · {m.verifiedAt || m.joinedDate}
                  </span>
                  <span className="text-slate-400 truncate max-w-[120px]">{m.verifiedBy || currentUser.name}</span>
                </div>
              </ProsperityCardShell>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: TASK ASSIGNMENT (ስምሪት — 3-Column Grid) */}
      {activeTab === 'TASKS' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">የመስክ ስምሪት (Task Assignment)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                የስራ ምደባ፣ በGPS ቦታ የተረጋገጠ ሪፖርት እና የአመራር ግብረ-መልስ
              </p>
            </div>
            <button
              onClick={onOpenAssignTask}
              className="px-3.5 py-2 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>አዲስ ስምሪት መድብ</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {scopedTasks.map((t, idx) => (
              <ProsperityCardShell
                key={t.id}
                index={idx}
                accentColor={t.gpsCheckIn ? '#0284C7' : '#F59E0B'}
                onClick={() => onOpenTaskDetail(t)}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                        t.status === 'ተጠናቋል'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : t.status === 'ሪፖርት ተልኳል'
                          ? 'bg-[#0284C7]/[0.08] text-[#1E3A8A] border-[#0284C7]/25'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {t.status}
                    </span>
                    {t.gpsCheckIn ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                        <MapPin className="w-3.5 h-3.5" /> GPS ተልኳል
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="w-3.5 h-3.5" /> ይጠበቃል
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
                    {t.title}
                  </h4>

                  <div className="text-xs text-slate-500 truncate">
                    {t.assignedToName} · {t.woredaName}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-400 truncate max-w-[140px]">
                    {t.targetLocationName}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenTaskDetail(t);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 group-hover:bg-[#1E3A8A] group-hover:text-white border border-slate-200 group-hover:border-[#1E3A8A] text-slate-700 text-xs font-medium shrink-0 transition-colors"
                  >
                    {t.gpsCheckIn ? 'ግብረ-መልስ' : 'ዝርዝር'}
                  </button>
                </div>
              </ProsperityCardShell>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ANALYTICS */}
      {activeTab === 'ANALYTICS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartPieDonutActive
            data={socialBaseDonutData}
            config={socialBaseConfig}
            title="የአባላት ስርጭት በማህበራዊ መሰረት"
            description="68,500 አባላት በወጣቶች፣ ሴቶች፣ ሰራተኞች፣ ነጋዴዎች እና ምሁራን"
            footerTrend="1,420 አዲስ ደጋፊ አባላት በዚህ ሩብ ዓመት"
            footerSubtitle="በሁሉም 14 ወረዳዎች ድግግሞሽ የጸዳ"
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
            <div>
              <h4 className="font-semibold text-sm text-slate-900">የልዩ አመራር ቋት ዝግጁነት</h4>
              <p className="text-xs text-slate-500">ከታቀደው የኮር፣ ተኪ እና ግንባር ቀደም ልየታ አንጻር</p>
            </div>
            {[
              { label: 'ልዩ የኮር እጩ አመራሮች', pct: 88, count: '240 / 270' },
              { label: 'ተኪ ዕጩ አመራሮች', pct: 81, count: '410 / 500' },
              { label: 'ግንባር ቀደም አባላት', pct: 93, count: '2,890 / 3,100' },
              { label: 'የመስክ ስምሪት GPS አፈጻጸም', pct: 86, count: '92% በሰዓቱ' },
            ].map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#1E3A8A]">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-sm overflow-hidden">
                  <div style={{ width: `${item.pct}%` }} className="h-full bg-[#1E3A8A] rounded-sm" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
