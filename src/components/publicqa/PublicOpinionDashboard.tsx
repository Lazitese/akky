import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Send,
  Copy,
  ExternalLink,
  X,
  Search,
  MessagesSquare,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { User } from '../../types/auth';
import { PublicOpinionItem } from '../../types/publicQa';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { ProsperityCardShell } from '../ui/ProsperityCardShell';

interface PublicOpinionDashboardProps {
  currentUser: User;
  opinions: PublicOpinionItem[];
  onReplyOpinion: (id: string, replyText: string) => void;
  onOpenPublicForm: () => void;
}

export const PublicOpinionDashboard: React.FC<PublicOpinionDashboardProps> = ({
  currentUser,
  opinions,
  onReplyOpinion,
  onOpenPublicForm,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'አዲስ' | 'ምላሽ የተሰጠበት'>('ALL');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/public/opinion`
      : 'https://akaki-kality-pp.et/public/opinion';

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

  const handleSaveReply = (id: string) => {
    if (!replyDraft.trim()) return;
    onReplyOpinion(id, replyDraft.trim());
    setReplyingId(null);
    setReplyDraft('');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHero
        icon={MessagesSquare}
        title="የህዝብ አተያይ መሰብሰቢያ"
        subtitle="በLink እና QR Code በግልጽ ቦታዎች የሚቀመጥ የህዝብ ግብዓት መቀበያ እና ምላሽ መስጫ"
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
              onClick={onOpenPublicForm}
              className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#22177a] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>የህዝብ ቅጽ ክፈት</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="ጠቅላላ የህዝብ አተያዮች"
          value={opinions.length}
          meta="በQR / Link የገቡ"
          tone="brand"
          icon={MessagesSquare}
          sparkVariant="rise"
          index={0}
        />
        <StatCard
          label="ምላሽ የተሰጠባቸው"
          value={repliedCount}
          meta="ይፋዊ ምላሽ የተላከላቸው"
          tone="sky"
          icon={CheckCircle2}
          sparkVariant="climb"
          index={1}
        />
        <StatCard
          label="አዲስ በመጠባበቅ ላይ"
          value={pendingCount}
          meta="ምላሽ የሚፈልጉ"
          tone="warning"
          icon={Clock}
          sparkVariant="dip"
          index={2}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="በኮድ፣ ርዕስ ወይም ሀሳብ ይፈልጉ..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/60 text-xs focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {(['ALL', 'አዲስ', 'ምላሽ የተሰጠበት'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                  statusFilter === st
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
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
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {scopedOpinions.map((op, idx) => (
              <ProsperityCardShell
                key={op.id}
                index={idx}
                accentColor={op.status === 'ምላሽ የተሰጠበት' ? '#0284C7' : '#F59E0B'}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#1E3A8A]/[0.07] text-[#1E3A8A]">
                        {op.trackingCode}
                      </span>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                          op.status === 'ምላሽ የተሰጠበት'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {op.status}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-slate-400">
                      {op.submittedAt}
                    </span>
                  </div>

                  <div className="text-[11px] font-medium text-[#0284C7] truncate">
                    {op.topic}
                  </div>

                  <p className={`text-xs text-slate-700 leading-relaxed ${replyingId === op.id ? '' : 'line-clamp-3'}`}>
                    {op.message}
                  </p>

                  <div className="text-[11px] text-slate-500 truncate">
                    {op.submitterName} · {op.woredaName}
                  </div>

                  {op.replyText && replyingId !== op.id && (
                    <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-2.5 space-y-1">
                      <div className="text-[10.5px] font-semibold text-emerald-800 flex items-center justify-between">
                        <span>የተሰጠ ምላሽ ({op.repliedBy})</span>
                        <span className="font-mono text-emerald-700">{op.repliedAt}</span>
                      </div>
                      <p className="text-[11px] text-emerald-900 line-clamp-2">{op.replyText}</p>
                    </div>
                  )}
                </div>

                {replyingId === op.id ? (
                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <textarea
                      rows={2}
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      placeholder="ለህዝብ አተያዩ የሚሰጠውን ይፋዊ ምላሽ እዚህ ይጻፉ..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#1E3A8A]"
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
                        className="px-3.5 py-1.5 rounded-lg bg-[#1E3A8A] text-white text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5 text-[#FACC15]" />
                        <span>ምላሽ ላክ</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingId(op.id);
                        setReplyDraft(op.replyText || '');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#1E3A8A] hover:text-white hover:border-[#1E3A8A] text-slate-700 text-xs font-medium transition-colors"
                    >
                      {op.replyText ? 'ምላሽ አስተካክል' : 'ምላሽ ስጥ'}
                    </button>
                  </div>
                )}
              </ProsperityCardShell>
            ))}
          </div>
        )}
      </div>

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
                በግልጽ ቦታዎች የሚለጠፍ የህዝብ አተያይ መቀበያ QR Code እና ሊንክ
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
                  onOpenPublicForm();
                }}
                className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#22177a] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>የህዝብ ቅጹን አሁን ክፈት</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
