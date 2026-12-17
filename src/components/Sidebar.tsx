'use client';

import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ChevronsUpDown,
  Layers,
  LayoutGrid,
  LogOut,
  X,
} from 'lucide-react';
import { User } from '../types/auth';
import { CivicEmblem } from './brand/CivicEmblem';
import {
  MODULE_CATALOG,
  NAV_GROUP_LABELS,
  type ModuleNavItem,
  type NavGroupId,
} from './brand/navigationCatalog';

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

const ACTIVE_MODULE_SET = new Set<string>([
  'dms',
  'trends',
  'ideabank',
  'elibrary',
  'meetings',
  'hrms',
  'public_opinion',
  'qa_competition',
  'surveys',
  'complaints',
]);

function getStructuralTierLabel(user: User): string {
  switch (user.role) {
    case 'SUBCITY_SUPER_ADMIN':
      return 'ማዕከላዊ አስተዳደር (HQ)';
    case 'SUBCITY_SECTOR_ADMIN':
      return user.sectorName || 'የክ/ከተማ ዘርፍ';
    case 'SUBCITY_AZMAMIYA_SUBMITTER':
      return 'የክ/ከተማ አዝማሚያ ክፍል';
    case 'WOREDA_SUPER_ADMIN':
      return 'የወረዳ ቅ/ጽ/ቤት';
    case 'WOREDA_SECTOR_ADMIN':
      return user.sectorName || 'የወረዳ ዘርፍ';
    case 'HIBRET_LEADER':
      return user.hibretName || 'የህብረት መዋቅር';
    case 'FAMILY_LEADER':
      return user.familyName || 'የቤተሰብ መዋቅር';
    default:
      return 'የአቃቂ ቃሊቲ መዋቅር';
  }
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

  const canSeeAzmamiya =
    currentUser.role === 'SUBCITY_SUPER_ADMIN' ||
    currentUser.role === 'WOREDA_SUPER_ADMIN' ||
    currentUser.role === 'SUBCITY_AZMAMIYA_SUBMITTER' ||
    currentUser.sectorName === 'የፖለቲካ ዘርፍ';

  const visibleItems: ModuleNavItem[] = isGrassrootsLeader
    ? MODULE_CATALOG.filter((item) =>
        ['meetings', 'ideabank', 'elibrary'].includes(item.id)
      )
    : currentUser.role === 'SUBCITY_AZMAMIYA_SUBMITTER'
    ? MODULE_CATALOG.filter((item) =>
        ['trends', 'ideabank', 'elibrary'].includes(item.id)
      )
    : MODULE_CATALOG.filter((item) =>
        item.id === 'trends' ? canSeeAzmamiya : true
      );

  const groupOrder: NavGroupId[] = ['operations', 'civic', 'roadmap'];

  const handleSelectItem = (itemId: string) => {
    if (ACTIVE_MODULE_SET.has(itemId)) {
      onSelectModule(itemId as ActiveModuleType);
    }
    setActiveTab('overview');
    onClose();
  };

  const userInitial = currentUser.name.trim().charAt(0) || 'አ';
  const tierLabel = getStructuralTierLabel(currentUser);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[2px] md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:sticky top-0 left-0 z-50 flex h-screen w-[272px] shrink-0 overflow-hidden border-r border-[#E4DEC9] bg-[#FDFBF7] text-[#1D1B18] transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Architectural Left Daylight Sovereign Spine */}
        <div aria-hidden="true" className="flex w-[3px] shrink-0 flex-col">
          <div className="h-[68px] w-full bg-[#1E3A8A]" />
          <div className="h-[24px] w-full bg-[#D97706]" />
          <div className="flex-1 w-full bg-[#EAE3D2]" />
        </div>

        {/* Main Daylight Ivory Content Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sovereign Brand Header */}
          <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-[#EAE3D2] px-4 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <CivicEmblem size="md" tone="light" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="text-[13.5px] font-semibold tracking-tight text-[#14161F]">
                    አቃቂ ቃሊቲ
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#D97706] shrink-0" />
                  <span className="text-[12.5px] font-medium text-[#1E3A8A]">
                    መዋቅር
                  </span>
                </div>
                <p className="truncate font-mono text-[10px] text-[#7A7164] mt-0.5">
                  ብልፅግና ቅ/ጽ/ቤት · Civic OS
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E2DACB] bg-white p-1.5 text-[#5E554A] hover:bg-[#F3EFE6] hover:text-[#14161F] md:hidden shrink-0"
              aria-label="ዝጋ"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Structural Tier Context Strip */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#EAE3D2] bg-[#F6F2E9] px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Layers className="h-3.5 w-3.5 shrink-0 text-[#D97706]" strokeWidth={1.7} />
              <span className="truncate text-[11px] font-medium text-[#3D372E]">
                {tierLabel}
              </span>
            </div>
            <span
              className="h-2 w-2 shrink-0 rounded-full border border-white bg-emerald-500"
              title="ንቁ ሁኔታ"
            />
          </div>

          {/* Grouped Workspace Navigation (Zero numeric badges) */}
          <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {groupOrder.map((groupId) => {
              const items = visibleItems.filter((item) => item.group === groupId);
              if (items.length === 0) return null;

              const groupMeta = NAV_GROUP_LABELS[groupId];
              const isRoadmap = groupId === 'roadmap';

              return (
                <div
                  key={groupId}
                  className={isRoadmap ? 'border-t border-[#EAE3D2] pt-4' : ''}
                >
                  <div className="mb-2 flex items-center justify-between px-2.5">
                    <span className="text-[11px] font-medium text-[#6E6558]">
                      {groupMeta.titleAm}
                    </span>
                    <span className="font-mono text-[10px] text-[#9A9080]">
                      {groupMeta.tagEn}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const isActive = item.active && item.id === activeModule;

                      if (!item.active) {
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled
                            className="flex h-8 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-[#8A8173] cursor-not-allowed"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center text-[#A09788]">
                                <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </span>
                              <span className="truncate text-[12px] font-normal">
                                {item.labelAm}
                              </span>
                            </div>
                            <span className="shrink-0 rounded border border-[#E4DEC9] bg-[#F4F0E7] px-1.5 py-0.5 text-[9.5px] font-medium text-[#7A7164]">
                              መጪ
                            </span>
                          </button>
                        );
                      }

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectItem(item.id)}
                          className={`group relative flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left transition-colors duration-150 ${
                            isActive
                              ? 'border border-[#C7D7FE] bg-[#EEF3FF] text-[#172554]'
                              : 'border border-transparent text-[#3F3B36] hover:bg-[#F3EFE6] hover:text-[#14161F]'
                          }`}
                        >
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#1E3A8A]"
                            />
                          )}

                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                              isActive
                                ? 'bg-[#1E3A8A] text-[#FBBF24]'
                                : 'text-[#7A7267] group-hover:text-[#1E3A8A]'
                            }`}
                          >
                            <Icon className="h-4 w-4" strokeWidth={1.6} />
                          </span>

                          <span
                            className={`min-w-0 flex-1 truncate text-[12.5px] ${
                              isActive ? 'font-semibold' : 'font-normal'
                            }`}
                          >
                            {item.labelAm}
                          </span>

                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Bottom Daylight Limestone Operator Dock */}
          <div className="shrink-0 border-t border-[#E4DEC9] bg-[#F6F2E9] p-3 space-y-2">
            <div className="relative">
              {profileOpen && (
                <div className="absolute bottom-full left-0 right-0 z-50 mb-2 rounded-xl border border-[#DDD5C4] bg-white p-1.5 shadow-xl">
                  {onOpenSwitchRole && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenSwitchRole();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[11.5px] font-medium text-[#2E2A24] hover:bg-[#F5F1E8] hover:text-[#1E3A8A] transition-colors"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5 text-[#D97706]" strokeWidth={1.7} />
                      <span>ሚና / መለያ ቀይር</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[11.5px] font-medium text-[#2E2A24] hover:bg-[#F5F1E8] hover:text-[#1E3A8A] transition-colors"
                  >
                    <LayoutGrid className="h-3.5 w-3.5 text-[#1E3A8A]" strokeWidth={1.7} />
                    <span>ወደ ሁሉም ፖርታሎች</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2.5 rounded-xl border border-[#DFD7C6] bg-white px-2.5 py-2 text-left hover:border-[#1E3A8A]/40 hover:bg-[#FAF8F3] transition-colors"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D97706]/30 bg-[#1E3A8A] text-[12px] font-semibold text-[#FBBF24]">
                    {userInitial}
                    <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-white bg-emerald-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium text-[#14161F]">
                      {currentUser.name}
                    </div>
                    <div className="truncate text-[10px] text-[#6E6558]">
                      {currentUser.roleTitleAmharic}
                    </div>
                  </div>
                </div>
                <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-[#8A8070]" strokeWidth={1.6} />
              </button>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="flex h-8 w-full items-center justify-center gap-2 rounded-lg border border-[#DCD4C3] bg-white hover:border-[#1E3A8A]/40 hover:bg-[#EEF3FF] text-[11.5px] font-medium text-[#1E3A8A] transition-colors"
            >
              <LogOut className="h-3.5 w-3.5 text-[#D97706]" strokeWidth={1.6} />
              <span>ሁሉም ፖርታሎች ውጣ</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
