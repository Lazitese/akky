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
} from 'lucide-react';
import { User } from '../../types/auth';
import {
  SurveyCategoryType,
  SurveyForm,
  SurveyQuestion,
  SurveyQuestionType,
  SurveySubmission,
} from '../../types/surveys';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';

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
  'ሌላ ዳሰሳ',
];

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
      ? `${window.location.origin}/?survey=${id}`
      : `https://akaki-kality-pp.et/?survey=${id}`;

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

  // Report computations (Sletena Gap Analysis + Choice Breakdown)
  const selectedReportSurvey =
    surveys.find((s) => s.id === reportSurveyId) || surveys[0] || null;

  const reportSubmissions = useMemo(
    () =>
      selectedReportSurvey
        ? submissions.filter((sub) => sub.surveyId === selectedReportSurvey.id)
        : [],
    [selectedReportSurvey, submissions]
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="ጠቅላላ የዳሰሳ ቅጾች"
          value={surveys.length}
          meta={`${surveys.filter((s) => s.isActive).length} ንቁ ቅጾች`}
          tone="brand"
        />
        <StatCard
          label="ጠቅላላ ምላሾች"
          value={submissions.length}
          meta="ከወረዳዎችና አባላት የተሰበሰቡ"
          tone="success"
        />
        <StatCard
          label="አማካይ የብቃት ነጥብ"
          value={`${overallAvgScore} / 5`}
          meta="በተመረጠው ዳሰሳ"
        />
        <StatCard
          label="ከፍተኛ ቅድሚያ ክፍተቶች"
          value={highPriorityGaps}
          meta="Gap ≥ 2.0 የተለዩ"
          tone="warning"
        />
      </div>

      {/* Tabs: Forms Management vs Auto Summary Report */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('FORMS')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              activeTab === 'FORMS'
                ? 'bg-[#22177a] text-white border-[#22177a]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>የዳሰሳ ቅጾች ({surveys.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('REPORT')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              activeTab === 'REPORT'
                ? 'bg-[#22177a] text-white border-[#22177a]'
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
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-[#22177a]" />
            <span>ሪፖርት አትም</span>
          </button>
        )}
      </div>

      {/* TAB 1: SURVEY FORMS MANAGEMENT TABLE */}
      {activeTab === 'FORMS' && (
        <div className="space-y-4">
          {surveys.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              ምንም የተዘጋጀ የዳሰሳ ቅጽ የለም
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {surveys.map((survey) => {
                const subCount = submissions.filter((s) => s.surveyId === survey.id).length;
                return (
                  <div
                    key={survey.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-[#22177a] text-[11px] font-semibold">
                          {survey.surveyType}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                              survey.isActive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {survey.isActive ? 'ክፍት (Active)' : 'ተዘግቷል'}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {survey.dateCreated}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-sm font-semibold text-slate-900">{survey.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {survey.description}
                      </p>

                      <div className="flex items-center gap-2 text-[11px] text-slate-600">
                        <span className="px-2 py-0.5 rounded bg-slate-100">
                          {survey.questions.length} ጥያቄዎች
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                          {subCount} ምላሾች
                        </span>
                      </div>

                      {/* Shareable Link */}
                      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-2">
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
                          className="px-2.5 py-1 rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-medium inline-flex items-center gap-1 shrink-0"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedId === survey.id ? 'ተቀድቷል' : 'ቅዳ'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setQrSurvey(survey)}
                          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
                          title="QR Code"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditBuilder(survey)}
                              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
                              title="ቅጹን አስተካክል"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSurveyActive(survey.id)}
                              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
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
                              className="p-2 rounded-lg border border-slate-200 hover:bg-rose-50 text-rose-600"
                              title="ሰርዝ"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReportSurveyId(survey.id);
                            setActiveTab('REPORT');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <BarChart3 className="w-3.5 h-3.5 text-[#22177a]" />
                          <span>ሪፖርት</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPublicSurvey(survey.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                          <span>ቅጽ ክፈት</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AUTO SUMMARY REPORT (Sletena Gap Analysis + Breakdown) */}
      {activeTab === 'REPORT' && selectedReportSurvey && (
        <div className="space-y-5">
          {/* Survey selector */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold text-[#22177a]">
                የተመረጠው የዳሰሳ ጥናት ሪፖርት
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {selectedReportSurvey.title}
              </div>
            </div>
            <select
              value={selectedReportSurvey.id}
              onChange={(e) => setReportSurveyId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white max-w-xs"
            >
              {surveys.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          {/* 1. Gap Analysis Table (for 1–5 Likert questions) */}
          {gapItems.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    የክፍተት ትንተና (Gap Analysis Summary)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Gap = Target (5.0) − Current Avg · ከ2.0 በላይ የሆነ ክፍተት ከፍተኛ ቅድሚያ ይሰጠዋል
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-[#22177a]">
                  {reportSubmissions.length} ተሳታፊዎች
                </span>
              </div>

              <div className="space-y-3">
                {gapItems.map((g) => (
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
