import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Trophy,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileQuestion,
  Play,
} from 'lucide-react';
import { QuizCompetition } from '../../types/publicQa';

interface PublicQuizRunnerPageProps {
  competition: QuizCompetition;
  allCompetitions: QuizCompetition[];
  onSelectCompetition: (id: string) => void;
  onExit: () => void;
}

export const PublicQuizRunnerPage: React.FC<PublicQuizRunnerPageProps> = ({
  competition,
  allCompetitions,
  onSelectCompetition,
  onExit,
}) => {
  const [stage, setStage] = useState<'INTRO' | 'SAMPLE' | 'QUESTION' | 'RESULT'>('INTRO');
  const [sampleChoice, setSampleChoice] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const currentQuestion = competition.questions[currentIndex];
  const totalQuestions = competition.questions.length;
  const selectedForCurrent = currentQuestion ? answers[currentQuestion.id] : undefined;

  const score = competition.questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const percent = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  const handleRestart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setSampleChoice(null);
    setStage('INTRO');
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((i) => i + 1);
    } else {
      setStage('RESULT');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/prosperity-logo.png"
              alt="ብልፅግና ፓርቲ"
              className="w-9 h-9 object-contain rounded-full border border-slate-200 bg-white shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-[#22177a]">
                የጥያቄ እና መልስ ውድድር (Public Link)
              </div>
              <h1 className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                የአቃቂ ቃሊቲ ክፍለ ከተማ ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>ተመለስ</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 space-y-5">
        {/* Competition Switcher when on INTRO */}
        {stage === 'INTRO' && allCompetitions.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {allCompetitions.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSelectCompetition(c.id);
                  setAnswers({});
                  setCurrentIndex(0);
                  setSampleChoice(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  c.id === competition.id
                    ? 'bg-[#22177a] text-white border-[#22177a]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>
        )}

        {/* STAGE 1: INTRO (No registration needed) */}
        {stage === 'INTRO' && (
          <div className="rounded-xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-slate-100 text-[#22177a] text-[11px] font-semibold">
                {totalQuestions} ጥያቄዎች · ያለ ምዝገባ
              </span>
              <h2 className="text-lg font-semibold text-slate-900">{competition.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{competition.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setCurrentIndex(0);
                  setStage('QUESTION');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-semibold inline-flex items-center gap-2"
              >
                <Play className="w-3.5 h-3.5 text-amber-400" />
                <span>ውድድሩን ጀምር</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSampleChoice(null);
                  setStage('SAMPLE');
                }}
                className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5"
              >
                <FileQuestion className="w-3.5 h-3.5 text-[#22177a]" />
                <span>ማሳያ ጥያቄ ሞክር</span>
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: SAMPLE QUESTION */}
        {stage === 'SAMPLE' && (
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#22177a]">ማሳያ ጥያቄ (Sample)</span>
              <button
                type="button"
                onClick={() => setStage('INTRO')}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                ተመለስ
              </button>
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              {competition.sampleQuestion.question}
            </h3>
            <div className="space-y-2">
              {competition.sampleQuestion.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSampleChoice(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-medium transition-colors ${
                    sampleChoice === idx
                      ? idx === competition.sampleQuestion.correctIndex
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
                  sampleChoice === competition.sampleQuestion.correctIndex
                    ? 'text-emerald-700'
                    : 'text-rose-700'
                }`}
              >
                {sampleChoice === competition.sampleQuestion.correctIndex
                  ? 'ትክክል ነው!'
                  : `ትክክለኛው መልስ፦ ${
                      competition.sampleQuestion.options[competition.sampleQuestion.correctIndex]
                    }`}
              </div>
            )}
            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setCurrentIndex(0);
                  setStage('QUESTION');
                }}
                className="px-5 py-2 rounded-lg bg-[#22177a] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>ወደ ዋናው ውድድር ጀምር</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: ONE QUESTION AT A TIME + NEXT BUTTON */}
        {stage === 'QUESTION' && currentQuestion && (
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#22177a]">
                  ጥያቄ {currentIndex + 1} ከ {totalQuestions}
                </span>
                <span className="font-mono text-slate-500">
                  {Math.round(((currentIndex + 1) / totalQuestions) * 100)}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#22177a] transition-all"
                  style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
                />
              </div>
            </div>

            <h3 className="text-base font-semibold text-slate-900 leading-snug">
              {currentQuestion.question}
            </h3>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedForCurrent === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }))
                    }
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ${
                      isSelected
                        ? 'bg-[#22177a] text-white border-[#22177a] font-medium'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-[#22177a] hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 disabled:opacity-40"
              >
                ← ቀዳሚ
              </button>
              <button
                type="button"
                disabled={selectedForCurrent === undefined}
                onClick={handleNext}
                className="px-5 py-2.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>
                  {currentIndex + 1 < totalQuestions ? 'ቀጣይ' : 'ውጤት እይ'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4: FINAL RESULTS */}
        {stage === 'RESULT' && (
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-6">
            <div className="text-center space-y-2 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto">
                <Trophy className="w-6 h-6 text-amber-500" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">የመጨረሻ ውጤት</h2>
              <div className="text-3xl font-bold text-[#22177a] font-mono">
                {score} / {totalQuestions}
              </div>
              <p className="text-xs text-slate-500">አጠቃላይ ውጤት: {percent}%</p>
            </div>

            <div className="space-y-2.5">
              {competition.questions.map((q) => {
                const chosen = answers[q.id];
                const isRight = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                      isRight
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-rose-50/60 border-rose-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-slate-900">{q.question}</span>
                      {isRight ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                    </div>
                    <div className="text-slate-600">
                      የእርስዎ መልስ: <span className="font-medium">{q.options[chosen] ?? '—'}</span>
                    </div>
                    {!isRight && (
                      <div className="text-emerald-800 font-medium">
                        ትክክለኛው መልስ: {q.options[q.correctIndex]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="px-5 py-2.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>እንደገና ሞክር</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
