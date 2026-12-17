import React, { useState, useMemo } from 'react';
import {
  Plus,
  FileText,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Search,
  Clock,
  Send,
  X,
  Activity,
} from 'lucide-react';
import { TrendItem } from '../../types/trends';
import { Sector, Woreda } from '../../types/dms';
import { User } from '../../types/auth';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';

interface AzmamiyaTopic {
  id: string;
  title: string;
  frequency: 'ሳምንታዊ' | 'የ15 ቀን' | 'ወርሃዊ';
  dueDate: string;
  createdBy: string;
  createdAt: string;
}

interface SubcitySuperAdminTrendsProps {
  currentUser: User;
  trends: TrendItem[];
  sectors: Sector[];
  woredas: Woreda[];
  onOpenRegister: (prefill?: {
    level?: 'ክፍለ ከተማ' | 'ወረዳ';
    woredaId?: string;
    sector?: string;
  }) => void;
  onOpenDetail: (trend: TrendItem) => void;
  onOpenExecutiveReport: () => void;
}

const INITIAL_TOPICS: AzmamiyaTopic[] = [
  {
    id: 'top-1',
    title: 'የሳምንቱ የኑሮ ውድነትና የገበያ ማረጋጊያ ህዝባዊ አስተያየት አዝማሚያ',
    frequency: 'ሳምንታዊ',
    dueDate: '2017-07-28',
    createdBy: 'ዶ/ር አለሙ በቀለ',
    createdAt: '2017-07-22',
  },
  {
    id: 'top-2',
    title: 'የ15 ቀን የአካባቢ ሰላም፣ ጸጥታና የመልካም አስተዳደር አዝማሚያ ሪፖርት',
    frequency: 'የ15 ቀን',
    dueDate: '2017-08-01',
    createdBy: 'ዶ/ር አለሙ በቀለ',
    createdAt: '2017-07-18',
  },
  {
    id: 'top-3',
    title: 'የመጋቢት ወር ጥቅል የፖለቲካና የህዝብ አተያይ አዝማሚያ',
    frequency: 'ወርሃዊ',
    dueDate: '2017-07-30',
    createdBy: 'ዶ/ር አለሙ በቀለ',
    createdAt: '2017-07-10',
  },
];

const SUBCITY_SUBMITTERS = [
  { id: 'sc-sub-1', name: 'የክ/ከተማ አዝማሚያ አቅራቢ 01 (አቶ ዳዊት አለሙ)' },
  { id: 'sc-sub-2', name: 'የክ/ከተማ አዝማሚያ አቅራቢ 02 (ተቋም 02)' },
];

const getTrendPeriod = (t: TrendItem, idx: number): 'ሳምንታዊ' | 'የ15 ቀን' | 'ወርሃዊ' => {
  if (t.period) return t.period;
  const cycles: ('ሳምንታዊ' | 'የ15 ቀን' | 'ወርሃዊ')[] = ['ሳምንታዊ', 'የ15 ቀን', 'ወርሃዊ'];
  return cycles[idx % 3];
};

