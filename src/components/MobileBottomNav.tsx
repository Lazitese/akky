import React from 'react';
import {
  FolderArchive,
  TrendingUp,
  Users,
  BookOpen,
  GraduationCap,
  Menu,
} from 'lucide-react';
import { ActiveModuleType } from './Sidebar';

interface MobileBottomNavProps {
  activeModule: ActiveModuleType;
  onSelectModule: (module: ActiveModuleType) => void;
  onOpenSidebar: () => void;
  meetingCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeModule,
  onSelectModule,
  onOpenSidebar,
  meetingCount = 0,
}) => {
  const navItems: {
    id: ActiveModuleType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dms', label: 'ማህደር', icon: FolderArchive },
    { id: 'trends', label: 'አዝማሚያ', icon: TrendingUp },
    { id: 'meetings', label: 'ስብሰባ', icon: Users, badge: meetingCount },
    { id: 'ideabank', label: 'ሀሳብ', icon: BookOpen },
    { id: 'elibrary', label: 'ላይብራሪ', icon: GraduationCap },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] z-40 md:hidden px-1.5 py-1.5">
      <div className="flex items-center justify-around gap-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectModule(item.id)}
              className={`flex-1 py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all relative ${
                isActive
                  ? 'bg-[#22177a] text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-500'}`}
                />
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 text-[8.5px] min-w-[14px] h-3.5 px-1 rounded-full flex items-center justify-center font-black ${
                      isActive
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-[#22177a] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[9.5px] font-bold leading-tight truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}

        <button
          onClick={onOpenSidebar}
          className="flex-1 py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-all"
          aria-label="ሁሉንም ሜኑ ክፈት"
        >
          <Menu className="w-4 h-4 text-slate-600" />
          <span className="text-[9.5px] font-bold leading-tight">ተጨማሪ</span>
        </button>
      </div>
    </nav>
  );
};
