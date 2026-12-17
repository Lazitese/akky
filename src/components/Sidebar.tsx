'use client';

import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ChevronsUpDown,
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

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/35 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:sticky top-0 left-0 z-50 flex h-screen w-[268px] shrink-0 overflow-hidden border-r border-slate-200 bg-white text-slate-900 transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Architectural Prosperity Brand Edge Spine */}
        <div aria-hidden="true" className="flex w-1 shrink-0 flex-col">
          <div className="h-16 w-full bg-[#1E3A8A]" />
          <div className="h-4 w-full bg-[#F59E0B]" />
          <div className="h-4 w-full bg-[#0284C7]" />
          <div className="flex-1 w-full bg-[#1E3A8A]/15" />
        </div>

        {/* Pure White Sidebar Column */}
        <div className="flex min-w-0 flex-1 flex-col bg-white">
          {/* Brand Header with Subtle Architectural Crest Watermark */}
          <div className="relative flex h-16 shrink-0 items-center justify-between gap-3 overflow-hidden border-b border-slate-200 px-4">
            <svg
              aria-hidden="true"
              viewBox="0 0 120 64"
              fill="none"
              className="pointer-events-none absolute right-0 top-0 h-16 w-28 text-[#1E3A8A]/[0.05]"
            >
              <path
                d="M44 64L84 8L120 44V64H44Z"
                fill="currentColor"
              />
              <path
                d="M72 64L98 28L120 50V64H72Z"
                fill="#D97706"
                fillOpacity="0.45"
              />
            </svg>

            <div className="relative z-10 flex min-w-0 items-center gap-3">
              <CivicEmblem size="md" tone="light" />
              <div className="min-w-0">
                <div className="truncate text-[14px] font-semibold leading-tight text-[#1E3A8A]">
                  አቃቂ ቃሊቲ
                </div>
                <div className="truncate text-[11px] font-medium leading-tight text-slate-600 mt-0.5">
                  ብልፅግና ፓርቲ ቅ/ጽ/ቤት
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors md:hidden"
              aria-label="ዝጋ"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Grouped Navigation */}
          <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-5 space-y-6">
            {groupOrder.map((groupId) => {
              const items = visibleItems.filter((item) => item.group === groupId);
              if (items.length === 0) return null;

              const groupMeta = NAV_GROUP_LABELS[groupId];
              const isRoadmap = groupId === 'roadmap';

              return (
                <div
                  key={groupId}
                  className={isRoadmap ? 'border-t border-slate-200 pt-5' : ''}
                >
                  <div className="mb-2 px-3 text-[11px] font-medium text-slate-500">
                    {groupMeta.titleAm}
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
                            className="flex h-9 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-slate-400 cursor-not-allowed"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <Icon className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.5} />
                              <span className="truncate text-[13px] font-normal">
                                {item.labelAm}
                              </span>
                            </div>
                            <span className="shrink-0 text-[11px] font-normal text-slate-400">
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
                          className={`flex h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-[13px] transition-colors duration-150 ${
                            isActive
                              ? 'bg-[#1E3A8A] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                              : 'font-normal text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-[#FBBF24]' : 'text-slate-500'
                            }`}
                            strokeWidth={1.5}
                          />
                          <span className="min-w-0 flex-1 truncate">
                            {item.labelAm}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Branded Pure-White Operator & Portal Dock */}
          <div className="shrink-0 bg-white">
            <div aria-hidden="true" className="flex h-[2px] w-full">
              <div className="flex-[3] bg-[#1E3A8A]" />
              <div className="flex-[2] bg-[#0284C7]" />
              <div className="flex-1 bg-[#F59E0B]" />
            </div>

            <div className="p-3 space-y-2">
              <div className="relative">
                {profileOpen && (
                  <div className="absolute bottom-full left-0 right-0 z-50 mb-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                    {onOpenSwitchRole && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onOpenSwitchRole();
                        }}
                        className="flex h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-[12.5px] font-normal text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                      >
                        <ArrowLeftRight className="h-4 w-4 shrink-0 text-slate-500" strokeWidth={1.5} />
                        <span>ሚና / መለያ ቀይር</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="flex h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-[12.5px] font-normal text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    >
                      <LayoutGrid className="h-4 w-4 shrink-0 text-slate-500" strokeWidth={1.5} />
                      <span>ወደ ሁሉም ፖርታሎች</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left hover:border-[#1E3A8A]/35 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E3A8A] text-[12px] font-semibold text-[#FBBF24]">
                      {userInitial}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[12.5px] font-medium text-slate-900">
                        {currentUser.name}
                      </div>
                      <div className="truncate text-[11px] font-normal text-slate-500">
                        {currentUser.roleTitleAmharic}
                      </div>
                    </div>
                  </div>
                  <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.5} />
                </button>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#1E3A8A]/20 bg-[#1E3A8A]/[0.04] hover:bg-[#1E3A8A]/[0.09] text-[12.5px] font-medium text-[#1E3A8A] transition-colors"
              >
                <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>ሁሉም ፖርታሎች ውጣ</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
