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

      {/* Option 5: Brand Horizon Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 flex h-screen w-[280px] shrink-0 flex-col overflow-hidden border-r border-[#e2e8f0] bg-white shadow-[0_3px_14px_rgba(34,23,122,0.08)] transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* TOP + MIDDLE WHITE CONTENT BODY */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col pl-[16px]">
          {/* LEFT THREE-TONE PROSPERITY HORIZON FRAME (#22177a + #0284c7 + #fbbf24) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 22 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-y-0 left-0 z-20 h-full w-[16px]"
          >
            {/* Top solid deep navy band stepping diagonally */}
            <polygon points="0,0 20,0 20,245 0,285" fill="#22177a" />
            {/* Middle Prosperity Sky Blue (#0284c7) outer stripe */}
            <polygon points="0,285 9,267 9,850 0,820" fill="#0284c7" />
            {/* Inner Sun Gold (#fbbf24) bevel stripe */}
            <polygon points="9,267 15,255 15,870 9,850" fill="#fbbf24" />
            {/* Bottom deep navy bevel joining seamlessly into the dark footer */}
            <polygon points="0,820 15,870 20,886 20,1000 0,1000" fill="#22177a" />
          </svg>
          {/* BRAND HEADER */}
          <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-5 pb-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src="/prosperity-logo.png"
                alt="የኢትዮጵያ ብልፅግና ፓርቲ"
                className="h-[46px] w-[46px] shrink-0 rounded-full bg-white object-contain"
              />
              <div className="min-w-0">
                <p className="truncate text-[12px] font-extrabold leading-snug text-[#22177a]">
                  የአቃቂ ቃሊቲ ብልፅግና ፓርቲ
                </p>
                <p className="truncate text-[10.5px] font-semibold text-slate-600">
                  ቅርንጫፍ ጽሕፈት ቤት
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 p-1 text-[#22177a] hover:bg-slate-50 md:hidden shrink-0"
              aria-label="ዝጋ"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* FRAMED USER PROFILE CARD (Option 5 style) */}
          <div className="px-4 pb-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-left hover:border-[#22177a]/40 transition-colors"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#eeebfa]">
                    <UsersRound size={17} className="text-[#22177a]" />
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] font-bold text-[#0f172a]">
                      {currentUser.name}
                    </div>
                    <div className="truncate text-[10px] text-slate-500">
                      {currentUser.roleTitleAmharic}
                    </div>
                  </div>
                </div>
                <ChevronDown
                  size={14}
                  className={`shrink-0 text-[#22177a] transition-transform ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute left-0 right-0 top-[54px] z-50 rounded-xl border border-[#e2e8f0] bg-white p-1.5 shadow-lg">
                  {onOpenSwitchRole && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenSwitchRole();
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-[11px] font-semibold text-[#22177a] hover:bg-[#eeebfa]/60"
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
                    className="block w-full rounded-lg px-3 py-2 text-left text-[11px] font-semibold text-[#22177a] hover:bg-[#eeebfa]/60"
                  >
                    ወደ ሁሉም ፖርታሎች (All Portals)
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* MAIN MENU LINKS */}
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-1">
            <nav className="flex flex-col gap-[3px]">
              {mainNavigation.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeModule;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item.id)}
                    className={`flex h-[36px] shrink-0 items-center gap-[10px] rounded-[10px] px-3 transition-colors ${
                      active
                        ? 'bg-[#eeebfa] text-[#22177a] font-bold'
                        : 'text-slate-700 font-semibold hover:bg-slate-50 hover:text-[#22177a]'
                    }`}
                  >
                    <Icon
                      size={16}
                      strokeWidth={active ? 2.4 : 2}
                      className={`shrink-0 ${active ? 'text-[#22177a]' : 'text-[#22177a]/75'}`}
                    />

                    <span className="min-w-0 flex-1 truncate text-left text-[12px]">
                      {item.label}
                    </span>

                    {item.badge !== undefined && (
                      <span
                        className={`flex h-[20px] min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold ${
                          active
                            ? 'bg-[#fbbf24] text-[#22177a]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* UPCOMING PRESENTATION MODULES (በቅርቡ) AT BOTTOM */}
              {bottomNavigation.length > 0 && (
                <div className="mt-2.5 space-y-1 border-t border-slate-100 pt-2.5">
                  {bottomNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled
                        className="flex h-[28px] w-full items-center gap-[10px] rounded-lg px-3 text-slate-400 cursor-not-allowed"
                      >
                        <Icon size={14} strokeWidth={2} className="shrink-0 text-slate-400" />
                        <span className="min-w-0 flex-1 truncate text-left text-[11px] font-semibold">
                          {item.label}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-semibold text-slate-500 shrink-0">
                          {item.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </nav>
          </div>
        </div>

        {/* SOLID NAVY FOOTER HORIZON BAND (Option 5 signature bottom block) */}
        <div className="relative z-10 shrink-0 bg-[#22177a] pl-[24px] pr-3.5 pt-3 pb-3.5 space-y-2 border-t-2 border-[#fbbf24]">
          {onOpenSwitchRole && (
            <button
              type="button"
              onClick={onOpenSwitchRole}
              className="flex h-[34px] w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-[11.5px] font-semibold text-white transition-colors"
            >
              <UsersRound size={14} className="text-[#fbbf24]" />
              <span>ሚና / መለያ ቀይር</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="flex h-[34px] w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-[11.5px] font-bold text-white transition-colors"
          >
            <LogOut size={14} className="text-[#fbbf24]" />
            <span>ውጣ / ሁሉም ፖርታሎች</span>
          </button>
        </div>
      </aside>
    </>
  );
};
