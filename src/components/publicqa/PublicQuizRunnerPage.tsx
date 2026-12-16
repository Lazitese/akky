import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Trophy,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileQuestion,
  Play,
  Timer,
} from 'lucide-react';
import { QuizCompetition } from '../../types/publicQa';

interface PublicQuizRunnerPageProps {
  competition: QuizCompetition;
  allCompetitions: QuizCompetition[];
  onSelectCompetition: (id: string) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['ሀ', 'ለ', 'ሐ', 'መ'];

export const PublicQuizRunnerPage: React.FC<PublicQuizRunnerPageProps> = ({
  competition,
  allCompetitions,
  onSelectCompetition,
  onExit,
}) => {
  const [stage, setStage] = useState<'INTRO' | 'SAMPLE' | 'QUESTION' | 'RESULT'>('INTRO');
  const [secondsPerQuestion, setSecondsPerQuestion] = useState<number>(15);
  const [sampleChoice, setSampleChoice] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Countdown & 2-second delayed answer reveal state
  const [timeLeft, setTimeLeft] = useState<number>(15);
  const [revealPhase, setRevealPhase] = useState<'COUNTING' | 'WAITING_REVEAL' | 'REVEALED'>('COUNTING');

  const currentQuestion = competition.questions[currentIndex];
  const totalQuestions = competition.questions.length;
  const selectedForCurrent = currentQuestion ? answers[currentQuestion.id] : undefined;

  // Reset timer whenever a new question starts
  useEffect(() => {
    if (stage === 'QUESTION') {
      setTimeLeft(secondsPerQuestion);
      setRevealPhase('COUNTING');
    }
  }, [stage, currentIndex, secondsPerQuestion, competition.id]);

  // Tick countdown every 1 second while COUNTING
  useEffect(() => {
    if (stage !== 'QUESTION' || revealPhase !== 'COUNTING') return;

    if (timeLeft <= 0) {
      setRevealPhase('WAITING_REVEAL');
      return;
    }

    const tick = setTimeout(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);

    return () => clearTimeout(tick);
  }, [stage, revealPhase, timeLeft]);

  // Wait 2 seconds after time ends, then reveal the correct answer
  useEffect(() => {
    if (stage !== 'QUESTION' || revealPhase !== 'WAITING_REVEAL') return;

    const revealTimer = setTimeout(() => {
      setRevealPhase('REVEALED');
    }, 2000);

    return () => clearTimeout(revealTimer);
  }, [stage, revealPhase]);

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

  const timerRatio = secondsPerQuestion > 0 ? (timeLeft / secondsPerQuestion) * 100 : 0;
  const isLocked = revealPhase !== 'COUNTING';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/prosperity-logo.png"
              alt="ብልፅግና ፓርቲ"
              className="w-10 h-10 object-contain rounded-full border border-slate-200 bg-white shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#22177a]">
                የጥያቄ እና መልስ ውድድር (Public Link)
              </div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                የአቃቂ ቃሊቲ ክፍለ ከተማ ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ተመለስ</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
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
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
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
          <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-10 space-y-6">
            <div className="space-y-3">
              <span className="inline-block px-3 py-1 rounded-md bg-slate-100 text-[#22177a] text-xs font-bold">
                {totalQuestions} ጥያቄዎች · ያለ ምዝገባ
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {competition.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {competition.description}
              </p>
            </div>

            {/* Timer duration selector */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 mr-1">
                <Timer className="w-4 h-4 text-[#22177a]" />
                የአንድ ጥያቄ ሰዓት፦
              </span>
              {[10, 15, 20, 30].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSecondsPerQuestion(sec)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    secondsPerQuestion === sec
                      ? 'bg-[#22177a] text-white border-[#22177a]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {sec} ሰከንድ
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setCurrentIndex(0);
                  setStage('QUESTION');
                }}
                className="px-7 py-3.5 rounded-xl bg-[#22177a] hover:bg-[#1a1163] text-white text-sm sm:text-base font-bold inline-flex items-center gap-2"
              >
                <Play className="w-4 h-4 text-amber-400" />
                <span>ውድድሩን ጀምር</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSampleChoice(null);
                  setStage('SAMPLE');
                }}
                className="px-5 py-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold inline-flex items-center gap-2"
              >
                <FileQuestion className="w-4 h-4 text-[#22177a]" />
                <span>ማሳያ ጥያቄ ሞክር</span>
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: SAMPLE QUESTION */}
        {stage === 'SAMPLE' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#22177a]">ማሳያ ጥያቄ (Sample)</span>
              <button
                type="button"
                onClick={() => setStage('INTRO')}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                ተመለስ
              </button>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              {competition.sampleQuestion.question}
            </h3>
            <div className="space-y-3">
              {competition.sampleQuestion.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSampleChoice(idx)}
                  className={`w-full text-left px-5 py-4 rounded-xl border-2 text-base sm:text-lg font-bold flex items-center gap-3 transition-colors ${
                    sampleChoice === idx
                      ? idx === competition.sampleQuestion.correctIndex
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'bg-rose-50 border-rose-500 text-rose-900'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-[#22177a]'
                  }`}
                >
                  <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#22177a] flex items-center justify-center text-sm font-extrabold shrink-0">
                    {OPTION_LETTERS[idx] || idx + 1}
                  </span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>
            {sampleChoice !== null && (
              <div
                className={`text-sm font-bold ${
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
            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setCurrentIndex(0);
                  setStage('QUESTION');
                }}
                className="px-6 py-3 rounded-xl bg-[#22177a] text-white text-sm font-bold inline-flex items-center gap-2"
              >
                <span>ወደ ዋናው ውድድር ጀምር</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: ONE BIG BOLD QUESTION AT A TIME + COUNTDOWN TIMER + 2S REVEAL */}
        {stage === 'QUESTION' && currentQuestion && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
            {/* Top Bar: Progress + Big Countdown Timer */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="space-y-1">
                <div className="text-sm font-extrabold text-[#22177a]">
                  ጥያቄ {currentIndex + 1} ከ {totalQuestions}
                </div>
                <div className="text-xs font-semibold text-slate-500">
                  {revealPhase === 'COUNTING'
                    ? 'መልስዎን ይምረጡ — ሰዓቱ እየቆጠረ ነው'
                    : revealPhase === 'WAITING_REVEAL'
                    ? 'ሰዓቱ አልቋል! ትክክለኛው መልስ በ2 ሰከንድ ውስጥ ይታያል...'
                    : 'ትክክለኛው መልስ ታይቷል — ወደ ቀጣዩ ይለፉ'}
                </div>
              </div>

              <div
                className={`px-5 py-2.5 rounded-xl border-2 flex items-center gap-2.5 ${
                  revealPhase !== 'COUNTING'
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : timeLeft <= 3
                    ? 'bg-rose-50 border-rose-500 text-rose-700'
                    : timeLeft <= 7
                    ? 'bg-amber-50 border-amber-400 text-amber-800'
                    : 'bg-[#22177a] border-[#22177a] text-white'
                }`}
              >
                <Timer
                  className={`w-6 h-6 ${
                    revealPhase === 'COUNTING' && timeLeft > 7 ? 'text-amber-400' : ''
                  }`}
                />
                <span className="text-3xl sm:text-4xl font-black font-mono tabular-nums leading-none">
                  {String(timeLeft).padStart(2, '0')}
                </span>
                <span className="text-xs font-bold opacity-80">ሰከንድ</span>
              </div>
            </div>

            {/* Depleting Timer Bar */}
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ease-linear ${
                  timeLeft <= 3
                    ? 'bg-rose-600'
                    : timeLeft <= 7
                    ? 'bg-amber-400'
                    : 'bg-[#22177a]'
                }`}
                style={{ width: `${timerRatio}%` }}
              />
            </div>

            {/* Big Bold Question */}
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug pt-1">
              {currentQuestion.question}
            </h3>

            {/* Big Bold Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedForCurrent === idx;
                const isCorrect = idx === currentQuestion.correctIndex;

                let cardStyle =
                  'bg-white text-slate-900 border-slate-200 hover:border-[#22177a] hover:bg-slate-50';
                let badgeStyle = 'bg-slate-100 text-[#22177a]';

                if (revealPhase === 'REVEALED') {
                  if (isCorrect) {
                    cardStyle = 'bg-emerald-50 text-emerald-950 border-emerald-500';
                    badgeStyle = 'bg-emerald-600 text-white';
                  } else if (isSelected && !isCorrect) {
                    cardStyle = 'bg-rose-50 text-rose-950 border-rose-500';
                    badgeStyle = 'bg-rose-600 text-white';
                  } else {
                    cardStyle = 'bg-white text-slate-400 border-slate-200 opacity-60';
                  }
                } else if (isSelected) {
                  cardStyle = 'bg-[#22177a] text-white border-[#22177a]';
                  badgeStyle = 'bg-amber-400 text-[#22177a]';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isLocked}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }))
                    }
                    className={`w-full text-left px-5 py-4 rounded-xl border-2 text-lg sm:text-xl font-bold flex items-center justify-between gap-3 transition-colors ${cardStyle}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-lg flex items-center justify-center text-base font-extrabold shrink-0 ${badgeStyle}`}
                      >
                        {OPTION_LETTERS[idx] || idx + 1}
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </div>

                    {revealPhase === 'REVEALED' && isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>ትክክለኛው መልስ</span>
                      </span>
                    )}
                    {revealPhase === 'REVEALED' && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* 2-Second Suspense Banner */}
            {revealPhase === 'WAITING_REVEAL' && (
              <div className="rounded-xl bg-amber-50 border-2 border-amber-300 px-5 py-3.5 text-center text-sm sm:text-base font-extrabold text-amber-900">
                ጊዜው አልቋል! ትክክለኛው መልስ እየተዘጋጀ ነው...
              </div>
            )}

            {/* Revealed Answer Summary Banner */}
            {revealPhase === 'REVEALED' && (
              <div className="rounded-xl bg-emerald-50 border-2 border-emerald-300 px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-sm sm:text-base font-extrabold text-emerald-900">
                  ትክክለኛው መልስ፦ {currentQuestion.options[currentQuestion.correctIndex]}
                </div>
                <span className="text-xs font-bold text-emerald-800">
                  {selectedForCurrent === currentQuestion.correctIndex
                    ? 'መልስዎ ትክክል ነው ✓'
                    : selectedForCurrent === undefined
                    ? 'መልስ አልተመረጠም'
                    : 'መልስዎ ትክክል አይደለም'}
                </span>
              </div>
            )}

            {/* Footer Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-600 disabled:opacity-40"
              >
                ← ቀዳሚ
              </button>

              <button
                type="button"
                disabled={revealPhase === 'WAITING_REVEAL'}
                onClick={handleNext}
                className="px-6 py-3 rounded-xl bg-[#22177a] hover:bg-[#1a1163] disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                <span>
                  {currentIndex + 1 < totalQuestions ? 'ቀጣይ ጥያቄ' : 'የመጨረሻ ውጤት እይ'}
                </span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4: FINAL RESULTS */}
        {stage === 'RESULT' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2 pb-5 border-b border-slate-100">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto">
                <Trophy className="w-7 h-7 text-amber-500" />
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">የመጨረሻ ውጤት</h2>
              <div className="text-4xl sm:text-5xl font-black text-[#22177a] font-mono">
                {score} / {totalQuestions}
              </div>
              <p className="text-sm font-bold text-slate-500">አጠቃላይ ውጤት: {percent}%</p>
            </div>

            <div className="space-y-3">
              {competition.questions.map((q) => {
                const chosen = answers[q.id];
                const isRight = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-xl border-2 text-sm space-y-1 ${
                      isRight
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-rose-50/60 border-rose-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900">{q.question}</span>
                      {isRight ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </div>
                    <div className="text-xs text-slate-600">
                      የእርስዎ መልስ:{' '}
                      <span className="font-bold">{q.options[chosen] ?? 'አልተመረጠም'}</span>
                    </div>
                    {!isRight && (
                      <div className="text-xs text-emerald-800 font-bold">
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
                className="px-6 py-3 rounded-xl bg-[#22177a] hover:bg-[#1a1163] text-white text-sm font-bold inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4 text-amber-400" />
                <span>እንደገና ሞክር</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
