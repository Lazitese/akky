import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  MessageSquareWarning,
  ShieldAlert,
  CalendarCheck,
  QrCode,
  ExternalLink,
  Copy,
  X,
  Send,
  CheckCircle2,
  Clock,
  EyeOff,
  Scale,
} from 'lucide-react';
import { User } from '../../types/auth';
import {
  AppointmentRequest,
  AppointmentStatus,
  ServiceTicket,
  TicketStatus,
} from '../../types/complaints';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { PublicServiceMode } from './PublicServicePortal';

interface ServiceComplaintsDashboardProps {
  currentUser: User;
  tickets: ServiceTicket[];
  appointments: AppointmentRequest[];
  onUpdateTicket: (id: string, status: TicketStatus, responseNote: string) => void;
  onUpdateAppointment: (
    id: string,
    status: AppointmentStatus,
    officeNote: string,
    newDate?: string
  ) => void;
  onOpenPublicPortal: (mode: PublicServiceMode) => void;
}

export const ServiceComplaintsDashboard: React.FC<ServiceComplaintsDashboardProps> = ({
  currentUser,
  tickets,
  appointments,
  onUpdateTicket,
  onUpdateAppointment,
  onOpenPublicPortal,
}) => {
  const [activeTab, setActiveTab] = useState<'COMPLAINTS' | 'TIPS' | 'APPOINTMENTS'>('COMPLAINTS');

  // Ticket inline reply state
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [ticketStatusDraft, setTicketStatusDraft] = useState<TicketStatus>('በሂደት ላይ');
  const [ticketNoteDraft, setTicketNoteDraft] = useState('');

  // Appointment inline action state
  const [editingAptId, setEditingAptId] = useState<string | null>(null);
  const [aptStatusDraft, setAptStatusDraft] = useState<AppointmentStatus>('ጸድቋል');
  const [aptDateDraft, setAptDateDraft] = useState('');
  const [aptNoteDraft, setAptNoteDraft] = useState('');

  // QR Modal
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const currentPublicMode: PublicServiceMode =
    activeTab === 'COMPLAINTS'
      ? 'COMPLAINT'
      : activeTab === 'TIPS'
      ? 'TIP'
      : 'APPOINTMENT';

  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/public/${currentPublicMode.toLowerCase()}`
      : `https://akaki-kality-pp.et/public/${currentPublicMode.toLowerCase()}`;

  useEffect(() => {
    if (isQrOpen) {
      QRCode.toDataURL(publicUrl, { width: 260, margin: 1 })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(''));
    }
  }, [isQrOpen, publicUrl]);

  const scopedTickets = useMemo(
    () =>
      currentUser.woredaId
        ? tickets.filter((t) => t.woredaId === currentUser.woredaId)
        : tickets,
    [tickets, currentUser.woredaId]
  );

  const scopedAppointments = useMemo(
    () =>
      currentUser.woredaId
        ? appointments.filter((a) => a.woredaId === currentUser.woredaId)
        : appointments,
    [appointments, currentUser.woredaId]
  );

  const complaintItems = scopedTickets.filter((t) => t.type === 'ቅሬታ');
  const tipItems = scopedTickets.filter((t) => t.type === 'ጥቆማ');
  const pendingApts = scopedAppointments.filter((a) => a.status === 'በመጠባበቅ ላይ').length;

  const activeTicketList = activeTab === 'COMPLAINTS' ? complaintItems : tipItems;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHero
        icon={Scale}
        title="አገልግሎት፣ ቅሬታ፣ ጥቆማ እና ቀጠሮ ማስያዣ"
        subtitle="የህዝብና የአባላት ቅሬታ መቀበያ፣ ሚስጥራዊ ጥቆማ (Anonymous) እና የቅ/ጽ/ቤት ኃላፊ ቀጠሮ ማስያዣ"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsQrOpen(true)}
              className="px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium inline-flex items-center gap-1.5"
            >
              <QrCode className="w-3.5 h-3.5 text-amber-400" />
              <span>QR / ሊንክ</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenPublicPortal(currentPublicMode)}
              className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#22177a] text-xs font-semibold inline-flex items-center gap-1.5"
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
          label="ጠቅላላ ቅሬታዎች"
          value={complaintItems.length}
          meta={`${complaintItems.filter((x) => x.status === 'ተፈቷል').length} የተፈቱ`}
        />
        <StatCard
          label="ሚስጥራዊ ጥቆማዎች"
          value={tipItems.length}
          meta="Anonymous ድጋፍ ያለው"
          tone="brand"
        />
        <StatCard
          label="የቀጠሮ ጥያቄዎች"
          value={scopedAppointments.length}
          meta={`${pendingApts} በመጠባበቅ ላይ`}
          tone="warning"
        />
        <StatCard
          label="የጸደቁ ቀጠሮዎች"
          value={scopedAppointments.filter((a) => a.status === 'ጸድቋል').length}
          meta="በቅ/ጽ/ቤት ኃላፊ"
          tone="success"
        />
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('COMPLAINTS')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
            activeTab === 'COMPLAINTS'
              ? 'bg-[#22177a] text-white border-[#22177a]'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <MessageSquareWarning className="w-3.5 h-3.5" />
          <span>ቅሬታዎች ({complaintItems.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('TIPS')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
            activeTab === 'TIPS'
              ? 'bg-[#22177a] text-white border-[#22177a]'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>ጥቆማዎች ({tipItems.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('APPOINTMENTS')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
            activeTab === 'APPOINTMENTS'
              ? 'bg-[#22177a] text-white border-[#22177a]'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>ቀጠሮ ማስያዣ ({scopedAppointments.length})</span>
        </button>
      </div>

      {/* TAB 1 & 2: COMPLAINTS & TIPS */}
      {(activeTab === 'COMPLAINTS' || activeTab === 'TIPS') && (
        <div className="space-y-3">
          {activeTicketList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              ምንም የተመዘገበ {activeTab === 'COMPLAINTS' ? 'ቅሬታ' : 'ጥቆማ'} የለም
            </div>
          ) : (
            activeTicketList.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#22177a]">
                      {t.trackingCode}
                    </span>
                    {t.isAnonymous && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-900 text-white inline-flex items-center gap-1">
                        <EyeOff className="w-3 h-3 text-amber-400" />
                        ሚስጥራዊ (Anonymous)
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                        t.status === 'ተፈቷል'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : t.status === 'በሂደት ላይ'
                          ? 'bg-blue-50 text-[#22177a] border-blue-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">{t.submittedAt}</span>
                </div>

                <h3 className="text-sm font-semibold text-slate-900">{t.subject}</h3>
                <p className="text-xs text-slate-700 leading-relaxed">{t.details}</p>

                <div className="text-xs text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
                  <span>አቅራቢ: {t.submitterName}</span>
                  {!t.isAnonymous && t.phone && <span>· {t.phone}</span>}
                  <span>· {t.woredaName}</span>
                </div>

                {t.responseNote && editingTicketId !== t.id && (
                  <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-emerald-800 flex items-center justify-between">
                      <span>የተሰጠ ምላሽ ({t.respondedBy})</span>
                      <span className="font-mono text-emerald-700">{t.respondedAt}</span>
                    </div>
                    <p className="text-xs text-emerald-900">{t.responseNote}</p>
                  </div>
                )}

                {editingTicketId === t.id ? (
                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-slate-600">ሁኔታ:</span>
                      {(['አዲስ', 'በሂደት ላይ', 'ተፈቷል'] as TicketStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setTicketStatusDraft(st)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                            ticketStatusDraft === st
                              ? 'bg-[#22177a] text-white border-[#22177a]'
                              : 'bg-white text-slate-600 border-slate-200'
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
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingTicketId(null)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600"
                      >
                        ሰርዝ
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateTicket(t.id, ticketStatusDraft, ticketNoteDraft.trim());
                          setEditingTicketId(null);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-[#22177a] text-white text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5 text-amber-400" />
                        <span>አስቀምጥ</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTicketId(t.id);
                        setTicketStatusDraft(t.status === 'አዲስ' ? 'በሂደት ላይ' : t.status);
                        setTicketNoteDraft(t.responseNote || '');
                      }}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#22177a] hover:text-white hover:border-[#22177a] text-slate-700 text-xs font-medium transition-colors"
                    >
                      {t.responseNote ? 'ሁኔታ / ምላሽ አስተካክል' : 'ምላሽ ስጥ'}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: APPOINTMENTS */}
      {activeTab === 'APPOINTMENTS' && (
        <div className="space-y-3">
          {scopedAppointments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              የተመዘገበ የቀጠሮ ጥያቄ የለም
            </div>
          ) : (
            scopedAppointments.map((apt) => (
              <div
                key={apt.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#22177a]">
                      {apt.trackingCode}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {apt.officeTarget}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                        apt.status === 'ጸድቋል'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : apt.status === 'ተሰርዟል'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#22177a] inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {apt.requestedDate} · {apt.timeSlot}
                  </span>
                </div>

                <div className="text-sm font-semibold text-slate-900">
                  {apt.requesterName}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({apt.phone} · {apt.woredaName})
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  የቀጠሮ ጉዳይ: {apt.reason}
                </p>

                {apt.officeNote && editingAptId !== apt.id && (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">የቢሮ ማስታወሻ: </span>
                    {apt.officeNote}
                  </div>
                )}

                {editingAptId === apt.id ? (
                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-2">
                      {(['ጸድቋል', 'ቀን ተቀይሯል', 'ተሰርዟል'] as AppointmentStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setAptStatusDraft(st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                            aptStatusDraft === st
                              ? 'bg-[#22177a] text-white border-[#22177a]'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>

                    {aptStatusDraft === 'ቀን ተቀይሯል' && (
                      <input
                        type="date"
                        value={aptDateDraft}
                        onChange={(e) => setAptDateDraft(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                    )}

                    <input
                      type="text"
                      value={aptNoteDraft}
                      onChange={(e) => setAptNoteDraft(e.target.value)}
                      placeholder="ለባለጉዳዩ የሚላክ ማስታወሻ (ቢሮ ቁጥር / ምክንያት)..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingAptId(null)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600"
                      >
                        ሰርዝ
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateAppointment(
                            apt.id,
                            aptStatusDraft,
                            aptNoteDraft.trim(),
                            aptStatusDraft === 'ቀን ተቀይሯል' ? aptDateDraft : undefined
                          );
                          setEditingAptId(null);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-[#22177a] text-white text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>ውሳኔ አስቀምጥ</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAptId(apt.id);
                        setAptStatusDraft(apt.status === 'በመጠባበቅ ላይ' ? 'ጸድቋል' : apt.status);
                        setAptDateDraft(apt.requestedDate);
                        setAptNoteDraft(apt.officeNote || '');
                      }}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#22177a] hover:text-white hover:border-[#22177a] text-slate-700 text-xs font-medium transition-colors"
                    >
                      ቀጠሮ አጽድቅ / አስተካክል
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* QR / Link Modal */}
      {isQrOpen && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold">የቅሬታ፣ ጥቆማ እና ቀጠሮ QR / ሊንክ</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsQrOpen(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-center">
              {qrDataUrl && (
                <div className="inline-block p-3 rounded-xl border border-slate-200 bg-white">
                  <img src={qrDataUrl} alt="Service Desk QR" className="w-52 h-52 mx-auto" />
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
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="px-2.5 py-1 rounded bg-[#22177a] text-white text-[11px] font-medium inline-flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copied ? 'ተቀድቷል' : 'ቅዳ'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsQrOpen(false);
                  onOpenPublicPortal(currentPublicMode);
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
