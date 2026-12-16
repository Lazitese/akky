import React, { useState } from 'react';
import { X, Compass, Calendar, MapPin, Send } from 'lucide-react';
import { User } from '../../types/auth';
import { Woreda } from '../../types/dms';
import { MemberProfile, TaskAssignment } from '../../types/hrms';

interface TaskAssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  members: MemberProfile[];
  woredas: Woreda[];
  onCreateTask: (task: TaskAssignment) => void;
}

export const TaskAssignModal: React.FC<TaskAssignModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  members,
  woredas,
  onCreateTask,
}) => {
  const isWoredaRole =
    currentUser.role === 'WOREDA_SUPER_ADMIN' || currentUser.role === 'WOREDA_SECTOR_ADMIN';

  const scopedMembers = isWoredaRole && currentUser.woredaId
    ? members.filter((m) => m.woredaId === currentUser.woredaId)
    : members;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [memberId, setMemberId] = useState(scopedMembers[0]?.id || members[0]?.id || '');
  const [woredaId, setWoredaId] = useState(
    currentUser.woredaId || woredas[3]?.id || 'wor-04'
  );
  const [targetLocationName, setTargetLocationName] = useState('');
  const [dueDate, setDueDate] = useState('2017-08-05');
  const [priority, setPriority] = useState<'ከፍተኛ' | 'መካከለኛ' | 'መደበኛ'>('ከፍተኛ');

  if (!isOpen) return null;

  const effectiveWoredaId = isWoredaRole && currentUser.woredaId ? currentUser.woredaId : woredaId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const assignedMember =
      scopedMembers.find((m) => m.id === memberId) || scopedMembers[0] || members[0];
    const woreda = woredas.find((w) => w.id === effectiveWoredaId) || woredas[0];

    const newTask: TaskAssignment = {
      id: `tsk-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || 'በተመደበው ቦታ በአካል በመገኘት በGPS የተረጋገጠ የመስክ ሪፖርት ማቅረብ።',
      assignedToMemberId: assignedMember?.id || 'hrms-1',
      assignedToName: assignedMember?.fullName || 'አመራር',
      assignedToRole: assignedMember?.tier || 'ነባር አባል',
      woredaId: woreda?.id || 'wor-04',
      woredaName: woreda?.name || 'ወረዳ 04',
      targetLocationName: targetLocationName.trim() || `${woreda?.name || 'ወረዳ 04'} ቀጠና ማዕከል`,
      dueDate,
      priority,
      status: 'ተመድቧል',
    };

    onCreateTask(newTask);
    setTitle('');
    setDescription('');
    setTargetLocationName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full shadow-2xl overflow-hidden animate-fadeIn">
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Compass className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">አዲስ የመስክ ስምሪት ምደባ (Task Assignment)</h3>
              <p className="text-[11px] text-blue-100/80">
                በGPS ቦታ ማረጋገጫ የሚመለስ የአመራርና አባላት ስምሪት
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            aria-label="ዝጋ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">የስምሪቱ ርዕስ *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ለምሳሌ፦ የወረዳ 04 የገበያ ማረጋጊያ ቁጥጥር ስምሪት"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">የተመደበ አመራር / አባል</label>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
              >
                {scopedMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.tier})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ወረዳ</label>
              <select
                value={effectiveWoredaId}
                disabled={isWoredaRole}
                onChange={(e) => setWoredaId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs disabled:bg-slate-100 disabled:text-slate-500"
              >
                {woredas.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> የስምሪት ቦታ
              </label>
              <input
                type="text"
                value={targetLocationName}
                onChange={(e) => setTargetLocationName(e.target.value)}
                placeholder="ቀጠና ሀ ማዕከል"
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> ማጠናቀቂያ ቀን
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ቅድሚያ ደረጃ</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'ከፍተኛ' | 'መካከለኛ' | 'መደበኛ')}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
              >
                <option value="ከፍተኛ">ከፍተኛ</option>
                <option value="መካከለኛ">መካከለኛ</option>
                <option value="መደበኛ">መደበኛ</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">የስምሪቱ ዝርዝር መመሪያ</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="የሚከናወኑ ዋና ዋና ተግባራት..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
            >
              ሰርዝ
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <Send className="w-3.5 h-3.5 text-amber-400" />
              <span>ስምሪት መድብ</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
