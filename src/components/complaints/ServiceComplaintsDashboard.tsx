import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  EyeOff,
  ExternalLink,
  MessageSquareWarning,
  QrCode,
  Scale,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { User } from '../../types/auth';
import { ServiceTicket, TicketStatus } from '../../types/complaints';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { ProsperityCardShell } from '../ui/ProsperityCardShell';
import { PublicServiceMode } from './PublicServicePortal';
import { ServiceQrModal } from './ServiceQrModal';

interface ServiceComplaintsDashboardProps {
  currentUser: User;
  tickets: ServiceTicket[];
  onUpdateTicket: (id: string, status: TicketStatus, responseNote: string) => void;
  onOpenPublicPortal: (mode: PublicServiceMode) => void;
}

export const ServiceComplaintsDashboard: React.FC<ServiceComplaintsDashboardProps> = ({
  currentUser,
  tickets,
  onUpdateTicket,
  onOpenPublicPortal,
}) => {
  const [activeTab, setActiveTab] = useState<'COMPLAINTS' | 'TIPS'>('COMPLAINTS');

  // Ticket inline reply state
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [ticketStatusDraft, setTicketStatusDraft] = useState<TicketStatus>('በሂደት ላይ');
  const [ticketNoteDraft, setTicketNoteDraft] = useState('');

  // QR Modal
  const [isQrOpen, setIsQrOpen] = useState(false);

  const currentPublicMode: PublicServiceMode =
    activeTab === 'COMPLAINTS' ? 'COMPLAINT' : 'TIP';

  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/public/${currentPublicMode.toLowerCase()}`
      : `https://akaki-kality-pp.et/public/${currentPublicMode.toLowerCase()}`;

  const scopedTickets = useMemo(
    () =>
      currentUser.woredaId
        ? tickets.filter((t) => t.woredaId === currentUser.woredaId)
        : tickets,
    [tickets, currentUser.woredaId]
  );

  const complaintItems = scopedTickets.filter((t) => t.type === 'ቅሬታ');
  const tipItems = scopedTickets.filter((t) => t.type === 'ጥቆማ');
  const resolvedCount = scopedTickets.filter((t) => t.status === 'ተፈቷል').length;
  const openCount = scopedTickets.filter((t) => t.status !== 'ተፈቷል').length;

  const activeTicketList = activeTab === 'COMPLAINTS' ? complaintItems : tipItems;

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <PageHero
        icon={Scale}
        meta={currentUser.woredaName ? currentUser.woredaName : 'ክ/ከተማ እና 14 ወረዳዎች'}
        title="የቅሬታና ሚስጥራዊ ጥቆማ አስተዳደር"
        subtitle="የህዝብና የአባላት ቅሬታ መቀበያ፣ ሚስጥራዊ ጥቆማ (Anonymous) እና ምላሽ መስጫ ማዕከል"
        actions={
          <>
            <button
              type="button"
              onClick={() => setIsQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/15"
            >
              <QrCode className="size-3.5 text-[#FACC15]" strokeWidth={1.7} />
              <span>QR / ሊንክ</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenPublicPortal(currentPublicMode)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FACC15] px-4 py-2 text-xs font-semibold text-slate-950 transition-[transform,background-color] duration-150 hover:bg-[#FDE047] active:scale-[0.97]"
            >
              <ExternalLink className="size-3.5 text-[#1E3A8A]" strokeWidth={1.8} />
              <span>የህዝብ ቅጽ ክፈት</span>
            </button>
          </>
        }
      />

      {/* Dedicated Complaints & Tips KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="ጠቅላላ ቅሬታዎች"
          value={complaintItems.length}
          meta={`${complaintItems.filter((x) => x.status === 'ተፈቷል').length} የተፈቱ`}
          tone="brand"
          icon={MessageSquareWarning}
          sparkVariant="rise"
          index={0}
        />
        <StatCard
          label="ሚስጥራዊ ጥቆማዎች"
          value={tipItems.length}
          meta="Anonymous ድጋፍ ያለው"
          tone="sky"
          icon={ShieldAlert}
          sparkVariant="climb"
          index={1}
        />
        <StatCard
          label="በሂደት / አዲስ"
          value={openCount}
          meta="ምላሽ የሚጠብቁ"
          tone="warning"
          icon={Clock}
          sparkVariant="dip"
          index={2}
        />
        <StatCard
          label="ጠቅላላ የተፈቱ"
          value={resolvedCount}
          meta="ምላሽ የተሰጠባቸው"
          tone="brand"
          icon={CheckCircle2}
          sparkVariant="surge"
          index={3}
        />
      </div>

      {/* Sub-Tabs: Complaints vs Anonymous Tips */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('COMPLAINTS')}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'COMPLAINTS'
              ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <MessageSquareWarning className="size-3.5" strokeWidth={1.7} />
          <span>ቅሬታዎች ({complaintItems.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('TIPS')}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'TIPS'
              ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <ShieldAlert className="size-3.5" strokeWidth={1.7} />
          <span>ጥቆማዎች ({tipItems.length})</span>
        </button>
      </div>

      {/* 3-Column Complaints & Tips Feed */}
      {activeTicketList.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          ምንም የተመዘገበ {activeTab === 'COMPLAINTS' ? 'ቅሬታ' : 'ጥቆማ'} የለም
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {activeTicketList.map((t, idx) => (
            <ProsperityCardShell
              key={t.id}
              index={idx}
              accentColor={t.status === 'ተፈቷል' ? '#0284C7' : t.isAnonymous ? '#1E3A8A' : '#F59E0B'}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-[#1E3A8A]/[0.08] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1E3A8A]">
                      {t.trackingCode}
                    </span>
                    {t.isAnonymous && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-white">
                        <EyeOff className="size-3 text-[#FACC15]" strokeWidth={1.7} />
                        ሚስጥራዊ
                      </span>
                    )}
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        t.status === 'ተፈቷል'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : t.status === 'በሂደት ላይ'
                          ? 'border-[#0284C7]/25 bg-[#0284C7]/[0.08] text-[#0369A1]'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">{t.submittedAt}</span>
                </div>

                <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">{t.subject}</h3>
                <p className={`text-xs leading-relaxed text-slate-600 ${editingTicketId === t.id ? '' : 'line-clamp-2'}`}>
                  {t.details}
                </p>

                <div className="text-[11px] text-slate-500 truncate">
                  {t.submitterName} · {t.woredaName}
                </div>

                {t.responseNote && editingTicketId !== t.id && (
                  <div className="flex flex-col gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5">
                    <div className="flex items-center justify-between text-[10.5px] font-semibold text-emerald-800">
                      <span>ምላሽ ({t.respondedBy})</span>
                      <span className="font-mono text-emerald-700">{t.respondedAt}</span>
                    </div>
                    <p className="text-[11px] text-emerald-900 line-clamp-2">{t.responseNote}</p>
                  </div>
                )}
              </div>

              {editingTicketId === t.id ? (
                <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['አዲስ', 'በሂደት ላይ', 'ተፈቷል'] as TicketStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setTicketStatusDraft(st)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          ticketStatusDraft === st
                            ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={ticketNoteDraft}
                    onChange={(e) => setTicketNoteDraft(e.target.value)}
                    placeholder="የተወሰደውን እርምጃ ወይም ምላሽ ይጻፉ..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-[#1E3A8A] focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingTicketId(null)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                    >
                      ሰርዝ
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateTicket(t.id, ticketStatusDraft, ticketNoteDraft.trim());
                        setEditingTicketId(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#172E6E]"
                    >
                      <Send className="size-3.5 text-[#FACC15]" strokeWidth={1.7} />
                      <span>አስቀምጥ</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-end border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTicketId(t.id);
                      setTicketStatusDraft(t.status === 'አዲስ' ? 'በሂደት ላይ' : t.status);
                      setTicketNoteDraft(t.responseNote || '');
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white"
                  >
                    {t.responseNote ? 'ሁኔታ / ምላሽ አስተካክል' : 'ምላሽ ስጥ'}
                  </button>
                </div>
              )}
            </ProsperityCardShell>
          ))}
        </div>
      )}

      <ServiceQrModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        title="የቅሬታ እና ጥቆማ QR / ሊንክ"
        publicUrl={publicUrl}
        onOpenPublicForm={() => onOpenPublicPortal(currentPublicMode)}
      />
    </div>
  );
};
