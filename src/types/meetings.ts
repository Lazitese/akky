export type MeetingType = 'FAMILY_MONTHLY' | 'HIBRET_QUARTERLY';

export type MeetingStatus =
  | 'የጸደቀ'
  | 'በህብረት ግምገማ'
  | 'በወረዳ ግምገማ'
  | 'ማሻሻያ የተጠየቀ'
  | 'ጥሰት/ማስጠንቀቂያ'
  | 'ያልተካሄደ';

export type GpsVerificationStatus = 'VERIFIED' | 'OUT_OF_ZONE' | 'UNREGISTERED';

export interface RegisteredVenue {
  id: string;
  entityType: 'FAMILY' | 'HIBRET';
  entityId: string;
  entityName: string;
  woredaId: string;
  woredaName: string;
  hibretId?: string;
  hibretName?: string;
  venueName: string;
  ketena: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  registeredBy: string;
  registeredAt: string;
  status: 'የጸደቀ' | 'በማጽደቅ ላይ';
}

export interface MeetingMember {
  id: string;
  partyMemberId: string; // Official Prosperity Party Registry ID (e.g. PP-AK-1001)
  name: string;
  phone: string;
  roleLabel: string;
  attendancePin?: string; // 4-digit member self-attendance PIN registered in portal
  attended: boolean;
}

export interface MasterPartyMember {
  partyMemberId: string;
  name: string;
  phone: string;
  woredaName: string;
}

export interface MeetingAgenda {
  id: string;
  meetingType: MeetingType;
  title: string;
  periodLabel: string;
  dueDate: string;
  summary: string;
  discussionPoints: string[];
  publishedBy: string;
  publishedAt: string;
  smsSentCount: number;
}

export interface ApprovalStep {
  level: 'ቤተሰብ' | 'ህብረት' | 'ወረዳ' | 'ክፍለ ከተማ';
  actorName: string;
  action: string;
  timestamp: string;
  note?: string;
}

export interface MeetingRecord {
  id: string;
  meetingType: MeetingType;
  periodLabel: string;
  meetingDate: string;
  woredaId: string;
  woredaName: string;
  hibretId: string;
  hibretName: string;
  familyId?: string;
  familyName?: string;
  leaderName: string;
  agendaTitle: string;

  // Attendance & 50%+ Quorum Lock
  totalMembers: number;
  attendedMembers: number;
  quorumPercent: number;
  quorumPassed: boolean;

  // Two-Step GPS Verification (against Registered Venue)
  registeredVenueId?: string;
  registeredVenueName?: string;
  registeredLat?: number;
  registeredLng?: number;
  allowedRadiusMeters: number;
  submittedLat: number;
  submittedLng: number;
  distanceMeters: number;
  gpsStatus: GpsVerificationStatus;

  // Anti-Fraud Evidence
  livePhotoCaptured: boolean;
  photoTimestamp: string;
  hasAudioMinutes: boolean;
  hasVideoClip: boolean;
  digitalSignature: string;

  // Content & Approval Chain
  minutesSummary: string;
  keyIssues: string[];
  status: MeetingStatus;
  approvalTrail: ApprovalStep[];
  reviewComment?: string;
}

export interface LeaderUnitProfile {
  id: string;
  unitType: 'FAMILY' | 'HIBRET';
  unitName: string;
  woredaId: string;
  woredaName: string;
  hibretId: string;
  hibretName: string;
  familyId?: string;
  leaderName: string;
  leaderPhone: string;
  members: MeetingMember[];
}

/**
 * Haversine distance in meters between two GPS coordinates.
 */
export function calculateDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
