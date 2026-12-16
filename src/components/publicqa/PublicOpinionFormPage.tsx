import React, { useState } from 'react';
import {
  ArrowLeft,
  MessageCircle,
  Send,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { Woreda } from '../../types/dms';
import { PublicOpinionItem } from '../../types/publicQa';
import { OPINION_TOPICS } from '../../data/mockPublicQa';

interface PublicOpinionFormPageProps {
  woredas: Woreda[];
  opinions: PublicOpinionItem[];
  onSubmitOpinion: (item: PublicOpinionItem) => void;
  onExit: () => void;
}

export const PublicOpinionFormPage: React.FC<PublicOpinionFormPageProps> = ({
  woredas,
  opinions,
  onSubmitOpinion,
  onExit,
}) => {
  const [tab, setTab] = useState<'SUBMIT' | 'TRACK'>('SUBMIT');
  const [submitterName, setSubmitterName] = useState('');
  const [phone, setPhone] = useState('');
  const [woredaId, setWoredaId] = useState(woredas[0]?.id || 'wor-01');
  const [topic, setTopic] = useState(OPINION_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [trackCode, setTrackCode] = useState('');

  const handleOpinionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const w = woredas.find((x) => x.id === woredaId) || woredas[0];
    const code = `PUB-${Math.floor(1000 + Math.random() * 9000)}`;
    const item: PublicOpinionItem = {
      id: `op-${Date.now()}`,
      trackingCode: code,
      submitterName: submitterName.trim() || 'ስም አልተገለጸም',
      phone: phone.trim() || undefined,
      woredaId: w?.id || 'wor-01',
      woredaName: w?.name || 'ወረዳ 01 ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት',
      topic,
      message: message.trim(),
      submittedAt: new Date().toISOString().split('T')[0],
      status: 'አዲስ',
    };
    onSubmitOpinion(item);
    setSubmittedCode(code);
    setMessage('');
    setSubmitterName('');
    setPhone('');
  };

  const trackedOpinion = trackCode.trim()
    ? opinions.find(
        (o) => o.trackingCode.toLowerCase() === trackCode.trim().toLowerCase()
      )
    : null;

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
                የህዝብ አተያይ መሰብሰቢያ ቅጽ (Link / QR)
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

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 space-y-5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('SUBMIT')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border ${
              tab === 'SUBMIT'
                ? 'bg-[#22177a] text-white border-[#22177a]'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>ሀሳብ / አተያይ ላክ</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('TRACK')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border ${
              tab === 'TRACK'
                ? 'bg-[#22177a] text-white border-[#22177a]'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>ምላሽ ተከታተል</span>
          </button>
        </div>

        {tab === 'SUBMIT' && (
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
            {submittedCode ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h2 className="text-base font-semibold text-slate-900">
                  ሀሳብዎ በተሳካ ሁኔታ ተልኳል!
                </h2>
                <p className="text-xs text-slate-600">
                  ምላሽ ለመከታተል ይህን ኮድ ይያዙ፦{' '}
                  <span className="font-mono font-bold text-[#22177a] px-2 py-0.5 rounded bg-slate-100">
                    {submittedCode}
                  </span>
                </p>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedCode(null)}
                    className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
                  >
                    ሌላ ሀሳብ ላክ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackCode(submittedCode);
                      setSubmittedCode(null);
                      setTab('TRACK');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#22177a] text-white text-xs font-semibold"
                  >
                    ምላሽ ተከታተል
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOpinionSubmit} className="space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    የህዝብ አተያይና ግብዓት ማስገቢያ ቅጽ
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    ሀሳብዎን በቀጥታ ለክፍለ ከተማውና ለወረዳው አመራር ያድርሱ፤ የተሰጠውን ምላሽ በኮድዎ ይከታተሉ።
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      ስም (አማራጭ)
                    </label>
                    <input
                      type="text"
                      value={submitterName}
                      onChange={(e) => setSubmitterName(e.target.value)}
                      placeholder="ስምዎን ወይም ባዶ ይተዉ"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      ስልክ ቁጥር (አማራጭ)
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      ወረዳ ይምረጡ *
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
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      ርዕሰ ጉዳይ *
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      {OPINION_TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    የህዝብ አተያይ / ሀሳብ *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="ሀሳብዎን፣ አስተያየትዎን ወይም የማሻሻያ ጥቆማዎን እዚህ ይጻፉ..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5 text-amber-400" />
                    <span>ሀሳቡን ላክ</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {tab === 'TRACK' && (
          <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">
              የላኩትን ሀሳብ ምላሽ በኮድ ይከታተሉ
            </h2>
            <input
              type="text"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="ለምሳሌ፦ PUB-1041"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
            />
            {trackedOpinion ? (
              <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#22177a]">
                    {trackedOpinion.trackingCode}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium">
                    {trackedOpinion.status}
                  </span>
                </div>
                <p className="text-xs text-slate-800">{trackedOpinion.message}</p>
                {trackedOpinion.replyText ? (
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                    <div className="font-semibold">
                      ይፋዊ ምላሽ ({trackedOpinion.repliedBy} · {trackedOpinion.repliedAt})
                    </div>
                    <p>{trackedOpinion.replyText}</p>
                  </div>
                ) : (
                  <div className="text-xs text-amber-700">
                    ሀሳብዎ ደርሷል፤ በአመራር ምላሽ በመጠባበቅ ላይ ነው።
                  </div>
                )}
              </div>
            ) : (
              trackCode.trim() && (
                <div className="text-xs text-slate-500">
                  በዚህ ኮድ የተመዘገበ ሀሳብ አልተገኘም (ለሙከራ PUB-1041 ይሞክሩ)።
                </div>
              )
            )}
          </div>
        )}
      </main>
    </div>
  );
};
