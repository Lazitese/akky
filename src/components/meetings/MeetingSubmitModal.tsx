import React, { useState, useMemo } from 'react';
import {
  X,
  Users,
  Lock,
  Unlock,
  Camera,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  Mic,
  Video,
  PenTool,
  AlertTriangle,
  LocateFixed,
} from 'lucide-react';
import { User } from '../../types/auth';
import {
  MeetingAgenda,
  MeetingMember,
  MeetingRecord,
  MeetingType,
  RegisteredVenue,
  calculateDistanceMeters,
} from '../../types/meetings';
import { INITIAL_FAMILY_MEMBERS, INITIAL_HIBRET_MEMBERS } from '../../data/mockMeetings';

interface MeetingSubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  meetingType: MeetingType;
  registeredVenue?: RegisteredVenue | null;
  activeAgenda?: MeetingAgenda | null;
  onOpenRegisterVenue: () => void;
  onSubmitMeeting: (record: MeetingRecord) => void;
}

const COMMON_ISSUE_TAGS = [
  'የውሃ መቆራረጥ',
  'የገበያ ማረጋጊያ አቅርቦት',
  'የመንገድ መብራት ጥገና',
  'የመልካም አስተዳደር አገልግሎት',
  'የወጣቶች ስራ ዕድል',
  'የትራፊክ መጨናነቅ',
];

