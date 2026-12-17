import {
  Activity,
  Award,
  BookMarked,
  CalendarCheck,
  CalendarRange,
  Compass,
  FileStack,
  IdCard,
  ListChecks,
  MessagesSquare,
  Scale,
  SendHorizontal,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { ActiveModuleType } from '../Sidebar';

export type NavGroupId = 'operations' | 'civic' | 'roadmap';

export interface ModuleNavItem {
  id: ActiveModuleType | 'finance' | 'dispatch' | 'supervision';
  group: NavGroupId;
  labelAm: string;
  headerTitleAm: string;
  subtitleEn: string;
  icon: LucideIcon;
  active: boolean;
}

export const MODULE_CATALOG: ModuleNavItem[] = [
  {
    id: 'dms',
    group: 'operations',
    labelAm: 'ዲጂታል ማህደር',
    headerTitleAm: 'የዲጂታል ሰነድና ፋይል ማህደር',
    subtitleEn: 'Digital Archive',
    icon: FileStack,
    active: true,
  },
  {
    id: 'trends',
    group: 'operations',
    labelAm: 'ሁኔታና አዝማሚያ',
    headerTitleAm: 'የወቅታዊ ሁኔታና አዝማሚያ ትንተና',
    subtitleEn: 'Trend Intelligence',
    icon: Activity,
    active: true,
  },
  {
    id: 'meetings',
    group: 'operations',
    labelAm: 'ስብሰባና አቴንዳንስ',
    headerTitleAm: 'የስብሰባና ኮንፈረንስ አስተዳደር',
    subtitleEn: 'Assemblies & GPS',
    icon: CalendarRange,
    active: true,
  },
  {
    id: 'hrms',
    group: 'operations',
    labelAm: 'አመራርና አባላት ቋት',
    headerTitleAm: 'የአመራር፣ አባላት ቋትና ስምሪት',
    subtitleEn: 'Member Registry',
    icon: IdCard,
    active: true,
  },
  {
    id: 'ideabank',
    group: 'civic',
    labelAm: 'የሀሳብና እውቀት ባንክ',
    headerTitleAm: 'የእውቀትና ሀሳብ ባንክ',
    subtitleEn: 'Knowledge Bank',
    icon: Compass,
    active: true,
  },
  {
    id: 'elibrary',
    group: 'civic',
    labelAm: 'ዲጂታል ላይብረሪ',
    headerTitleAm: 'ዲጂታል ቤተ-መጽሐፍት',
    subtitleEn: 'E-Library',
    icon: BookMarked,
    active: true,
  },
  {
    id: 'public_opinion',
    group: 'civic',
    labelAm: 'የህዝብ አተያይ',
    headerTitleAm: 'የህዝብ አተያይ መሰብሰቢያ',
    subtitleEn: 'Public Voice',
    icon: MessagesSquare,
    active: true,
  },
  {
    id: 'qa_competition',
    group: 'civic',
    labelAm: 'ጥያቄና መልስ ውድድር',
    headerTitleAm: 'የጥያቄ እና መልስ ውድድር',
    subtitleEn: 'Civic Quiz',
    icon: Award,
    active: true,
  },
  {
    id: 'surveys',
    group: 'civic',
    labelAm: 'የዳሰሳ ጥናት',
    headerTitleAm: 'የዳሰሳ ጥናት ማካሄጃ መድረክ',
    subtitleEn: 'Field Surveys',
    icon: ListChecks,
    active: true,
  },
  {
    id: 'complaints',
    group: 'civic',
    labelAm: 'ቅሬታና ጥቆማ',
    headerTitleAm: 'የቅሬታና ሚስጥራዊ ጥቆማ አስተዳደር',
    subtitleEn: 'Complaints & Tips',
    icon: Scale,
    active: true,
  },
  {
    id: 'appointments',
    group: 'civic',
    labelAm: 'ቀጠሮ ማስያዣ',
    headerTitleAm: 'የቅ/ጽ/ቤት ኃላፊ ቀጠሮ ማስያዣ',
    subtitleEn: 'Appointments',
    icon: CalendarCheck,
    active: true,
  },
  {
    id: 'finance',
    group: 'roadmap',
    labelAm: 'ፋይናንስና ንብረት',
    headerTitleAm: 'የፋይናንስና ንብረት አስተዳደር',
    subtitleEn: 'Treasury',
    icon: Wallet,
    active: false,
  },
  {
    id: 'dispatch',
    group: 'roadmap',
    labelAm: 'ወረቀት-አልባ መልእክት',
    headerTitleAm: 'ወረቀት-አልባ ግንኙነት',
    subtitleEn: 'Dispatch',
    icon: SendHorizontal,
    active: false,
  },
  {
    id: 'supervision',
    group: 'roadmap',
    labelAm: 'ዲጂታል ምዘና',
    headerTitleAm: 'ዲጂታል የምዘና መተግበሪያ',
    subtitleEn: 'Evaluations',
    icon: ShieldCheck,
    active: false,
  },
];

export const NAV_GROUP_LABELS: Record<NavGroupId, { titleAm: string; tagEn: string }> = {
  operations: { titleAm: 'አስተዳደርና ክትትል', tagEn: 'Operations' },
  civic: { titleAm: 'እውቀትና ህዝብ', tagEn: 'Civic Hub' },
  roadmap: { titleAm: 'በቀጣይ ምዕራፍ', tagEn: 'Roadmap' },
};

export function getModuleMeta(id: ActiveModuleType): ModuleNavItem {
  return MODULE_CATALOG.find((m) => m.id === id) ?? MODULE_CATALOG[0];
}
