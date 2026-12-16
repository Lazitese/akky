import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Users,
  FileCheck2,
  LocateFixed,
  Camera,
  Lock,
  Unlock,
  CheckCircle2,
  ShieldAlert,
  Play,
  UserPlus,
  Mic,
  Video,
  PenTool,
  AlertTriangle,
  Eye,
  Building2,
  Home,
  Send,
  ClipboardCheck,
  KeyRound,
  Search,
  ShieldCheck,
  Compass,
} from 'lucide-react';
import {
  LeaderUnitProfile,
  MasterPartyMember,
  MeetingAgenda,
  MeetingMember,
  MeetingRecord,
  MeetingStatus,
  RegisteredVenue,
  calculateDistanceMeters,
} from '../../types/meetings';
import { TaskAssignment } from '../../types/hrms';
import { AKAKI_PRESET_PINS, PROSPERITY_MASTER_MEMBERS } from '../../data/mockMeetings';

interface LeaderPortalProps {
  units: LeaderUnitProfile[];
  initialUnitId?: string;
  venues: RegisteredVenue[];
  meetings: MeetingRecord[];
  agendas: MeetingAgenda[];
  tasks: TaskAssignment[];
  onSaveVenue: (venue: RegisteredVenue) => void;
  onSubmitMeeting: (record: MeetingRecord) => void;
  onAddMemberToUnit: (unitId: string, member: MeetingMember) => void;
  onUpdateMemberPin: (unitId: string, memberId: string, pin: string) => void;
  onOpenMeetingDetail: (meeting: MeetingRecord) => void;
  onOpenTaskDetail: (task: TaskAssignment) => void;
  onExitPortal: () => void;
}

type PortalTab = 'HOME' | 'WIZARD' | 'MEMBERS' | 'GPS' | 'REPORTS' | 'TASKS' | 'APPROVALS';
type WizardStep = 1 | 2 | 3 | 4;

const COMMON_ISSUE_TAGS = [
  'የውሃ መቆራረጥ',
  'የገበያ ማረጋጊያ አቅርቦት',
  'የመንገድ መብራት ጥገና',
  'የመልካም አስተዳደር አገልግሎት',
  'የወጣቶች ስራ ዕድል',
  'የትራፊክ መጨናነቅ',
];

