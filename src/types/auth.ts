export type UserRole = 
  | 'SUBCITY_SUPER_ADMIN'         // የክ/ከተማ ዋና አስተዳዳሪ (Super Admin)
  | 'SUBCITY_SECTOR_ADMIN'        // የክ/ከተማ ዘርፍ ኃላፊ (Sector Admin)
  | 'SUBCITY_AZMAMIYA_SUBMITTER'  // የክ/ከተማ አዝማሚያ አቅራቢ (Subcity Azmamiya Submitter)
  | 'WOREDA_SUPER_ADMIN'          // የወረዳ ዋና አስተዳዳሪ (Woreda Super Admin)
  | 'WOREDA_SECTOR_ADMIN'         // የወረዳ ዘርፍ ኃላፊ (Woreda Sector Admin)
  | 'HIBRET_LEADER'               // የህብረት አስተባባሪ (Hibret / Union Leader)
  | 'FAMILY_LEADER';              // የቤተሰብ አስተባባሪ (Family Leader)

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  roleTitleAmharic: string;
  sectorId?: string;
  sectorName?: string;
  woredaId?: string;
  woredaName?: string;
  hibretId?: string;
  hibretName?: string;
  familyId?: string;
  familyName?: string;
}

export const PRESET_USERS: User[] = [
  {
    id: 'usr-1',
    name: 'ዶ/ር አለሙ በቀለ',
    username: 'superadmin',
    role: 'SUBCITY_SUPER_ADMIN',
    roleTitleAmharic: 'የክ/ከተማ ዋና አስተዳዳሪ',
  },
  {
    id: 'usr-2',
    name: 'አቶ አበበ በላይነህ',
    username: 'subcity_pol',
    role: 'SUBCITY_SECTOR_ADMIN',
    roleTitleAmharic: 'የክ/ከተማ ፖለቲካ ዘርፍ ኃላፊ',
    sectorId: 'sec-pol',
    sectorName: 'የፖለቲካ ዘርፍ',
  },
  {
    id: 'usr-8',
    name: 'ወ/ሮ ሂሩት በቀለ',
    username: 'subcity_org',
    role: 'SUBCITY_SECTOR_ADMIN',
    roleTitleAmharic: 'የክ/ከተማ አደረጃጀት ዘርፍ ኃላፊ (አዝማሚያ አይታይም)',
    sectorId: 'sec-org',
    sectorName: 'የአደረጃጀት ዘርፍ',
  },
  {
    id: 'usr-7',
    name: 'አቶ ዳዊት አለሙ',
    username: 'subcity_azmamiya',
    role: 'SUBCITY_AZMAMIYA_SUBMITTER',
    roleTitleAmharic: 'የክ/ከተማ አዝማሚያ አቅራቢ',
  },
  {
    id: 'usr-3',
    name: 'ወ/ሮ ዘውድነሽ ከበደ',
    username: 'woreda04_admin',
    role: 'WOREDA_SUPER_ADMIN',
    roleTitleAmharic: 'የወረዳ 04 ቅ/ጽ/ቤት ዋና አስተዳዳሪ',
    woredaId: 'wor-04',
    woredaName: 'ወረዳ 04 ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት',
  },
  {
    id: 'usr-4',
    name: 'አቶ ካሳሁን ታደሰ',
    username: 'woreda04_pol',
    role: 'WOREDA_SECTOR_ADMIN',
    roleTitleAmharic: 'የወረዳ 04 ፖለቲካ ዘርፍ ኃላፊ',
    sectorId: 'sec-pol',
    sectorName: 'የፖለቲካ ዘርፍ',
    woredaId: 'wor-04',
    woredaName: 'ወረዳ 04 ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት',
  },
  {
    id: 'usr-5',
    name: 'አቶ ተስፋዬ ገብሩ',
    username: 'hibret04_01',
    role: 'HIBRET_LEADER',
    roleTitleAmharic: 'የህብረት አስተባባሪ (ወረዳ 04 - ህብረት 01)',
    woredaId: 'wor-04',
    woredaName: 'ወረዳ 04 ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት',
    hibretId: 'hib-04-01',
    hibretName: 'ህብረት 01 (ቀጠና ሀ)',
  },
  {
    id: 'usr-6',
    name: 'ወ/ሮ መሰረት ታደሰ',
    username: 'family04_01',
    role: 'FAMILY_LEADER',
    roleTitleAmharic: 'የቤተሰብ አስተባባሪ (ወረዳ 04 - ብልፅግና ቤተሰብ 01)',
    woredaId: 'wor-04',
    woredaName: 'ወረዳ 04 ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት',
    hibretId: 'hib-04-01',
    hibretName: 'ህብረት 01 (ቀጠና ሀ)',
    familyId: 'fam-04-01',
    familyName: 'ብልፅግና ቤተሰብ 01',
  },
];
