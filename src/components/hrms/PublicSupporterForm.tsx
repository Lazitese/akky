import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ShieldAlert,
  PenTool,
  UserPlus,
  Send,
} from 'lucide-react';
import { Woreda } from '../../types/dms';
import { MemberProfile, SocialBaseType, SupporterApplication } from '../../types/hrms';

interface PublicSupporterFormProps {
  woredas: Woreda[];
  existingMembers: MemberProfile[];
  onSubmitApplication: (app: SupporterApplication) => void;
  onExit: () => void;
}

const SOCIAL_BASES: SocialBaseType[] = [
  'ወጣቶች',
  'ሴቶች',
  'ነጋዴዎች',
  'መንግስት ሰራተኞች',
  'ምሁራን',
  'አርሶ አደር / ላብ አደር',
];

export const PublicSupporterForm: React.FC<PublicSupporterFormProps> = ({
  woredas,
  existingMembers,
  onSubmitApplication,
  onExit,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'ወንድ' | 'ሴት'>('ወንድ');
  const [age, setAge] = useState<number>(25);
  const [woredaId, setWoredaId] = useState(woredas[3]?.id || 'wor-04');
  const [socialBase, setSocialBase] = useState<SocialBaseType>('ወጣቶች');
  const [educationLevel, setEducationLevel] = useState('ባችለር ዲግሪ');
  const [digitalSignature, setDigitalSignature] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const duplicateMember = useMemo(() => {
    const cleanPhone = phone.trim();
    if (cleanPhone.length < 6) return null;
    return existingMembers.find((m) => m.phone === cleanPhone) || null;
  }, [phone, existingMembers]);

  const selectedWoreda = woredas.find((w) => w.id === woredaId) || woredas[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || duplicateMember) return;

    const app: SupporterApplication = {
      id: `sup-${Date.now()}`,
      fullName: fullName.trim(),
      nationalId: `APP-${Math.floor(100000 + Math.random() * 900000)}`,
      phone: phone.trim(),
      gender,
      age,
      educationLevel,
      socialBase,
      woredaId: selectedWoreda?.id || 'wor-04',
      woredaName: selectedWoreda?.name || 'ወረዳ 04',
      source: 'በራስ ማመልከቻ (Self-Service)',
      digitalSignature: digitalSignature.trim() || fullName.trim(),
      submittedAt: new Date().toISOString().split('T')[0],
      status: 'በማጣራት ላይ',
    };

    onSubmitApplication(app);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Standalone Public Portal Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/prosperity-logo.png"
              alt="ብልፅግና ፓርቲ"
              className="w-10 h-10 object-contain rounded-full border border-slate-200 bg-white shadow-xs shrink-0"
            />
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#22177a]">
                የህዝብ / የደጋፊ አባልነት ማመልከቻ ቅጽ
              </span>
              <h1 className="text-sm font-black text-slate-900">
                አቃቂ ቃሊቲ ክ/ከተማ ብልፅግና ፓርቲ
              </h1>
            </div>
          </div>

          <button
            onClick={onExit}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>ተመለስ</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8">
        {submitted ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-4 shadow-sm animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-black text-slate-900">
              የደጋፊ አባልነት ማመልከቻዎ በተሳካ ሁኔታ ተልኳል!
            </h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              ማመልከቻዎ ወደ <strong>{selectedWoreda?.name}</strong> የአደረጃጀት ዘርፍ ተልኳል።
              ወረዳው መረጃዎን አጣርቶ ሲያጸድቅ በስልክ ቁጥርዎ ({phone}) ማሳወቂያ ይደርስዎታል።
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => {
                  setFullName('');
                  setPhone('');
                  setDigitalSignature('');
                  setSubmitted(false);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                ሌላ ማመልከቻ ሙላ
              </button>
              <button
                onClick={onExit}
                className="px-5 py-2 rounded-xl bg-[#22177a] text-white text-xs font-bold"
              >
                ወደ ሲስተም ተመለስ
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-sm animate-fadeIn"
          >
            <div className="border-b border-slate-100 pb-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#22177a] border border-blue-200 text-[10.5px] font-bold">
                <UserPlus className="w-3 h-3" />
                Public Self-Service Application
              </div>
              <h2 className="text-lg font-black text-slate-900 mt-1.5">
                የብልፅግና ፓርቲ ደጋፊ አባልነት ማመልከቻ
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                እባክዎ መረጃዎን በትክክል ሞልተው በዲጂታል ፊርማዎ ያረጋግጡ። ማመልከቻዎ በቀጥታ ለመረጡት ወረዳ ይደርሳል።
              </p>
            </div>

            {duplicateMember && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-black">ይህ ስልክ ቁጥር ቀደም ሲል ተመዝግቧል!</div>
                  <p className="mt-0.5">
                    በ<strong>{duplicateMember.woredaName}</strong> ውስጥ ቀደም ሲል የፓርቲ አባል ሆነው ተመዝግበዋል።
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ሙሉ ስም *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="ሙሉ ስም ከነአባት"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#22177a]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ስልክ ቁጥር *</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0911-..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:border-[#22177a]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ጾታ</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'ወንድ' | 'ሴት')}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs"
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
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">የመኖሪያ ወረዳ</label>
                <select
                  value={woredaId}
                  onChange={(e) => setWoredaId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs"
                >
                  {woredas.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ማህበራዊ መሰረት</label>
                <select
                  value={socialBase}
                  onChange={(e) => setSocialBase(e.target.value as SocialBaseType)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs"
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                የአመልካች ዲጂታል ፊርማ *
              </label>
              <div className="relative">
                <PenTool className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={digitalSignature}
                  onChange={(e) => setDigitalSignature(e.target.value)}
                  placeholder="ሙሉ ስምዎን በመጻፍ ማመልከቻዎን ይፈርሙ"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold focus:outline-none focus:border-[#22177a]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
              <button
                type="submit"
                disabled={Boolean(duplicateMember)}
                className={`px-6 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-2 ${
                  duplicateMember
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-[#22177a] hover:bg-[#1a1163] text-white shadow-sm'
                }`}
              >
                <Send className="w-4 h-4 text-amber-400" />
                <span>ማመልከቻ ላክ</span>
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
