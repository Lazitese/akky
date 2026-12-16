export type MemberTier =
  | 'ነባር አባል'
  | 'ደጋፊ አባል'
  | 'ልዩ የኮር እጩ አመራር'
  | 'ተኪ ዕጩ አመራር'
  | 'ግንባር ቀደም አባል';

export type VerificationMethod =
  | 'ዲጂታል ፊርማ'
  | 'ፊት እስካን (Face Scan)'
  | 'እጅ አሻራ (Fingerprint)';

export type SocialBaseType =
  | 'ወጣቶች'
  | 'ሴቶች'
  | 'ነጋዴዎች'
  | 'መንግስት ሰራተኞች'
  | 'ምሁራን'
  | 'አርሶ አደር / ላብ አደር';

export interface MemberProfile {
  id: string;
  partyMemberId: string;
  nationalId: string; // Used for cross-woreda duplicate prevention
  fullName: string;
  gender: 'ወንድ' | 'ሴት';
  age: number;
  phone: string;
  educationLevel: string;
  socialBase: SocialBaseType;
  woredaId: string;
  woredaName: string;
  hibretName: string;
  familyName: string;
  tier: MemberTier;
  joinedDate: string;
  attendanceRate: number;
  duesPaidPercent: number;
  verificationMethod?: VerificationMethod;
  verifiedBy?: string;
  verifiedAt?: string;
  recognitionNote?: string;
  status: 'ንቁ' | 'በማጽደቅ ላይ';
}

export interface SupporterApplication {
  id: string;
  fullName: string;
  nationalId: string;
  phone: string;
  gender: 'ወንድ' | 'ሴት';
  age: number;
  educationLevel: string;
  socialBase: SocialBaseType;
  woredaId: string;
  woredaName: string;
  source: 'በራስ ማመልከቻ (Self-Service)' | 'በወረዳ ማስገቢያ';
  digitalSignature: string;
  submittedAt: string;
  status: 'በማጣራት ላይ' | 'ጸድቆ ነባር አባል ሆኗል' | 'ውድቅ የተደረገ';
}

export type TaskStatus = 'ተመድቧል' | 'በሂደት ላይ' | 'ሪፖርት ተልኳል' | 'ተጠናቋል';

export interface TaskAssignment {
  id: string;
  title: string;
  description: string;
  assignedToMemberId: string;
  assignedToName: string;
  assignedToRole: string;
  woredaId: string;
  woredaName: string;
  targetLocationName: string;
  dueDate: string;
  priority: 'ከፍተኛ' | 'መካከለኛ' | 'መደበኛ';
  status: TaskStatus;
  gpsCheckIn?: {
    lat: number;
    lng: number;
    timestamp: string;
    locationNote: string;
  };
  fieldReportSummary?: string;
  leadershipFeedback?: string;
}
