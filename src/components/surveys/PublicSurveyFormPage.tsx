import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Send } from 'lucide-react';
import { Woreda } from '../../types/dms';
import { SurveyForm, SurveySubmission } from '../../types/surveys';
import { SURVEY_ROLE_LEVELS } from '../../data/mockSurveys';

interface PublicSurveyFormPageProps {
  survey: SurveyForm;
  allSurveys: SurveyForm[];
  woredas: Woreda[];
  onSelectSurvey: (id: string) => void;
  onSubmitSurvey: (submission: SurveySubmission) => void;
  onExit: () => void;
}

const LIKERT_LABELS: Record<number, string> = {
  1: 'በጣም ዝቅተኛ',
  2: 'ዝቅተኛ',
  3: 'መካከለኛ',
  4: 'ከፍተኛ',
  5: 'በጣም ከፍተኛ',
};

export const PublicSurveyFormPage: React.FC<PublicSurveyFormPageProps> = ({
  survey,
  allSurveys,
  woredas,
  onSelectSurvey,
  onSubmitSurvey,
  onExit,
}) => {
  const [respondentName, setRespondentName] = useState('');
  const [roleLevel, setRoleLevel] = useState(SURVEY_ROLE_LEVELS[0]);
  const [woredaId, setWoredaId] = useState(woredas[0]?.id || 'wor-01');
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [qualitativeFeedback, setQualitativeFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const activeSurveys = allSurveys.filter((s) => s.isActive);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = woredas.find((x) => x.id === woredaId) || woredas[0];
    const sub: SurveySubmission = {
      id: `sub-${Date.now()}`,
      surveyId: survey.id,
      respondentName: respondentName.trim() || 'ስም አልተገለጸም',
      roleLevel,
      woredaId: w?.id || 'wor-01',
      woredaName: w?.name || 'ወረዳ 01 ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት',
      ratings,
      choices,
      textAnswers,
      qualitativeFeedback: qualitativeFeedback.trim() || undefined,
      submittedAt: new Date().toISOString().split('T')[0],
    };
    onSubmitSurvey(sub);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/prosperity-logo.png"
              alt="ብልፅግና ፓርቲ"
              className="w-9 h-9 object-contain rounded-full border border-slate-200 bg-white shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-[#22177a]">
                የዳሰሳ ጥናት መሙያ ቅጽ (Public Link)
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

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-5">
        {activeSurveys.length > 1 && !submitted && (
          <div className="flex flex-wrap gap-2">
            {activeSurveys.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onSelectSurvey(s.id);
                  setRatings({});
                  setChoices({});
                  setTextAnswers({});
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                  s.id === survey.id
                    ? 'bg-[#22177a] text-white border-[#22177a]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {s.surveyType}
              </button>
            ))}
          </div>
        )}

        {submitted ? (
          <div className="rounded-xl bg-white border border-slate-200 p-8 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="text-base font-semibold text-slate-900">
              የዳሰሳ ጥናት ምላሽዎ በተሳካ ሁኔታ ተመዝግቧል!
            </h2>
            <p className="text-xs text-slate-600">
              ምላሽዎ በቀጥታ ወደ ማጠቃለያ ሪፖርቱ (Summary Report) ተጨምሯል። ጊዜዎን ሰጥተው ስለሞሉ እናመሰግናለን።
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setRatings({});
                  setChoices({});
                  setTextAnswers({});
                  setQualitativeFeedback('');
                  setSubmitted(false);
                }}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
              >
                ሌላ ምላሽ ሙላ
              </button>
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2 rounded-lg bg-[#22177a] text-white text-xs font-semibold"
              >
                ተመለስ
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Banner */}
            <div className="rounded-xl bg-[#22177a] text-white p-6 space-y-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded bg-amber-400 text-[#22177a] text-[11px] font-bold">
                {survey.surveyType}
              </span>
              <h2 className="text-base sm:text-lg font-bold">{survey.title}</h2>
              <p className="text-xs text-blue-100 leading-relaxed">{survey.description}</p>
            </div>

            {/* Section 1: Basic Info */}
            <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
                1. መሠረታዊ መረጃ
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ሙሉ ስም (አማራጭ)
                  </label>
                  <input
                    type="text"
                    value={respondentName}
                    onChange={(e) => setRespondentName(e.target.value)}
                    placeholder="ስምዎን ወይም ባዶ ይተዉ"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    የኃላፊነት ደረጃ *
                  </label>
                  <select
                    value={roleLevel}
                    onChange={(e) => setRoleLevel(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    {SURVEY_ROLE_LEVELS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ወረዳ *
                  </label>
                  <select
                    value={woredaId}
                    onChange={(e) => setWoredaId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    {woredas.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Survey Questions */}
            <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
                2. የዳሰሳ ጥያቄዎች
              </h3>

              <div className="space-y-4">
                {survey.questions.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        <span className="font-mono text-[#22177a] mr-1.5">{q.code}</span>
                        {q.title}
                      </div>
                      {q.description && (
                        <p className="text-[11px] text-slate-500 mt-0.5">{q.description}</p>
                      )}
                    </div>

                    {q.questionType === 'likert_1_5' && (
                      <div className="grid grid-cols-5 gap-2">
                        {[1, 2, 3, 4, 5].map((num) => {
                          const selected = ratings[q.id] === num;
                          return (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setRatings((prev) => ({ ...prev, [q.id]: num }))}
                              className={`py-2.5 px-1 rounded-lg border text-center transition-colors ${
                                selected
                                  ? 'bg-[#22177a] text-white border-[#22177a]'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#22177a]'
                              }`}
                            >
                              <div className="text-sm font-bold font-mono">{num}</div>
                              <div className="text-[9.5px] mt-0.5 opacity-80 truncate">
                                {LIKERT_LABELS[num]}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {q.questionType === 'multiple_choice' && (
                      <div className="space-y-1.5">
                        {(q.options || []).map((opt) => {
                          const selected = choices[q.id] === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setChoices((prev) => ({ ...prev, [q.id]: opt }))}
                              className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                                selected
                                  ? 'bg-[#22177a] text-white border-[#22177a]'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#22177a]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {q.questionType === 'text' && (
                      <textarea
                        rows={2}
                        value={textAnswers[q.id] || ''}
                        onChange={(e) =>
                          setTextAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="መልስዎን እዚህ ይጻፉ..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Section 3: Qualitative Feedback */}
            <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                3. ተጨማሪ ሀሳብ / አስተያየት (አማራጭ)
              </h3>
              <textarea
                rows={3}
                value={qualitativeFeedback}
                onChange={(e) => setQualitativeFeedback(e.target.value)}
                placeholder="እንዲካተት ወይም እንዲሻሻል የሚፈልጉት ተጨማሪ ሀሳብ ካለ እዚህ ይጻፉ..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" />
                  <span>የዳሰሳ ምላሹን ላክ</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
