import React, { useState } from 'react';
import {
  ArrowLeft,
  MessageSquareWarning,
  ShieldAlert,
  CalendarCheck,
  Search,
  Send,
  CheckCircle2,
  EyeOff,
} from 'lucide-react';
import { Woreda } from '../../types/dms';
import { AppointmentRequest, ServiceTicket } from '../../types/complaints';
import { APPOINTMENT_TIME_SLOTS } from '../../data/mockComplaints';

interface PublicServicePortalProps {
  woredas: Woreda[];
  tickets: ServiceTicket[];
  appointments: AppointmentRequest[];
  onSubmitTicket: (ticket: ServiceTicket) => void;
  onSubmitAppointment: (apt: AppointmentRequest) => void;
  onExit: () => void;
}

export const PublicServicePortal: React.FC<PublicServicePortalProps> = ({
  woredas,
  tickets,
  appointments,
  onSubmitTicket,
  onSubmitAppointment,
  onExit,
}) => {
  const [tab, setTab] = useState<'COMPLAINT' | 'TIP' | 'APPOINTMENT' | 'TRACK'>('COMPLAINT');

  // Shared ticket form state
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitterName, setSubmitterName] = useState('');
  const [phone, setPhone] = useState('');
  const [woredaId, setWoredaId] = useState(woredas[0]?.id || 'wor-01');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  // Appointment form state
  const [aptName, setAptName] = useState('');
  const [aptPhone, setAptPhone] = useState('');
  const [aptWoredaId, setAptWoredaId] = useState(woredas[0]?.id || 'wor-01');
  const [officeTarget, setOfficeTarget] = useState<
    'የክፍለ ከተማ ቅ/ጽ/ቤት ኃላፊ' | 'የወረዳ ቅ/ጽ/ቤት ኃላፊ'
  >('የክፍለ ከተማ ቅ/ጽ/ቤት ኃላፊ');
  const [requestedDate, setRequestedDate] = useState('2017-07-25');
  const [timeSlot, setTimeSlot] = useState(APPOINTMENT_TIME_SLOTS[0]);
  const [reason, setReason] = useState('');

  // Tracking lookup
  const [trackCode, setTrackCode] = useState('');

  const handleTicketSubmit = (e: React.FormEvent, type: 'ቅሬታ' | 'ጥቆማ') => {
    e.preventDefault();
    if (!subject.trim() || !details.trim()) return;
    const w = woredas.find((x) => x.id === woredaId) || woredas[0];
    const anon = type === 'ጥቆማ' ? isAnonymous : false;
    const code = `${type === 'ቅሬታ' ? 'CMP' : 'TIP'}-${Math.floor(1000 + Math.random() * 9000)}`;
    const ticket: ServiceTicket = {
      id: `tkt-${Date.now()}`,
      trackingCode: code,
      type,
      isAnonymous: anon,
      submitterName: anon
        ? 'ሚስጥራዊ (ስም አልተገለጸም)'
        : submitterName.trim() || 'ስም አልተገለጸም',
      phone: anon ? undefined : phone.trim() || undefined,
      woredaId: w?.id || 'wor-01',
      woredaName: w?.name || 'ወረዳ 01 ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት',
      subject: subject.trim(),
      details: details.trim(),
      submittedAt: new Date().toISOString().split('T')[0],
      status: 'አዲስ',
    };
    onSubmitTicket(ticket);
    setCreatedCode(code);
    setSubject('');
    setDetails('');
    setSubmitterName('');
    setPhone('');
  };

  const handleAptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptName.trim() || !aptPhone.trim() || !reason.trim()) return;
    const w = woredas.find((x) => x.id === aptWoredaId) || woredas[0];
    const code = `APT-${Math.floor(1000 + Math.random() * 9000)}`;
    const apt: AppointmentRequest = {
      id: `apt-${Date.now()}`,
      trackingCode: code,
      requesterName: aptName.trim(),
      phone: aptPhone.trim(),
      woredaId: w?.id || 'wor-01',
      woredaName: w?.name || 'ወረዳ 01 ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት',
      officeTarget,
      requestedDate,
      timeSlot,
      reason: reason.trim(),
      submittedAt: new Date().toISOString().split('T')[0],
      status: 'በመጠባበቅ ላይ',
    };
    onSubmitAppointment(apt);
    setCreatedCode(code);
    setAptName('');
    setAptPhone('');
    setReason('');
  };

  const cleanCode = trackCode.trim().toLowerCase();
  const matchedTicket = cleanCode
    ? tickets.find((t) => t.trackingCode.toLowerCase() === cleanCode)
    : null;
  const matchedApt = cleanCode
    ? appointments.find((a) => a.trackingCode.toLowerCase() === cleanCode)
    : null;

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
                ቅሬታ፣ ሚስጥራዊ ጥቆማ እና ቀጠሮ ማስያዣ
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
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'COMPLAINT', label: 'ቅሬታ አቅርብ', icon: MessageSquareWarning },
            { id: 'TIP', label: 'ጥቆማ ላክ (ሚስጥራዊ)', icon: ShieldAlert },
            { id: 'APPOINTMENT', label: 'ቀጠሮ አስይዝ', icon: CalendarCheck },
            { id: 'TRACK', label: 'ሁኔታ ተከታተል', icon: Search },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id as typeof tab);
                  setCreatedCode(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border ${
                  tab === item.id
                    ? 'bg-[#22177a] text-white border-[#22177a]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Success Confirmation Card */}
        {createdCode && tab !== 'TRACK' ? (
          <div className="rounded-xl bg-white border border-slate-200 p-8 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="text-base font-semibold text-slate-900">
              ጥያቄዎ በተሳካ ሁኔታ ተመዝግቧል!
            </h2>
            <p className="text-xs text-slate-600">
              ምላሽና ሁኔታ ለመከታተል ይህን ኮድ ይያዙ፦{' '}
              <span className="font-mono font-bold text-[#22177a] px-2 py-0.5 rounded bg-slate-100">
                {createdCode}
              </span>
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreatedCode(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
              >
                ሌላ አስገባ
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrackCode(createdCode);
                  setCreatedCode(null);
                  setTab('TRACK');
                }}
                className="px-4 py-2 rounded-lg bg-[#22177a] text-white text-xs font-semibold"
              >
                ሁኔታ ተከታተል
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* COMPLAINT OR ANONYMOUS TIP FORM */}
            {(tab === 'COMPLAINT' || tab === 'TIP') && (
              <form
                onSubmit={(e) => handleTicketSubmit(e, tab === 'COMPLAINT' ? 'ቅሬታ' : 'ጥቆማ')}
                className="rounded-xl bg-white border border-slate-200 p-6 space-y-4"
              >
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    {tab === 'COMPLAINT' ? 'የቅሬታ ማቅረቢያ ቅጽ' : 'የጥቆማ ማቅረቢያ ቅጽ (Anonymous)'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tab === 'COMPLAINT'
                      ? 'ቅሬታዎን በግልጽ ያቅርቡ፤ በመከታተያ ኮድዎ ምላሹን ማየት ይችላሉ።'
                      : 'ማንነትዎ ሳይገለጽ (በሚስጥር) ጥቆማዎን በቀጥታ ለአመራሩ ማድረስ ይችላሉ።'}
                  </p>
                </div>

                {tab === 'TIP' && (
                  <label className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded accent-[#22177a]"
                    />
                    <EyeOff className="w-4 h-4 text-[#22177a] shrink-0" />
                    <span className="text-xs font-medium text-slate-800">
                      ማንነቴ በሚስጥር ይያዝ (Anonymous Submission)
                    </span>
                  </label>
                )}

                {(tab === 'COMPLAINT' || !isAnonymous) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        ሙሉ ስም {tab === 'COMPLAINT' ? '*' : ''}
                      </label>
                      <input
                        type="text"
                        required={tab === 'COMPLAINT'}
                        value={submitterName}
                        onChange={(e) => setSubmitterName(e.target.value)}
                        placeholder="ሙሉ ስምዎን ያስገቡ"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        ስልክ ቁጥር {tab === 'COMPLAINT' ? '*' : '(አማራጭ)'}
                      </label>
                      <input
                        type="text"
                        required={tab === 'COMPLAINT'}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="09..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      የሚመለከተው ወረዳ *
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
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="አጭር ርዕስ..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ዝርዝር መግለጫ *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="ዝርዝር ጉዳዩን እዚህ ይጻፉ..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5 text-amber-400" />
                    <span>{tab === 'COMPLAINT' ? 'ቅሬታውን ላክ' : 'ጥቆማውን ላክ'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* APPOINTMENT BOOKING FORM */}
            {tab === 'APPOINTMENT' && (
              <form
                onSubmit={handleAptSubmit}
                className="rounded-xl bg-white border border-slate-200 p-6 space-y-4"
              >
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    የቅ/ጽ/ቤት ኃላፊ ቀጠሮ ማስያዣ ቅጽ
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    የቅ/ጽ/ቤት ኃላፊውን ለማግኘት ቀንና ሰዓት ይምረጡ፤ ሲጸድቅ በኮድዎ ማረጋገጥ ይችላሉ።
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      ሙሉ ስም *
                    </label>
                    <input
                      type="text"
                      required
                      value={aptName}
                      onChange={(e) => setAptName(e.target.value)}
                      placeholder="ሙሉ ስምዎን ያስገቡ"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      ስልክ ቁጥር *
                    </label>
                    <input
                      type="text"
                      required
                      value={aptPhone}
                      onChange={(e) => setAptPhone(e.target.value)}
                      placeholder="09..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      የሚገኙበት ቢሮ *
                    </label>
                    <select
                      value={officeTarget}
                      onChange={(e) =>
                        setOfficeTarget(
                          e.target.value as 'የክፍለ ከተማ ቅ/ጽ/ቤት ኃላፊ' | 'የወረዳ ቅ/ጽ/ቤት ኃላፊ'
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="የክፍለ ከተማ ቅ/ጽ/ቤት ኃላፊ">የክፍለ ከተማ ቅ/ጽ/ቤት ኃላፊ</option>
                      <option value="የወረዳ ቅ/ጽ/ቤት ኃላፊ">የወረዳ ቅ/ጽ/ቤት ኃላፊ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      ወረዳ *
                    </label>
                    <select
                      value={aptWoredaId}
                      onChange={(e) => setAptWoredaId(e.target.value)}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      የቀጠሮ ቀን *
                    </label>
                    <input
                      type="date"
                      required
                      value={requestedDate}
                      onChange={(e) => setRequestedDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      የሰዓት ክፍለ ጊዜ *
                    </label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      {APPOINTMENT_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    የቀጠሮው ዋና ጉዳይ *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="ኃላፊውን የሚያገኙበትን ጉዳይ በአጭሩ ይግለጹ..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <CalendarCheck className="w-3.5 h-3.5 text-amber-400" />
                    <span>ቀጠሮ አስይዝ</span>
                  </button>
                </div>
              </form>
            )}

            {/* TRACK STATUS */}
            {tab === 'TRACK' && (
              <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
                <h2 className="text-sm font-semibold text-slate-900">
                  የቅሬታ፣ ጥቆማ ወይም ቀጠሮ ሁኔታ በኮድ ይከታተሉ
                </h2>
                <input
                  type="text"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="ለምሳሌ፦ CMP-3011፣ TIP-5022 ወይም APT-7012"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />

                {matchedTicket && (
                  <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-slate-50">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#22177a]">
                        {matchedTicket.trackingCode} ({matchedTicket.type})
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium">
                        {matchedTicket.status}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900">
                      {matchedTicket.subject}
                    </div>
                    <p className="text-xs text-slate-700">{matchedTicket.details}</p>
                    {matchedTicket.responseNote ? (
                      <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                        <div className="font-semibold mb-0.5">
                          ይፋዊ ምላሽ ({matchedTicket.respondedBy} · {matchedTicket.respondedAt})
                        </div>
                        {matchedTicket.responseNote}
                      </div>
                    ) : (
                      <div className="text-xs text-amber-700">በመታየት ላይ ነው።</div>
                    )}
                  </div>
                )}

                {matchedApt && (
                  <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-slate-50">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#22177a]">
                        {matchedApt.trackingCode} · ቀጠሮ
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium">
                        {matchedApt.status}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900">
                      {matchedApt.officeTarget} — {matchedApt.requestedDate} ({matchedApt.timeSlot})
                    </div>
                    <p className="text-xs text-slate-700">{matchedApt.reason}</p>
                    {matchedApt.officeNote && (
                      <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                        {matchedApt.officeNote}
                      </div>
                    )}
                  </div>
                )}

                {cleanCode && !matchedTicket && !matchedApt && (
                  <div className="text-xs text-slate-500">
                    በዚህ ኮድ የተመዘገበ ጉዳይ አልተገኘም (ለሙከራ CMP-3011፣ TIP-5022 ወይም APT-7012 ይሞክሩ)።
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
