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
        className={`fixed md:sticky top-0 left-0 z-50 flex h-screen w-[280px] shrink-0 overflow-hidden border-r border-[#e2e8f0] bg-white shadow-[0_3px_14px_rgba(34,23,122,0.08)] transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* LEFT BRAND RAIL (#22177a + aligned #fbbf24 bottom accent & emblem) */}
        <div
          aria-hidden="true"
          className="relative z-10 flex w-[24px] shrink-0 flex-col items-center justify-end bg-[#22177a] pb-[14px] select-none"
        >
          {/* Centered Vertical Gold Rail */}
          <span className="mb-[12px] h-[78px] w-[2.5px] rounded-full bg-[#fbbf24]" />

          {/* Centered Brand Mark */}
          <svg viewBox="0 0 24 24" fill="none" className="h-[15px] w-[15px] text-[#fbbf24]">
            <path d="M4 19L19 4L21.5 6.5L9.5 19H4Z" fill="currentColor" />
            <path
              d="M5.5 20C9.5 14.5 14.5 11.5 21 11.5C17 15 13 19.5 5.5 20Z"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* TOP-LEFT SMOOTH DIAGONAL RIBBON (flush transition into w-[24px] rail, zero jagged edges) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 54 90"
          className="pointer-events-none absolute left-0 top-0 z-20 h-[90px] w-[54px]"
          preserveAspectRatio="none"
        >
          {/* Bold gold angled ribbon */}
          <polygon points="32,0 44,0 24,72 16,60" fill="#fbbf24" />
          {/* Navy top shoulder meeting rail smoothly at x=24 */}
          <polygon points="0,0 33,0 24,42 24,90 0,90" fill="#22177a" />
        </svg>

        {/* SIDEBAR CONTENT COLUMN (dividers run flush from rail to right border) */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col bg-white">
          {/* BRAND HEADER */}
          <div className="flex h-[90px] shrink-0 items-center justify-between gap-2 border-b border-[#e2e8f0] pl-[20px] pr-[12px]">
            <div className="flex min-w-0 items-center gap-[10px]">
              <img
                src="/prosperity-logo.png"
                alt="የኢትዮጵያ ብልፅግና ፓርቲ"
                className="h-[46px] w-[46px] shrink-0 rounded-full bg-white object-contain"
              />

              <div className="min-w-0">
                <p className="truncate text-[11.5px] font-extrabold leading-[1.35] text-[#22177a]">
                  የአቃቂ ቃሊቲ ብልፅግና ፓርቲ
                </p>
                <p className="truncate text-[10.5px] font-semibold text-[#22177a]/80">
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

          {/* USER PROFILE ROW */}
          <div className="relative flex h-[64px] shrink-0 items-center gap-[10px] border-b border-[#e2e8f0] px-[14px]">
            <div className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full bg-[#eeebfa]">
              <UsersRound size={18} className="text-[#64748b]" />
            </div>

            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex min-w-0 flex-1 items-center justify-between gap-1.5"
            >
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[11.5px] font-bold text-[#0f172a]">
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
              <div className="absolute left-3 right-3 top-[58px] z-50 rounded-xl border border-[#e2e8f0] bg-white p-1.5 shadow-lg">
                {onOpenSwitchRole && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenSwitchRole();
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-[11px] font-semibold text-[#22177a] hover:bg-[#f1efff]"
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
                  className="block w-full rounded-lg px-3 py-2 text-left text-[11px] font-semibold text-[#22177a] hover:bg-[#f1efff]"
                >
                  ወደ ሁሉም ፖርታሎች (All Portals)
                </button>
              </div>
            )}
          </div>

          {/* MAIN MENU */}
          <div className="min-h-0 flex-1 overflow-y-auto px-[12px] pt-[12px] pb-2">
            <p className="mb-[8px] px-[6px] text-[11px] font-extrabold text-[#22177a]">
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
                    className={`flex h-[36px] shrink-0 items-center gap-[10px] rounded-[10px] px-[10px] transition-colors ${
                      active
                        ? 'bg-[#22177a] text-white'
                        : 'text-[#22177a] hover:bg-[#f1efff]'
                    }`}
                  >
                    <Icon size={16} strokeWidth={2.1} className="shrink-0" />

                    <span className="min-w-0 flex-1 truncate text-left text-[12px] font-semibold">
                      {item.label}
                    </span>

                    {item.badge !== undefined && (
                      <span
                        className={`flex h-[20px] min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold ${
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
          <div className="shrink-0 border-t border-[#e2e8f0] px-[12px] pb-[12px] pt-[8px]">
            {bottomNavigation.length > 0 && (
              <nav className="mb-[10px] flex flex-col gap-[2px]">
                {bottomNavigation.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled
                      className="flex h-[28px] items-center gap-[10px] rounded-lg px-[10px] text-[#22177a]/55 cursor-not-allowed"
                    >
                      <Icon size={14} strokeWidth={2} className="shrink-0" />
                      <span className="min-w-0 flex-1 truncate text-left text-[11px] font-semibold">
                        {item.label}
                      </span>
                      <span className="rounded-full bg-[#eeebfa] px-2 py-0.5 text-[9.5px] font-semibold text-[#22177a]/75 shrink-0">
                        {item.tag}
                      </span>
                    </button>
                  );
                })}
              </nav>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="flex h-[36px] w-full items-center justify-center gap-[8px] rounded-[10px] bg-[#22177a] text-[12px] font-bold text-white transition hover:bg-[#1a1163] active:scale-[0.98]"
            >
              <LogOut size={15} />
              መውጫ
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
