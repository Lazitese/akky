import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  QrCode,
  Search,
  XCircle,
} from 'lucide-react';
import { User } from '../../types/auth';
import { AppointmentRequest, AppointmentStatus } from '../../types/complaints';
import { PageHero } from '../ui/PageHero';
import { StatCard } from '../ui/StatCard';
import { ProsperityCardShell } from '../ui/ProsperityCardShell';
import { ServiceQrModal } from './ServiceQrModal';

interface AppointmentsDashboardProps {
  currentUser: User;
  appointments: AppointmentRequest[];
  onUpdateAppointment: (
    id: string,
    status: AppointmentStatus,
    officeNote: string,
    newDate?: string
  ) => void;
  onOpenPublicAppointmentForm: () => void;
}

const STATUS_FILTERS: (AppointmentStatus | 'ሁሉም')[] = [
  'ሁሉም',
  'በመጠባበቅ ላይ',
  'ጸድቋል',
  'ቀን ተቀይሯል',
  'ተሰርዟል',
];

export const AppointmentsDashboard: React.FC<AppointmentsDashboardProps> = ({
  currentUser,
  appointments,
  onUpdateAppointment,
  onOpenPublicAppointmentForm,
}) => {
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'ሁሉም'>('ሁሉም');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline approval / reschedule state
  const [editingAptId, setEditingAptId] = useState<string | null>(null);
  const [aptStatusDraft, setAptStatusDraft] = useState<AppointmentStatus>('ጸድቋል');
  const [aptDateDraft, setAptDateDraft] = useState('');
  const [aptNoteDraft, setAptNoteDraft] = useState('');
  const [isQrOpen, setIsQrOpen] = useState(false);

  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/public/appointment`
      : 'https://akaki-kality-pp.et/public/appointment';

  const scopedAppointments = useMemo(
    () =>
      currentUser.woredaId
        ? appointments.filter((a) => a.woredaId === currentUser.woredaId)
        : appointments,
    [appointments, currentUser.woredaId]
  );

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedAppointments.filter((apt) => {
      const matchesStatus = statusFilter === 'ሁሉም' || apt.status === statusFilter;
      const matchesQuery =
        !q ||
        apt.requesterName.toLowerCase().includes(q) ||
        apt.trackingCode.toLowerCase().includes(q) ||
        apt.officeTarget.toLowerCase().includes(q) ||
        apt.reason.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [scopedAppointments, statusFilter, searchQuery]);

  const pendingCount = scopedAppointments.filter((a) => a.status === 'በመጠባበቅ ላይ').length;
  const approvedCount = scopedAppointments.filter((a) => a.status === 'ጸድቋል').length;
  const rescheduledCount = scopedAppointments.filter((a) => a.status === 'ቀን ተቀይሯል').length;

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      <PageHero
        icon={CalendarCheck}
        meta={currentUser.woredaName ? currentUser.woredaName : 'ክ/ከተማ እና 14 ወረዳዎች'}
        title="የቅ/ጽ/ቤት ኃላፊ ቀጠሮ ማስያዣ"
        subtitle="የባለጉዳዮች ቀጠሮ ጥያቄ መቀበያ፣ የቀን ማረጋገጫ፣ ማስተካከያ እና የቀጠሮ ሁኔታ መከታተያ ዴስክ"
        actions={
          <>
            <button
              type="button"
              onClick={() => setIsQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/15"
            >
              <QrCode className="size-3.5 text-[#FACC15]" strokeWidth={1.7} />
              <span>የቀጠሮ QR / ሊንክ</span>
            </button>
            <button
              type="button"
              onClick={onOpenPublicAppointmentForm}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FACC15] px-4 py-2 text-xs font-semibold text-slate-950 transition-[transform,background-color] duration-150 hover:bg-[#FDE047] active:scale-[0.97]"
            >
              <ExternalLink className="size-3.5 text-[#1E3A8A]" strokeWidth={1.8} />
              <span>የቀጠሮ ቅጽ ክፈት</span>
            </button>
          </>
        }
      />

      {/* Dedicated Appointments KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="ጠቅላላ ቀጠሮዎች"
          value={scopedAppointments.length}
          meta="ሁሉም የቀጠሮ ጥያቄዎች"
          tone="brand"
          icon={CalendarCheck}
          sparkVariant="rise"
          index={0}
        />
        <StatCard
          label="በመጠባበቅ ላይ"
          value={pendingCount}
          meta="የአመራር ውሳኔ የሚጠብቁ"
          tone="warning"
          icon={Clock}
          sparkVariant="dip"
          index={1}
        />
        <StatCard
          label="የጸደቁ ቀጠሮዎች"
          value={approvedCount}
          meta="ቀንና ሰዓት የተረጋገጠላቸው"
          tone="sky"
          icon={CheckCircle2}
          sparkVariant="climb"
          index={2}
        />
        <StatCard
          label="ቀን የተቀየረላቸው"
          value={rescheduledCount}
          meta="ተለዋጭ ቀን የተሰጠባቸው"
          tone="brand"
          icon={CalendarClock}
          sparkVariant="steady"
          index={3}
        />
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((st) => {
            const count =
              st === 'ሁሉም'
                ? scopedAppointments.length
                : scopedAppointments.filter((a) => a.status === st).length;
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{st}</span>
                <span
                  className={`font-mono text-[10.5px] tabular-nums ${
                    active ? 'text-[#FACC15]' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            strokeWidth={1.6}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="በስም፣ ኮድ ወይም ክፍል ፈልግ..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs text-slate-800 transition-colors focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* 3-Column Appointment Request Cards */}
      {filteredAppointments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          በዚህ ማጣሪያ የተመዘገበ የቀጠሮ ጥያቄ የለም
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredAppointments.map((apt, idx) => (
            <ProsperityCardShell
              key={apt.id}
              index={idx}
              accentColor={
                apt.status === 'ጸድቋል'
                  ? '#0284C7'
                  : apt.status === 'ተሰርዟል'
                  ? '#E11D48'
                  : '#F59E0B'
              }
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-[#1E3A8A]/[0.08] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1E3A8A] tabular-nums">
                      {apt.trackingCode}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        apt.status === 'ጸድቋል'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : apt.status === 'ተሰርዟል'
                          ? 'border-rose-200 bg-rose-50 text-rose-700'
                          : apt.status === 'ቀን ተቀይሯል'
                          ? 'border-[#0284C7]/25 bg-[#0284C7]/[0.08] text-[#0369A1]'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {apt.requesterName}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    {apt.officeTarget} · {apt.woredaName}
                  </div>
                </div>

                <p className={`text-xs leading-relaxed text-slate-600 ${editingAptId === apt.id ? '' : 'line-clamp-2'}`}>
                  {apt.reason}
                </p>

                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#1E3A8A] tabular-nums">
                  <Clock className="size-3.5 text-[#0284C7]" strokeWidth={1.7} />
                  {apt.requestedDate} · {apt.timeSlot}
                </div>

                {apt.officeNote && editingAptId !== apt.id && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-700 line-clamp-2">
                    <span className="font-semibold text-slate-900">ማስታወሻ: </span>
                    {apt.officeNote}
                  </div>
                )}
              </div>

              {editingAptId === apt.id ? (
                <div className="flex flex-col gap-3 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['ጸድቋል', 'ቀን ተቀይሯል', 'ተሰርዟል'] as AppointmentStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAptStatusDraft(st)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          aptStatusDraft === st
                            ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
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
                      className="w-fit rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-[#1E3A8A] focus:outline-none"
                    />
                  )}

                  <input
                    type="text"
                    value={aptNoteDraft}
                    onChange={(e) => setAptNoteDraft(e.target.value)}
                    placeholder="ለባለጉዳዩ የሚላክ ማስታወሻ (ቢሮ ቁጥር / ምክንያት)..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-[#1E3A8A] focus:outline-none"
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingAptId(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                    >
                      <XCircle className="size-3.5" strokeWidth={1.6} />
                      <span>ሰርዝ</span>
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
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#172E6E]"
                    >
                      <CheckCircle2 className="size-3.5 text-[#FACC15]" strokeWidth={1.7} />
                      <span>አስቀምጥ</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="font-mono text-[11px] text-slate-400">{apt.phone}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAptId(apt.id);
                      setAptStatusDraft(apt.status === 'በመጠባበቅ ላይ' ? 'ጸድቋል' : apt.status);
                      setAptDateDraft(apt.requestedDate);
                      setAptNoteDraft(apt.officeNote || '');
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white"
                  >
                    ቀጠሮ አጽድቅ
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
        title="የቀጠሮ ማስያዣ QR / ሊንክ"
        publicUrl={publicUrl}
        onOpenPublicForm={onOpenPublicAppointmentForm}
      />
    </div>
  );
};
