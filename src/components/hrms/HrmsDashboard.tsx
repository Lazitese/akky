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
  'ልዩ የኮር እጩ አመራር': 'bg-[#22177a] text-amber-300 border-[#22177a]',
  'ተኪ ዕጩ አመራር': 'bg-slate-100 text-[#22177a] border-slate-200',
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

  const filteredMembers = scopedMembers.filter((m) => {
    const matchesTier = tierFilter === 'ሁሉም' || m.tier === tierFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      m.fullName.toLowerCase().includes(q) ||
      m.partyMemberId.toLowerCase().includes(q) ||
      m.woredaName.toLowerCase().includes(q) ||
      m.phone.includes(q);
    return matchesTier && matchesQ;
  });

  const specialCadres = scopedMembers.filter((m) => {
    const isSpecial =
      m.tier === 'ልዩ የኮር እጩ አመራር' ||
      m.tier === 'ተኪ ዕጩ አመራር' ||
      m.tier === 'ግንባር ቀደም አባል';
    if (!isSpecial) return false;
    return cadreSubFilter === 'ALL' || m.tier === cadreSubFilter;
  });

  const socialBaseDonutData = [
    { category: 'youth', count: 24500, fill: '#22177a' },
    { category: 'women', count: 19200, fill: '#3b82f6' },
    { category: 'civil', count: 11800, fill: '#10b981' },
    { category: 'merchants', count: 8200, fill: '#f59e0b' },
    { category: 'scholars', count: 4800, fill: '#64748b' },
  ];

  const socialBaseConfig = {
    count: { label: 'የአባላት ብዛት' },
    youth: { label: 'ወጣቶች', color: '#22177a' },
    women: { label: 'ሴቶች', color: '#3b82f6' },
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

      {/* 4 Clean Unslopped KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="ጠቅላላ ነባር አባላት"
          value="68,500"
          meta="በ14 ወረዳዎች ድግግሞሽ የጸዳ"
          tone="brand"
        />
        <StatCard
          label="ደጋፊ ምልመላ ወረፋ"
          value={pendingAppsCount}
          meta="በማጣራት ላይ ያሉ ማመልከቻዎች"
          tone="success"
        />
        <StatCard
          label="ልዩ አመራርና ግንባር ቀደም"
          value={specialCadreTotal}
          meta={`ኮር ${coreCount} · ተኪ ${successorCount} · ግንባር ቀደም ${outstandingCount}`}
          tone="warning"
        />
        <StatCard
          label="የመስክ ስምሪት"
          value={scopedTasks.length}
          meta={`${gpsReportedTasks} በGPS ሪፖርት ተልኳል`}
          tone="default"
        />
      </div>

      {/* 5 Clean Navigation Tabs */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200 overflow-x-auto">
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
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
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

      {/* TAB 1: ACTIVE MEMBERS DIRECTORY */}
      {activeTab === 'DIRECTORY' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ፈልግ"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#22177a]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {['ሁሉም', 'ልዩ የኮር እጩ አመራር', 'ተኪ ዕጩ አመራር', 'ግንባር ቀደም አባል', 'ነባር አባል'].map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => setTierFilter(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      tierFilter === t
                        ? 'bg-[#22177a] text-white border-[#22177a]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredMembers.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 p-4 hover:border-[#22177a] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${TIER_BADGE[m.tier]}`}>
                      {m.tier}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {m.partyMemberId}
                    </span>
                    <span className="text-[11px] text-slate-400">· {m.socialBase}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {m.fullName}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({m.gender} · {m.age} ዓመት · {m.educationLevel})
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {m.woredaName} · {m.hibretName} · {m.familyName} · {m.phone}
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0 border-t lg:border-t-0 pt-2.5 lg:pt-0 border-slate-100">
                  <div className="text-left lg:text-right text-xs font-mono tabular-nums">
                    <div className="text-slate-900 font-medium">አቴንዳንስ {m.attendanceRate}%</div>
                    <div className="text-slate-500">መዋጮ {m.duesPaidPercent}%</div>
                  </div>
                  <button
                    onClick={() => onOpenNominateCadre(m)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#22177a] hover:text-white hover:border-[#22177a] text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>ልየታ</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: SUPPORTER RECRUITMENT */}
      {activeTab === 'SUPPORTERS' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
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
                <QrCode className="w-3.5 h-3.5" />
                <span>የህዝብ ቅጽ ክፈት</span>
              </button>
              {isWoredaRole && (
                <button
                  onClick={onOpenRegisterMember}
                  className="px-3.5 py-2 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5 text-amber-300" />
                  <span>በወረዳ አስገባ</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {scopedApps.map((app) => (
              <div
                key={app.id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium border bg-slate-50 text-slate-700 border-slate-200 inline-flex items-center gap-1">
                      {app.source.includes('Self-Service') ? (
                        <QrCode className="w-3 h-3" />
                      ) : (
                        <Building2 className="w-3 h-3" />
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
                    <span className="font-mono text-[11px] text-slate-400">{app.submittedAt}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {app.fullName}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({app.woredaName} · {app.socialBase} · {app.educationLevel})
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {app.phone}
                  </div>
                </div>

                {app.status === 'በማጣራት ላይ' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onRejectSupporter(app.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-600 text-xs font-medium inline-flex items-center gap-1 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>ውድቅ</span>
                    </button>
                    <button
                      onClick={() => onApproveSupporter(app.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>አጽድቅ</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SPECIAL CADRE & OUTSTANDING MEMBERS */}
      {activeTab === 'CADRES' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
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
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    cadreSubFilter === f.id
                      ? 'bg-[#22177a] text-white border-[#22177a]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {specialCadres.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${TIER_BADGE[m.tier]}`}>
                      {m.tier}
                    </span>
                    <h4 className="text-sm font-semibold text-slate-900 mt-1.5">{m.fullName}</h4>
                    <div className="text-xs text-slate-500">
                      {m.woredaName} · {m.hibretName} · {m.educationLevel}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {m.partyMemberId}
                  </span>
                </div>

                {m.recognitionNote && (
                  <p className="text-xs text-slate-600 leading-relaxed">{m.recognitionNote}</p>
                )}

                <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-100">
                  <span className="font-medium text-emerald-700 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    የተመዘነ · {m.verifiedAt || m.joinedDate}
                  </span>
                  <span className="text-slate-400">{m.verifiedBy || currentUser.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: TASK ASSIGNMENT (ስምሪት) */}
      {activeTab === 'TASKS' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">የመስክ ስምሪት (Task Assignment)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                የስራ ምደባ፣ በGPS ቦታ የተረጋገጠ ሪፖርት እና የአመራር ግብረ-መልስ
              </p>
            </div>
            <button
              onClick={onOpenAssignTask}
              className="px-3.5 py-2 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-amber-300" />
              <span>አዲስ ስምሪት መድብ</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {scopedTasks.map((t) => (
              <div
                key={t.id}
                onClick={() => onOpenTaskDetail(t)}
                className="rounded-xl border border-slate-200 p-4 hover:border-[#22177a] cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                        t.status === 'ተጠናቋል'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : t.status === 'ሪፖርት ተልኳል'
                          ? 'bg-slate-100 text-[#22177a] border-slate-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {t.status}
                    </span>
                    <span className="text-[11px] text-slate-500">{t.woredaName}</span>
                    {t.gpsCheckIn ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                        <MapPin className="w-3.5 h-3.5" /> GPS ሪፖርት ተልኳል
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="w-3.5 h-3.5" /> ሪፖርት ይጠብቃል
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{t.title}</div>
                  <div className="text-xs text-slate-500">
                    {t.assignedToName} ({t.assignedToRole}) · {t.targetLocationName}
                  </div>
                </div>

                <button
                  type="button"
                  className="px-3.5 py-1.5 rounded-lg bg-slate-50 hover:bg-[#22177a] hover:text-white border border-slate-200 hover:border-[#22177a] text-slate-700 text-xs font-medium shrink-0 transition-colors"
                >
                  {t.gpsCheckIn ? 'ሪፖርት / ግብረ-መልስ' : 'ዝርዝር'}
                </button>
              </div>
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

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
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
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div style={{ width: `${item.pct}%` }} className="h-full bg-[#22177a] rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
