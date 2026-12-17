import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ClipboardList,
  BarChart3,
  Plus,
  Edit3,
  Trash2,
  Copy,
  QrCode,
  ExternalLink,
  X,
  ArrowUp,
  ArrowDown,
  Printer,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
  ListChecks,
} from 'lucide-react';
import { User } from '../../types/auth';
import {
  SurveyCategoryType,
  SurveyForm,
  SurveyQuestion,
  SurveyQuestionType,
  SurveySubmission,
} from '../../types/surveys';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { ProsperityCardShell } from '../ui/ProsperityCardShell';

interface SurveysDashboardProps {
  currentUser: User;
  surveys: SurveyForm[];
  submissions: SurveySubmission[];
  onSaveSurvey: (survey: SurveyForm) => void;
  onDeleteSurvey: (id: string) => void;
  onToggleSurveyActive: (id: string) => void;
  onOpenPublicSurvey: (surveyId: string) => void;
}

const SURVEY_TYPES: SurveyCategoryType[] = [
  'የሶፍትዌር ፍላጎት ዳሰሳ',
  'የስልጠና ፍላጎት ዳሰሳ',
  'የዕርካታ ዳሰሳ',
  'ሌላ ዳሰሳ',
];

const PIE_COLORS = ['#22177a', '#f59e0b', '#10b981', '#0ea5e9', '#64748b', '#e11d48'];

