import React, { useState } from 'react';
import { X, Award, Fingerprint, ScanFace, PenTool, CheckCircle2 } from 'lucide-react';
import { MemberProfile, MemberTier, VerificationMethod } from '../../types/hrms';

interface CadreNominationModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: MemberProfile | null;
  onNominate: (
    memberId: string,
    tier: MemberTier,
    verificationMethod: VerificationMethod,
    recognitionNote: string
  ) => void;
}

export const CadreNominationModal: React.FC<CadreNominationModalProps> = ({
  isOpen,
  onClose,
  member,
  onNominate,
}) => {
  const [tier, setTier] = useState<MemberTier>(
    member?.tier && member.tier !== 'ነባር አባል' ? member.tier : 'ልዩ የኮር እጩ አመራር'
  );
  const [verificationMethod, setVerificationMethod] = useState<VerificationMethod>(
    'ፊት እስካን (Face Scan)'
  );
  const [biometricVerified, setBiometricVerified] = useState(true);
  const [recognitionNote, setRecognitionNote] = useState(member?.recognitionNote || '');

  if (!isOpen || !member) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNominate(
      member.id,
      tier,
      verificationMethod,
      recognitionNote.trim() || `በ${verificationMethod} ተረጋግጦ ወደ ${tier} ተመድቧል።`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden animate-fadeIn">
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center">
              <Award className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">
                ልዩ አመራር / ግንባር ቀደም ልየታ
              </h3>
              <p className="text-[11px] text-blue-100/80">
                {member.fullName} ({member.partyMemberId})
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
            <label className="block text-xs font-black text-slate-800 mb-1.5">
              የልየታ ምድብ ይምረጡ *
            </label>
            <div className="space-y-1.5">
              {(
                [
                  {
                    value: 'ልዩ የኮር እጩ አመራር',
                    desc: 'ከፍተኛ የአመራር ብቃት ያላቸው ልዩ የኮር እጩ አመራሮች',
                  },
                  {
                    value: 'ተኪ ዕጩ አመራር',
                    desc: 'ለቀጣይ የአመራር ሽግግር የሚዘጋጁ ተኪ ዕጩ አመራሮች',
                  },
                  {
                    value: 'ግንባር ቀደም አባል',
                    desc: 'በተሳትፎና አፈጻጸም እውቅና የሚሰጣቸው ግንባር ቀደም አባላት',
                  },
                ] as { value: MemberTier; desc: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTier(opt.value)}
                  className={`w-full p-3 rounded-xl border text-left transition-colors ${
                    tier === opt.value
                      ? 'border-[#22177a] bg-[#22177a]/5'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-black text-slate-900">{opt.value}</div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-800 mb-1.5">
              የቴክኖሎጂ ማረጋገጫ ዘዴ (Biometric / Digital Verification)
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { label: 'ፊት እስካን (Face Scan)', icon: ScanFace },
                  { label: 'እጅ አሻራ (Fingerprint)', icon: Fingerprint },
                  { label: 'ዲጂታል ፊርማ', icon: PenTool },
                ] as { label: VerificationMethod; icon: React.ComponentType<{ className?: string }> }[]
              ).map((v) => {
                const Icon = v.icon;
                const active = verificationMethod === v.label;
                return (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => {
                      setVerificationMethod(v.label);
                      setBiometricVerified(true);
                    }}
                    className={`p-2.5 rounded-xl border text-[10.5px] font-bold flex flex-col items-center gap-1 transition-colors ${
                      active
                        ? 'bg-[#22177a] text-white border-[#22177a]'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                    <span className="text-center leading-tight">{v.label}</span>
                  </button>
                );
              })}
            </div>
            {biometricVerified && (
              <div className="mt-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>በ{verificationMethod} ተረጋግጧል ✓</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              የምዘና / የእውቅና ማስታወሻ
            </label>
            <textarea
              rows={2}
              value={recognitionNote}
              onChange={(e) => setRecognitionNote(e.target.value)}
              placeholder="የተመረጡበት ዋና ምክንያትና የአፈጻጸም ማስረጃ..."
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
              className="px-5 py-2 rounded-xl bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>ልየታውን አረጋግጥ</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
