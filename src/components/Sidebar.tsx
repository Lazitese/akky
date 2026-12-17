'use client';

import React, { useState } from 'react';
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
  UsersRound,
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
  const [profileOpen, setProfileOpen] = useState(false);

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

  const mainNavigation = menuItems.filter((item) => item.active);
  const bottomNavigation = menuItems.filter((item) => !item.active);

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

      {/* Bold Accent Branded Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 flex h-screen w-[264px] shrink-0 overflow-hidden border-r border-[#e2e8f0] bg-white shadow-[0_3px_14px_rgba(34,23,122,0.08)] transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* LEFT BRAND RAIL */}
        <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[32px] bg-[#22177a]" />

        {/* TOP GOLD DIAGONAL */}
        <div
          aria-hidden="true"
          className="absolute left-[20px] top-0 h-[104px] w-[38px] bg-[#fbbf24]"
          style={{
            clipPath: 'polygon(100% 0, 100% 0, 0 55%, 0 100%)',
          }}
        />

        {/* TOP NAVY DIAGONAL SHAPE */}
        <div
          aria-hidden="true"
          className="absolute left-[20px] top-0 h-[105px] w-[38px] bg-[#22177a]"
          style={{
            clipPath: 'polygon(100% 0, 0 0, 0 100%, 48% 100%, 0 75%)',
          }}
        />

        {/* BOTTOM GOLD RAIL */}
        <div
          aria-hidden="true"
          className="absolute bottom-[40px] left-[20px] z-20 h-[87px] w-[3px] rounded-full bg-[#fbbf24]"
        />

        {/* BRAND SYMBOL */}
        <div
          aria-hidden="true"
          className="absolute bottom-[8px] left-[7px] z-20 flex h-5 w-5 items-center justify-center"
        >
          <svg viewBox="0 0 32 32" fill="none" className="h-full w-full">
            <path d="M5 25L24 5L27 8L12 25H5Z" fill="#fbbf24" />
            <path d="M7 26C12 19 18 15 27 15C22 19 17 25 7 26Z" fill="#fbbf24" />
            <path
              d="M8 29C14 27 19 23 25 19"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* SIDEBAR CONTENT */}
        <div className="relative z-10 ml-[32px] flex min-w-0 flex-1 flex-col px-[10px]">
          {/* BRAND HEADER */}
          <div className="flex h-[91px] shrink-0 items-center justify-between gap-2 border-b border-[#e2e8f0] pl-[6px] pr-[2px]">
            <div className="flex min-w-0 items-center gap-[8px]">
              <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#22177a] bg-white p-0.5">
                <img
                  src="/prosperity-logo.png"
                  alt="የኢትዮጵያ ብልፅግና ፓርቲ"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <p className="truncate text-[11px] font-extrabold leading-[1.35] text-[#22177a]">
                  የአቃቂ ቃሊቲ ብልፅግና ፓርቲ
                </p>
                <p className="truncate text-[10px] font-semibold text-[#22177a]/80">
                  ቅርንጫፍ ጽሕፈት ቤት
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#e2e8f0] p-1 text-[#22177a] hover:bg-[#f1efff] md:hidden shrink-0"
              aria-label="ዝጋ"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* USER PROFILE */}
          <div className="relative flex h-[64px] shrink-0 items-center gap-[8px] border-b border-[#e2e8f0] px-[2px]">
            <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#eeebfa]">
              <UsersRound size={18} className="text-[#64748b]" />
            </div>

            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex min-w-0 flex-1 items-center justify-between gap-1"
            >
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[11px] font-bold text-[#0f172a]">
                    {currentUser.name}
                  </span>
                  <span className="h-[6px] w-[6px] shrink-0 rounded-full bg-emerald-500" />
                </div>
                <p className="truncate text-[10px] text-[#64748b]">
                  {currentUser.roleTitleAmharic}
                </p>
              </div>

              <ChevronDown
                size={14}
                className={`shrink-0 text-[#22177a] transition-transform ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {profileOpen && (
              <div className="absolute left-0 right-0 top-[58px] z-50 rounded-lg border border-[#e2e8f0] bg-white p-1.5 shadow-lg">
                {onOpenSwitchRole && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenSwitchRole();
                    }}
                    className="block w-full rounded-md px-3 py-2 text-left text-[11px] font-medium text-[#22177a] hover:bg-[#f1efff]"
                  >
                    ሚና / መለያ ቀይር (Switch Role)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="block w-full rounded-md px-3 py-2 text-left text-[11px] font-medium text-[#22177a] hover:bg-[#f1efff]"
                >
                  ወደ ሁሉም ፖርታሎች (All Portals)
                </button>
              </div>
            )}
          </div>

          {/* MAIN MENU */}
          <div className="min-h-0 flex-1 overflow-y-auto pt-[10px] pb-2">
            <p className="mb-[7px] px-[4px] text-[10.5px] font-extrabold text-[#22177a]">
              ዋና ምናሌ
            </p>

            <nav className="flex flex-col gap-[3px]">
              {mainNavigation.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeModule;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item.id)}
                    className={`flex h-[34px] shrink-0 items-center gap-[9px] rounded-[9px] px-[8px] transition-colors ${
                      active
                        ? 'bg-[#22177a] text-white shadow-sm'
                        : 'text-[#22177a] hover:bg-[#f1efff]'
                    }`}
                  >
                    <Icon size={15} strokeWidth={2.2} className="shrink-0" />

                    <span className="min-w-0 flex-1 truncate text-left text-[11.5px] font-semibold">
                      {item.label}
                    </span>

                    {item.badge !== undefined && (
                      <span
                        className={`flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                          active
                            ? 'bg-[#fbbf24] text-[#22177a]'
                            : 'bg-[#eeebfa] text-[#22177a]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* BOTTOM NAVIGATION (Upcoming modules) + LOGOUT */}
          <div className="shrink-0 border-t border-[#e2e8f0] pb-[10px] pt-[7px]">
            {bottomNavigation.length > 0 && (
              <nav className="mb-[8px] flex flex-col gap-[2px]">
                {bottomNavigation.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled
                      className="flex h-[27px] items-center gap-[9px] rounded-lg px-[8px] text-[#22177a]/55 cursor-not-allowed"
                    >
                      <Icon size={14} strokeWidth={2} className="shrink-0" />
                      <span className="min-w-0 flex-1 truncate text-left text-[11px] font-semibold">
                        {item.label}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#eeebfa] text-[#22177a]/75 font-semibold shrink-0">
                        {item.tag}
                      </span>
                    </button>
                  );
                })}
              </nav>
            )}

            {revisionCount > 0 && activeModule === 'dms' && (
              <p className="mb-2 text-[10.5px] text-amber-800 font-semibold flex items-center gap-1.5 px-2 py-1 bg-amber-50 rounded-lg border border-amber-200">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="truncate">{revisionCount} ማሻሻያ የሚሹ ሰነዶች</span>
              </p>
            )}

            {/* LOGOUT */}
            <button
              type="button"
              onClick={onLogout}
              className="flex h-[34px] w-full items-center justify-center gap-[7px] rounded-[10px] bg-[#22177a] text-[11.5px] font-bold text-white transition hover:bg-[#1a1163] active:scale-[0.98]"
            >
              <LogOut size={14} />
              መውጫ
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