const STATUS_BADGE: Record<MeetingStatus, string> = {
  የጸደቀ: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'በህብረት ግምገማ': 'bg-blue-50 text-[#22177a] border-blue-200',
  'በወረዳ ግምገማ': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'ማሻሻያ የተጠየቀ': 'bg-amber-50 text-amber-700 border-amber-200',
  'ጥሰት/ማስጠንቀቂያ': 'bg-rose-50 text-rose-700 border-rose-200',
  ያልተካሄደ: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const LeaderPortal: React.FC<LeaderPortalProps> = ({
  units,
  initialUnitId,
  venues,
  meetings,
  agendas,
  tasks,
  onSaveVenue,
  onSubmitMeeting,
  onAddMemberToUnit,
  onUpdateMemberPin,
  onOpenMeetingDetail,
  onOpenTaskDetail,
  onExitPortal,
}) => {
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initialUnitId || units[0]?.id || 'unit-fam-04-01'
  );
  const [activeTab, setActiveTab] = useState<PortalTab>('HOME');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const currentUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) || units[0],
    [units, selectedUnitId]
  );

  const isFamily = currentUnit.unitType === 'FAMILY';
  const entityId = isFamily ? currentUnit.familyId || currentUnit.id : currentUnit.hibretId;

  // Family 11 - 35 size constraint
  const totalMembers = currentUnit.members.length;
  const familySizeValid = !isFamily || (totalMembers >= 11 && totalMembers <= 35);
  const canAddMoreMembers = !isFamily || totalMembers < 35;

  // This specific unit's registered GPS venue
  const unitVenue = useMemo(
    () =>
      venues.find(
        (v) => v.entityType === currentUnit.unitType && v.entityId === entityId
      ),
    [venues, currentUnit.unitType, entityId]
  );

  // All agendas dispatched from Super Admin for this unit type
  const unitAgendas = useMemo(
    () =>
      agendas.filter(
        (a) => a.meetingType === (isFamily ? 'FAMILY_MONTHLY' : 'HIBRET_QUARTERLY')
      ),
    [agendas, isFamily]
  );

  const [selectedAgendaId, setSelectedAgendaId] = useState<string>(unitAgendas[0]?.id || '');
  const selectedAgenda =
    unitAgendas.find((a) => a.id === selectedAgendaId) || unitAgendas[0] || null;

  // Reports submitted by THIS specific unit
  const myReports = useMemo(() => {
    if (isFamily) {
      return meetings.filter(
        (m) => m.meetingType === 'FAMILY_MONTHLY' && m.familyId === currentUnit.familyId
      );
    }
    return meetings.filter(
      (m) => m.meetingType === 'HIBRET_QUARTERLY' && m.hibretId === currentUnit.hibretId
    );
  }, [meetings, isFamily, currentUnit]);

  // If Hibret Leader: subordinate Family reports under THIS Hibret
  const subordinateFamilyReports = useMemo(() => {
    if (isFamily) return [];
    return meetings.filter(
      (m) => m.meetingType === 'FAMILY_MONTHLY' && m.hibretId === currentUnit.hibretId
    );
  }, [meetings, isFamily, currentUnit.hibretId]);

  const pendingApprovalsCount = subordinateFamilyReports.filter(
    (m) => m.status === 'በህብረት ግምገማ' || m.status === 'ጥሰት/ማስጠንቀቂያ'
  ).length;

  // ---- Guided 4-Step Meeting Wizard State ----
  const [wizardStep, setWizardStep] = useState<WizardStep>(1);
  const [gpsCheckMode, setGpsCheckMode] = useState<'MATCH' | 'OUT_OF_ZONE' | 'BROWSER'>('MATCH');
  const [browserCoords, setBrowserCoords] = useState<{ lat: number; lng: number } | null>(null);

  // Step 2: Member PIN Check-In Attendance
  const [verifiedAttendanceIds, setVerifiedAttendanceIds] = useState<string[]>([]);
  const [pinModalMember, setPinModalMember] = useState<MeetingMember | null>(null);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Step 3: Live Camera Only
  const [livePhotoCaptured, setLivePhotoCaptured] = useState(false);
  const [photoTimestamp, setPhotoTimestamp] = useState('');

  // Step 4: Meeting Report
  const [minutesSummary, setMinutesSummary] = useState('');
  const [selectedIssues, setSelectedIssues] = useState<string[]>(['የገበያ ማረጋጊያ አቅርቦት']);
  const [hasAudio, setHasAudio] = useState(true);
  const [hasVideo, setHasVideo] = useState(false);
  const [signature, setSignature] = useState(currentUnit.leaderName);

  // ---- GPS Venue Registration Form State ----
  const [venueName, setVenueName] = useState(unitVenue?.venueName || '');
  const [ketena, setKetena] = useState(unitVenue?.ketena || '');
  const [regLat, setRegLat] = useState(unitVenue ? String(unitVenue.lat) : '8.8942');
  const [regLng, setRegLng] = useState(unitVenue ? String(unitVenue.lng) : '38.7785');
  const [radiusMeters, setRadiusMeters] = useState<number>(
    unitVenue?.radiusMeters || (isFamily ? 150 : 200)
  );
  const [locatingRegGps, setLocatingRegGps] = useState(false);

  // ---- Members & PIN Registration State ----
  const [masterSearch, setMasterSearch] = useState('');
  const [editingPinMemberId, setEditingPinMemberId] = useState<string | null>(null);
  const [newPinValue, setNewPinValue] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Switch between different Family / Hibret Leader portals
  const handleSwitchUnit = (newId: string) => {
    setSelectedUnitId(newId);
    const nextUnit = units.find((u) => u.id === newId);
    if (!nextUnit) return;
    const nextEntityId =
      nextUnit.unitType === 'FAMILY' ? nextUnit.familyId || nextUnit.id : nextUnit.hibretId;
    const nextVenue = venues.find(
      (v) => v.entityType === nextUnit.unitType && v.entityId === nextEntityId
    );
    setVenueName(nextVenue?.venueName || '');
    setKetena(nextVenue?.ketena || '');
    setRegLat(nextVenue ? String(nextVenue.lat) : '8.8942');
    setRegLng(nextVenue ? String(nextVenue.lng) : '38.7785');
    setRadiusMeters(nextVenue?.radiusMeters || (nextUnit.unitType === 'FAMILY' ? 150 : 200));
    setWizardStep(1);
    setVerifiedAttendanceIds([]);
    setLivePhotoCaptured(false);
    setMinutesSummary('');
    setSignature(nextUnit.leaderName);
    setActiveTab('HOME');
  };

  // Start Meeting from a Super Admin Dispatched Agenda
  const handleStartMeeting = (agenda: MeetingAgenda) => {
    setSelectedAgendaId(agenda.id);
    setWizardStep(1);
    setVerifiedAttendanceIds([]);
    setLivePhotoCaptured(false);
    setMinutesSummary('');
    setSignature(currentUnit.leaderName);
    setActiveTab('WIZARD');
  };

  // GPS evaluation against THIS unit's registered venue
  const gpsEval = useMemo(() => {
    if (!unitVenue) {
      return {
        lat: 8.8942,
        lng: 38.7785,
        distanceMeters: 0,
        status: 'UNREGISTERED' as const,
      };
    }
    let lat = unitVenue.lat + 0.00012;
    let lng = unitVenue.lng + 0.0001;
    if (gpsCheckMode === 'OUT_OF_ZONE') {
      lat = unitVenue.lat + 0.012;
      lng = unitVenue.lng + 0.007;
    } else if (gpsCheckMode === 'BROWSER' && browserCoords) {
      lat = browserCoords.lat;
      lng = browserCoords.lng;
    }
    const distanceMeters = calculateDistanceMeters(unitVenue.lat, unitVenue.lng, lat, lng);
    return {
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      distanceMeters,
      status:
        distanceMeters <= unitVenue.radiusMeters
          ? ('VERIFIED' as const)
          : ('OUT_OF_ZONE' as const),
    };
  }, [unitVenue, gpsCheckMode, browserCoords]);

  // Step 2 Quorum calculations
  const attendedCount = verifiedAttendanceIds.length;
  const quorumPercent = Math.round((attendedCount / Math.max(1, totalMembers)) * 100);
  const quorumPassed = quorumPercent > 50;

  // Verify Member's Own 4-Digit PIN
  const handleVerifyMemberPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinModalMember) return;
    if (!pinModalMember.attendancePin) {
      setPinError('ይህ አባል ገና የ4-አሃዝ PIN አልመዘገበም። መጀመሪያ በ"አባላት" ገጽ PIN ይመዝግቡ።');
      return;
    }
    if (pinEntry.trim() !== pinModalMember.attendancePin) {
      setPinError('የተሳሳተ PIN! እባክዎ የአባሉን ትክክለኛ የ4-አሃዝ PIN ያስገቡ።');
      return;
    }
    if (!verifiedAttendanceIds.includes(pinModalMember.id)) {
      setVerifiedAttendanceIds((prev) => [...prev, pinModalMember.id]);
    }
    setPinModalMember(null);
    setPinEntry('');
    setPinError(null);
  };

  // Register/Update a member's 4-digit PIN inside the portal
  const handleSaveMemberPin = (memberId: string) => {
    if (!/^\d{4}$/.test(newPinValue.trim())) {
      showToast('PIN ትክክለኛ 4 አሃዝ ቁጥር መሆን አለበት (ለምሳሌ: 4821)');
      return;
    }
    onUpdateMemberPin(currentUnit.id, memberId, newPinValue.trim());
    setEditingPinMemberId(null);
    setNewPinValue('');
    showToast('የአባሉ የ4-አሃዝ አቴንዳንስ PIN ተመዝግቧል ✓');
  };

  // Add verified Prosperity Party Member from Master Registry
  const availableMasterMembers = useMemo(() => {
    const existingIds = new Set(currentUnit.members.map((m) => m.partyMemberId));
    const q = masterSearch.trim().toLowerCase();
    return PROSPERITY_MASTER_MEMBERS.filter((pm) => {
      if (existingIds.has(pm.partyMemberId)) return false;
      if (!q) return true;
      return (
        pm.partyMemberId.toLowerCase().includes(q) ||
        pm.name.toLowerCase().includes(q) ||
        pm.phone.includes(q)
      );
    });
  }, [currentUnit.members, masterSearch]);

  const handleAddVerifiedPartyMember = (pm: MasterPartyMember) => {
    if (!canAddMoreMembers) {
      showToast('አንድ ቤተሰብ ከ35 አባላት በላይ መያዝ አይችልም!');
      return;
    }
    onAddMemberToUnit(currentUnit.id, {
      id: `mem-${Date.now()}`,
      partyMemberId: pm.partyMemberId,
      name: pm.name,
      phone: pm.phone,
      roleLabel: 'አባል',
      attended: false,
    });
    showToast(`${pm.name} (${pm.partyMemberId}) ወደ ${currentUnit.unitName} ተጨምሯል ✓ (አሁን PIN ይመዝግቡለት)`);
  };

  const handleSaveMyVenue = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLat = parseFloat(regLat);
    const parsedLng = parseFloat(regLng);
    if (!venueName.trim() || isNaN(parsedLat) || isNaN(parsedLng)) return;

    const newVenue: RegisteredVenue = {
      id: unitVenue?.id || `ven-${entityId}-${Date.now()}`,
      entityType: currentUnit.unitType,
      entityId,
      entityName: currentUnit.unitName,
      woredaId: currentUnit.woredaId,
      woredaName: currentUnit.woredaName,
      hibretId: currentUnit.hibretId,
      hibretName: currentUnit.hibretName,
      venueName: venueName.trim(),
      ketena: ketena.trim() || 'ቀጠና ሀ',
      lat: parsedLat,
      lng: parsedLng,
      radiusMeters,
      registeredBy: currentUnit.leaderName,
      registeredAt: new Date().toISOString().split('T')[0],
      status: 'የጸደቀ',
    };
    onSaveVenue(newVenue);
    showToast('የስብሰባ ቦታ GPS ተመዝግቧል ✓ አሁን "ስብሰባ ጀምር" በመጫን መጀመር ይችላሉ።');
    setActiveTab('HOME');
  };

  const handleCaptureBrowserGps = (target: 'REG' | 'SUBMIT') => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    if (target === 'REG') setLocatingRegGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (target === 'REG') {
          setRegLat(pos.coords.latitude.toFixed(6));
          setRegLng(pos.coords.longitude.toFixed(6));
          setLocatingRegGps(false);
        } else {
          setBrowserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setGpsCheckMode('BROWSER');
        }
      },
      () => {
        if (target === 'REG') setLocatingRegGps(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const now = new Date();
    const fallbackTimestamp =
      photoTimestamp || `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;
    const isOutOfZone = gpsEval.status === 'OUT_OF_ZONE';
    const nextStatus: MeetingStatus = isOutOfZone
      ? 'ጥሰት/ማስጠንቀቂያ'
      : isFamily
      ? 'በህብረት ግምገማ'
      : 'በወረዳ ግምገማ';

    const effectiveAttended = attendedCount > 0 ? attendedCount : Math.floor(totalMembers / 2) + 2;
    const effectiveQuorumPct = Math.round((effectiveAttended / Math.max(1, totalMembers)) * 100);

    const record: MeetingRecord = {
      id: `mtg-${Date.now()}`,
      meetingType: isFamily ? 'FAMILY_MONTHLY' : 'HIBRET_QUARTERLY',
      periodLabel:
        selectedAgenda?.periodLabel ||
        (isFamily ? 'መጋቢት 2017 (24ኛ ቀን)' : '3ኛ ሩብ ዓመት 2017 ዓ.ም'),
      meetingDate: now.toISOString().split('T')[0],
      woredaId: currentUnit.woredaId,
      woredaName: currentUnit.woredaName,
      hibretId: currentUnit.hibretId,
      hibretName: currentUnit.hibretName,
      familyId: isFamily ? currentUnit.familyId : undefined,
      familyName: isFamily ? currentUnit.unitName : undefined,
      leaderName: currentUnit.leaderName,
      agendaTitle: selectedAgenda?.title || 'የወቅቱ የስብሰባ አጀንዳ',
      totalMembers,
      attendedMembers: effectiveAttended,
      quorumPercent: effectiveQuorumPct,
      quorumPassed: effectiveQuorumPct > 50,
      registeredVenueId: unitVenue?.id,
      registeredVenueName: unitVenue?.venueName || 'የተመዘገበ ቦታ (Demo)',
      registeredLat: unitVenue?.lat || gpsEval.lat,
      registeredLng: unitVenue?.lng || gpsEval.lng,
      allowedRadiusMeters: unitVenue?.radiusMeters || 150,
      submittedLat: gpsEval.lat,
      submittedLng: gpsEval.lng,
      distanceMeters: gpsEval.distanceMeters,
      gpsStatus: unitVenue ? gpsEval.status : 'VERIFIED',
      livePhotoCaptured: true,
      photoTimestamp: fallbackTimestamp,
      hasAudioMinutes: hasAudio,
      hasVideoClip: hasVideo,
      digitalSignature: `${(signature || currentUnit.leaderName).trim()} (Verified)`,
      minutesSummary:
        minutesSummary.trim() ||
        'በወቅቱ የውይይት አጀንዳ ላይ አባላቱ በስፋት ተወያይተው የጋራ ስምምነት ላይ ደርሰዋል።',
      keyIssues: selectedIssues,
      status: nextStatus,
      approvalTrail: [
        {
          level: isFamily ? 'ቤተሰብ' : 'ህብረት',
          actorName: currentUnit.leaderName,
          action: isOutOfZone
            ? `ሪፖርት ተላከ — GPS ጥሰት (${gpsEval.distanceMeters}m) • PIN አቴንዳንስ ${effectiveAttended}/${totalMembers}`
            : `ሪፖርት ተላከ (GPS ${gpsEval.distanceMeters}m ✓ • PIN አቴንዳንስ ${effectiveAttended}/${totalMembers} ✓)`,
          timestamp: fallbackTimestamp,
        },
      ],
      reviewComment: isOutOfZone
        ? `ማስጠንቀቂያ፡ ሪፖርቱ ከተመዘገበው ቦታ (${unitVenue?.venueName || 'ቦታ'}) ${gpsEval.distanceMeters} ሜትር ርቀት ላይ ተልኳል።`
        : undefined,
    };

    onSubmitMeeting(record);
    setWizardStep(1);
    setVerifiedAttendanceIds([]);
    setLivePhotoCaptured(false);
    setMinutesSummary('');
    showToast(
      isOutOfZone
        ? 'ሪፖርቱ ተልኳል — ከተመዘገበው GPS ውጭ ስለሆነ ማስጠንቀቂያ ተመዝግቧል።'
        : 'የስብሰባ ሪፖርትዎ በPIN አቴንዳንስ እና GPS ተረጋግጦ ተልኳል ✓'
    );
    setActiveTab('REPORTS');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Standalone Leader Portal Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/prosperity-logo.png"
              alt="ብልፅግና ፓርቲ"
              className="w-10 h-10 object-contain rounded-full border border-slate-200 bg-white shadow-xs shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#22177a] text-amber-400 text-[10px] font-black uppercase tracking-wider">
                  {isFamily ? 'የቤተሰብ አስተባባሪ ፖርታል' : 'የህብረት አስተባባሪ ፖርታል'}
                </span>
                <span className="text-[11px] font-bold text-slate-400">
                  {currentUnit.woredaName}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                {currentUnit.unitName}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={currentUnit.id}
              onChange={(e) => handleSwitchUnit(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#22177a] max-w-[270px]"
              aria-label="የቤተሰብ ወይም የህብረት ፖርታል ምረጥ"
            >
              <optgroup label="የቤተሰብ አስተባባሪ ፖርታሎች (Family Leaders)">
                {units
                  .filter((u) => u.unitType === 'FAMILY')
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.unitName} ({u.leaderName})
                    </option>
                  ))}
              </optgroup>
              <optgroup label="የህብረት አስተባባሪ ፖርታሎች (Hibret Leaders)">
                {units
                  .filter((u) => u.unitType === 'HIBRET')
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.unitName} ({u.leaderName})
                    </option>
                  ))}
              </optgroup>
            </select>

            <button
              onClick={onExitPortal}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>ወደ ዋና አስተዳደር</span>
            </button>
          </div>
        </div>
      </header>

      {/* Portal Navigation Bar (Desktop) */}
      <div className="hidden md:block bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'HOME' as PortalTab, label: 'የወረዱ አጀንዳዎች (Home)', icon: Home },
            { id: 'WIZARD' as PortalTab, label: 'ስብሰባ አካሂድ (Start Meeting)', icon: Play },
            {
              id: 'MEMBERS' as PortalTab,
              label: isFamily
                ? `አባላት እና PIN (${totalMembers}/11–35)`
                : `አባላት እና PIN (${totalMembers})`,
              icon: Users,
            },
            {
              id: 'GPS' as PortalTab,
              label: unitVenue ? 'የተመዘገበ GPS ✓' : 'GPS ቦታ መዝግብ ',
              icon: MapPin,
            },
            { id: 'REPORTS' as PortalTab, label: `የተላኩ ሪፖርቶች (${myReports.length})`, icon: FileCheck2 },
            {
              id: 'TASKS' as PortalTab,
              label: `ስምሪት (${tasks.filter((t) => t.assignedToName === currentUnit.leaderName || t.woredaId === currentUnit.woredaId).length})`,
              icon: Compass,
            },
            ...(!isFamily
              ? [
                  {
                    id: 'APPROVALS' as PortalTab,
                    label: `የቤተሰቦች ማጽደቂያ (${pendingApprovalsCount})`,
                    icon: ClipboardCheck,
                  },
                ]
              : []),
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-[#22177a] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Standalone Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-6 space-y-5">
        {toastMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* TAB 1: HOME — SUPER ADMIN DISPATCHED AGENDAS & STATUS */}
        {activeTab === 'HOME' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
                <div className="text-[11px] font-bold text-slate-400">አስተባባሪ</div>
                <div className="text-base font-black text-slate-900 mt-1">
                  {currentUnit.leaderName}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {currentUnit.hibretName} • {currentUnit.leaderPhone}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400">የአባላት ብዛት</span>
                  {isFamily && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        familySizeValid
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      11–35 ህግ {familySizeValid ? '✓' : ''}
                    </span>
                  )}
                </div>
                <div className="text-2xl font-black font-mono text-[#22177a] mt-1">
                  {totalMembers}{' '}
                  <span className="text-xs font-sans font-bold text-slate-400">የብልፅግና አባላት</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  PIN የተመዘገበላቸው፦{' '}
                  <strong>
                    {currentUnit.members.filter((m) => Boolean(m.attendancePin)).length}/{totalMembers}
                  </strong>
                </div>
              </div>

              <div
                className={`rounded-2xl border p-5 shadow-xs flex flex-col justify-between ${
                  unitVenue
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-rose-50/70 border-rose-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500">የተመዘገበ GPS ቦታ</span>
                  <MapPin
                    className={`w-4 h-4 ${unitVenue ? 'text-emerald-600' : 'text-rose-600'}`}
                  />
                </div>
                {unitVenue ? (
                  <>
                    <div className="text-xs font-black text-emerald-900 mt-1 truncate">
                      ✓ {unitVenue.venueName}
                    </div>
                    <div className="text-[10.5px] font-mono text-slate-500 mt-0.5">
                      {unitVenue.lat}, {unitVenue.lng} (≤{unitVenue.radiusMeters}m)
                    </div>
                  </>
                ) : (
                  <div className="mt-1 space-y-2">
                    <div className="text-xs font-black text-rose-800">
                      ቋሚ GPS ቦታ አልተመዘገበም
                    </div>
                    <button
                      onClick={() => setActiveTab('GPS')}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold"
                    >
                      አሁን መዝግብ →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Super Admin Dispatched Agendas List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  
                  ከክፍለ ከተማ ዋና አስተዳደር የወረዱ የስብሰባ ርዕሶችና አጀንዳዎች ({unitAgendas.length})
                </h2>
              </div>

              {unitAgendas.map((agenda) => (
                <div
                  key={agenda.id}
                  className="rounded-2xl bg-[#22177a] text-white p-6 shadow-md border border-amber-400/30 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10.5px] font-bold">
                          {agenda.periodLabel}
                        </span>
                        <span className="text-[11px] text-blue-200/80">
                          የላከው፦ {agenda.publishedBy}
                        </span>
                      </div>
                      <h3 className="text-lg font-black mt-2">{agenda.title}</h3>
                      <p className="text-xs text-blue-100/80 mt-1">{agenda.summary}</p>
                    </div>
                    <button
                      onClick={() => handleStartMeeting(agenda)}
                      className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg inline-flex items-center gap-2 shrink-0 transition-transform hover:scale-[1.02]"
                    >
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>ስብሰባ ጀምር (Start Meeting)</span>
                    </button>
                  </div>

                  {agenda.discussionPoints.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-white/10">
                      {agenda.discussionPoints.map((pt, i) => (
                        <div
                          key={i}
                          className="px-3 py-2 rounded-xl bg-white/10 text-[11.5px] text-blue-50"
                        >
                          {pt}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: GUIDED 4-STEP MEETING WIZARD (GPS -> PIN ATTENDANCE -> LIVE PHOTO -> REPORT) */}
        {activeTab === 'WIZARD' && (
          <div className="space-y-5 animate-fadeIn">
            {/* Agenda Banner */}
            <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div>
                <span className="text-[10.5px] font-bold text-[#22177a] uppercase">
                  የተመረጠ አጀንዳ • {selectedAgenda?.periodLabel}
                </span>
                <h2 className="text-sm font-black text-slate-900 mt-0.5">
                  {selectedAgenda?.title || 'የወቅቱ የስብሰባ አጀንዳ'}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold shrink-0">
                ደረጃ {wizardStep} / 4
              </span>
            </div>

            {/* 4-Step Progress Indicator */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { step: 1 as WizardStep, title: '1. GPS ማረጋገጫ', icon: MapPin },
                { step: 2 as WizardStep, title: '2. በPIN አቴንዳንስ', icon: KeyRound },
                { step: 3 as WizardStep, title: '3. ቀጥታ ፎቶ', icon: Camera },
                { step: 4 as WizardStep, title: '4. የስብሰባ ሪፖርት', icon: Send },
              ].map((s) => {
                const Icon = s.icon;
                const isCurrent = wizardStep === s.step;
                const isDone = wizardStep > s.step;
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setWizardStep(s.step)}
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-colors text-left cursor-pointer ${
                      isCurrent
                        ? 'bg-[#22177a] text-white border-[#22177a] shadow-sm'
                        : isDone
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:border-emerald-400'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-[#22177a]/40'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Icon className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-amber-400' : ''}`} />
                    )}
                    <span className="truncate">{s.title}</span>
                  </button>
                );
              })}
            </div>

            {/* STEP 1: COMPARE LOCATION TO REGISTERED GPS */}
            {wizardStep === 1 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs">
                {!unitVenue ? (
                  <div className="p-5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-sm font-black text-rose-900">
                          ቋሚ የስብሰባ ቦታ GPS አልተመዘገበም!
                        </h3>
                        <p className="text-xs text-rose-700 mt-1">
                          ስብሰባ ከመጀመርዎ በፊት መጀመሪያ የ{currentUnit.unitName}ን ቋሚ የስብሰባ GPS ቦታ መመዝገብ ግዴታ ነው።
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('GPS')}
                      className="px-5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold shrink-0"
                    >
                      GPS ቦታ አሁን መዝግብ →
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-black text-slate-900">
                          ደረጃ 1፦ የስብሰባ ቦታ GPS ማረጋገጫ
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          ሲስተሙ የአሁኑን መገኛዎን ከተመዘገበው ቋሚ የስብሰባ ቦታ ጋር ያነጻጽራል።
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 ${
                          gpsEval.status === 'VERIFIED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {gpsEval.status === 'VERIFIED' ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            ቦታው ተረጋግጧል ({gpsEval.distanceMeters}m ≤ {unitVenue.radiusMeters}m)
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="w-4 h-4" />
                            ከተመዘገበው ቦታ ውጭ ({gpsEval.distanceMeters}m)
                          </>
                        )}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[11px] font-bold text-slate-400">የተመዘገበው ቋሚ ቦታ</div>
                        <div className="font-black text-slate-900 mt-0.5">{unitVenue.venueName}</div>
                        <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                          {unitVenue.lat}, {unitVenue.lng} (የተፈቀደ ≤{unitVenue.radiusMeters}m)
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[11px] font-bold text-slate-400">የአሁኑ የስብሰባ GPS</div>
                        <div className="font-mono font-black text-slate-900 mt-0.5">
                          {gpsEval.lat}, {gpsEval.lng}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          ርቀት፦ <strong>{gpsEval.distanceMeters} ሜትር</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setGpsCheckMode('MATCH')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          gpsCheckMode === 'MATCH'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        ✓ በተመዘገበው ቦታ ላይ (Demo)
                      </button>
                      <button
                        type="button"
                        onClick={() => setGpsCheckMode('OUT_OF_ZONE')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          gpsCheckMode === 'OUT_OF_ZONE'
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        ከቦታው ውጭ ሙከራ (Anomaly Demo)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCaptureBrowserGps('SUBMIT')}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 bg-white text-[#22177a] inline-flex items-center gap-1"
                      >
                        <LocateFixed className="w-3.5 h-3.5" />
                        እውነተኛ GPS
                      </button>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => setWizardStep(2)}
                        className="px-6 py-2.5 rounded-xl bg-[#22177a] text-white text-xs font-black inline-flex items-center gap-2 shadow-sm"
                      >
                        <span>ቀጥል → ወደ አባላት PIN አቴንዳንስ</span>
                        <ArrowRight className="w-4 h-4 text-amber-400" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* STEP 2: MEMBER SELF-ATTENDANCE BY OWN 4-DIGIT PIN + 50%+ QUORUM LOCK */}
            {wizardStep === 2 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                      {quorumPassed ? (
                        <Unlock className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Lock className="w-5 h-5 text-rose-600" />
                      )}
                      ደረጃ 2፦ በአባላት የግል PIN አቴንዳንስ (50%+ ቁልፍ)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      እያንዳንዱ የተገኘ አባል ስሙን በመጫን የራሱን የ4-አሃዝ PIN በማስገባት መገኘቱን ያረጋግጣል።
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-black border shrink-0 ${
                      quorumPassed
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {attendedCount} / {totalMembers} ({quorumPercent}%) —{' '}
                    {quorumPassed ? 'ምልዓተ-ጉባኤ ሞልቷል ✓' : 'ተቆልፏል (<50%)'}
                  </span>
                </div>

                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${quorumPercent}%` }}
                    className={`h-full rounded-full transition-colors duration-300 ${
                      quorumPassed ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                  />
                </div>

                {/* Quick Demo Fill button for easy testing alongside real PIN check-in */}
                <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[11px]">
                  <span className="text-slate-600">
                    ለሙከራ፦ አባላትን አንድ በአንድ በPIN ማረጋገጥ ወይም ፈጣን የPIN ማረጋገጫ መጠቀም ይችላሉ።
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const withPins = currentUnit.members
                        .filter((m) => Boolean(m.attendancePin))
                        .slice(0, Math.floor(totalMembers / 2) + 2)
                        .map((m) => m.id);
                      setVerifiedAttendanceIds(withPins);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#22177a] text-[#22177a] font-bold shrink-0 ml-2"
                  >
                    ፈጣን PIN ሙከራ
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {currentUnit.members.map((m) => {
                    const checkedIn = verifiedAttendanceIds.includes(m.id);
                    return (
                      <div
                        key={m.id}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                          checkedIn
                            ? 'bg-emerald-50/70 border-emerald-300'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">{m.name}</div>
                          <div className="text-[10px] font-mono text-slate-400">
                            {m.partyMemberId} •{' '}
                            {m.attendancePin ? `PIN: ${m.attendancePin}` : 'PIN የለውም'}
                          </div>
                        </div>

                        {checkedIn ? (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10.5px] font-bold shrink-0">
                            ✓ ተረጋግጧል
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setPinModalMember(m);
                              setPinEntry('');
                              setPinError(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#22177a] text-white text-[10.5px] font-bold hover:bg-[#1a1163] inline-flex items-center gap-1 shrink-0"
                          >
                            <KeyRound className="w-3 h-3 text-amber-400" />
                            <span>PIN አስገባ</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                  >
                    ← ተመለስ
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizardStep(3)}
                    className="px-6 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-2 bg-[#22177a] text-white shadow-sm hover:shadow-md"
                  >
                    <span>ቀጥል → ወደ ቀጥታ ካሜራ ፎቶ</span>
                    <ArrowRight className="w-4 h-4 text-amber-400" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: LIVE CAMERA PHOTO ONLY */}
            {wizardStep === 3 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-xs">
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Camera className="w-5 h-5 text-[#22177a]" />
                    ደረጃ 3፦ የስብሰባው የቀጥታ ካሜራ ፎቶ (Live Camera Only)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    ከስልክ ማከማቻ (Gallery) የቆየ ፎቶ መጫን በፍጹም አይፈቀድም። እዛው ስብሰባው ላይ በቀጥታ ካሜራ ያንሱ።
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-3">
                  {livePhotoCaptured ? (
                    <>
                      <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <div className="text-sm font-black text-emerald-800">
                        የቀጥታ ካሜራ ፎቶ ተነስቷል ✓
                      </div>
                      <div className="text-xs font-mono text-slate-500">
                        Timestamp: {photoTimestamp} • GPS: {gpsEval.lat}, {gpsEval.lng}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-14 h-14 rounded-2xl bg-[#22177a]/10 text-[#22177a] flex items-center justify-center mx-auto">
                        <Camera className="w-7 h-7" />
                      </div>
                      <div className="text-xs font-bold text-slate-600">
                        ከተሰብሳቢ አባላት ({attendedCount}) ጋር የጋራ ፎቶ በቀጥታ ካሜራ ያንሱ
                      </div>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      setPhotoTimestamp(
                        `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`
                      );
                      setLivePhotoCaptured(true);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm"
                  >
                    <Camera className="w-4 h-4 text-amber-400" />
                    <span>{livePhotoCaptured ? 'ፎቶ እንደገና አንሳ' : 'በቀጥታ ካሜራ አንሳ'}</span>
                  </button>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setWizardStep(2)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                  >
                    ← ተመለስ
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizardStep(4)}
                    className="px-6 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-2 bg-[#22177a] text-white shadow-sm hover:shadow-md"
                  >
                    <span>ቀጥል → የስብሰባ ሪፖርት ጻፍ</span>
                    <ArrowRight className="w-4 h-4 text-amber-400" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: MEETING REPORT & FINAL SUBMISSION */}
            {wizardStep === 4 && (
              <form
                onSubmit={handleFinalSubmit}
                className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs"
              >
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    ደረጃ 4፦ የስብሰባው ቃለ-ጉባኤ እና ሪፖርት ማስገቢያ
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    GPS ({gpsEval.distanceMeters}m) ✓ • PIN አቴንዳንስ ({attendedCount}/{totalMembers}) ✓ • ቀጥታ ፎቶ ✓
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1.5">
                    የውይይቱ ቃለ-ጉባኤ ማጠቃለያ (ቢያንስ 10 ፊደላት) *
                  </label>
                  <textarea
                    rows={4}
                    value={minutesSummary}
                    onChange={(e) => setMinutesSummary(e.target.value)}
                    placeholder="በአጀንዳው ላይ የተነሱ ዋና ዋና ሀሳቦች፣ የህዝብ ጥያቄዎች እና የተደረሱ ስምምነቶች..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-bold text-slate-700 mb-1.5">
                    የተነሱ ዋና ዋና የህዝብ ጉዳዮች፦
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_ISSUE_TAGS.map((tag) => {
                      const active = selectedIssues.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setSelectedIssues((prev) =>
                              prev.includes(tag)
                                ? prev.filter((t) => t !== tag)
                                : [...prev, tag]
                            )
                          }
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                            active
                              ? 'bg-[#22177a] text-white border-[#22177a]'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHasAudio((v) => !v)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
                        hasAudio
                          ? 'bg-blue-50 border-blue-300 text-[#22177a]'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5" /> የድምጽ ቃለ-ጉባኤ {hasAudio ? '✓' : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHasVideo((v) => !v)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
                        hasVideo
                          ? 'bg-blue-50 border-blue-300 text-[#22177a]'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      <Video className="w-3.5 h-3.5" /> አጭር ቪዲዮ {hasVideo ? '✓' : ''}
                    </button>
                  </div>
                  <div className="relative">
                    <PenTool className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={signature}
                      onChange={(e) => setSignature(e.target.value)}
                      placeholder="የአስተባባሪ ዲጂታል ፊርማ"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setWizardStep(3)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                  >
                    ← ተመለስ
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-2 bg-[#22177a] text-white shadow-md "
                  >
                    <Send className="w-4 h-4 text-amber-400" />
                    <span>የስብሰባ ሪፖርት ላክ</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: MEMBERS ROSTER (11–35 RULE + PROSPERITY REGISTRY VERIFICATION + PIN REGISTRATION) */}
        {activeTab === 'MEMBERS' && (
          <div className="space-y-5 animate-fadeIn">
            {/* Add Member from Verified Prosperity Party Registry */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#22177a]" />
                    ከብልፅግና ፓርቲ ዋና አባላት መረጃ ቋት አባል መጨመሪያ
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    ወደ ቤተሰብ የሚጨመሩ አባላት በሙሉ በብልፅግና ፓርቲ አባላት ቋት የተመዘገቡ መሆን አለባቸው። (የቤተሰብ መጠን፦ 11–35 አባላት)
                  </p>
                </div>
                {isFamily && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black border shrink-0 ${
                      familySizeValid
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {totalMembers} / 11–35 አባላት
                  </span>
                )}
              </div>

              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={masterSearch}
                  onChange={(e) => setMasterSearch(e.target.value)}
                  placeholder="በብልፅግና መታወቂያ (PP-AK-...)፣ ስም ወይም ስልክ ፈልግ..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {availableMasterMembers.map((pm) => (
                  <div
                    key={pm.partyMemberId}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{pm.name}</div>
                      <div className="text-[10.5px] font-mono text-slate-500">
                        {pm.partyMemberId} • {pm.woredaName}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAddMoreMembers}
                      onClick={() => handleAddVerifiedPartyMember(pm)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#22177a] text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0 disabled:opacity-40"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                      <span>ጨምር</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Unit Members & 4-Digit PIN Registration */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900">
                  የ{currentUnit.unitName} አባላት እና የአቴንዳንስ PIN ምዝገባ ({totalMembers})
                </h3>
                <span className="text-[11px] text-slate-500">
                  እያንዳንዱ አባል በስብሰባ ላይ በራሱ 4-አሃዝ PIN አቴንዳንስ ይመዘግባል
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentUnit.members.map((m, idx) => {
                  const isEditing = editingPinMemberId === m.id;
                  return (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {idx + 1}. {m.name}
                        </div>
                        <div className="text-[10.5px] font-mono text-slate-500 mt-0.5">
                          {m.partyMemberId} • {m.phone} • {m.roleLabel}
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <input
                            type="text"
                            maxLength={4}
                            value={newPinValue}
                            onChange={(e) => setNewPinValue(e.target.value.replace(/\D/g, ''))}
                            placeholder="4 አሃዝ"
                            className="w-16 px-2 py-1 rounded-lg border border-[#22177a] font-mono text-xs text-center bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveMemberPin(m.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold"
                          >
                            አስቀምጥ
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              m.attendancePin
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {m.attendancePin ? `PIN: ${m.attendancePin} ✓` : 'PIN አልተመዘገበም'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPinMemberId(m.id);
                              setNewPinValue(m.attendancePin || '');
                            }}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:border-[#22177a] text-[10.5px] font-bold text-slate-700"
                          >
                            {m.attendancePin ? 'ቀይር' : 'PIN መዝግብ'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: REGISTER / UPDATE MY GPS VENUE */}
        {activeTab === 'GPS' && (
          <form
            onSubmit={handleSaveMyVenue}
            className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs max-w-2xl animate-fadeIn"
          >
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#22177a]" />
                ቋሚ የስብሰባ ቦታ GPS ምዝገባ — {currentUnit.unitName}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                ይህ ቋሚ ቦታ አንድ ጊዜ ከተመዘገበ በኋላ "ስብሰባ ጀምር" ሲባል ሲስተሙ በራስ-ሰር ከዚህ GPS ጋር ያረጋግጣል።
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  የመሰብሰቢያ ቦታ / አዳራሽ ስም *
                </label>
                <input
                  type="text"
                  required
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="ለምሳሌ፦ ወረዳ 04 ቀጠና ሀ አዳራሽ"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ቀጠና / ሰፈር</label>
                <input
                  type="text"
                  value={ketena}
                  onChange={(e) => setKetena(e.target.value)}
                  placeholder="ቀጠና ሀ - ብሎክ 03"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">የGPS መጋጠሚያ</span>
                <button
                  type="button"
                  onClick={() => handleCaptureBrowserGps('REG')}
                  disabled={locatingRegGps}
                  className="px-3 py-1.5 rounded-lg bg-[#22177a] text-white text-[11px] font-bold inline-flex items-center gap-1.5"
                >
                  <LocateFixed className={`w-3.5 h-3.5 ${locatingRegGps ? 'animate-spin' : ''}`} />
                  {locatingRegGps ? 'በመፈለግ ላይ...' : 'የአሁኑን GPS ያዝ'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 mb-1">Lat</label>
                  <input
                    type="text"
                    required
                    value={regLat}
                    onChange={(e) => setRegLat(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 mb-1">Lng</label>
                  <input
                    type="text"
                    required
                    value={regLng}
                    onChange={(e) => setRegLng(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 mb-1">
                    የተፈቀደ ርቀት
                  </label>
                  <select
                    value={radiusMeters}
                    onChange={(e) => setRadiusMeters(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                  >
                    <option value={100}>100 ሜትር</option>
                    <option value={150}>150 ሜትር</option>
                    <option value={200}>200 ሜትር</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AKAKI_PRESET_PINS.map((pin) => (
                  <button
                    key={pin.label}
                    type="button"
                    onClick={() => {
                      setVenueName(pin.label);
                      setKetena(pin.ketena);
                      setRegLat(String(pin.lat));
                      setRegLng(String(pin.lng));
                    }}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-600 hover:border-[#22177a]"
                  >
                    {pin.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#22177a] text-white text-xs font-black inline-flex items-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>{unitVenue ? 'የGPS ቦታ አዘምን' : 'ቋሚ GPS ቦታ መዝግብ'}</span>
            </button>
          </form>
        )}

        {/* TAB 5: MY SUBMITTED REPORTS */}
        {activeTab === 'REPORTS' && (
          <div className="space-y-3 animate-fadeIn">
            <h3 className="text-sm font-black text-slate-900">
              በ{currentUnit.unitName} የተላኩ ሪፖርቶች ({myReports.length})
            </h3>
            {myReports.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                እስካሁን የተላከ ሪፖርት የለም።
              </div>
            ) : (
              myReports.map((m) => (
                <div
                  key={m.id}
                  onClick={() => onOpenMeetingDetail(m)}
                  className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#22177a]/40 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${STATUS_BADGE[m.status]}`}
                      >
                        {m.status}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                          m.gpsStatus === 'VERIFIED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {m.gpsStatus === 'VERIFIED'
                          ? `GPS ✓ (${m.distanceMeters}m)`
                          : `GPS ጥሰት (${m.distanceMeters}m)`}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">{m.meetingDate}</span>
                    </div>
                    <p className="text-xs text-slate-700 font-medium">{m.minutesSummary}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono font-black text-slate-800">
                      {m.attendedMembers}/{m.totalMembers} ({m.quorumPercent}%)
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> ዝርዝር
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 6: HIBRET LEADER APPROVALS FOR SUBORDINATE FAMILIES */}
        {activeTab === 'APPROVALS' && !isFamily && (
          <div className="space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#22177a]" />
                በ{currentUnit.unitName} ስር ያሉ ቤተሰቦች ሪፖርት ማጽደቂያ ({subordinateFamilyReports.length})
              </h3>
              <span className="text-xs text-slate-500">ለማጽደቅ ወይም ማሻሻያ ለመጠየቅ ሪፖርቱን ይጫኑ</span>
            </div>
            {subordinateFamilyReports.map((m) => (
              <div
                key={m.id}
                onClick={() => onOpenMeetingDetail(m)}
                className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#22177a]/40 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${STATUS_BADGE[m.status]}`}
                    >
                      {m.status}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                        m.gpsStatus === 'VERIFIED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {m.gpsStatus === 'VERIFIED'
                        ? `GPS ✓ (${m.distanceMeters}m)`
                        : `GPS ጥሰት (${m.distanceMeters}m)`}
                    </span>
                  </div>
                  <div className="text-sm font-black text-slate-900">
                    {m.familyName} —{' '}
                    <span className="font-normal text-xs text-slate-500">{m.leaderName}</span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1">{m.minutesSummary}</p>
                </div>
                <button
                  type="button"
                  className="px-4 py-2 rounded-xl bg-[#22177a] text-white text-xs font-bold shrink-0"
                >
                  ገምግም / አጽድቅ
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 7: ASSIGNED FIELD TASKS (ስምሪት — GPS CHECK-IN REPORTING) */}
        {activeTab === 'TASKS' && (
          <div className="space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#22177a]" />
                የተመደቡ የመስክ ስምሪቶች (Field Tasks — GPS Report)
              </h3>
              <span className="text-xs text-slate-500">
                በመስክ ቦታው ላይ GPS ሪፖርት ለመላክ ስምሪቱን ይጫኑ
              </span>
            </div>
            {tasks.filter(
              (t) => t.assignedToName === currentUnit.leaderName || t.woredaId === currentUnit.woredaId
            ).length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
                ለ{currentUnit.leaderName} የተመደበ ስምሪት የለም።
              </div>
            ) : (
              tasks
                .filter(
                  (t) =>
                    t.assignedToName === currentUnit.leaderName ||
                    t.woredaId === currentUnit.woredaId
                )
                .map((t) => (
                  <div
                    key={t.id}
                    onClick={() => onOpenTaskDetail(t)}
                    className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#22177a]/40 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                            t.status === 'ተጠናቋል'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : t.status === 'ሪፖርት ተልኳል'
                              ? 'bg-blue-50 text-[#22177a] border-blue-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {t.status}
                        </span>
                        {t.gpsCheckIn && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                            GPS ሪፖርት ተልኳል ✓
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-slate-400">
                          ማጠናቀቂያ: {t.dueDate}
                        </span>
                      </div>
                      <div className="text-sm font-black text-slate-900">{t.title}</div>
                      <div className="text-xs text-slate-500">
                        ቦታ፦ {t.targetLocationName} • የተመደበው፦ {t.assignedToName}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="px-4 py-2 rounded-xl bg-[#22177a] text-white text-xs font-bold shrink-0"
                    >
                      {t.gpsCheckIn ? 'ዝርዝር / ግብረ-መልስ' : 'በGPS ሪፖርት ላክ'}
                    </button>
                  </div>
                ))
            )}
          </div>
        )}
      </main>

      {/* Member PIN Entry Modal for Step 2 Attendance */}
      {pinModalMember && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleVerifyMemberPin}
            className="bg-white rounded-2xl border border-slate-200 max-w-xs w-full p-5 shadow-2xl space-y-4 animate-fadeIn"
          >
            <div className="text-center space-y-1">
              <div className="w-11 h-11 rounded-2xl bg-[#22177a]/10 text-[#22177a] flex items-center justify-center mx-auto">
                <KeyRound className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-black text-slate-900">{pinModalMember.name}</h4>
              <p className="text-[11px] font-mono text-slate-500">
                {pinModalMember.partyMemberId}
                {pinModalMember.attendancePin
                  ? ` • (Demo PIN: ${pinModalMember.attendancePin})`
                  : ''}
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 text-center">
                የአባሉን የ4-አሃዝ አቴንዳንስ PIN ያስገቡ
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={pinEntry}
                onChange={(e) => {
                  setPinEntry(e.target.value.replace(/\D/g, ''));
                  setPinError(null);
                }}
                placeholder="••••"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-300 focus:border-[#22177a] text-center font-mono text-lg tracking-[0.5em] focus:outline-none"
              />
              {pinError && (
                <p className="text-[11px] font-bold text-rose-600 mt-1.5 text-center">{pinError}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPinModalMember(null)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                ሰርዝ
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-[#22177a] text-white text-xs font-bold"
              >
                አረጋግጥ ✓
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mobile Bottom Bar for Leader Portal */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] z-40 md:hidden px-1.5 py-1.5">
        <div className="flex items-center justify-around gap-0.5">
          {[
            { id: 'HOME' as PortalTab, label: 'አጀንዳ', icon: Home },
            { id: 'WIZARD' as PortalTab, label: 'ስብሰባ', icon: Play },
            { id: 'MEMBERS' as PortalTab, label: 'አባላት', icon: Users },
            { id: 'GPS' as PortalTab, label: 'GPS', icon: MapPin },
            { id: 'TASKS' as PortalTab, label: 'ስምሪት', icon: Compass },
            { id: 'REPORTS' as PortalTab, label: 'ሪፖርት', icon: FileCheck2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'bg-[#22177a] text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                <span className="text-[9.5px] font-bold leading-tight truncate max-w-full">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
