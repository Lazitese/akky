import React from 'react';
import { X, UserCheck, CheckCircle2 } from 'lucide-react';
import { User, PRESET_USERS } from '../types/auth';

interface RoleSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onSelectUser: (user: User) => void;
}

export const RoleSwitcherModal: React.FC<RoleSwitcherModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectUser,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full shadow-lg overflow-hidden animate-fadeIn">
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <UserCheck className="w-4 h-4 text-amber-300" />
            <span>የተጠቃሚ ሚና ቀይር</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white transition-colors"
            aria-label="ዝጋ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-500">
            የተለያዩ የመዋቅር እርከኖችን ለመመልከት ሚና ይምረጡ
          </p>

          <div className="space-y-1.5">
            {PRESET_USERS.map((u) => {
              const isSelected = u.id === currentUser.id;
              return (
                <button
                  key={u.id}
                  onClick={() => {
                    onSelectUser(u);
                    onClose();
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-lg text-left border text-xs flex items-center justify-between transition-colors ${
                    isSelected
                      ? 'border-[#22177a] bg-slate-50 font-semibold text-slate-900'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-slate-900 truncate">{u.roleTitleAmharic}</div>
                    <div className="text-[11px] text-slate-500 font-normal">{u.name}</div>
                  </div>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-[#22177a] shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              ዝጋ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
