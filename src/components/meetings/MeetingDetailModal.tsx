import React, { useState } from 'react';
import {
  X,
  MapPin,
  CheckCircle2,
  ShieldAlert,
  Camera,
  Users,
  Mic,
  Video,
  Clock,
  AlertTriangle,
  ThumbsUp,
  RotateCcw,
} from 'lucide-react';
import { User } from '../../types/auth';
import { MeetingRecord, MeetingStatus } from '../../types/meetings';

interface MeetingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  meeting: MeetingRecord | null;
  currentUser: User;
  onUpdateStatus: (meetingId: string, nextStatus: MeetingStatus, note: string) => void;
}

export const MeetingDetailModal: React.FC<MeetingDetailModalProps> = ({
  isOpen,
  onClose,
  meeting,
  currentUser,
  onUpdateStatus,
}) => {
  const [reviewNote, setReviewNote] = useState('');

  if (!isOpen || !meeting) return null;

  const isHibretLeader = currentUser.role === 'HIBRET_LEADER';
  const isWoredaRole =
    currentUser.role === 'WOREDA_SUPER_ADMIN' || currentUser.role === 'WOREDA_SECTOR_ADMIN';
  const isSubcityRole =
    currentUser.role === 'SUBCITY_SUPER_ADMIN' || currentUser.role === 'SUBCITY_SECTOR_ADMIN';

  const canHibretApprove =
    isHibretLeader &&
    meeting.meetingType === 'FAMILY_MONTHLY' &&
    meeting.status === 'በህብረት ግምገማ';

  const canWoredaOrSubcityApprove =
    (isWoredaRole || isSubcityRole) &&
    meeting.status !== 'የጸደቀ' &&
    meeting.status !== 'ያልተካሄደ';

  const canReview = canHibretApprove || canWoredaOrSubcityApprove;

  const handleAction = (nextStatus: MeetingStatus) => {
    onUpdateStatus(meeting.id, nextStatus, reviewNote.trim());
    setReviewNote('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-fadeIn">
        {/* Header */}
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold">
                {meeting.meetingType === 'FAMILY_MONTHLY'
                  ? 'የቤተሰብ ወርሃዊ ስብሰባ'
                  : 'የህብረት ሩብ ዓመት ኮንፈረንስ'}
              </span>
              <span className="text-[11px] text-blue-100/80 font-mono">{meeting.meetingDate}</span>
            </div>
            <h3 className="text-sm sm:text-base font-black tracking-tight mt-1">
              {meeting.familyName || meeting.hibretName} — {meeting.woredaName}
            </h3>
            <p className="text-[11px] text-blue-100/80">
              አስተባባሪ፦ {meeting.leaderName} • {meeting.hibretName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            aria-label="ዝጋ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Anti-Fraud Verification Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* GPS Check */}
            <div
              className={`p-3.5 rounded-xl border ${
                meeting.gpsStatus === 'VERIFIED'
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-rose-50/80 border-rose-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold text-slate-600">የGPS ማረጋገጫ</span>
                {meeting.gpsStatus === 'VERIFIED' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                )}
              </div>
              <div
                className={`text-sm font-black mt-1 ${
                  meeting.gpsStatus === 'VERIFIED' ? 'text-emerald-800' : 'text-rose-800'
                }`}
              >
                {meeting.gpsStatus === 'VERIFIED'
                  ? `ተረጋግጧል (${meeting.distanceMeters}m)`
                  : `ከቦታው ውጭ (${meeting.distanceMeters}m)`}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                ቦታ፦ {meeting.registeredVenueName || 'ያልተመዘገበ'}
              </div>
            </div>

            {/* Quorum Check */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold text-slate-600">ምልዓተ-ጉባኤ (50%+)</span>
                <Users className="w-4 h-4 text-[#22177a]" />
              </div>
              <div className="text-sm font-black text-slate-900 mt-1">
                {meeting.attendedMembers} / {meeting.totalMembers} ({meeting.quorumPercent}%)
              </div>
              <div className="text-[10px] text-emerald-700 font-bold mt-0.5">
                {meeting.quorumPassed ? '✓ ከ50% በላይ ሞልቷል' : '✗ አልሞላም'}
              </div>
            </div>

            {/* Live Camera & Media */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold text-slate-600">የቀጥታ ካሜራ ማስረጃ</span>
                <Camera className="w-4 h-4 text-[#22177a]" />
              </div>
              <div className="text-sm font-black text-slate-900 mt-1">
                {meeting.livePhotoCaptured ? 'ቀጥታ ፎቶ ✓' : 'አልተነሳም'}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                <span>{meeting.photoTimestamp}</span>
              </div>
            </div>
          </div>

          {/* Registered vs Submitted GPS Coordinate Comparison */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
            <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#22177a]" />
              የGPS መጋጠሚያ ንጽጽር (Registered vs Live)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 font-bold">የተመዘገበ ቋሚ ቦታ፦</span>
                <div className="font-mono text-slate-800 font-bold">
                  {meeting.registeredLat}, {meeting.registeredLng} (የተፈቀደ ≤{meeting.allowedRadiusMeters}m)
                </div>
              </div>
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 font-bold">ስብሰባው የተላከበት GPS፦</span>
                <div className="font-mono text-slate-800 font-bold">
                  {meeting.submittedLat}, {meeting.submittedLng} (ርቀት: {meeting.distanceMeters}m)
                </div>
              </div>
            </div>
          </div>

          {/* Minutes & Key Issues */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-900">የውይይቱ ቃለ-ጉባኤ ማጠቃለያ</span>
              <div className="flex items-center gap-1.5">
                {meeting.hasAudioMinutes && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#22177a] border border-blue-200 text-[10px] font-bold inline-flex items-center gap-1">
                    <Mic className="w-3 h-3" /> ድምጽ
                  </span>
                )}
                {meeting.hasVideoClip && (
                  <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold inline-flex items-center gap-1">
                    <Video className="w-3 h-3" /> ቪዲዮ
                  </span>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{meeting.minutesSummary}</p>

            {meeting.keyIssues.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {meeting.keyIssues.map((issue) => (
                  <span
                    key={issue}
                    className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10.5px] font-bold"
                  >
                    # {issue}
                  </span>
                ))}
              </div>
            )}
          </div>

          {meeting.reviewComment && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-black">የግምገማ / የጥሰት ማስታወሻ</div>
                <p className="mt-0.5">{meeting.reviewComment}</p>
              </div>
            </div>
          )}

          {/* Approval Trail */}
          <div className="space-y-2">
            <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#22177a]" />
              የማጽደቅ ተዋረድ ታሪክ (ቤተሰብ → ህብረት → ወረዳ → ክ/ከተማ)
            </span>
            <div className="space-y-1.5">
              {meeting.approvalTrail.map((step, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="px-2 py-0.5 rounded-md bg-[#22177a] text-white text-[10px] font-bold mr-2">
                      {step.level}
                    </span>
                    <span className="font-bold text-slate-800">{step.actorName}</span>
                    <span className="text-slate-500"> — {step.action}</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 shrink-0 ml-2">
                    {step.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Role-Based Approval Controls */}
          {canReview && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <label className="block text-xs font-black text-slate-800">
                የአመራር ውሳኔ እና አስተያየት
              </label>
              <input
                type="text"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="አስተያየት ወይም የማሻሻያ መመሪያ (አማራጭ)..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:border-[#22177a]"
              />
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleAction('ማሻሻያ የተጠየቀ')}
                  className="px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ማሻሻያ ጠይቅ</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAction('ጥሰት/ማስጠንቀቂያ')}
                  className="px-3.5 py-2 rounded-xl border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>ጥሰት መዝግብ</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleAction(canHibretApprove ? 'በወረዳ ግምገማ' : 'የጸደቀ')
                  }
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-md text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>
                    {canHibretApprove ? 'አጽድቅና ወደ ወረዳ አስተላልፍ' : 'ሙሉ በሙሉ አጽድቅ'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
