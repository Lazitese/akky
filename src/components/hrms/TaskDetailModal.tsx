import React, { useState } from 'react';
import { X, MapPin, LocateFixed, CheckCircle2, MessageSquare, Send, Clock } from 'lucide-react';
import { TaskAssignment } from '../../types/hrms';

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: TaskAssignment | null;
  canSubmitReport: boolean;
  canGiveFeedback: boolean;
  onSubmitGpsReport: (
    taskId: string,
    lat: number,
    lng: number,
    reportSummary: string
  ) => void;
  onAddFeedback: (taskId: string, feedback: string) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  isOpen,
  onClose,
  task,
  canSubmitReport,
  canGiveFeedback,
  onSubmitGpsReport,
  onAddFeedback,
}) => {
  const [reportText, setReportText] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number }>({
    lat: 8.8946,
    lng: 38.7789,
  });
  const [locating, setLocating] = useState(false);

  if (!isOpen || !task) return null;

  const handleCaptureGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-fadeIn">
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between shrink-0">
          <div>
            <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold">
              {task.woredaName} • {task.priority} ቅድሚያ
            </span>
            <h3 className="text-sm font-black mt-1">{task.title}</h3>
            <p className="text-[11px] text-blue-100/80">
              የተመደበው፦ {task.assignedToName} ({task.assignedToRole})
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
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
            <div className="font-bold text-slate-900">የስምሪቱ መመሪያ</div>
            <p>{task.description}</p>
            <div className="text-[11px] text-slate-500 pt-1">
              📍 የታለመ ቦታ፦ <strong>{task.targetLocationName}</strong> • ማጠናቀቂያ፦{' '}
              <span className="font-mono">{task.dueDate}</span>
            </div>
          </div>

          {/* Field GPS Report Section */}
          {task.gpsCheckIn ? (
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  በGPS የተረጋገጠ የመስክ ሪፖርት ✓
                </span>
                <span className="font-mono text-[10.5px] text-emerald-700">
                  {task.gpsCheckIn.lat}, {task.gpsCheckIn.lng}
                </span>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed">{task.fieldReportSummary}</p>
              <div className="text-[10.5px] text-slate-500">
                ጊዜ፦ {task.gpsCheckIn.timestamp} • {task.gpsCheckIn.locationNote}
              </div>
            </div>
          ) : canSubmitReport ? (
            /* Assigned Leader / Woreda Field Report Form */
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#22177a]" />
                  በGPS የመስክ ሪፖርት ማስገቢያ
                </span>
                <button
                  type="button"
                  onClick={handleCaptureGps}
                  disabled={locating}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#22177a] hover:text-white text-[11px] font-bold text-[#22177a] inline-flex items-center gap-1"
                >
                  <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                  <span>GPS: {gpsCoords.lat}, {gpsCoords.lng}</span>
                </button>
              </div>
              <textarea
                rows={3}
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="በመስክ የተከናወነውን ስራ እና የተገኘውን ውጤት ይጻፉ..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  onSubmitGpsReport(
                    task.id,
                    gpsCoords.lat,
                    gpsCoords.lng,
                    reportText.trim() || 'በተመደበው ቦታ በአካል ተገኝቶ ስራው በስኬት ተከናውኗል።'
                  );
                  setReportText('');
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>በGPS አረጋግጥና ሪፖርት ላክ</span>
              </button>
            </div>
          ) : (
            /* Admin waiting for assigned leader's field report */
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-black">የመስክ GPS ሪፖርት በመጠበቅ ላይ</div>
                <p className="text-amber-800/90 mt-0.5">
                  የተመደበው አመራር (<strong>{task.assignedToName}</strong>) በፖርታሉ በኩል በGPS የተረጋገጠ የመስክ ሪፖርት ሲልክ እዚህ ይታያል።
                </p>
              </div>
            </div>
          )}

          {/* Leadership Feedback Section (Only enabled after GPS field report is submitted) */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-[#22177a]" />
              የክፍለ ከተማ / ወረዳ አመራር ግብረ-መልስ
            </div>
            {task.leadershipFeedback ? (
              <div className="p-3 rounded-xl bg-white border border-blue-200 text-xs text-slate-800">
                {task.leadershipFeedback}
              </div>
            ) : !task.gpsCheckIn ? (
              <p className="text-[11.5px] text-slate-500">
                የመስክ GPS ሪፖርት ከተላከ በኋላ ግብረ-መልስ መስጠትና ስምሪቱን ማጠናቀቅ ይቻላል።
              </p>
            ) : canGiveFeedback ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="ለስምሪቱ ግብረ-መልስ ይስጡና ያጠናቅቁ..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!feedbackText.trim()) return;
                    onAddFeedback(task.id, feedbackText.trim());
                    setFeedbackText('');
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-[#22177a] text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" />
                  <span>ላክ</span>
                </button>
              </div>
            ) : (
              <p className="text-[11.5px] text-slate-500">
                የክፍለ ከተማ / ወረዳ አመራር ግብረ-መልስ በመጠበቅ ላይ...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
