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
  docCount?: number;
  trendCount?: number;
  ideaCount?: number;
  libraryCount?: number;
  meetingCount?: number;
  memberCount?: number;
  opinionCount?: number;
  competitionCount?: number;
  surveysCount?: number;
  complaintsCount?: number;
  revisionCount?: number;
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
  activeModule,
  onSelectModule,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);

  const isGrassrootsLeader =
    currentUser.role === 'FAMILY_LEADER' || currentUser.role === 'HIBRET_LEADER';

  const allMenuItems = [
    { id: 'dms', label: 'የሰነድ ማህደር', icon: FolderArchive, active: true },
    { id: 'trends', label: 'አዝማሚያና ሁኔታ ትንተና', icon: TrendingUp, active: true },
    { id: 'meetings', label: 'የስብሰባ አስተዳደር', icon: Users, active: true },
    { id: 'ideabank', label: 'የእውቀትና ሀሳብ ባንክ', icon: BookOpen, active: true },
    { id: 'elibrary', label: 'ዲጂታል ቤተ-መጽሐፍት', icon: GraduationCap, active: true },
    { id: 'public_opinion', label: 'የህዝብ አተያይ', icon: MessageCircle, active: true },
    { id: 'qa_competition', label: 'የጥያቄና መልስ ውድድር', icon: Trophy, active: true },
    { id: 'hrms', label: 'የአባላት መረጃ ቋት', icon: UserCheck, active: true },
    { id: 'surveys', label: 'የዳሰሳ ጥናት', icon: ClipboardList, active: true },
    { id: 'complaints', label: 'ቅሬታ፣ ጥቆማ እና ቀጠሮ', icon: MessageSquareWarning, active: true },
    { id: 'finance', label: 'ፋይናንስና ንብረት', icon: CreditCard, active: false },
    { id: 'dispatch', label: 'ወረቀት-አልባ ግንኙነት', icon: Send, active: false },
    { id: 'supervision', label: 'ዲጂታል የምዘና መተግበሪያ', icon: ShieldCheck, active: false },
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
  const upcomingNavigation = menuItems.filter((item) => !item.active);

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

      {/* Corporate Branded Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 flex h-screen w-[268px] shrink-0 overflow-hidden border-r border-slate-200 bg-white transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Architectural Left Prosperity Accent Rail (6px segmented precision bar) */}
        <div aria-hidden="true" className="flex w-[6px] shrink-0 flex-col">
          <div className="h-[144px] w-full bg-[#22177a]" />
          <div className="flex flex-1 w-full">
            <div className="w-[3px] h-full bg-[#0284c7]" />
            <div className="w-[3px] h-full bg-[#fbbf24]" />
          </div>
          <div className="h-[96px] w-full bg-[#22177a]" />
        </div>

        {/* Main Sidebar Content */}
        <div className="flex min-w-0 flex-1 flex-col bg-white">
          {/* Corporate Brand Header */}
          <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-slate-100 px-4 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src="/prosperity-logo.png"
                alt="ብልፅግና ፓርቲ"
                className="h-10 w-10 shrink-0 rounded-full bg-white object-contain"
              />
              <div className="min-w-0">
                <p className="truncate text-[12px] font-bold tracking-tight text-[#22177a]">
                  የአቃቂ ቃሊቲ ክ/ከተማ
                </p>
                <p className="truncate text-[10.5px] font-medium text-slate-500">
                  ብልፅግና ፓርቲ ቅ/ጽ/ቤት
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:bg-slate-50 md:hidden shrink-0"
              aria-label="ዝጋ"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Sleek Corporate User Profile Row */}
          <div className="relative border-b border-slate-100 px-4 py-3">
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 px-2.5 py-2 text-left hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#22177a] text-white">
                  <UserIcon className="h-4 w-4 text-[#fbbf24]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[11.5px] font-semibold text-slate-900">
                      {currentUser.name}
                    </span>
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  </div>
                  <div className="truncate text-[10px] text-slate-500">
                    {currentUser.roleTitleAmharic}
                  </div>
                </div>
              </div>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {profileOpen && (
              <div className="absolute left-4 right-4 top-[56px] z-50 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
                {onOpenSwitchRole && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenSwitchRole();
                    }}
                    className="block w-full rounded-md px-3 py-2 text-left text-[11px] font-medium text-slate-700 hover:bg-slate-50 hover:text-[#22177a]"
                  >
                    ሚና / መለያ ቀይር
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="block w-full rounded-md px-3 py-2 text-left text-[11px] font-medium text-slate-700 hover:bg-slate-50 hover:text-[#22177a]"
                >
                  ወደ ሁሉም ፖርታሎች
                </button>
              </div>
            )}
          </div>

          {/* Corporate Navigation List (Zero numeric badges) */}
          <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
            <div className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              ዋና ሞጁሎች
            </div>

            <div className="space-y-0.5">
              {mainNavigation.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeModule;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item.id)}
                    className={`relative flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[12px] transition-colors ${
                      active
                        ? 'bg-[#22177a]/[0.08] font-semibold text-[#22177a]'
                        : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#22177a]"
                      />
                    )}
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-[#22177a]' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Upcoming Modules (Muted, subtle label at bottom) */}
            {upcomingNavigation.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  በቅርቡ የሚጨመሩ
                </div>
                <div className="space-y-0.5">
                  {upcomingNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled
                        className="flex h-8 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-[11.5px] font-medium text-slate-400 cursor-not-allowed"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Icon className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                          <span className="truncate">{item.label}</span>
                        </div>
                        <span className="text-[9.5px] font-medium text-slate-400 shrink-0">
                          በቅርቡ
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </nav>

          {/* Corporate Navy Brand Footer + Crisp Hairline */}
          <div className="shrink-0">
            <div className="flex h-[2px] w-full">
              <div className="w-1/2 bg-[#0284c7]" />
              <div className="w-1/2 bg-[#fbbf24]" />
            </div>
            <div className="bg-[#22177a] px-3.5 py-3 space-y-2">
              <button
                type="button"
                onClick={onLogout}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 hover:bg-white/20 text-[11.5px] font-semibold text-white transition-colors"
              >
                <LogOut className="h-3.5 w-3.5 text-[#fbbf24]" />
                <span>ውጣ / ሁሉም ፖርታሎች</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