export const SurveysDashboard: React.FC<SurveysDashboardProps> = ({
  currentUser,
  surveys,
  submissions,
  onSaveSurvey,
  onDeleteSurvey,
  onToggleSurveyActive,
  onOpenPublicSurvey,
}) => {
  const [activeTab, setActiveTab] = useState<'FORMS' | 'REPORT'>('FORMS');
  const [reportSurveyId, setReportSurveyId] = useState<string>(surveys[0]?.id || '');
  const [reportWoredaFilter, setReportWoredaFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'ከፍተኛ ቅድሚያ' | 'መካከለኛ' | 'ዝቅተኛ'>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // QR Modal
  const [qrSurvey, setQrSurvey] = useState<SurveyForm | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Form Builder Modal (adapted from SletenaFormBuilder)
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formType, setFormType] = useState<SurveyCategoryType>('የሶፍትዌር ፍላጎት ዳሰሳ');
  const [formQuestions, setFormQuestions] = useState<SurveyQuestion[]>([]);

  // New question inline adder
  const [newQTitle, setNewQTitle] = useState('');
  const [newQDesc, setNewQDesc] = useState('');
  const [newQType, setNewQType] = useState<SurveyQuestionType>('likert_1_5');
  const [newQOptionsText, setNewQOptionsText] = useState('');

  const isAdmin =
    currentUser.role === 'SUBCITY_SUPER_ADMIN' ||
    currentUser.role === 'SUBCITY_SECTOR_ADMIN';

  const getShareUrl = (id: string) =>
    typeof window !== 'undefined'
      ? `${window.location.origin}/public/survey/${id}`
      : `https://akaki-kality-pp.et/public/survey/${id}`;

  useEffect(() => {
    if (qrSurvey) {
      QRCode.toDataURL(getShareUrl(qrSurvey.id), { width: 260, margin: 1 })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(''));
    }
  }, [qrSurvey]);

  const openCreateBuilder = () => {
    setEditingId(null);
    setFormTitle('');
    setFormDesc('');
    setFormType('የሶፍትዌር ፍላጎት ዳሰሳ');
    setFormQuestions([
      {
        id: `q-${Date.now()}`,
        code: 'Q-01',
        title: 'አሁን ያለው የአሰራር ቅልጥፍና ደረጃ (1–5)',
        description: 'ከ1 (ዝቅተኛ) እስከ 5 (ከፍተኛ) ይምረጡ',
        questionType: 'likert_1_5',
        targetScore: 5,
        isRequired: true,
      },
    ]);
    setBuilderOpen(true);
  };

  const openEditBuilder = (survey: SurveyForm) => {
    setEditingId(survey.id);
    setFormTitle(survey.title);
    setFormDesc(survey.description);
    setFormType(survey.surveyType);
    setFormQuestions(survey.questions.map((q) => ({ ...q })));
    setBuilderOpen(true);
  };

  const handleAddQuestion = () => {
    if (!newQTitle.trim()) return;
    const opts =
      newQType === 'multiple_choice'
        ? newQOptionsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;
    const nextNum = String(formQuestions.length + 1).padStart(2, '0');
    const q: SurveyQuestion = {
      id: `q-${Date.now()}`,
      code: `Q-${nextNum}`,
      title: newQTitle.trim(),
      description: newQDesc.trim() || undefined,
      questionType: newQType,
      options:
        newQType === 'multiple_choice'
          ? opts && opts.length >= 2
            ? opts
            : ['አማራጭ 1', 'አማራጭ 2']
          : undefined,
      targetScore: newQType === 'likert_1_5' ? 5 : undefined,
      isRequired: true,
    };
    setFormQuestions((prev) => [...prev, q]);
    setNewQTitle('');
    setNewQDesc('');
    setNewQOptionsText('');
  };

  const handleMoveQuestion = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= formQuestions.length) return;
    setFormQuestions((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleBuilderSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || formQuestions.length === 0) return;
    const existing = editingId ? surveys.find((s) => s.id === editingId) : null;
    const saved: SurveyForm = {
      id: existing?.id || `srv-${Date.now()}`,
      title: formTitle.trim(),
      description: formDesc.trim() || 'የዳሰሳ ጥናት ማሰባሰቢያ ቅጽ።',
      surveyType: formType,
      dateCreated: existing?.dateCreated || new Date().toISOString().split('T')[0],
      isActive: existing?.isActive ?? true,
      questions: formQuestions,
    };
    onSaveSurvey(saved);
    if (!reportSurveyId) setReportSurveyId(saved.id);
    setBuilderOpen(false);
  };

  // Report computations (Sletena Gap Analysis + NPS + Role Pie + Woreda Filter)
  const selectedReportSurvey =
    surveys.find((s) => s.id === reportSurveyId) || surveys[0] || null;

  const surveySubmissionsAll = useMemo(
    () =>
      selectedReportSurvey
        ? submissions.filter((sub) => sub.surveyId === selectedReportSurvey.id)
        : [],
    [selectedReportSurvey, submissions]
  );

  const reportWoredasList = useMemo(() => {
    const set = new Set<string>();
    surveySubmissionsAll.forEach((s) => {
      if (s.woredaName) set.add(s.woredaName);
    });
    return Array.from(set);
  }, [surveySubmissionsAll]);

  const reportSubmissions = useMemo(
    () =>
      reportWoredaFilter === 'ALL'
        ? surveySubmissionsAll
        : surveySubmissionsAll.filter((s) => s.woredaName === reportWoredaFilter),
    [surveySubmissionsAll, reportWoredaFilter]
  );

  const gapItems = useMemo(() => {
    if (!selectedReportSurvey) return [];
    return selectedReportSurvey.questions
      .filter((q) => q.questionType === 'likert_1_5')
      .map((q) => {
        const vals = reportSubmissions
          .map((s) => s.ratings[q.id])
          .filter((v): v is number => typeof v === 'number');
        const avg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
        const target = q.targetScore || 5;
        const gap = vals.length > 0 ? Math.max(0, target - avg) : 0;
        const priority: 'ከፍተኛ ቅድሚያ' | 'መካከለኛ' | 'ዝቅተኛ' =
          gap >= 2.0 ? 'ከፍተኛ ቅድሚያ' : gap >= 1.0 ? 'መካከለኛ' : 'ዝቅተኛ';
        return {
          question: q,
          count: vals.length,
          avg: Number(avg.toFixed(2)),
          target,
          gap: Number(gap.toFixed(2)),
          priority,
        };
      });
  }, [selectedReportSurvey, reportSubmissions]);

  const filteredGapItems = useMemo(
    () =>
      priorityFilter === 'ALL'
        ? gapItems
        : gapItems.filter((g) => g.priority === priorityFilter),
    [gapItems, priorityFilter]
  );

  const gapChartData = useMemo(
    () =>
      filteredGapItems.map((g) => ({
        code: g.question.code,
        Target: g.target,
        Current: g.avg,
        Gap: g.gap,
      })),
    [filteredGapItems]
  );

  const rolePieData = useMemo(() => {
    const counts: Record<string, number> = {};
    reportSubmissions.forEach((s) => {
      counts[s.roleLevel] = (counts[s.roleLevel] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      color: PIE_COLORS[idx % PIE_COLORS.length],
    }));
  }, [reportSubmissions]);

  // NPS Calculation (Promoters = 5, Passives = 4, Detractors = 1-3)
  const npsBreakdown = useMemo(() => {
    const allRatings: number[] = [];
    reportSubmissions.forEach((s) => {
      Object.values(s.ratings).forEach((v) => {
        if (typeof v === 'number') allRatings.push(v);
      });
    });
    const total = allRatings.length;
    if (total === 0) {
      return { total: 0, promoters: 0, passives: 0, detractors: 0, promotersPct: 0, detractorsPct: 0, score: 0 };
    }
    const promoters = allRatings.filter((r) => r === 5).length;
    const passives = allRatings.filter((r) => r === 4).length;
    const detractors = allRatings.filter((r) => r <= 3).length;
    const promotersPct = Math.round((promoters / total) * 100);
    const detractorsPct = Math.round((detractors / total) * 100);
    return {
      total,
      promoters,
      passives,
      detractors,
      promotersPct,
      detractorsPct,
      score: promotersPct - detractorsPct,
    };
  }, [reportSubmissions]);

  const choiceBreakdowns = useMemo(() => {
    if (!selectedReportSurvey) return [];
    return selectedReportSurvey.questions
      .filter((q) => q.questionType === 'multiple_choice')
      .map((q) => {
        const counts: Record<string, number> = {};
        (q.options || []).forEach((o) => {
          counts[o] = 0;
        });
        let total = 0;
        reportSubmissions.forEach((s) => {
          const picked = s.choices[q.id];
          if (picked) {
            counts[picked] = (counts[picked] || 0) + 1;
            total += 1;
          }
        });
        return { question: q, counts, total };
      });
  }, [selectedReportSurvey, reportSubmissions]);

  const woredaCounts = useMemo(() => {
    const map: Record<string, number> = {};
    reportSubmissions.forEach((s) => {
      map[s.woredaName] = (map[s.woredaName] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [reportSubmissions]);

  const highPriorityGaps = gapItems.filter((g) => g.priority === 'ከፍተኛ ቅድሚያ').length;
  const overallAvgScore =
    gapItems.length > 0
      ? (gapItems.reduce((a, b) => a + b.avg, 0) / gapItems.length).toFixed(2)
      : '—';

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHero
        icon={ListChecks}
        title="የዳሰሳ ጥናት ማካሄጃ መድረክ"
        subtitle="የሶፍትዌር ፍላጎት፣ የስልጠና ፍላጎት እና ሌሎች የዳሰሳ ቅጾች ማዘጋጃ፣ ማሰራጫ እና ራስ-ሰር ማጠቃለያ ሪፖርት"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={openCreateBuilder}
                className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#22177a] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>አዲስ የዳሰሳ ቅጽ ፍጠር</span>
              </button>
            )}
          </div>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="ጠቅላላ የዳሰሳ ቅጾች"
          value={surveys.length}
          meta={`${surveys.filter((s) => s.isActive).length} ንቁ ቅጾች`}
          tone="brand"
          icon={ClipboardList}
          sparkVariant="rise"
          index={0}
        />
        <StatCard
          label="ጠቅላላ ምላሾች"
          value={submissions.length}
          meta="ከወረዳዎችና አባላት የተሰበሰቡ"
          tone="sky"
          icon={CheckCircle2}
          sparkVariant="climb"
          index={1}
        />
        <StatCard
          label="አማካይ የብቃት ነጥብ"
          value={`${overallAvgScore} / 5`}
          meta="በተመረጠው ዳሰሳ"
          tone="brand"
          icon={BarChart3}
          sparkVariant="steady"
          index={2}
        />
        <StatCard
          label="ከፍተኛ ቅድሚያ ክፍተቶች"
          value={highPriorityGaps}
          meta="Gap ≥ 2.0 የተለዩ"
          tone="warning"
          icon={ListChecks}
          sparkVariant="dip"
          index={3}
        />
      </div>

      {/* Tabs: Forms Management vs Auto Summary Report */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('FORMS')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              activeTab === 'FORMS'
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>የዳሰሳ ቅጾች ({surveys.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('REPORT')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              activeTab === 'REPORT'
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>ማጠቃለያ ሪፖርት (Summary Report)</span>
          </button>
        </div>

        {activeTab === 'REPORT' && selectedReportSurvey && (
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-[#1E3A8A]" />
            <span>ሪፖርት አትም</span>
          </button>
        )}
      </div>

      {/* TAB 1: SURVEY FORMS MANAGEMENT (3-Column Grid) */}
      {activeTab === 'FORMS' && (
        <div className="space-y-4">
          {surveys.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              ምንም የተዘጋጀ የዳሰሳ ቅጽ የለም
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {surveys.map((survey, idx) => {
                const subCount = submissions.filter((s) => s.surveyId === survey.id).length;
                return (
                  <ProsperityCardShell
                    key={survey.id}
                    index={idx}
                    accentColor={survey.isActive ? '#0284C7' : '#94A3B8'}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-[#1E3A8A]/[0.07] text-[#1E3A8A] text-[11px] font-semibold">
                          {survey.surveyType}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                              survey.isActive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {survey.isActive ? 'ክፍት' : 'ተዘግቷል'}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums text-slate-400">
                            {survey.dateCreated}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">{survey.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {survey.description}
                      </p>

                      <div className="flex items-center gap-2 text-[11px] text-slate-600">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono">
                          {survey.questions.length} ጥያቄ
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold font-mono">
                          {subCount} ምላሽ
                        </span>
                      </div>

                      {/* Shareable Link */}
                      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2">
                        <input
                          type="text"
                          readOnly
                          value={getShareUrl(survey.id)}
                          className="flex-1 bg-transparent text-[11px] font-mono text-slate-600 focus:outline-none truncate"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(getShareUrl(survey.id));
                            setCopiedId(survey.id);
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-medium inline-flex items-center gap-1 shrink-0"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedId === survey.id ? 'ተቀድቷል' : 'ቅዳ'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setQrSurvey(survey)}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
                          title="QR Code"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditBuilder(survey)}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
                              title="ቅጹን አስተካክል"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSurveyActive(survey.id)}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
                              title="ክፈት / ዝጋ"
                            >
                              {survey.isActive ? (
                                <ToggleRight className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <ToggleLeft className="w-4 h-4 text-slate-400" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteSurvey(survey.id)}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 text-rose-600"
                              title="ሰርዝ"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setReportSurveyId(survey.id);
                            setActiveTab('REPORT');
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <BarChart3 className="w-3.5 h-3.5 text-[#1E3A8A]" />
                          <span>ሪፖርት</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPublicSurvey(survey.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#FACC15]" />
                          <span>ክፈት</span>
                        </button>
                      </div>
                    </div>
                  </ProsperityCardShell>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AUTO SUMMARY REPORT (Sletena Gap Analysis + NPS + Recharts) */}
      {activeTab === 'REPORT' && selectedReportSurvey && (
        <div className="space-y-5">
          {/* Survey & Woreda Filter Bar */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold text-[#22177a]">
                {selectedReportSurvey.surveyType} · ማጠቃለያ ሪፖርት
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {selectedReportSurvey.title}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedReportSurvey.id}
                onChange={(e) => {
                  setReportSurveyId(e.target.value);
                  setReportWoredaFilter('ALL');
                  setPriorityFilter('ALL');
                }}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white max-w-xs"
              >
                {surveys.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>

              <select
                value={reportWoredaFilter}
                onChange={(e) => setReportWoredaFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white max-w-[220px]"
              >
                <option value="ALL">ሁሉም ወረዳዎች ({surveySubmissionsAll.length})</option>
                {reportWoredasList.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Per-Form Explicit Summary: Training Needed (ድክመት) vs Strengths (ጥንካሬ) */}
          {gapItems.length > 0 && (() => {
            const trainingNeeded = gapItems
              .filter((g) => g.count > 0 && g.avg < 3.5)
              .sort((a, b) => a.avg - b.avg);
            const strengths = gapItems
              .filter((g) => g.count > 0 && g.avg >= 3.5)
              .sort((a, b) => b.avg - a.avg);

            return (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-rose-200/70 pb-2">
                    <div>
                      <h3 className="text-sm font-semibold text-rose-900">
                        ስልጠና መሰጠት ያለባቸው ድክመቶች (Training Needed)
                      </h3>
                      <p className="text-[11px] text-rose-700">
                        አማካይ ነጥባቸው ከ3.5 በታች የሆኑና ቅድሚያ ስልጠና የሚፈልጉ ዘርፎች
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-md bg-rose-600 text-white text-xs font-mono font-bold">
                      {trainingNeeded.length}
                    </span>
                  </div>
                  {trainingNeeded.length === 0 ? (
                    <div className="text-xs text-rose-800/80">
                      በዚህ ቅጽ ዝቅተኛ ነጥብ የተመዘገበበት ዘርፍ የለም
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {trainingNeeded.map((item) => (
                        <div
                          key={item.question.id}
                          className="p-3 rounded-lg bg-white border border-rose-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span className="font-mono text-[10.5px] font-bold text-rose-700 mr-1.5">
                              {item.question.code}
                            </span>
                            <span className="text-xs font-semibold text-slate-900">
                              {item.question.title}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 font-mono text-[11px] font-bold shrink-0">
                            {item.avg}/5
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-emerald-200/70 pb-2">
                    <div>
                      <h3 className="text-sm font-semibold text-emerald-900">
                        ጠንካራ ጎኖች (Strengths)
                      </h3>
                      <p className="text-[11px] text-emerald-700">
                        አማካይ ነጥባቸው 3.5 እና ከዚያ በላይ የሆኑ ጥሩ ብቃት ያላቸው ዘርፎች
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white text-xs font-mono font-bold">
                      {strengths.length}
                    </span>
                  </div>
                  {strengths.length === 0 ? (
                    <div className="text-xs text-emerald-800/80">
                      በዚህ ቅጽ 3.5+ ነጥብ ያገኘ ዘርፍ ገና አልተመዘገበም
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {strengths.map((item) => (
                        <div
                          key={item.question.id}
                          className="p-3 rounded-lg bg-white border border-emerald-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span className="font-mono text-[10.5px] font-bold text-emerald-700 mr-1.5">
                              {item.question.code}
                            </span>
                            <span className="text-xs font-semibold text-slate-900">
                              {item.question.title}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[11px] font-bold shrink-0">
                            {item.avg}/5
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Row 1: NPS Widget + Role Distribution PieChart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* NPS Breakdown Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    የዕርካታ መለኪያ (NPS Score)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    NPS = % Promoters (5) − % Detractors (1–3)
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-lg font-mono text-base font-bold ${
                    npsBreakdown.score >= 20
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : npsBreakdown.score >= 0
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  {npsBreakdown.score > 0 ? `+${npsBreakdown.score}` : npsBreakdown.score}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                  <div className="text-[11px] font-medium text-emerald-800">Promoters (5)</div>
                  <div className="text-lg font-bold font-mono text-emerald-700">
                    {npsBreakdown.promoters}
                  </div>
                  <div className="text-[10px] text-emerald-700">{npsBreakdown.promotersPct}%</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-medium text-slate-700">Passives (4)</div>
                  <div className="text-lg font-bold font-mono text-slate-800">
                    {npsBreakdown.passives}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {npsBreakdown.total > 0
                      ? Math.round((npsBreakdown.passives / npsBreakdown.total) * 100)
                      : 0}
                    %
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
                  <div className="text-[11px] font-medium text-rose-800">Detractors (1–3)</div>
                  <div className="text-lg font-bold font-mono text-rose-700">
                    {npsBreakdown.detractors}
                  </div>
                  <div className="text-[10px] text-rose-700">{npsBreakdown.detractorsPct}%</div>
                </div>
              </div>
            </div>

            {/* Role / Membership Level PieChart */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  የተሳታፊዎች የኃላፊነት ደረጃ ስርጭት
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  {reportSubmissions.length} ተሳታፊዎች
                </span>
              </div>
              {rolePieData.length === 0 ? (
                <div className="h-44 flex items-center justify-center text-xs text-slate-400">
                  ምላሽ አልገባም
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-3">
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={rolePieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={38}
                          outerRadius={68}
                          paddingAngle={2}
                        >
                          {rolePieData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-1.5">
                    {rolePieData.map((r) => (
                      <div key={r.name} className="flex items-center justify-between text-xs gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: r.color }}
                          />
                          <span className="text-slate-700 truncate">{r.name}</span>
                        </div>
                        <span className="font-mono font-semibold text-slate-900 shrink-0">
                          {r.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 1. Gap Analysis Recharts BarChart + Priority Filter + Table */}
          {gapItems.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    የክፍተት ትንተና (Gap Analysis — Target vs Current vs Gap)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Gap = Target (5.0) − Current Avg · ከ2.0 በላይ የሆነ ክፍተት ከፍተኛ ቅድሚያ ይሰጠዋል
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['ALL', 'ከፍተኛ ቅድሚያ', 'መካከለኛ', 'ዝቅተኛ'] as const).map((pf) => (
                    <button
                      key={pf}
                      type="button"
                      onClick={() => setPriorityFilter(pf)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        priorityFilter === pf
                          ? 'bg-[#22177a] text-white border-[#22177a]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {pf === 'ALL' ? 'ሁሉም' : pf}
                    </button>
                  ))}
                </div>
              </div>

              {gapChartData.length > 0 && (
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={gapChartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="Current" name="አሁን ያለው (Current)" fill="#22177a" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Gap" name="ክፍተት (Gap)" fill="#e11d48" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Target" name="ግብ (Target)" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="space-y-3">
                {filteredGapItems.map((g) => (
                  <div
                    key={g.question.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#22177a]">
                          {g.question.code}
                        </span>
                        <span className="text-xs font-semibold text-slate-900">
                          {g.question.title}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          g.priority === 'ከፍተኛ ቅድሚያ'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : g.priority === 'መካከለኛ'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {g.priority} (Gap: {g.gap})
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#22177a]"
                        style={{ width: `${(g.avg / g.target) * 100}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>አማካይ ነጥብ: {g.avg} / {g.target}</span>
                      <span>{g.count} ምላሾች</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Multiple-Choice Option Breakdowns */}
          {choiceBreakdowns.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3">
                የምርጫ ጥያቄዎች ማጠቃለያ
              </h3>
              <div className="space-y-5">
                {choiceBreakdowns.map((cb) => (
                  <div key={cb.question.id} className="space-y-2.5">
                    <div className="text-xs font-semibold text-slate-900">
                      {cb.question.code} · {cb.question.title}
                    </div>
                    <div className="space-y-2">
                      {Object.entries(cb.counts).map(([opt, count]) => {
                        const pct = cb.total > 0 ? Math.round((count / cb.total) * 100) : 0;
                        return (
                          <div key={opt} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-700">{opt}</span>
                              <span className="font-mono text-slate-600 font-semibold">
                                {count} ({pct}%)
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full bg-[#22177a]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Woreda Participation & Qualitative Feedback */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2.5">
                የወረዳዎች ተሳትፎ
              </h3>
              {woredaCounts.length === 0 ? (
                <div className="text-xs text-slate-500">ምላሽ አልገባም</div>
              ) : (
                <div className="space-y-2">
                  {woredaCounts.map(([wName, cnt]) => (
                    <div
                      key={wName}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                    >
                      <span className="text-slate-700 truncate">{wName}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-[#22177a] font-mono font-semibold shrink-0">
                        {cnt}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2.5">
                የተሰጡ ተጨማሪ ሀሳቦች (Qualitative Feedback)
              </h3>
              {reportSubmissions.filter((s) => s.qualitativeFeedback).length === 0 ? (
                <div className="text-xs text-slate-500">ተጨማሪ ሀሳብ አልተጻፈም</div>
              ) : (
                <div className="space-y-2.5">
                  {reportSubmissions
                    .filter((s) => s.qualitativeFeedback)
                    .map((s) => (
                      <div
                        key={s.id}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1"
                      >
                        <p className="text-xs text-slate-800 leading-relaxed">
                          “{s.qualitativeFeedback}”
                        </p>
                        <div className="text-[11px] text-slate-500">
                          {s.respondentName} · {s.roleLevel} · {s.submittedAt}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* QR MODAL */}
      {qrSurvey && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold truncate">የዳሰሳ ቅጽ QR Code</h3>
              <button
                type="button"
                onClick={() => setQrSurvey(null)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-center">
              <p className="text-xs font-medium text-slate-800">{qrSurvey.title}</p>
              {qrDataUrl && (
                <div className="inline-block p-3 rounded-xl border border-slate-200 bg-white">
                  <img src={qrDataUrl} alt="Survey QR" className="w-52 h-52 mx-auto" />
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  const id = qrSurvey.id;
                  setQrSurvey(null);
                  onOpenPublicSurvey(id);
                }}
                className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#22177a] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>ቅጹን አሁን ክፈት</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FORM BUILDER MODAL (Sletena-style Question CRUD + Reorder) */}
      {builderOpen && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editingId ? 'የዳሰሳ ቅጽ አስተካክል' : 'አዲስ የዳሰሳ ቅጽ ፍጠር (Form Builder)'}
              </h3>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBuilderSave} className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    የዳሰሳ ርዕስ *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="ለምሳሌ፦ የ2017 የስልጠና ፍላጎት ዳሰሳ"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    የጥናት ዓይነት *
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as SurveyCategoryType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    {SURVEY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  መግለጫ
                </label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="የዳሰሳ ጥናቱ ዓላማ..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              {/* Existing Questions List with Up/Down/Delete */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-900">
                  የቅጹ ጥያቄዎች ({formQuestions.length})
                </div>
                {formQuestions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {q.code} · {q.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {q.questionType === 'likert_1_5'
                          ? '1–5 ደረጃ (Likert)'
                          : q.questionType === 'multiple_choice'
                          ? `ምርጫ (${q.options?.join(' / ')})`
                          : 'ነጻ ጽሁፍ (Text)'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveQuestion(idx, -1)}
                        className="p-1 rounded border border-slate-200 bg-white text-slate-600"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveQuestion(idx, 1)}
                        className="p-1 rounded border border-slate-200 bg-white text-slate-600"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFormQuestions((prev) => prev.filter((item) => item.id !== q.id))
                        }
                        className="p-1 rounded border border-slate-200 bg-white text-rose-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Question Box */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
                <div className="text-xs font-semibold text-[#22177a]">አዲስ ጥያቄ ጨምር</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newQTitle}
                    onChange={(e) => setNewQTitle(e.target.value)}
                    placeholder="የጥያቄው ርዕስ..."
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <select
                    value={newQType}
                    onChange={(e) => setNewQType(e.target.value as SurveyQuestionType)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="likert_1_5">1–5 ደረጃ (Likert)</option>
                    <option value="multiple_choice">ምርጫ (Multiple Choice)</option>
                    <option value="text">ጽሁፍ (Text)</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={newQDesc}
                  onChange={(e) => setNewQDesc(e.target.value)}
                  placeholder="አጭር ማብራሪያ (አማራጭ)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
                {newQType === 'multiple_choice' && (
                  <input
                    type="text"
                    value={newQOptionsText}
                    onChange={(e) => setNewQOptionsText(e.target.value)}
                    placeholder="አማራጮችን በኮማ (,) ለይተው ይጻፉ፦ በአካል, በኦንላይን, በማኑዋል"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                )}
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#22177a] text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ጥያቄ ጨምር</span>
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setBuilderOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs text-slate-600"
                >
                  ሰርዝ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#22177a] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>ቅጹን አስቀምጥ</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
