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
  ShieldAlert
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
  const isSuperAdmin = currentUser.role === 'SUBCITY_SUPER_ADMIN';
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

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-68 lg:w-72 bg-white/95 backdrop-blur-md border-r border-slate-200 z-50 flex flex-col justify-between transition-transform duration-200 ease-in-out shadow-xs ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Header */}
        <div>
          <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-white">
            <div className="flex items-center gap-3">
              <img
                src="/prosperity-logo.png"
                alt="ብልፅግና ፓርቲ"
                className="w-10 h-10 object-contain rounded-full shadow-sm border border-slate-200 shrink-0 bg-white"
              />
              <div>
                <h1 className="font-bold text-xs tracking-tight leading-tight text-slate-900">
                  የክፍለ ከተማ ብልፅግና ፓርቲ
                </h1>
                <p className="text-[10.5px] text-[#22177a] font-bold mt-0.5">
                  ቅርንጫፍ ጽሕፈት ቤት
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 md:hidden hover:bg-slate-100 rounded-lg border border-slate-200"
              aria-label="ዝጋ"
            >
              <X className="w-5 h-5 text-slate-700" />
            </button>
          </div>

          {/* Current Logged-in User Badge */}
          <div className="p-3.5 bg-slate-50/80 border-b border-slate-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                የአሁኑ መለያ፦
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            </div>
            <div className="font-bold text-xs text-slate-900 truncate">
              {currentUser.name}
            </div>
            <div className="text-[11px] text-slate-500 font-medium">
              {currentUser.roleTitleAmharic}
            </div>
          </div>

          {/* Nav Items */}
          <nav className="p-2.5 space-y-1">
            <div className="px-2.5 py-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              ዋና ዋና ሞጁሎች
            </div>

            {menuItems.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === activeModule;

              return (
                <button
                  key={item.id}
                  disabled={!item.active}
                  onClick={() => {
                    if (item.active) {
                      if (
                        item.id === 'dms' ||
                        item.id === 'trends' ||
                        item.id === 'ideabank' ||
                        item.id === 'elibrary' ||
                        item.id === 'meetings' ||
                        item.id === 'hrms' ||
                        item.id === 'public_opinion' ||
                        item.id === 'qa_competition' ||
                        item.id === 'surveys' ||
                        item.id === 'complaints'
                      ) {
                        onSelectModule(item.id);
                      }
                      setActiveTab('overview');
                      onClose();
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#22177a] text-white shadow-sm'
                      : item.active
                      ? 'text-slate-700 hover:bg-slate-100/90 hover:text-slate-900'
                      : 'text-slate-400 cursor-not-allowed opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950 shadow-xs'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  {item.tag && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 font-normal">
                      {item.tag}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile / Logout */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/80 space-y-2">
          {revisionCount > 0 && activeModule === 'dms' && (
            <p className="text-[11px] text-amber-800 font-semibold flex items-center gap-1.5 px-2 py-1 bg-amber-50 rounded-lg border border-amber-200">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{revisionCount} ማሻሻያ የሚሹ ሰነዶች አሉ</span>
            </p>
          )}

          <button
            onClick={onLogout}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>ከመለያው ውጣ</span>
          </button>
        </div>
      </aside>
    </>
  );
};
