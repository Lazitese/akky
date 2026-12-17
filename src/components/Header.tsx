import React from 'react';
import { Menu, LayoutGrid } from 'lucide-react';
import { User } from '../types/auth';
import { ActiveModuleType } from './Sidebar';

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
  const getModuleTitle = () => {
    switch (activeModule) {
      case 'dms':
        return 'የሰነድ እና ፋይል ማህደር';
      case 'trends':
        return 'የወቅታዊ ሁኔታና አዝማሚያ ትንተና';
      case 'ideabank':
        return 'የእውቀትና የሀሳብ ባንክ';
      case 'elibrary':
        return 'ዲጂታል ቤተ-መጽሐፍት';
      case 'meetings':
        return 'የስብሰባ እና ኮንፈረንስ አስተዳደር';
      case 'hrms':
        return 'የአመራርና አባላት መረጃ ቋት እና ስምሪት';
      case 'public_opinion':
        return 'የህዝብ አተያይ መሰብሰቢያ';
      case 'qa_competition':
        return 'የጥያቄ እና መልስ ውድድር';
      case 'surveys':
        return 'የዳሰሳ ጥናት ማካሄጃ መድረክ';
      case 'complaints':
        return 'ቅሬታ፣ ጥቆማ እና ቀጠሮ ማስያዣ';
      default:
        return 'አቃቂ ቃሊቲ ቅርንጫፍ ፅ/ቤት';
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu + Active Module Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenSidebar}
            className="md:hidden p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
            aria-label="ሜኑ"
          >
            <Menu className="w-4 h-4 text-slate-700" />
          </button>

          <img
            src="/prosperity-logo.png"
            alt="ብልፅግና ፓርቲ"
            className="w-7 h-7 object-contain rounded-full border border-slate-200 md:hidden shrink-0"
          />

          <div className="min-w-0">
            <h1 className="font-semibold text-sm text-slate-900 truncate">
              {getModuleTitle()}
            </h1>
            <p className="text-[11px] text-slate-500 truncate">
              የአቃቂ ቃሊቲ ክፍለ ከተማ ብልፅግና ፓርቲ ቅርንጫፍ ጽሕፈት ቤት
            </p>
          </div>
        </div>

        {/* Right: All Portals Hub + User Role Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenPortalsHub && (
            <button
              onClick={onOpenPortalsHub}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-medium transition-colors"
              title="ሁሉንም ፖርታሎች በአንድ ገጽ ይመልከቱ"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">ሁሉም ፖርታሎች</span>
            </button>
          )}

          <button
            onClick={onOpenSwitchRole}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 text-xs font-medium text-slate-800 transition-colors"
            title="ተጠቃሚ ለመቀየር ይጫኑ"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="truncate max-w-[120px] sm:max-w-none">{currentUser.name}</span>
            <span className="text-slate-500 hidden lg:inline text-[11px]">
              · {currentUser.roleTitleAmharic}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
