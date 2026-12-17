import React from 'react';
import {
  ShieldCheck,
  Building2,
  MapPin,
  Users,
  Home,
  UserPlus,
  MessageCircle,
  Trophy,
  MessageSquareWarning,
  ShieldAlert,
  CalendarCheck,
  ClipboardList,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { User, PRESET_USERS } from '../types/auth';
import { ActiveModuleType } from './Sidebar';
import { PublicServiceMode } from './complaints/PublicServicePortal';

interface PortalsHubProps {
  onEnterAdminPortal: (user: User, module?: ActiveModuleType) => void;
  onEnterLeaderPortal: (unitId: string) => void;
  onEnterPublicForm: () => void;
  onEnterPublicOpinion: () => void;
  onEnterPublicQuiz: () => void;
  onEnterServicePortal: (mode: PublicServiceMode) => void;
  onEnterPublicSurvey: () => void;
  onBack?: () => void;
}

export const PortalsHub: React.FC<PortalsHubProps> = ({
  onEnterAdminPortal,
  onEnterLeaderPortal,
  onEnterPublicForm,
  onEnterPublicOpinion,
  onEnterPublicQuiz,
  onEnterServicePortal,
  onEnterPublicSurvey,
  onBack,
}) => {
  const superAdmin = PRESET_USERS.find((u) => u.role === 'SUBCITY_SUPER_ADMIN') || PRESET_USERS[0];
  const subcityPol = PRESET_USERS.find((u) => u.username === 'subcity_pol') || PRESET_USERS[1];
  const subcityAzmamiya =
    PRESET_USERS.find((u) => u.role === 'SUBCITY_AZMAMIYA_SUBMITTER') || PRESET_USERS[0];
  const woredaAdmin = PRESET_USERS.find((u) => u.role === 'WOREDA_SUPER_ADMIN') || PRESET_USERS[0];
  const woredaPol = PRESET_USERS.find((u) => u.username === 'woreda04_pol') || PRESET_USERS[0];
  const hibretLeader = PRESET_USERS.find((u) => u.role === 'HIBRET_LEADER') || PRESET_USERS[0];
  const familyLeader = PRESET_USERS.find((u) => u.role === 'FAMILY_LEADER') || PRESET_USERS[0];

  const portals = [
    {
      id: 'subcity-super',
      roleTag: 'ክፍለ ከተማ',
      title: 'የክፍለ ከተማ ብልፅግና ፓርቲ ቅ/ጽ/ቤት (Super Admin)',
      subtitle: 'የ14ቱ ወረዳዎች ሰነድ፣ አዝማሚያ፣ ስብሰባ፣ አባላት እና ሀሳብ ባንክ ማዕከላዊ መቆጣጠሪያ',
      userLabel: superAdmin.name,
      icon: ShieldCheck,
      onClick: () => onEnterAdminPortal(superAdmin, 'dms'),
    },
    {
      id: 'subcity-sector',
      roleTag: 'የክ/ከተማ ዘርፍ',
      title: 'የክ/ከተማ ፖለቲካ ዘርፍ ፖርታል',
      subtitle: 'የዘርፍ ሰነዶች፣ አጀንዳ ማውረጃ፣ የፖለቲካ አዝማሚያ እና የወረዳ ዘርፎች ግብረ-መልስ',
      userLabel: subcityPol.name,
      icon: Building2,
      onClick: () => onEnterAdminPortal(subcityPol, 'trends'),
    },
    {
      id: 'subcity-azmamiya',
      roleTag: 'አዝማሚያ አቅራቢ',
      title: 'የክ/ከተማ አዝማሚያ አቅራቢ ፖርታል',
      subtitle: 'በክፍለ ከተማ ደረጃ ሳምንታዊ፣ የ15 ቀን እና ወርሃዊ የአዝማሚያ ሪፖርት ማስገቢያ',
      userLabel: subcityAzmamiya.name,
      icon: ShieldCheck,
      onClick: () => onEnterAdminPortal(subcityAzmamiya, 'trends'),
    },
    {
      id: 'woreda-admin',
      roleTag: 'ወረዳ',
      title: 'የወረዳ ብልፅግና ፓርቲ ቅ/ጽ/ቤት ፖርታል',
      subtitle: 'የወረዳ ሰነዶች፣ የደጋፊና ነባር አባላት ምዝገባ፣ የስብሰባ ማጽደቂያ እና የወረዳ ስምሪት',
      userLabel: woredaAdmin.name,
      icon: MapPin,
      onClick: () => onEnterAdminPortal(woredaAdmin, 'hrms'),
    },
    {
      id: 'woreda-political',
      roleTag: 'የወረዳ ፖለቲካ ዘርፍ',
      title: 'የወረዳ ፖለቲካ ዘርፍ ፖርታል',
      subtitle: 'በወረዳ ደረጃ ብቸኛው የአዝማሚያ ሪፖርት መላኪያ፣ የዘርፍ ሰነዶች እና የሀሳብ ባንክ መግቢያ',
      userLabel: woredaPol.name,
      icon: Building2,
      onClick: () => onEnterAdminPortal(woredaPol, 'trends'),
    },
    {
      id: 'hibret-leader',
      roleTag: 'ህብረት',
      title: 'የህብረት አስተባባሪ ፖርታል',
      subtitle: 'የቤተሰብ ሪፖርቶች ማጽደቂያ፣ የሩብ ዓመት ኮንፈረንስ፣ ቋሚ GPS ቦታ እና የመስክ ስምሪት',
      userLabel: hibretLeader.name,
      icon: Users,
      onClick: () => onEnterLeaderPortal('unit-hib-04-01'),
    },
    {
      id: 'family-leader',
      roleTag: 'ቤተሰብ',
      title: 'የቤተሰብ አስተባባሪ ፖርታል',
      subtitle: 'የ24ኛ ቀን ወርሃዊ ስብሰባ፣ የአባላት PIN አቴንዳንስ፣ ቋሚ GPS ማረጋገጫ እና የስምሪት ሪፖርት',
      userLabel: familyLeader.name,
      icon: Home,
      onClick: () => onEnterLeaderPortal('unit-fam-04-01'),
    },
    {
      id: 'public-supporter',
      roleTag: 'ለህዝብ ክፍት',
      title: 'የደጋፊ አባልነት ማመልከቻ ቅጽ',
      subtitle: 'አዲስ ደጋፊ አባላት በራሳቸው የሚሞሉትና በቀጥታ ወደ ወረዳ የሚልኩበት ቅጽ',
      userLabel: 'Public Self-Service Form',
      icon: UserPlus,
      onClick: onEnterPublicForm,
    },
    {
      id: 'public-opinion',
      roleTag: 'ለህዝብ ክፍት (QR / Link)',
      title: 'የህዝብ አተያይ ቅጽ',
      subtitle: 'በQR Code ወይም ሊንክ የህዝብ ሀሳብ መላኪያ እና የተሰጠውን ምላሽ መከታተያ ገጽ',
      userLabel: 'Public Opinion Form',
      icon: MessageCircle,
      onClick: onEnterPublicOpinion,
    },
    {
      id: 'public-quiz',
      roleTag: 'ለህዝብ ክፍት (Public Link)',
      title: 'የጥያቄና መልስ ውድድር',
      subtitle: 'ያለ ምንም ምዝገባ ጥያቄዎችን አንድ በአንድ እየመለሱ የመጨረሻ ውጤት የሚያዩበት ገጽ',
      userLabel: 'Public Q&A Link',
      icon: Trophy,
      onClick: onEnterPublicQuiz,
    },
    {
      id: 'public-complaint',
      roleTag: 'ለህዝብ ክፍት',
      title: 'ቅሬታ አቅርብ',
      subtitle: 'የህዝብና የአባላት ቅሬታ ማቅረቢያ ገጽ (በመከታተያ ኮድ ምላሽ የሚገኝበት)',
      userLabel: 'Complaint Form',
      icon: MessageSquareWarning,
      onClick: () => onEnterServicePortal('COMPLAINT'),
    },
    {
      id: 'public-tip',
      roleTag: 'ለህዝብ ክፍት (ሚስጥራዊ)',
      title: 'ጥቆማ ላክ (Anonymous)',
      subtitle: 'ማንነት ሳይገለጽ በሚስጥር ጥቆማ ለአመራሩ የሚላክበት ገጽ',
      userLabel: 'Anonymous Tip Form',
      icon: ShieldAlert,
      onClick: () => onEnterServicePortal('TIP'),
    },
    {
      id: 'public-appointment',
      roleTag: 'ለህዝብ ክፍት',
      title: 'ቀጠሮ አስይዝ',
      subtitle: 'የክፍለ ከተማ ወይም የወረዳ ቅ/ጽ/ቤት ኃላፊን ለማግኘት ቀጠሮ ማስያዣ ገጽ',
      userLabel: 'Appointment Booking',
      icon: CalendarCheck,
      onClick: () => onEnterServicePortal('APPOINTMENT'),
    },
    {
      id: 'public-survey',
      roleTag: 'ለህዝብ ክፍት (Public Link)',
      title: 'የዳሰሳ ጥናት መሙያ ቅጽ',
      subtitle: 'የሶፍትዌር ፍላጎት፣ የስልጠና ፍላጎት እና ሌሎች የዳሰሳ ጥናቶችን በቀጥታ የሚሞሉበት ገጽ',
      userLabel: 'Public Survey Form',
      icon: ClipboardList,
      onClick: onEnterPublicSurvey,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/prosperity-logo.png"
              alt="ብልፅግና ፓርቲ"
              className="w-10 h-10 object-contain rounded-full border border-slate-200 bg-white shrink-0"
            />
            <div>
              <h1 className="text-sm sm:text-base font-semibold text-slate-900">
                የአቃቂ ቃሊቲ ክፍለ ከተማ ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት
              </h1>
              <p className="text-xs text-slate-500">
                የዲጂታል አሰራር እና መረጃ አስተዳደር ስርዓት — ሁሉም ፖርታሎች
              </p>
            </div>
          </div>

          {onBack && (
            <button
              onClick={onBack}
              className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ተመለስ</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fadeIn">
        {/* Unified Brand Hero */}
        <section className="rounded-xl bg-[#22177a] text-white px-6 py-7 border border-[#1a1163]">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium text-amber-300">
              ሁሉም የመዋቅር ፖርታሎች በአንድ ገጽ
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
              የሚፈልጉትን ፖርታል በመምረጥ በቀጥታ ይግቡ
            </h2>
            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">
              ከክፍለ ከተማ ዋና አስተዳደር እስከ ወረዳ፣ ህብረት፣ ቤተሰብ አስተባባሪ እና የህዝብ ማመልከቻ ቅጽ — ሁሉንም የስርዓቱን ክፍሎች በአንድ ጠቅታ ይመልከቱ።
            </p>
          </div>
        </section>

        {/* 6 Portal Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {portals.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                onClick={p.onClick}
                className="group text-left rounded-xl bg-white border border-slate-200 hover:border-[#22177a] p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#22177a] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {p.roleTag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#22177a] transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                      {p.subtitle}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium truncate">{p.userLabel}</span>
                  <span className="text-[#22177a] font-semibold inline-flex items-center gap-1 shrink-0">
                    <span>ግባ</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
