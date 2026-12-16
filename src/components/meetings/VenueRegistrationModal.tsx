import React, { useState, useEffect } from 'react';
import { X, MapPin, Navigation, ShieldCheck, CheckCircle2, LocateFixed } from 'lucide-react';
import { User } from '../../types/auth';
import { RegisteredVenue } from '../../types/meetings';
import { AKAKI_PRESET_PINS } from '../../data/mockMeetings';

interface VenueRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  existingVenue?: RegisteredVenue | null;
  onSaveVenue: (venue: RegisteredVenue) => void;
}

export const VenueRegistrationModal: React.FC<VenueRegistrationModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  existingVenue,
  onSaveVenue,
}) => {
  const isFamily = currentUser.role === 'FAMILY_LEADER';
  const [venueName, setVenueName] = useState(existingVenue?.venueName || '');
  const [ketena, setKetena] = useState(existingVenue?.ketena || '');
  const [lat, setLat] = useState<string>(existingVenue ? String(existingVenue.lat) : '8.8942');
  const [lng, setLng] = useState<string>(existingVenue ? String(existingVenue.lng) : '38.7785');
  const [radiusMeters, setRadiusMeters] = useState<number>(
    existingVenue?.radiusMeters || (isFamily ? 150 : 200)
  );
  const [locating, setLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setVenueName(existingVenue?.venueName || '');
      setKetena(existingVenue?.ketena || '');
      setLat(existingVenue ? String(existingVenue.lat) : '8.8942');
      setLng(existingVenue ? String(existingVenue.lng) : '38.7785');
      setRadiusMeters(existingVenue?.radiusMeters || (isFamily ? 150 : 200));
      setGeoNotice(null);
    }
  }, [isOpen, existingVenue, isFamily]);

  if (!isOpen) return null;

  const handleCaptureBrowserGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoNotice('በዚህ ብራውዘር GPS አልተገኘም፤ ከታች ያሉትን ዝግጁ ነጥቦች ይጠቀሙ።');
      return;
    }
    setLocating(true);
    setGeoNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setLocating(false);
        setGeoNotice('የአሁኑ ትክክለኛ የGPS መጋጠሚያ ተይዟል ✓');
      },
      () => {
        setLocating(false);
        setGeoNotice('የGPS ፍቃድ አልተሰጠም፤ ከታች ያሉትን የአቃቂ ቃሊቲ ነጥቦች መምረጥ ይችላሉ።');
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);
    if (!venueName.trim() || isNaN(parsedLat) || isNaN(parsedLng)) return;

    const entityType = isFamily ? 'FAMILY' : 'HIBRET';
    const entityId = isFamily
      ? currentUser.familyId || 'fam-04-01'
      : currentUser.hibretId || 'hib-04-01';
    const entityName = isFamily
      ? currentUser.familyName || 'ብልፅግና ቤተሰብ 01'
      : currentUser.hibretName || 'ህብረት 01 (ቀጠና ሀ)';

    const newVenue: RegisteredVenue = {
      id: existingVenue?.id || `ven-${Date.now()}`,
      entityType,
      entityId,
      entityName,
      woredaId: currentUser.woredaId || 'wor-04',
      woredaName: currentUser.woredaName || 'ወረዳ 04',
      hibretId: currentUser.hibretId,
      hibretName: currentUser.hibretName,
      venueName: venueName.trim(),
      ketena: ketena.trim() || 'ቀጠና ሀ',
      lat: parsedLat,
      lng: parsedLng,
      radiusMeters,
      registeredBy: currentUser.name,
      registeredAt: new Date().toISOString().split('T')[0],
      status: existingVenue ? 'በማጽደቅ ላይ' : 'የጸደቀ',
    };

    onSaveVenue(newVenue);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full shadow-2xl overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="px-5 py-4 bg-[#22177a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">
                {existingVenue ? 'የስብሰባ ቦታ GPS ማዘመኛ' : 'ቋሚ የስብሰባ ቦታ ምዝገባ (GPS Setup)'}
              </h3>
              <p className="text-[11px] text-blue-100/80">
                {isFamily ? currentUser.familyName : currentUser.hibretName} • {currentUser.woredaName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="ዝጋ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200/80 text-[11.5px] text-slate-700 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#22177a] shrink-0 mt-0.5" />
            <span>
              አንድ ጊዜ የሚመዘገበው ይህ የGPS ቦታ ለቀጣይ ስብሰባዎች እንደ <strong>ዋና ማረጋገጫ (Baseline)</strong> ያገለግላል።
              በቀጣይ ስብሰባ ሪፖርት ሲላክ ሲስተሙ ከዚህ ቦታ ያለውን ርቀት በራስ-ሰር ይለካል።
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                የመሰብሰቢያ ቦታ / አዳራሽ ስም *
              </label>
              <input
                type="text"
                required
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                placeholder="ለምሳሌ፦ ቀጠና ሀ ማህበረሰብ አዳራሽ"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#22177a]/20 focus:border-[#22177a]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ቀጠና / ሰፈር
              </label>
              <input
                type="text"
                value={ketena}
                onChange={(e) => setKetena(e.target.value)}
                placeholder="ለምሳሌ፦ ቀጠና ሀ - ብሎክ 03"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#22177a]/20 focus:border-[#22177a]"
              />
            </div>
          </div>

          {/* Quick Capture or Preset */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-[#22177a]" />
                የGPS መጋጠሚያ (Coordinates)
              </span>
              <button
                type="button"
                onClick={handleCaptureBrowserGps}
                disabled={locating}
                className="px-3 py-1.5 rounded-lg bg-[#22177a] text-white text-[11px] font-bold hover:bg-[#1a1163] transition-colors inline-flex items-center gap-1.5"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                <span>{locating ? 'በመፈለግ ላይ...' : 'የአሁኑን GPS ያዝ'}</span>
              </button>
            </div>

            {geoNotice && (
              <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                {geoNotice}
              </p>
            )}

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10.5px] font-bold text-slate-500 mb-1">Latitude</label>
                <input
                  type="text"
                  required
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold text-slate-500 mb-1">Longitude</label>
                <input
                  type="text"
                  required
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold text-slate-500 mb-1">የተፈቀደ ርቀት</label>
                <select
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                >
                  <option value={100}>100 ሜትር</option>
                  <option value={150}>150 ሜትር</option>
                  <option value={200}>200 ሜትር</option>
                  <option value={300}>300 ሜትር</option>
                </select>
              </div>
            </div>

            {/* Preset Akaki Kality Pins */}
            <div>
              <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                ወይም ዝግጁ የአቃቂ ቃሊቲ ቦታ ይምረጡ፦
              </span>
              <div className="flex flex-wrap gap-1.5">
                {AKAKI_PRESET_PINS.map((pin) => (
                  <button
                    key={pin.label}
                    type="button"
                    onClick={() => {
                      setVenueName(pin.label);
                      setKetena(pin.ketena);
                      setLat(String(pin.lat));
                      setLng(String(pin.lng));
                    }}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:border-[#22177a] hover:text-[#22177a] text-[10.5px] font-semibold text-slate-600 transition-colors"
                  >
                    {pin.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              ተመለስ
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#22177a] hover:bg-[#1a1163] text-white text-xs font-bold shadow-sm hover:shadow-md inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>{existingVenue ? 'የቦታ ለውጥ ላክ' : 'ቋሚ ቦታ መዝግብ'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