export const SubcitySuperAdminTrends: React.FC<SubcitySuperAdminTrendsProps> = ({
  currentUser,
  trends,
  woredas,
  onOpenRegister,
  onOpenDetail,
  onOpenExecutiveReport,
}) => {
  const [topics, setTopics] = useState<AzmamiyaTopic[]>(INITIAL_TOPICS);
  const [selectedPeriod, setSelectedPeriod] = useState<'ሁሉም' | 'ሳምንታዊ' | 'የ15 ቀን' | 'ወርሃዊ'>('ሁሉም');
  const [activeSubTab, setActiveSubTab] = useState<'REPORTS' | 'TRACKER' | 'TOPICS'>('REPORTS');
  const [searchQuery, setSearchQuery] = useState('');

  // Super Admin Create Topic Modal state
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [topicTitle, setTopicTitle] = useState('');
  const [topicFreq, setTopicFreq] = useState<'ሳምንታዊ' | 'የ15 ቀን' | 'ወርሃዊ'>('ሳምንታዊ');
  const [topicDueDate, setTopicDueDate] = useState('2017-08-05');

  const isSuperAdmin = currentUser.role === 'SUBCITY_SUPER_ADMIN';
  const isSubcityAzmamiyaSubmitter = currentUser.role === 'SUBCITY_AZMAMIYA_SUBMITTER';
  const isWoredaPolitical =
    currentUser.role === 'WOREDA_SECTOR_ADMIN' && currentUser.sectorName === 'የፖለቲካ ዘርፍ';
  const isSubcityPolitical =
    currentUser.role === 'SUBCITY_SECTOR_ADMIN' && currentUser.sectorName === 'የፖለቲካ ዘርፍ';

  // In Woreda ONLY Political Sector submits Azmamiya; in Subcity Super Admin / Political / Subcity Submitters
  const canSubmitAzmamiya =
    isWoredaPolitical || isSubcityAzmamiyaSubmitter || isSuperAdmin || isSubcityPolitical;

  // Filter trends strictly by time cycle (no sector splits)
  const periodTrends = useMemo(() => {
    const tagged = trends.map((t, idx) => ({ ...t, period: getTrendPeriod(t, idx) }));
    const byTime =
      selectedPeriod === 'ሁሉም'
        ? tagged
        : tagged.filter((t) => t.period === selectedPeriod);

    const q = searchQuery.trim().toLowerCase();
    if (!q) return byTime;
    return byTime.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.woredaName || '').toLowerCase().includes(q) ||
        t.reporterName.toLowerCase().includes(q)
    );
  }, [trends, selectedPeriod, searchQuery]);

  // Submission status tracker across all 14 Woredas (Political Sector)
  const woredaSubmissionRows = useMemo(() => {
    return woredas.map((w) => {
      const submitted = periodTrends.filter((t) => t.woredaId === w.id);
      return {
        woreda: w,
        hasSubmitted: submitted.length > 0,
        count: submitted.length,
        latest: submitted[0],
      };
    });
  }, [woredas, periodTrends]);

  const submittedWoredasCount = woredaSubmissionRows.filter((r) => r.hasSubmitted).length;
  const feedbackGivenCount = periodTrends.filter(
    (t) => Boolean(t.feedback) || t.status === 'ተገምግሟል' || t.status === 'እርምጃ የተወሰደበት'
  ).length;

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicTitle.trim()) return;
    const created: AzmamiyaTopic = {
      id: `top-${Date.now()}`,
      title: topicTitle.trim(),
      frequency: topicFreq,
      dueDate: topicDueDate,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setTopics((prev) => [created, ...prev]);
    setTopicTitle('');
    setIsTopicModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Unified Solid Brand Hero */}
      <PageHero
        icon={Activity}
        meta="የፖለቲካ ዘርፍ እና የክ/ከተማ አዝማሚያ አቅራቢዎች ብቻ"
        title="የወቅታዊ ሁኔታና አዝማሚያ ትንተና"
        subtitle="ሳምንታዊ፣ የ15 ቀን እና ወርሃዊ የአዝማሚያ ርዕሶች፣ የላከ/ያላከ ክትትል እና ግብረ-መልስ"
        actions={
          <>
            {isSuperAdmin && (
              <button
                onClick={() => setIsTopicModalOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>የአዝማሚያ ርዕስ ፍጠር</span>
              </button>
            )}
            <button
              onClick={onOpenExecutiveReport}
              className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>ጥቅል ሪፖርት</span>
            </button>
            {canSubmitAzmamiya && (
              <button
                onClick={() =>
                  onOpenRegister({
                    level: isWoredaPolitical ? 'ወረዳ' : 'ክፍለ ከተማ',
                    woredaId: currentUser.woredaId,
                    sector: 'የፖለቲካ ዘርፍ',
                  })
                }
                className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>አዝማሚያ ሪፖርት ላክ</span>
              </button>
            )}
          </>
        }
      />

      {/* 4 Clean Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="ጠቅላላ የአዝማሚያ ሪፖርቶች"
          value={periodTrends.length}
          meta={selectedPeriod === 'ሁሉም' ? 'ሁሉም ጊዜያት' : `በ${selectedPeriod} ዑደት`}
          tone="brand"
        />
        <StatCard
          label="የላኩ ወረዳዎች (ፖለቲካ ዘርፍ)"
          value={`${submittedWoredasCount} / ${woredas.length}`}
          meta={`${woredas.length - submittedWoredasCount} ወረዳዎች አልላኩም`}
          tone="success"
        />
        <StatCard
          label="ግብረ-መልስ የተሰጠባቸው"
          value={feedbackGivenCount}
          meta={`ከ ${periodTrends.length} ሪፖርቶች`}
          tone="default"
        />
        <StatCard
          label="ንቁ የአዝማሚያ ርዕሶች"
          value={topics.length}
          meta="በክ/ከተማ ዋና አስተዳዳሪ የተፈጠሩ"
          tone="warning"
        />
      </div>

      {/* Time Cycle Filter + View Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-2 rounded-xl border border-slate-200">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['ሁሉም', 'ሳምንታዊ', 'የ15 ቀን', 'ወርሃዊ'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedPeriod === period
                  ? 'bg-[#22177a] text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {period}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 border-t md:border-t-0 pt-2 md:pt-0 border-slate-100">
          {[
            { id: 'REPORTS' as const, label: `ሁሉም ሪፖርቶች (${periodTrends.length})` },
            { id: 'TRACKER' as const, label: 'የላከ / ያላከ ክትትል' },
            { id: 'TOPICS' as const, label: `የአዝማሚያ ርዕሶች (${topics.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                activeSubTab === tab.id
                  ? 'border-[#22177a] bg-slate-50 text-[#22177a]'
                  : 'border-transparent text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: ALL REPORTS BY TIME + FEEDBACK */}
      {activeSubTab === 'REPORTS' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="በርዕስ፣ ወረዳ ወይም አቅራቢ ፈልግ"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#22177a]"
            />
          </div>

          {periodTrends.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-xs text-slate-500">
              በተመረጠው ጊዜ ዑደት የተላከ የአዝማሚያ ሪፖርት የለም
            </div>
          ) : (
            <div className="space-y-2.5">
              {periodTrends.map((t) => (
                <div
                  key={t.id}
                  onClick={() => onOpenDetail(t)}
                  className="rounded-xl border border-slate-200 p-4 hover:border-[#22177a] cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#22177a] text-[11px] font-medium">
                        {t.period}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                          t.status === 'ተገምግሟል' || t.status === 'እርምጃ የተወሰደበት'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {t.status}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">{t.date}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 truncate">{t.title}</h4>
                    <div className="text-xs text-slate-500">
                      {t.woredaName || 'የክፍለ ከተማ ቅ/ጽ/ቤት'} · አቅራቢ: {t.reporterName}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#22177a] hover:text-white hover:border-[#22177a] text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{t.feedback ? 'ግብረ-መልስ እይ' : 'ግብረ-መልስ ስጥ'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: SUBMISSION TRACKER (የላከ / ያላከ) */}
      {activeSubTab === 'TRACKER' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  የ14ቱ ወረዳዎች ፖለቲካ ዘርፍ የላከ / ያላከ ክትትል ({selectedPeriod})
                </h3>
                <p className="text-xs text-slate-500">
                  በወረዳ ደረጃ የአዝማሚያ ሪፖርት የሚልከው የፖለቲካ ዘርፍ ብቻ ነው
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-[#22177a]">
                {submittedWoredasCount}/{woredas.length} ልከዋል
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {woredaSubmissionRows.map(({ woreda, hasSubmitted, count, latest }) => (
                <div
                  key={woreda.id}
                  onClick={() => latest && onOpenDetail(latest)}
                  className={`p-3.5 rounded-lg border flex items-center justify-between gap-3 ${
                    hasSubmitted
                      ? 'bg-emerald-50/40 border-emerald-200 cursor-pointer hover:border-emerald-400'
                      : 'bg-rose-50/40 border-rose-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {woreda.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {hasSubmitted ? `${count} ሪፖርት ተልኳል` : 'እስካሁን አልተላከም'}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1 shrink-0 ${
                      hasSubmitted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {hasSubmitted ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> ልኳል
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> አልላከም
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              የክፍለ ከተማ አዝማሚያ አቅራቢዎች (Subcity Submitters)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {SUBCITY_SUBMITTERS.map((sub, idx) => {
                const sent = idx === 0 && periodTrends.some((t) => t.level === 'ክፍለ ከተማ');
                return (
                  <div
                    key={sub.id}
                    className="p-3.5 rounded-lg border border-slate-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-slate-800">{sub.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                        sent ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {sent ? 'ልኳል' : 'ይጠበቃል'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: SUPER ADMIN AZMAMIYA TOPICS */}
      {activeSubTab === 'TOPICS' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                በክ/ከተማ ዋና አስተዳዳሪ የተፈጠሩ የአዝማሚያ ርዕሶች
              </h3>
              <p className="text-xs text-slate-500">
                ሳምንታዊ፣ የ15 ቀን እና ወርሃዊ የሪፖርት ርዕሶች
              </p>
            </div>
            {isSuperAdmin && (
              <button
                onClick={() => setIsTopicModalOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-amber-300" />
                <span>አዲስ ርዕስ ፍጠር</span>
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {topics.map((top) => (
              <div
                key={top.id}
                className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#22177a] text-white text-[11px] font-medium">
                      {top.frequency}
                    </span>
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> የመጨረሻ ቀን: {top.dueDate}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{top.title}</div>
                  <div className="text-xs text-slate-500">
                    የፈጠረው: {top.createdBy} · {top.createdAt}
                  </div>
                </div>
                {canSubmitAzmamiya && (
                  <button
                    onClick={() =>
                      onOpenRegister({
                        level: isWoredaPolitical ? 'ወረዳ' : 'ክፍለ ከተማ',
                        woredaId: currentUser.woredaId,
                        sector: 'የፖለቲካ ዘርፍ',
                      })
                    }
                    className="px-3.5 py-2 rounded-lg bg-slate-50 hover:bg-[#22177a] hover:text-white border border-slate-200 text-xs font-medium shrink-0 transition-colors"
                  >
                    በዚህ ርዕስ ሪፖርት ላክ
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Super Admin Create Azmamiya Topic Modal */}
      {isTopicModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full shadow-lg overflow-hidden animate-fadeIn">
            <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">አዲስ የአዝማሚያ ርዕስ ፍጠር</h3>
              <button
                onClick={() => setIsTopicModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTopic} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  የአዝማሚያ ርዕስ *
                </label>
                <input
                  type="text"
                  required
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="ለምሳሌ፦ የሳምንቱ የህዝብ አገልግሎት አሰጣጥ አዝማሚያ"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">የጊዜ ዑደት</label>
                  <select
                    value={topicFreq}
                    onChange={(e) =>
                      setTopicFreq(e.target.value as 'ሳምንታዊ' | 'የ15 ቀን' | 'ወርሃዊ')
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                  >
                    <option value="ሳምንታዊ">ሳምንታዊ</option>
                    <option value="የ15 ቀን">የ15 ቀን</option>
                    <option value="ወርሃዊ">ወርሃዊ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">የመጨረሻ ቀን</label>
                  <input
                    type="date"
                    value={topicDueDate}
                    onChange={(e) => setTopicDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsTopicModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600"
                >
                  ሰርዝ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-medium"
                >
                  ርዕስ ፍጠር
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
