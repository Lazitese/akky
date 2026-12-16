import React, { useState, useMemo } from 'react';
import { X, UserPlus, ShieldAlert, CheckCircle2, Building2 } from 'lucide-react';
import { User } from '../../types/auth';
import { Woreda } from '../../types/dms';
import { MemberProfile, SocialBaseType, SupporterApplication } from '../../types/hrms';

interface MemberRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  woredas: Woreda[];
  existingMembers: MemberProfile[];
  onAddSupporterApp: (app: SupporterApplication) => void;
  onAddActiveMember: (member: MemberProfile) => void;
}

const SOCIAL_BASES: SocialBaseType[] = [
  'ወጣቶች',
  'ሴቶች',
  'ነጋዴዎች',
  'መንግስት ሰራተኞች',
  'ምሁራን',
  'አርሶ አደር / ላብ አደር',
];

export const MemberRegisterModal: React.FC<MemberRegisterModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  woredas,
  existingMembers,
  onAddSupporterApp,
  onAddActiveMember,
}) => {
  const [entryType, setEntryType] = useState<'SUPPORTER' | 'ACTIVE'>('SUPPORTER');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'ወንድ' | 'ሴት'>('ወንድ');
  const [age, setAge] = useState<number>(28);
  const [educationLevel, setEducationLevel] = useState('ባችለር ዲግሪ');
  const [socialBase, setSocialBase] = useState<SocialBaseType>('ወጣቶች');

  const woredaId = currentUser.woredaId || woredas[3]?.id || 'wor-04';
  const woredaName =
    currentUser.woredaName || woredas.find((w) => w.id === woredaId)?.name || 'ወረዳ 04';

  // Cross-Woreda Duplicate Check on Phone across all 14 Woredas
  const duplicateMatch = useMemo(() => {
    const cleanPhone = phone.trim();
    if (cleanPhone.length < 6) return null;
    return existingMembers.find((m) => m.phone === cleanPhone) || null;
  }, [phone, existingMembers]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || duplicateMatch) return;

    const today = new Date().toISOString().split('T')[0];

    if (entryType === 'ACTIVE') {
      const newMember: MemberProfile = {
        id: `hrms-${Date.now()}`,
        partyMemberId: `PP-AK-${Math.floor(4000 + Math.random() * 5000)}`,
        nationalId: `REC-${Date.now().toString().slice(-6)}`,
        fullName: fullName.trim(),
        gender,
        age,
        phone: phone.trim(),
        educationLevel,
        socialBase,
        woredaId,
        woredaName,
        hibretName: 'ህብረት 01',
        familyName: 'ብልፅግና ቤተሰብ 01',
        tier: 'ነባር አባል',
        joinedDate: today,
        attendanceRate: 100,
        duesPaidPercent: 100,
        status: 'ንቁ',
      };
      onAddActiveMember(newMember);
    } else {
      const app: SupporterApplication = {
        id: `sup-${Date.now()}`,
        fullName: fullName.trim(),
        nationalId: `WOR-${Date.now().toString().slice(-6)}`,
        phone: phone.trim(),
        gender,
        age,
        educationLevel,
        socialBase,
        woredaId,
        woredaName,
        source: 'በወረዳ ማስገቢያ',
        digitalSignature: `${fullName.trim()} (በ${woredaName} የገባ)`,
        submittedAt: today,
        status: 'በማጣራት ላይ',
      };
      onAddSupporterApp(app);
    }

    setFullName('');
    setPhone('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden my-auto animate-fadeIn">
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">
                የ{woredaName} አባል / ደጋፊ መመዝገቢያ
              </h3>
              <p className="text-[11px] text-blue-100/80">
                በአካል የመጡ ደጋፊዎችንና ነባር አባላትን መመዝገቢያ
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
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setEntryType('SUPPORTER')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                entryType === 'SUPPORTER'
                  ? 'bg-[#22177a] text-white shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              አዲስ ደጋፊ አባል
            </button>
            <button
              type="button"
              onClick={() => setEntryType('ACTIVE')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                entryType === 'ACTIVE'
                  ? 'bg-[#22177a] text-white shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              ነባር አባል መዝግብ
            </button>
          </div>

          {duplicateMatch && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-800 flex items-start gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-black">ድግግሞሽ ተገኝቷል!</div>
                <p className="mt-0.5">
                  ይህ ስልክ ቁጥር ቀደም ሲል በ<strong>{duplicateMatch.woredaName}</strong> ውስጥ በ{' '}
                  <strong>{duplicateMatch.fullName}</strong> ስም ተመዝግቧል።
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">ሙሉ ስም *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="ለምሳሌ፦ አቶ አበበ ታደሰ"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ስልክ ቁጥር *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0911-..."
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ጾታ</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'ወንድ' | 'ሴት')}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option value="ወንድ">ወንድ</option>
                <option value="ሴት">ሴት</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ዕድሜ</label>
              <input
                type="number"
                min={18}
                max={90}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ማህበራዊ መሰረት</label>
              <select
                value={socialBase}
                onChange={(e) => setSocialBase(e.target.value as SocialBaseType)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                {SOCIAL_BASES.map((sb) => (
                  <option key={sb} value={sb}>
                    {sb}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">የትምህርት ደረጃ</label>
              <input
                type="text"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
            >
              ሰርዝ
            </button>
            <button
              type="submit"
              disabled={Boolean(duplicateMatch)}
              className={`px-5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                duplicateMatch
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-[#22177a] hover:bg-[#1a1163] text-white shadow-sm'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>{entryType === 'ACTIVE' ? 'ነባር አባል መዝግብ' : 'ደጋፊ አባል መዝግብ'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
