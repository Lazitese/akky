import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  MessageCircle,
  Trophy,
  QrCode,
  Send,
  CheckCircle2,
  Clock,
  Plus,
  Copy,
  ExternalLink,
  X,
  Search,
  Award,
  Play,
  FileQuestion,
} from 'lucide-react';
import { User } from '../../types/auth';
import { Woreda } from '../../types/dms';
import {
  PublicOpinionItem,
  QuizCompetition,
  QuizEntry,
} from '../../types/publicQa';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';

interface PublicQaDashboardProps {
  currentUser: User;
  woredas: Woreda[];
  opinions: PublicOpinionItem[];
  competitions: QuizCompetition[];
  onReplyOpinion: (id: string, replyText: string) => void;
  onCreateCompetition: (comp: QuizCompetition) => void;
  onSubmitQuizEntry: (competitionId: string, entry: QuizEntry) => void;
  onOpenPublicPortal: () => void;
}

export const PublicQaDashboard: React.FC<PublicQaDashboardProps> = ({
  currentUser,
  woredas,
  opinions,
  competitions,
  onReplyOpinion,
  onCreateCompetition,
  onSubmitQuizEntry,
  onOpenPublicPortal,
}) => {
  const [activeTab, setActiveTab] = useState<'OPINIONS' | 'QUIZ'>('OPINIONS');

  // Public Opinion Filters & Reply state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'አዲስ' | 'ምላሽ የተሰጠበት'>('ALL');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  // QR & Link Share Modal
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Q&A Competition Interactive Modal (Sample / Take / Results)
  const [activeCompId, setActiveCompId] = useState<string | null>(null);
  const [compMode, setCompMode] = useState<'SAMPLE' | 'TAKE' | 'RESULTS'>('SAMPLE');
  const [sampleChoice, setSampleChoice] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmittedScore, setQuizSubmittedScore] = useState<{ score: number; total: number } | null>(null);

  // Create New Competition Modal (Text-only)
  const [isCreateCompOpen, setIsCreateCompOpen] = useState(false);
  const [newCompTitle, setNewCompTitle] = useState('');
  const [newCompDesc, setNewCompDesc] = useState('');
  const [newCompDate, setNewCompDate] = useState('2017-08-10');
  const [newSampleQ, setNewSampleQ] = useState('');
  const [newSampleOptA, setNewSampleOptA] = useState('');
  const [newSampleOptB, setNewSampleOptB] = useState('');
  const [newRealQ, setNewRealQ] = useState('');
  const [newRealOptA, setNewRealOptA] = useState('');
  const [newRealOptB, setNewRealOptB] = useState('');

  const isSuperOrSubcity =
    currentUser.role === 'SUBCITY_SUPER_ADMIN' ||
    currentUser.role === 'SUBCITY_SECTOR_ADMIN';

  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?portal=public-opinion`
      : 'https://akaki-kality-pp.et/?portal=public-opinion';

  useEffect(() => {
    if (isQrModalOpen) {
      QRCode.toDataURL(publicUrl, { width: 260, margin: 1 })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(''));
    }
  }, [isQrModalOpen, publicUrl]);

  const scopedOpinions = useMemo(() => {
    const byRole = currentUser.woredaId
      ? opinions.filter((o) => o.woredaId === currentUser.woredaId)
      : opinions;
    return byRole.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          o.message.toLowerCase().includes(q) ||
          o.topic.toLowerCase().includes(q) ||
          o.submitterName.toLowerCase().includes(q) ||
          o.trackingCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [opinions, currentUser.woredaId, statusFilter, searchQuery]);

  const repliedCount = opinions.filter((o) => o.status === 'ምላሽ የተሰጠበት').length;
  const pendingCount = opinions.filter((o) => o.status === 'አዲስ').length;
  const totalParticipants = competitions.reduce((acc, c) => acc + c.entries.length, 0);

  const activeComp = competitions.find((c) => c.id === activeCompId) || null;

  const handleSaveReply = (id: string) => {
    if (!replyDraft.trim()) return;
    onReplyOpinion(id, replyDraft.trim());
    setReplyingId(null);
    setReplyDraft('');
  };

  const handleOpenComp = (compId: string, mode: 'SAMPLE' | 'TAKE' | 'RESULTS') => {
    setActiveCompId(compId);
    setCompMode(mode);
    setSampleChoice(null);
    setQuizAnswers({});
    setQuizSubmittedScore(null);
  };

  const handleFinishQuiz = () => {
    if (!activeComp) return;
    let score = 0;
    activeComp.questions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) score += 1;
    });
    const entry: QuizEntry = {
      id: `ent-${Date.now()}`,
      participantName: currentUser.name,
      woredaName: currentUser.woredaName || 'የክፍለ ከተማ ቅርንጫፍ ጽሕፈት ቤት',
      score,
      total: activeComp.questions.length,
      submittedAt: new Date().toISOString().split('T')[0],
    };
    onSubmitQuizEntry(activeComp.id, entry);
    setQuizSubmittedScore({ score, total: activeComp.questions.length });
  };

  const handleCreateCompSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompTitle.trim() || !newSampleQ.trim() || !newRealQ.trim()) return;
    const comp: QuizCompetition = {
      id: `cmp-${Date.now()}`,
      title: newCompTitle.trim(),
      description:
        newCompDesc.trim() || 'በፕሮግራም የተያዘ የጽሁፍ የጥያቄና መልስ ውድድር።',
      scheduledDate: newCompDate,
      status: 'በመካሄድ ላይ',
      sampleQuestion: {
        id: `sq-${Date.now()}`,
        question: `ማሳያ ጥያቄ፦ ${newSampleQ.trim()}`,
        options: [
          newSampleOptA.trim() || 'ትክክለኛ መልስ',
          newSampleOptB.trim() || 'ሌላ አማራጭ',
        ],
        correctIndex: 0,
      },
      questions: [
        {
          id: `q-${Date.now()}`,
          question: `1. ${newRealQ.trim()}`,
          options: [
            newRealOptA.trim() || 'ትክክለኛ መልስ',
            newRealOptB.trim() || 'ሌላ አማራጭ',
          ],
          correctIndex: 0,
        },
      ],
      entries: [],
    };
    onCreateCompetition(comp);
    setNewCompTitle('');
    setNewCompDesc('');
    setNewSampleQ('');
    setNewSampleOptA('');
    setNewSampleOptB('');
    setNewRealQ('');
    setNewRealOptA('');
    setNewRealOptB('');
    setIsCreateCompOpen(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHero
        title="የህዝብ አተያይ እና የጥያቄ/መልስ ውድድር"
        subtitle="በLink እና QR Code የህዝብ ሀሳብ መሰብሰቢያ፣ ምላሽ መስጫ እና በጽሁፍ የሚካሄድ የጥያቄና መልስ ውድድር"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className="px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <QrCode className="w-3.5 h-3.5 text-amber-400" />
              <span>QR / ሊንክ አሳይ</span>
            </button>
            <button
              type="button"
              onClick={onOpenPublicPortal}
              className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#22177a] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>የህዝብ ቅጽ ክፈት</span>
            </button>
          </div>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="ጠቅላላ የህዝብ አተያዮች"
          value={opinions.length}
          meta="በQR / Link የገቡ"
        />
        <StatCard
          label="ምላሽ የተሰጠባቸው"
          value={repliedCount}
          meta={`${pendingCount} አዲስ በመጠባበቅ ላይ`}
          tone="success"
        />
        <StatCard
          label="የጽሁፍ ውድድሮች"
          value={competitions.length}
          meta="በፕሮግራም የተያዙ"
          tone="brand"
        />
        <StatCard
          label="የውድድር ተሳታፊዎች"
          value={totalParticipants}
          meta="ውጤታቸው የወጣ"
          tone="warning"
        />
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('OPINIONS')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              activeTab === 'OPINIONS'
                ? 'bg-[#22177a] text-white border-[#22177a]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>የህዝብ አተያይ መሰብሰቢያ ({opinions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('QUIZ')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              activeTab === 'QUIZ'
                ? 'bg-[#22177a] text-white border-[#22177a]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>የጥያቄና መልስ ውድድር ({competitions.length})</span>
          </button>
        </div>

        {activeTab === 'QUIZ' && isSuperOrSubcity && (
          <button
            type="button"
            onClick={() => setIsCreateCompOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>አዲስ የጽሁፍ ውድድር ፍጠር</span>
          </button>
        )}
      </div>

      {/* TAB 1: PUBLIC OPINIONS */}
      {activeTab === 'OPINIONS' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="በኮድ፣ ርዕስ ወይም ሀሳብ ይፈልጉ..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#22177a]"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {(['ALL', 'አዲስ', 'ምላሽ የተሰጠበት'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    statusFilter === st
                      ? 'bg-[#22177a] text-white border-[#22177a]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {st === 'ALL' ? 'ሁሉም' : st}
                </button>
              ))}
            </div>
          </div>

          {scopedOpinions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-xs text-slate-500">
              የተገኘ የህዝብ አተያይ የለም
            </div>
          ) : (
            <div className="space-y-3">
              {scopedOpinions.map((op) => (
                <div
                  key={op.id}
                  className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#22177a]">
                        {op.trackingCode}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {op.topic}
                      </span>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                          op.status === 'ምላሽ የተሰጠበት'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {op.status}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{op.submittedAt}</span>
                  </div>

                  <p className="text-sm text-slate-800 leading-relaxed">{op.message}</p>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>አቅራቢ: {op.submitterName}</span>
                    {op.phone && <span>· {op.phone}</span>}
                    <span>· {op.woredaName}</span>
                  </div>

                  {op.replyText && replyingId !== op.id && (
                    <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3 space-y-1">
                      <div className="text-[11px] font-semibold text-emerald-800 flex items-center justify-between">
                        <span>የተሰጠ ምላሽ ({op.repliedBy})</span>
                        <span className="font-mono text-emerald-700">{op.repliedAt}</span>
                      </div>
                      <p className="text-xs text-emerald-900 leading-relaxed">{op.replyText}</p>
                    </div>
                  )}

                  {replyingId === op.id ? (
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <textarea
                        rows={2}
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        placeholder="ለህዝብ አተያዩ የሚሰጠውን ይፋዊ ምላሽ እዚህ ይጻፉ..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingId(null);
                            setReplyDraft('');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600"
                        >
                          ሰርዝ
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveReply(op.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#22177a] text-white text-xs font-medium inline-flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5 text-amber-400" />
                          <span>ምላሽ ላክ</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-slate-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingId(op.id);
                          setReplyDraft(op.replyText || '');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#22177a] hover:text-white hover:border-[#22177a] text-slate-700 text-xs font-medium transition-colors"
                      >
                        {op.replyText ? 'ምላሽ አስተካክል' : 'ምላሽ ስጥ'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TEXT-ONLY Q&A COMPETITIONS */}
      {activeTab === 'QUIZ' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {competitions.map((comp) => (
            <div
              key={comp.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                      comp.status === 'በመካሄድ ላይ'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {comp.status}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {comp.scheduledDate}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-slate-900">{comp.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{comp.description}</p>

                <div className="flex items-center gap-3 text-[11px] text-slate-600 pt-1">
                  <span className="px-2 py-0.5 rounded bg-slate-100">በጽሁፍ (Text)</span>
                  <span>{comp.questions.length} ጥያቄዎች + 1 ማሳያ</span>
                  <span>· {comp.entries.length} ተሳታፊዎች</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleOpenComp(comp.id, 'SAMPLE')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <FileQuestion className="w-3.5 h-3.5 text-[#22177a]" />
                  <span>ማሳያ ሞክር</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenComp(comp.id, 'TAKE')}
                  className="px-3 py-1.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 text-amber-400" />
                  <span>ውድድሩን ጀምር</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenComp(comp.id, 'RESULTS')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 ml-auto"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>የመጨረሻ ውጤት</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR & LINK MODAL */}
      {isQrModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold">የህዝብ አተያይ QR Code እና ሊንክ</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-center">
              <p className="text-xs text-slate-600">
                በግልጽ ቦታዎች (ወረዳ ጽ/ቤቶች፣ የማስታወቂያ ሰሌዳዎች) የሚለጠፍ የህዝብ አተያይ መቀበያ QR Code
              </p>
              {qrDataUrl && (
                <div className="inline-block p-3 rounded-xl border border-slate-200 bg-white">
                  <img src={qrDataUrl} alt="Public Opinion QR" className="w-52 h-52 mx-auto" />
                </div>
              )}
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-2">
                <input
                  type="text"
                  readOnly
                  value={publicUrl}
                  className="flex-1 bg-transparent text-[11px] font-mono text-slate-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(publicUrl);
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 2000);
                  }}
                  className="px-2.5 py-1 rounded bg-[#22177a] text-white text-[11px] font-medium inline-flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedLink ? 'ተቀድቷል' : 'ቅዳ'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsQrModalOpen(false);
                  onOpenPublicPortal();
                }}
                className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#22177a] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>የህዝብ መግቢያ ቅጹን አሁን ክፈት</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPETITION INTERACTIVE MODAL (SAMPLE / TAKE / RESULTS) */}
      {activeComp && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-semibold text-amber-400 uppercase">
                  {compMode === 'SAMPLE'
                    ? 'ማሳያ (Sample)'
                    : compMode === 'TAKE'
                    ? 'የጽሁፍ ውድድር'
                    : 'የመጨረሻ ውጤት'}
                </span>
                <h3 className="text-sm font-semibold truncate">{activeComp.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCompId(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {compMode === 'SAMPLE' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    ወደ ዋናው ውድድር ከመግባትዎ በፊት ይህን የማሳያ ጥያቄ ይሞክሩ፦
                  </p>
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                    <div className="text-sm font-semibold text-slate-900">
                      {activeComp.sampleQuestion.question}
                    </div>
                    <div className="space-y-2">
                      {activeComp.sampleQuestion.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSampleChoice(idx)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                            sampleChoice === idx
                              ? idx === activeComp.sampleQuestion.correctIndex
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                                : 'bg-rose-50 border-rose-400 text-rose-800'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {sampleChoice !== null && (
                      <div
                        className={`text-xs font-semibold ${
                          sampleChoice === activeComp.sampleQuestion.correctIndex
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {sampleChoice === activeComp.sampleQuestion.correctIndex
                          ? 'ትክክል ነው! ወደ ዋናው ውድድር መግባት ይችላሉ።'
                          : 'ትክክለኛው መልስ፦ ' +
                            activeComp.sampleQuestion.options[activeComp.sampleQuestion.correctIndex]}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setCompMode('TAKE')}
                      className="px-4 py-2 rounded-lg bg-[#22177a] text-white text-xs font-semibold"
                    >
                      ወደ ዋናው ውድድር ቀጥል →
                    </button>
                  </div>
                </div>
              )}

              {compMode === 'TAKE' && (
                <div className="space-y-4">
                  {quizSubmittedScore ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
                      <Trophy className="w-8 h-8 text-amber-500 mx-auto" />
                      <h4 className="text-base font-semibold text-slate-900">
                        ውድድሩን አጠናቀዋል!
                      </h4>
                      <div className="text-2xl font-bold text-[#22177a]">
                        {quizSubmittedScore.score} / {quizSubmittedScore.total}
                      </div>
                      <p className="text-xs text-slate-600">
                        ውጤትዎ በመጨረሻው የውጤት ሰሌዳ ላይ ተመዝግቧል።
                      </p>
                      <button
                        type="button"
                        onClick={() => setCompMode('RESULTS')}
                        className="px-4 py-2 rounded-lg bg-[#22177a] text-white text-xs font-semibold"
                      >
                        የመጨረሻ ውጤት ሰሌዳ እይ
                      </button>
                    </div>
                  ) : (
                    <>
                      {activeComp.questions.map((q) => (
                        <div
                          key={q.id}
                          className="p-4 rounded-xl border border-slate-200 space-y-2.5"
                        >
                          <div className="text-xs font-semibold text-slate-900">{q.question}</div>
                          <div className="space-y-1.5">
                            {q.options.map((opt, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))
                                }
                                className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                                  quizAnswers[q.id] === idx
                                    ? 'bg-[#22177a] text-white border-[#22177a]'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleFinishQuiz}
                          className="px-5 py-2 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-semibold"
                        >
                          መልሶችን ላክ እና ውጤት እይ
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {compMode === 'RESULTS' && (
                <div className="space-y-3">
                  {activeComp.entries.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                      እስካሁን የተመዘገበ ውጤት የለም
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {[...activeComp.entries]
                        .sort((a, b) => b.score - a.score)
                        .map((ent, idx) => (
                          <div
                            key={ent.id}
                            className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                                  idx === 0
                                    ? 'bg-amber-400 text-[#22177a]'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {idx + 1}ኛ
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-slate-900 truncate">
                                  {ent.participantName}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {ent.woredaName} · {ent.submittedAt}
                                </div>
                              </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-[#22177a] text-white text-xs font-mono font-semibold shrink-0">
                              {ent.score}/{ent.total}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW TEXT COMPETITION MODAL */}
      {isCreateCompOpen && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">አዲስ የጽሁፍ የጥያቄና መልስ ውድድር ፍጠር</h3>
              <button
                type="button"
                onClick={() => setIsCreateCompOpen(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCompSubmit} className="p-5 overflow-y-auto space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  የውድድር ርዕስ *
                </label>
                <input
                  type="text"
                  required
                  value={newCompTitle}
                  onChange={(e) => setNewCompTitle(e.target.value)}
                  placeholder="ለምሳሌ፦ የ4ኛ ሩብ ዓመት የፖለቲካ እውቀት ውድድር"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    የውድድር ቀን *
                  </label>
                  <input
                    type="date"
                    required
                    value={newCompDate}
                    onChange={(e) => setNewCompDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    አጭር መግለጫ
                  </label>
                  <input
                    type="text"
                    value={newCompDesc}
                    onChange={(e) => setNewCompDesc(e.target.value)}
                    placeholder="የውድድሩ ዓላማ..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-semibold text-[#22177a]">ማሳያ ጥያቄ (Sample) *</div>
                <input
                  type="text"
                  required
                  value={newSampleQ}
                  onChange={(e) => setNewSampleQ(e.target.value)}
                  placeholder="የማሳያ ጥያቄውን ይጻፉ..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={newSampleOptA}
                    onChange={(e) => setNewSampleOptA(e.target.value)}
                    placeholder="ትክክለኛ መልስ (አማራጭ ሀ)"
                    className="px-3 py-1.5 rounded-lg border border-emerald-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    required
                    value={newSampleOptB}
                    onChange={(e) => setNewSampleOptB(e.target.value)}
                    placeholder="ሌላ አማራጭ (አማራጭ ለ)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-semibold text-[#22177a]">ዋና ጥያቄ #1 *</div>
                <input
                  type="text"
                  required
                  value={newRealQ}
                  onChange={(e) => setNewRealQ(e.target.value)}
                  placeholder="ዋናውን የውድድር ጥያቄ ይጻፉ..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={newRealOptA}
                    onChange={(e) => setNewRealOptA(e.target.value)}
                    placeholder="ትክክለኛ መልስ (አማራጭ ሀ)"
                    className="px-3 py-1.5 rounded-lg border border-emerald-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    required
                    value={newRealOptB}
                    onChange={(e) => setNewRealOptB(e.target.value)}
                    placeholder="ሌላ አማራጭ (አማራጭ ለ)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateCompOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs text-slate-600"
                >
                  ሰርዝ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#22177a] text-white text-xs font-semibold"
                >
                  ውድድሩን አትም
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
