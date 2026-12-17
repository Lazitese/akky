import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Trophy,
  Plus,
  Clock,
  Copy,
  ExternalLink,
  QrCode,
  X,
  Trash2,
  Award,
} from 'lucide-react';
import { User } from '../../types/auth';
import { QuizCompetition, QuizQuestion } from '../../types/publicQa';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { ProsperityCardShell } from '../ui/ProsperityCardShell';

interface QaCompetitionDashboardProps {
  currentUser: User;
  competitions: QuizCompetition[];
  onCreateCompetition: (comp: QuizCompetition) => void;
  onOpenPublicQuiz: (competitionId: string) => void;
}

interface DraftQuestion {
  question: string;
  optA: string;
  optB: string;
  optC: string;
  optD: string;
  correctIndex: number;
}

const emptyDraft = (): DraftQuestion => ({
  question: '',
  optA: '',
  optB: '',
  optC: '',
  optD: '',
  correctIndex: 0,
});

export const QaCompetitionDashboard: React.FC<QaCompetitionDashboardProps> = ({
  currentUser,
  competitions,
  onCreateCompetition,
  onOpenPublicQuiz,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrComp, setQrComp] = useState<QuizCompetition | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Create Competition Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2017-08-10');
  const [sampleQ, setSampleQ] = useState<DraftQuestion>(emptyDraft());
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyDraft()]);

  const isSuperOrSubcity =
    currentUser.role === 'SUBCITY_SUPER_ADMIN' ||
    currentUser.role === 'SUBCITY_SECTOR_ADMIN';

  const getShareUrl = (compId: string) =>
    typeof window !== 'undefined'
      ? `${window.location.origin}/public/quiz/${compId}`
      : `https://akaki-kality-pp.et/public/quiz/${compId}`;

  useEffect(() => {
    if (qrComp) {
      QRCode.toDataURL(getShareUrl(qrComp.id), { width: 260, margin: 1 })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(''));
    }
  }, [qrComp]);

  const totalQuestions = competitions.reduce((acc, c) => acc + c.questions.length, 0);

  const handleCopyLink = (compId: string) => {
    navigator.clipboard?.writeText(getShareUrl(compId));
    setCopiedId(compId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !questions.some((q) => q.question.trim())) return;

    const toQuizQuestion = (d: DraftQuestion, idx: number, prefix: string): QuizQuestion => {
      const options = [d.optA, d.optB, d.optC, d.optD]
        .map((x) => x.trim())
        .filter(Boolean);
      const safeOpts = options.length >= 2 ? options : ['አማራጭ ሀ', 'አማራጭ ለ'];
      return {
        id: `${prefix}-${Date.now()}-${idx}`,
        question: d.question.trim(),
        options: safeOpts,
        correctIndex: Math.min(d.correctIndex, safeOpts.length - 1),
      };
    };

    const builtSample: QuizQuestion = sampleQ.question.trim()
      ? toQuizQuestion(sampleQ, 0, 'sq')
      : {
          id: `sq-${Date.now()}`,
          question: 'ማሳያ ጥያቄ፦ የብልፅግና ፓርቲ ዋና እሳቤ ምንድን ነው?',
          options: ['መደመር', 'መገለል'],
          correctIndex: 0,
        };

    const builtQuestions = questions
      .filter((q) => q.question.trim())
      .map((q, idx) => toQuizQuestion(q, idx, 'q'));

    const newComp: QuizCompetition = {
      id: `cmp-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || 'በጽሁፍ የሚካሄድ የጥያቄና መልስ ውድድር።',
      scheduledDate,
      status: 'በመካሄድ ላይ',
      sampleQuestion: builtSample,
      questions: builtQuestions,
      entries: [],
    };

    onCreateCompetition(newComp);
    setTitle('');
    setDescription('');
    setSampleQ(emptyDraft());
    setQuestions([emptyDraft()]);
    setIsCreateOpen(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHero
        icon={Award}
        title="የጥያቄ እና መልስ ውድድር"
        subtitle="አስተዳዳሪዎች የጽሁፍ ጥያቄዎችን የሚያዘጋጁበት እና ማንኛውም ሰው ያለምንም ምዝገባ በሊንክ ገብቶ አንድ በአንድ እየመለሰ ውጤቱን የሚያይበት"
        actions={
          isSuperOrSubcity ? (
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#22177a] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>አዲስ ውድድር ፍጠር</span>
            </button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="ጠቅላላ ውድድሮች"
          value={competitions.length}
          meta="በጽሁፍ (Text-only)"
          tone="brand"
          icon={Trophy}
          sparkVariant="rise"
          index={0}
        />
        <StatCard
          label="ጠቅላላ ጥያቄዎች"
          value={totalQuestions}
          meta="ከማሳያ ጥያቄ ውጪ"
          tone="sky"
          icon={Award}
          sparkVariant="climb"
          index={1}
        />
        <StatCard
          label="በመካሄድ ላይ ያሉ"
          value={competitions.filter((c) => c.status === 'በመካሄድ ላይ').length}
          meta="በPublic Link ክፍት"
          tone="brand"
          icon={Clock}
          sparkVariant="surge"
          index={2}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {competitions.map((comp, idx) => (
          <ProsperityCardShell
            key={comp.id}
            index={idx}
            accentColor={comp.status === 'በመካሄድ ላይ' ? '#0284C7' : '#FACC15'}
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
                <span className="text-[11px] font-mono tabular-nums text-slate-500 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#0284C7]" />
                  {comp.scheduledDate}
                </span>
              </div>

              <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">{comp.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{comp.description}</p>

              <div className="flex items-center gap-2 text-[11px] text-slate-600 pt-1">
                <span className="px-2 py-0.5 rounded-md bg-slate-100 font-medium text-[#1E3A8A]">
                  {comp.questions.length} ጥያቄዎች
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100">
                  Public Link
                </span>
              </div>

              {/* Shareable Public Link Bar */}
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2">
                <input
                  type="text"
                  readOnly
                  value={getShareUrl(comp.id)}
                  className="flex-1 bg-transparent text-[11px] font-mono text-slate-600 focus:outline-none truncate"
                />
                <button
                  type="button"
                  onClick={() => handleCopyLink(comp.id)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-medium inline-flex items-center gap-1 shrink-0"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedId === comp.id ? 'ተቀድቷል' : 'ቅዳ'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setQrComp(comp)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5"
              >
                <QrCode className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>QR</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenPublicQuiz(comp.id)}
                className="px-3.5 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#FACC15]" />
                <span>ውድድር ክፈት</span>
              </button>
            </div>
          </ProsperityCardShell>
        ))}
      </div>

      {/* QR SHARE MODAL */}
      {qrComp && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="text-sm font-semibold truncate">የውድድር QR Code እና ሊንክ</h3>
              </div>
              <button
                type="button"
                onClick={() => setQrComp(null)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-center">
              <p className="text-xs font-medium text-slate-800">{qrComp.title}</p>
              {qrDataUrl && (
                <div className="inline-block p-3 rounded-xl border border-slate-200 bg-white">
                  <img src={qrDataUrl} alt="Quiz QR" className="w-52 h-52 mx-auto" />
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  const id = qrComp.id;
                  setQrComp(null);
                  onOpenPublicQuiz(id);
                }}
                className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#22177a] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>ውድድሩን አሁን ክፈት</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW COMPETITION MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">አዲስ የጥያቄና መልስ ውድድር ፍጠር</h3>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    የውድድር ርዕስ *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="ለምሳሌ፦ የ4ኛ ሩብ ዓመት የእውቀት ውድድር"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ቀን *
                  </label>
                  <input
                    type="date"
                    required
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  አጭር መግለጫ
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="ስለ ውድድሩ አጭር ማብራሪያ..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              {/* Sample Question */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-semibold text-[#22177a]">
                  ማሳያ ጥያቄ (Sample — አማራጭ)
                </div>
                <input
                  type="text"
                  value={sampleQ.question}
                  onChange={(e) => setSampleQ({ ...sampleQ, question: e.target.value })}
                  placeholder="የማሳያ ጥያቄውን ይጻፉ..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={sampleQ.optA}
                    onChange={(e) => setSampleQ({ ...sampleQ, optA: e.target.value })}
                    placeholder="አማራጭ ሀ (ትክክለኛ መልስ)"
                    className="px-3 py-1.5 rounded-lg border border-emerald-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={sampleQ.optB}
                    onChange={(e) => setSampleQ({ ...sampleQ, optB: e.target.value })}
                    placeholder="አማራጭ ለ"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>

              {/* Competition Questions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">
                    የውድድር ጥያቄዎች ({questions.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuestions((prev) => [...prev, emptyDraft()])}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#22177a] text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>ጥያቄ ጨምር</span>
                  </button>
                </div>

                {questions.map((q, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-600">
                        ጥያቄ #{idx + 1}
                      </span>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuestions((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-rose-600 hover:text-rose-700 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      value={q.question}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, question: e.target.value } : item
                          )
                        )
                      }
                      placeholder="ጥያቄውን እዚህ ይጻፉ..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={q.optA}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, optA: e.target.value } : item
                            )
                          )
                        }
                        placeholder="አማራጭ ሀ (ትክክለኛ መልስ)"
                        className="px-3 py-1.5 rounded-lg border border-emerald-300 text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={q.optB}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, optB: e.target.value } : item
                            )
                          )
                        }
                        placeholder="አማራጭ ለ"
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={q.optC}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, optC: e.target.value } : item
                            )
                          )
                        }
                        placeholder="አማራጭ ሐ (አማራጭ)"
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={q.optD}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, optD: e.target.value } : item
                            )
                          )
                        }
                        placeholder="አማራጭ መ (አማራጭ)"
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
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
