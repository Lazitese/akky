import React from 'react';
import {
  FolderArchive,
  TrendingUp,
  Users,
  UserCheck,
  CreditCard,
  ShieldCheck,
  BookOpen,
  GraduationCap,
  MessageSquareWarning,
  Send,
  MessageCircle,
  Trophy,
  ClipboardList,
  X,
  LogOut,
  ShieldAlert,
  ChevronDown,
  User as UserIcon,
} from 'lucide-react';
import { User } from '../types/auth';

export type ActiveModuleType =
  | 'dms'
  | 'trends'
  | 'ideabank'
  | 'elibrary'
  | 'meetings'
  | 'hrms'
  | 'public_opinion'
  | 'qa_competition'
  | 'surveys'
  | 'complaints';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onLogout: () => void;
  onOpenSwitchRole?: () => void;
  docCount: number;
  trendCount: number;
  ideaCount?: number;
  libraryCount?: number;
  meetingCount?: number;
  memberCount?: number;
  opinionCount?: number;
  competitionCount?: number;
  surveysCount?: number;
  complaintsCount?: number;
  revisionCount: number;
  activeModule: ActiveModuleType;
  onSelectModule: (module: ActiveModuleType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  onClose,
  currentUser,
  onLogout,
  onOpenSwitchRole,
  docCount,
  trendCount,
  ideaCount = 4,
  libraryCount = 13,
  meetingCount = 6,
  memberCount = 8,
  opinionCount = 4,
  competitionCount = 2,
  surveysCount = 2,
  complaintsCount = 6,
  revisionCount,
  activeModule,
  onSelectModule,
}) => {
  const isGrassrootsLeader =
    currentUser.role === 'FAMILY_LEADER' || currentUser.role === 'HIBRET_LEADER';

  const allMenuItems = [
    {
      id: 'dms',
      label: 'የሰነድ ማህደር',
      icon: FolderArchive,
      active: true,
      badge: `${docCount}`,
    },
    {
      id: 'trends',
      label: 'አዝማሚያና ሁኔታ ትንተና',
      icon: TrendingUp,
      active: true,
      badge: `${trendCount}`,
    },
    {
      id: 'meetings',
      label: 'የስብሰባ አስተዳደር',
      icon: Users,
      active: true,
      badge: `${meetingCount}`,
    },
    {
      id: 'ideabank',
      label: 'የእውቀትና ሀሳብ ባንክ',
      icon: BookOpen,
      active: true,
      badge: `${ideaCount}`,
    },
    {
      id: 'elibrary',
      label: 'ዲጂታል ቤተ-መጽሐፍት',
      icon: GraduationCap,
      active: true,
      badge: `${libraryCount}`,
    },
    {
      id: 'public_opinion',
      label: 'የህዝብ አተያይ',
      icon: MessageCircle,
      active: true,
      badge: `${opinionCount}`,
    },
    {
      id: 'qa_competition',
      label: 'የጥያቄና መልስ ውድድር',
      icon: Trophy,
      active: true,
      badge: `${competitionCount}`,
    },
    {
      id: 'hrms',
      label: 'የአባላት መረጃ ቋት',
      icon: UserCheck,
      active: true,
      badge: `${memberCount}`,
    },
    {
      id: 'surveys',
      label: 'የዳሰሳ ጥናት',
      icon: ClipboardList,
      active: true,
      badge: `${surveysCount}`,
    },
    {
      id: 'complaints',
      label: 'ቅሬታ፣ ጥቆማ እና ቀጠሮ',
      icon: MessageSquareWarning,
      active: true,
      badge: `${complaintsCount}`,
    },
    {
      id: 'finance',
      label: 'ፋይናንስና ንብረት',
      icon: CreditCard,
      active: false,
      tag: 'በቅርቡ',
    },
    {
      id: 'dispatch',
      label: 'ወረቀት-አልባ ግንኙነት',
      icon: Send,
      active: false,
      tag: 'በቅርቡ',
    },
    {
      id: 'supervision',
      label: 'ዲጂታል የምዘና መተግበሪያ',
      icon: ShieldCheck,
      active: false,
      tag: 'በቅርቡ',
    },
  ];

  const canSeeAzmamiya =
    currentUser.role === 'SUBCITY_SUPER_ADMIN' ||
    currentUser.role === 'WOREDA_SUPER_ADMIN' ||
    currentUser.role === 'SUBCITY_AZMAMIYA_SUBMITTER' ||
    currentUser.sectorName === 'የፖለቲካ ዘርፍ';

  const menuItems = isGrassrootsLeader
    ? allMenuItems.filter((item) =>
        ['meetings', 'ideabank', 'elibrary'].includes(item.id)
      )
    : currentUser.role === 'SUBCITY_AZMAMIYA_SUBMITTER'
    ? allMenuItems.filter((item) => ['trends', 'ideabank', 'elibrary'].includes(item.id))
    : allMenuItems.filter((item) => (item.id === 'trends' ? canSeeAzmamiya : true));

  const primaryItems = menuItems.filter((item) => item.active);
  const upcomingItems = menuItems.filter((item) => !item.active);

  const handleSelectItem = (itemId: string) => {
    if (
      itemId === 'dms' ||
      itemId === 'trends' ||
      itemId === 'ideabank' ||
      itemId === 'elibrary' ||
      itemId === 'meetings' ||
      itemId === 'hrms' ||
      itemId === 'public_opinion' ||
      itemId === 'qa_competition' ||
      itemId === 'surveys' ||
      itemId === 'complaints'
    ) {
      onSelectModule(itemId);
    }
    setActiveTab('overview');
    onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Bold Accent Branded Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-72 lg:w-[300px] bg-white border-r border-slate-200 z-50 flex overflow-hidden transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Left-Edge Geometric Brand Accent Strip (#22177a + #fbbf24) */}
        <div
          aria-hidden="true"
          className="relative w-4 shrink-0 bg-[#22177a] flex flex-col justify-between items-center pb-3 select-none"
        >
          {/* Top-Left Diagonal Brand Accent Cut */}
          <svg
            viewBox="0 0 38 96"
            className="w-[38px] h-[96px] absolute top-0 left-0 pointer-events-none"
            preserveAspectRatio="none"
          >
            <polygon points="0,0 24,0 24,14 16,52 16,96 0,96" fill="#22177a" />
            <polygon points="24,0 33,0 16,66 16,44" fill="#fbbf24" />
          </svg>

          <div className="h-24" />

          {/* Bottom-Left Gold Line + Prosperity Sun Mark */}
          <div className="flex flex-col items-center gap-2 z-10">
            <span className="w-[2px] h-14 rounded-full bg-amber-400" />
            <svg viewBox="0 0 20 20" className="w-3 h-3 text-amber-400" fill="currentColor">
              <circle cx="10" cy="11" r="4.5" />
              <path d="M10 1.5v2.5M4.2 4.2l1.8 1.8M15.8 4.2L14 6M2 11h2.5M15.5 11H18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Main Sidebar Content Column */}
        <div className="flex-1 flex flex-col min-w-0 h-full bg-white">
          {/* Top Brand Header */}
          <div className="pt-5 pb-3.5 pl-6 pr-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/prosperity-logo.png"
                alt="ብልፅግና ፓርቲ"
                className="w-11 h-11 object-contain rounded-full border-2 border-[#22177a] bg-white p-0.5 shrink-0"
              />
              <div className="min-w-0">
                <h1 className="text-[12.5px] font-extrabold text-[#22177a] leading-snug truncate">
                  የአቃቂ ቃሊቲ ብልፅግና ፓርቲ
                </h1>
                <p className="text-[11px] font-semibold text-[#22177a]/75 truncate">
                  ቅርንጫፍ ጽሕፈት ቤት
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 md:hidden hover:bg-slate-100 rounded-lg border border-slate-200 shrink-0"
              aria-label="ዝጋ"
            >
              <X className="w-4 h-4 text-slate-700" />
            </button>
          </div>

          {/* Current User Profile Row */}
          <button
            type="button"
            onClick={() => onOpenSwitchRole?.()}
            className="w-full px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2.5 text-left hover:bg-slate-50/80 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                <UserIcon className="w-4 h-4 text-slate-400" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-[#22177a] truncate">
                    {currentUser.name}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                </div>
                <div className="text-[11px] text-slate-500 truncate mt-0.5">
                  {currentUser.roleTitleAmharic}
                </div>
              </div>
            </div>
            {onOpenSwitchRole && (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>

          {/* Scrollable Navigation Links */}
          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
            <div className="px-2.5 pb-1.5 text-[11px] font-extrabold text-[#22177a] tracking-wide">
              ዋና ሞጁሎች
            </div>

            {primaryItems.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === activeModule;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#22177a] text-white'
                      : 'text-[#22177a] hover:bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-white' : 'text-[#22177a]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`min-w-[22px] h-[22px] px-1.5 text-[10.5px] font-extrabold rounded-full inline-flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-amber-400 text-[#22177a]'
                          : 'bg-[#22177a]/10 text-[#22177a]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Remaining Presentation Modules (በቅርቡ) at bottom */}
            {upcomingItems.length > 0 && (
              <div className="pt-2.5 mt-2.5 border-t border-slate-100 space-y-1">
                {upcomingItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled
                      className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 cursor-not-allowed opacity-70"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0 text-[#22177a]/45" />
                        <span className="truncate">{item.label}</span>
                      </div>
                      <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-semibold shrink-0">
                        {item.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </nav>

          {/* Bottom Alerts + Solid Navy Logout Button */}
          <div className="p-3.5 border-t border-slate-100 bg-white space-y-2">
            {revisionCount > 0 && activeModule === 'dms' && (
              <p className="text-[11px] text-amber-800 font-semibold flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-50 rounded-xl border border-amber-200">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{revisionCount} ማሻሻያ የሚሹ ሰነዶች አሉ</span>
              </p>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="w-full py-2.5 px-4 rounded-xl bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4 text-white" />
              <span>ከመለያው ውጣ</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