export const MeetingSubmitModal: React.FC<MeetingSubmitModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  meetingType,
  registeredVenue,
  activeAgenda,
  onOpenRegisterVenue,
  onSubmitMeeting,
}) => {
  const isFamily = meetingType === 'FAMILY_MONTHLY';
  const [members, setMembers] = useState<MeetingMember[]>(() =>
    (isFamily ? INITIAL_FAMILY_MEMBERS : INITIAL_HIBRET_MEMBERS).map((m) => ({ ...m }))
  );

  // Live Camera Anti-Fraud state (Gallery disabled)
  const [livePhotoCaptured, setLivePhotoCaptured] = useState(false);
  const [photoTimestamp, setPhotoTimestamp] = useState('');

  // GPS Check State against Registered Venue
  const [gpsMode, setGpsMode] = useState<'REGISTERED_MATCH' | 'OUT_OF_ZONE' | 'BROWSER'>('REGISTERED_MATCH');
  const [browserCoords, setBrowserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);

  // Minutes & Media
  const [minutesSummary, setMinutesSummary] = useState('');
  const [selectedIssues, setSelectedIssues] = useState<string[]>(['የገበያ ማረጋጊያ አቅርቦት']);
  const [hasAudioMinutes, setHasAudioMinutes] = useState(true);
  const [hasVideoClip, setHasVideoClip] = useState(false);
  const [digitalSignature, setDigitalSignature] = useState(currentUser.name);

  // Compute live attendance & 50%+ Quorum Lock
  const attendedCount = members.filter((m) => m.attended).length;
  const totalMembers = members.length;
  const quorumPercent = Math.round((attendedCount / Math.max(1, totalMembers)) * 100);
  const quorumPassed = quorumPercent > 50;

  // Compute live GPS coordinates & distance from Registered Venue
  const gpsEvaluation = useMemo(() => {
    if (!registeredVenue) {
      return {
        submittedLat: 8.8942,
        submittedLng: 38.7785,
        distanceMeters: 0,
        gpsStatus: 'UNREGISTERED' as const,
      };
    }

    let subLat = registeredVenue.lat + 0.00014; // ~18m away
    let subLng = registeredVenue.lng + 0.0001;

    if (gpsMode === 'OUT_OF_ZONE') {
      subLat = registeredVenue.lat + 0.0115; // ~1.35km away
      subLng = registeredVenue.lng + 0.0068;
    } else if (gpsMode === 'BROWSER' && browserCoords) {
      subLat = browserCoords.lat;
      subLng = browserCoords.lng;
    }

    const distanceMeters = calculateDistanceMeters(
      registeredVenue.lat,
      registeredVenue.lng,
      subLat,
      subLng
    );

    return {
      submittedLat: Number(subLat.toFixed(6)),
      submittedLng: Number(subLng.toFixed(6)),
      distanceMeters,
      gpsStatus:
        distanceMeters <= registeredVenue.radiusMeters
          ? ('VERIFIED' as const)
          : ('OUT_OF_ZONE' as const),
    };
  }, [registeredVenue, gpsMode, browserCoords]);

  if (!isOpen) return null;

  const toggleMember = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, attended: !m.attended } : m))
    );
  };

  const toggleIssue = (tag: string) => {
    setSelectedIssues((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleCaptureLivePhoto = () => {
    const now = new Date();
    const formatted = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;
    setLivePhotoCaptured(true);
    setPhotoTimestamp(formatted);
  };

  const handleUseBrowserGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBrowserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGpsMode('BROWSER');
        setLocatingGps(false);
      },
      () => {
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const canSubmit =
    Boolean(registeredVenue) &&
    quorumPassed &&
    livePhotoCaptured &&
    minutesSummary.trim().length >= 10 &&
    digitalSignature.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !registeredVenue) return;

    const isOutOfZone = gpsEvaluation.gpsStatus === 'OUT_OF_ZONE';
    const initialStatus = isOutOfZone
      ? 'ጥሰት/ማስጠንቀቂያ'
      : isFamily
      ? 'በህብረት ግምገማ'
      : 'በወረዳ ግምገማ';

    const newRecord: MeetingRecord = {
      id: `mtg-${Date.now()}`,
      meetingType,
      periodLabel:
        activeAgenda?.periodLabel ||
        (isFamily ? 'መጋቢት 2017 (24ኛ ቀን)' : '3ኛ ሩብ ዓመት 2017 ዓ.ም'),
      meetingDate: new Date().toISOString().split('T')[0],
      woredaId: currentUser.woredaId || 'wor-04',
      woredaName: currentUser.woredaName || 'ወረዳ 04',
      hibretId: currentUser.hibretId || 'hib-04-01',
      hibretName: currentUser.hibretName || 'ህብረት 01 (ቀጠና ሀ)',
      familyId: isFamily ? currentUser.familyId || 'fam-04-01' : undefined,
      familyName: isFamily ? currentUser.familyName || 'ብልፅግና ቤተሰብ 01' : undefined,
      leaderName: currentUser.name,
      agendaTitle:
        activeAgenda?.title ||
        (isFamily
          ? 'የወርሃዊ 24ኛ ቀን የቤተሰብ ውይይት አጀንዳ'
          : 'የሩብ ዓመት የህብረት ኮንፈረንስ አጀንዳ'),
      totalMembers,
      attendedMembers: attendedCount,
      quorumPercent,
      quorumPassed,
      registeredVenueId: registeredVenue.id,
      registeredVenueName: registeredVenue.venueName,
      registeredLat: registeredVenue.lat,
      registeredLng: registeredVenue.lng,
      allowedRadiusMeters: registeredVenue.radiusMeters,
      submittedLat: gpsEvaluation.submittedLat,
      submittedLng: gpsEvaluation.submittedLng,
      distanceMeters: gpsEvaluation.distanceMeters,
      gpsStatus: gpsEvaluation.gpsStatus,
      livePhotoCaptured,
      photoTimestamp,
      hasAudioMinutes,
      hasVideoClip,
      digitalSignature: `${digitalSignature.trim()} (Verified)`,
      minutesSummary: minutesSummary.trim(),
      keyIssues: selectedIssues,
      status: initialStatus,
      approvalTrail: [
        {
          level: isFamily ? 'ቤተሰብ' : 'ህብረት',
          actorName: currentUser.name,
          action: isOutOfZone
            ? `ሪፖርት ተላከ — GPS ጥሰት (${gpsEvaluation.distanceMeters}m ከተመዘገበው ቦታ ውጭ)`
            : `ሪፖርት ተላከ (GPS ${gpsEvaluation.distanceMeters}m ✓)`,
          timestamp: photoTimestamp,
        },
      ],
      reviewComment: isOutOfZone
        ? `ማስጠንቀቂያ፡ ስብሰባው ከተመዘገበው ቦታ (${registeredVenue.venueName}) ${gpsEvaluation.distanceMeters} ሜትር ርቀት ላይ ተልኳል።`
        : undefined,
    };

    onSubmitMeeting(newRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-fadeIn">
        {/* Header */}
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Users className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">
                {isFamily
                  ? 'የቤተሰብ ወርሃዊ ስብሰባ ማካሄጃና ሪፖርት መላኪያ'
                  : 'የህብረት ሩብ ዓመት ኮንፈረንስ ሪፖርት መላኪያ'}
              </h3>
              <p className="text-[11px] text-blue-100/80">
                50%+ ምልዓተ-ጉባኤ ቁልፍ • ቀጥታ ካሜራ • የተመዘገበ GPS ማረጋገጫ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            aria-label="ዝጋ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto flex-1">
          {/* Prerequisite Check: Registered Venue */}
          {!registeredVenue ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-900">
                  <div className="font-black">ቋሚ የስብሰባ ቦታ (GPS) አልተመዘገበም!</div>
                  <p className="text-rose-700 mt-0.5">
                    ስብሰባ ከማካሄድዎ በፊት መጀመሪያ የቤተሰብዎን/የህብረትዎን ቋሚ የመሰብሰቢያ GPS ቦታ መመዝገብ ግዴታ ነው።
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRegisterVenue();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold shrink-0 hover:bg-rose-700"
              >
                ቦታ አሁን መዝግብ
              </button>
            </div>
          ) : (
            /* Step 1: GPS Comparison against Registered Venue */
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#22177a]" />
                  <span className="text-xs font-black text-slate-900">
                    1. የGPS ቦታ ማረጋገጫ (ከተመዘገበው ቦታ ጋር ማነጻጸሪያ)
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    gpsEvaluation.gpsStatus === 'VERIFIED'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {gpsEvaluation.gpsStatus === 'VERIFIED' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>ቦታው ተረጋግጧል ({gpsEvaluation.distanceMeters}m)</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>ከተመዘገበው ቦታ ውጭ ({gpsEvaluation.distanceMeters}m)</span>
                    </>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <div className="text-slate-400 font-bold">የተመዘገበው ቋሚ ቦታ</div>
                  <div className="font-bold text-slate-800 mt-0.5">{registeredVenue.venueName}</div>
                  <div className="font-mono text-[10px] text-slate-500 mt-0.5">
                    {registeredVenue.lat}, {registeredVenue.lng} (≤{registeredVenue.radiusMeters}m)
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                  <div className="text-slate-400 font-bold">የአሁኑ የስብሰባ GPS</div>
                  <div className="font-mono text-[11px] font-bold text-slate-800 mt-0.5">
                    {gpsEvaluation.submittedLat}, {gpsEvaluation.submittedLng}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    ልዩነት፦ <strong>{gpsEvaluation.distanceMeters} ሜትር</strong>
                  </div>
                </div>
              </div>

              {/* Demo / Live GPS Controls */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setGpsMode('REGISTERED_MATCH')}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border transition-colors ${
                    gpsMode === 'REGISTERED_MATCH'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  ✓ በተመዘገበው ቦታ ላይ (Demo)
                </button>
                <button
                  type="button"
                  onClick={() => setGpsMode('OUT_OF_ZONE')}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border transition-colors ${
                    gpsMode === 'OUT_OF_ZONE'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-rose-400'
                  }`}
                >
                  ⚠ ከቦታው ውጭ ሙከራ (Fraud Demo)
                </button>
                <button
                  type="button"
                  onClick={handleUseBrowserGps}
                  disabled={locatingGps}
                  className="px-2.5 py-1 rounded-lg text-[10.5px] font-bold border border-slate-200 bg-white text-[#22177a] hover:border-[#22177a] inline-flex items-center gap-1"
                >
                  <LocateFixed className={`w-3 h-3 ${locatingGps ? 'animate-spin' : ''}`} />
                  <span>እውነተኛ GPS</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Member Attendance & 50%+ Quorum Lock */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                {quorumPassed ? (
                  <Unlock className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Lock className="w-4 h-4 text-rose-600" />
                )}
                2. የአባላት አቴንዳንስ እና 50%+ ምልዓተ-ጉባኤ ቁልፍ
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border ${
                  quorumPassed
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {attendedCount}/{totalMembers} ({quorumPercent}%) —{' '}
                {quorumPassed ? 'ምልዓተ-ጉባኤ ሞልቷል ✓' : 'ተቆልፏል (<50%)'}
              </span>
            </div>

            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                style={{ width: `${quorumPercent}%` }}
                className={`h-full rounded-full transition-colors duration-300 ${
                  quorumPassed
                    ? 'bg-emerald-600'
                    : 'bg-rose-600'
                }`}
              />
            </div>

            {!quorumPassed && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-700">
                🔒 ከተመዘገቡት አባላት ከግማሽ በላይ (50%+) ካልተገኙ የሪፖርት መላኪያው ዝግ (Locked) ይሆናል።
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleMember(m.id)}
                  className={`p-2 rounded-xl border text-left flex items-center justify-between text-xs transition-colors ${
                    m.attended
                      ? 'bg-emerald-50/70 border-emerald-300 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="font-bold text-[11.5px]">{m.name}</div>
                    <div className="text-[10px] text-slate-400">{m.roleLabel}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      m.attended
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {m.attended ? 'ተገኝቷል' : 'ቀርቷል'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Live Camera Only (No Gallery Upload) */}
          <div className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-[#22177a]" />
                3. የቀጥታ ካሜራ የጋራ ፎቶ (Live Camera Only)
              </div>
              <p className="text-[11px] text-slate-500">
                ከስልክ ጋለሪ የቆየ ፎቶ መጫን ተከልክሏል። በስብሰባው ላይ በቀጥታ ካሜራ ያንሱ።
              </p>
              {livePhotoCaptured && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  የቀጥታ ፎቶ ተነስቷል • {photoTimestamp}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleCaptureLivePhoto}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 inline-flex items-center gap-1.5 transition-colors ${
                livePhotoCaptured
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                  : 'bg-[#22177a] text-white hover:bg-[#1a1163] shadow-sm'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>{livePhotoCaptured ? 'ፎቶ እንደገና አንሳ' : 'በቀጥታ ካሜራ አንሳ'}</span>
            </button>
          </div>

          {/* Step 4: Minutes, Key Public Issues, Media & Signature */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-black text-slate-800 mb-1">
                4. የውይይቱ ቃለ-ጉባኤ እና ዋና ዋና ነጥቦች ማጠቃለያ *
              </label>
              <textarea
                required
                rows={3}
                value={minutesSummary}
                onChange={(e) => setMinutesSummary(e.target.value)}
                placeholder="በስብሰባው የተነሱ ዋና ዋና የህዝብ አስተያየቶችንና የተደረሱ ስምምነቶችን ይጻፉ..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
              />
            </div>

            <div>
              <span className="block text-[11px] font-bold text-slate-600 mb-1.5">
                የተነሱ ዋና ዋና የህዝብ አጀንዳዎች (ለክ/ከተማ ማጠቃለያ)፦
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_ISSUE_TAGS.map((tag) => {
                  const active = selectedIssues.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleIssue(tag)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                        active
                          ? 'bg-[#22177a] text-white border-[#22177a]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHasAudioMinutes((v) => !v)}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    hasAudioMinutes
                      ? 'bg-blue-50 border-blue-300 text-[#22177a]'
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>የድምጽ ቃለ-ጉባኤ {hasAudioMinutes ? '✓' : ''}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHasVideoClip((v) => !v)}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    hasVideoClip
                      ? 'bg-blue-50 border-blue-300 text-[#22177a]'
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>አጭር ቪዲዮ {hasVideoClip ? '✓' : ''}</span>
                </button>
              </div>

              <div className="relative">
                <PenTool className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={digitalSignature}
                  onChange={(e) => setDigitalSignature(e.target.value)}
                  placeholder="የአስተባባሪ ዲጂታል ፊርማ"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:outline-none focus:border-[#22177a]"
                />
              </div>
            </div>
          </div>

          {/* Footer Submit */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <span className="text-[11px] text-slate-500">
              {!quorumPassed
                ? '🔒 ምልዓተ-ጉባኤ (50%+) ሳይሞላ መላክ አይቻልም'
                : !livePhotoCaptured
                ? '📷 እባክዎ የቀጥታ ካሜራ ፎቶ ያንሱ'
                : '✓ ለመላክ ዝግጁ ነው'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                ተመለስ
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className={`px-5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  canSubmit
                    ? 'bg-[#22177a] hover:bg-[#1a1163] text-white shadow-sm hover:shadow-md'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>ሪፖርት አስገባ</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
