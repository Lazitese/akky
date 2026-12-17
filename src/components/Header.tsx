import React from 'react';
import { ChevronsUpDown, Landmark, LayoutGrid, Menu } from 'lucide-react';
import { User } from '../types/auth';
import { ActiveModuleType } from './Sidebar';
import { getModuleMeta } from './brand/navigationCatalog';

interface HeaderProps {
  onOpenSidebar: () => void;
  currentUser: User;
  onOpenSwitchRole: () => void;
  activeModule: ActiveModuleType;
  onOpenPortalsHub?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSidebar,
  currentUser,
  onOpenSwitchRole,
  activeModule,
  onOpenPortalsHub,
}) => {
  const moduleMeta = getModuleMeta(activeModule);
  const ActiveIcon = moduleMeta.icon;
  const userInitial = currentUser.name.trim().charAt(0) || 'አ';
  const scopeLabel =
    currentUser.woredaName ||
    currentUser.sectorName ||
    'ማዕከላዊ አስተዳደር (HQ)';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Trigger + Active Module Crest & Breadcrumb */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 transition-colors md:hidden"
            aria-label="ሜኑ"
          >
            <Menu className="h-4 w-4" strokeWidth={1.7} />
          </button>

          <img
            src="/prosperity-logo.png"
            alt="ብልፅግና ፓርቲ"
            className="h-8 w-8 shrink-0 object-contain md:hidden"
          />

          <div
            aria-hidden="true"
            className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#C7D7FE] bg-[#EEF3FF] text-[#1E3A8A]"
          >
            <ActiveIcon className="h-4 w-4" strokeWidth={1.7} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
              <span className="truncate font-medium sm:hidden">አቃቂ ቃሊቲ</span>
              <span className="hidden sm:inline truncate font-medium">አቃቂ ቃሊቲ ብልፅግና ቅ/ጽ/ቤት</span>
              <span className="h-1 w-1 shrink-0 rounded-full bg-[#D97706]" />
              <span className="truncate font-mono text-[10.5px] text-slate-500">
                {moduleMeta.subtitleEn}
              </span>
            </div>
            <h1 className="truncate text-[14px] sm:text-[15px] font-semibold tracking-tight text-slate-900">
              <span className="sm:hidden">{moduleMeta.labelAm}</span>
              <span className="hidden sm:inline">{moduleMeta.headerTitleAm}</span>
            </h1>
          </div>
        </div>

        {/* Right: Scope Badge + All Portals Hub + Operator Switcher */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden xl:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 max-w-[220px]">
            <Landmark className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]" strokeWidth={1.7} />
            <span className="truncate">{scopeLabel}</span>
          </div>

          {onOpenPortalsHub && (
            <button
              type="button"
              onClick={onOpenPortalsHub}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#172E6E] bg-[#1E3A8A] hover:bg-[#172D6E] px-2.5 sm:px-3.5 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors"
              title="ሁሉንም ፖርታሎች በአንድ ገጽ ይመልከቱ"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[#FBBF24]" strokeWidth={1.7} />
              <span className="hidden sm:inline">ሁሉም ፖርታሎች</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSwitchRole}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white hover:border-[#1E3A8A]/40 hover:bg-slate-50 px-2 sm:px-2.5 text-xs font-medium text-slate-900 transition-colors"
            title="ተጠቃሚ ለመቀየር ይጫኑ"
          >
            <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1E3A8A] text-[10.5px] font-semibold text-[#FBBF24]">
              {userInitial}
              <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-white bg-emerald-500" />
            </span>
            <span className="hidden sm:inline truncate font-medium">
              {currentUser.name}
            </span>
            <span className="hidden lg:inline text-[11px] text-slate-500 truncate max-w-[170px]">
              · {currentUser.roleTitleAmharic}
            </span>
            <ChevronsUpDown className="hidden sm:inline h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </header>
  );
};
