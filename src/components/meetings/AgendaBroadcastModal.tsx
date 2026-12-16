import React, { useState } from 'react';
import { X, Megaphone, Send, Users, Calendar } from 'lucide-react';
import { User } from '../../types/auth';
import { MeetingAgenda, MeetingType } from '../../types/meetings';

interface AgendaBroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  defaultType: MeetingType;
  onPublishAgenda: (agenda: MeetingAgenda) => void;
}

export const AgendaBroadcastModal: React.FC<AgendaBroadcastModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  defaultType,
  onPublishAgenda,
}) => {
  const [meetingType, setMeetingType] = useState<MeetingType>(defaultType);
  const [title, setTitle] = useState('');
  const [periodLabel, setPeriodLabel] = useState(
    defaultType === 'FAMILY_MONTHLY' ? 'ሚያዝያ 2017 ዓ.ም (24ኛ ቀን)' : '4ኛ ሩብ ዓመት 2017 ዓ.ም'
  );
  const [dueDate, setDueDate] = useState('2017-08-24');
  const [summary, setSummary] = useState('');
  const [pointsText, setPointsText] = useState(
    '1. የአካባቢ ልማትና መልካም አስተዳደር አፈጻጸም\n2. የአባላት ተሳትፎና ወርሃዊ መዋጮ ግምገማ\n3. የቀጠና ሰላምና የህዝብ አስተያየት ማሰባሰብ'
  );

  if (!isOpen) return null;

  const smsEstimate = meetingType === 'FAMILY_MONTHLY' ? 58420 : 46700;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const newAgenda: MeetingAgenda = {
      id: `agd-${Date.now()}`,
      meetingType,
      title: title.trim(),
      periodLabel: periodLabel.trim(),
      dueDate,
      summary: summary.trim(),
      discussionPoints: pointsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      publishedBy: `${currentUser.name} (${currentUser.roleTitleAmharic})`,
      publishedAt: new Date().toISOString().split('T')[0],
      smsSentCount: smsEstimate,
    };

    onPublishAgenda(newAgenda);
    setTitle('');
    setSummary('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full shadow-2xl overflow-hidden animate-fadeIn">
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Megaphone className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">አጀንዳ ማውረጃ እና የSMS ጥሪ</h3>
              <p className="text-[11px] text-blue-100/80">
                ለ2,697 ቤተሰቦች እና 467 ህብረቶች በቀጥታ ማስተላለፊያ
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
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMeetingType('FAMILY_MONTHLY');
                setPeriodLabel('ሚያዝያ 2017 ዓ.ም (24ኛ ቀን)');
              }}
              className={`p-2.5 rounded-xl border text-xs font-bold text-left transition-colors ${
                meetingType === 'FAMILY_MONTHLY'
                  ? 'border-[#22177a] bg-[#22177a]/5 text-[#22177a]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div>የቤተሰብ ወርሃዊ ስብሰባ</div>
              <div className="text-[10px] font-normal text-slate-500">2,697 ቤተሰቦች • በየወሩ 24</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setMeetingType('HIBRET_QUARTERLY');
                setPeriodLabel('4ኛ ሩብ ዓመት 2017 ዓ.ም');
              }}
              className={`p-2.5 rounded-xl border text-xs font-bold text-left transition-colors ${
                meetingType === 'HIBRET_QUARTERLY'
                  ? 'border-[#22177a] bg-[#22177a]/5 text-[#22177a]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div>የህብረት ሩብ ዓመት ኮንፈረንስ</div>
              <div className="text-[10px] font-normal text-slate-500">467 ህብረቶች • በየሩብ ዓመቱ</div>
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">የአጀንዳው ርዕስ *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ለምሳሌ፦ የሚያዝያ ወር የ24ኛ ቀን የቤተሰብ ውይይት አጀንዳ"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ጊዜ / ዙር</label>
              <input
                type="text"
                value={periodLabel}
                onChange={(e) => setPeriodLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                የስብሰባ ቀን
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">የአጀንዳ ማብራሪያ *</label>
            <textarea
              required
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="የውይይቱን ዋና ዓላማና አቅጣጫ በአጭሩ ይግለጹ..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              የውይይት ነጥቦች (በየመስመሩ)
            </label>
            <textarea
              rows={3}
              value={pointsText}
              onChange={(e) => setPointsText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
            />
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs">
            <span className="font-bold text-amber-900 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-amber-600" />
              የSMS ማሳወቂያ የሚደርሳቸው አባላት
            </span>
            <span className="font-mono font-black text-amber-800">
              {smsEstimate.toLocaleString()} SMS
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              ሰርዝ
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-bold shadow-sm hover:shadow-md inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5 text-amber-400" />
              <span>አጀንዳ አውርድና SMS ላክ</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
