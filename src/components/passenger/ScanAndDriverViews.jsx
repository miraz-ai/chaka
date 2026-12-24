import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  QrCode,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { RealisticQrGraphic } from './PassengerChrome';
import {
  NEARBY_RICKSHAWS,
  V4_DRIVER,
  V4_PRIMARY_ROUTE,
  haptic,
  toBn,
} from './passengerData';

/**
 * Tab 2 (`স্ক্যান`): Screens 12, 13, 14
 * - `qr` (Screen 12): QR Scanner Viewfinder + instant verified puller card + 6-char fallback
 * - `code` (Screen 13): 6-Char Bold Code (`K74-39M`) / City Plate (`DNCC-14820`) Verifier
 * - `driver-profile` (Screen 14): Full Driver Profile & Green Zone Permit (`মোঃ কামাল হোসেন`)
 */
export default function ScanAndDriverViews({
  subView = 'qr',
  onChangeSubView,
  driverRating,
  selectedRoute = V4_PRIMARY_ROUTE,
  onStartSafeRide,
  onReportMismatch,
}) {
  const [lookupMode, setLookupMode] = useState('code'); // 'code' | 'plate'
  const [query, setQuery] = useState(V4_DRIVER.code);

  const normalized = query.trim().toUpperCase();
  const matchedRickshaw =
    NEARBY_RICKSHAWS.find(
      (rk) =>
        normalized === rk.code ||
        normalized === rk.plate ||
        normalized.replace(/-/g, '') === rk.code.replace(/-/g, '') ||
        normalized.replace(/-/g, '') === rk.plate.replace(/-/g, '')
    ) || {
      plate: V4_DRIVER.plate,
      code: V4_DRIVER.code,
      driver: V4_DRIVER.name,
      initials: V4_DRIVER.initials,
      rating: driverRating,
      trips: V4_DRIVER.totalTrips,
      garage: V4_DRIVER.garage,
      zone: V4_DRIVER.zoneLabel,
    };

  const displayRating =
    matchedRickshaw.plate === V4_DRIVER.plate ? driverRating : matchedRickshaw.rating;

  // =========================================================================
  // SCREEN 14: FULL DRIVER PROFILE & GREEN ZONE PERMIT (Full-Height Balanced)
  // =========================================================================
  if (subView === 'driver-profile') {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-3.5 flex flex-col">
        <div className="flex-1 rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] flex flex-col justify-between gap-3.5">
          <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#009E5C] text-white text-[18px] font-bold flex items-center justify-center shadow-xs shrink-0">
                {V4_DRIVER.initials}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[17px] font-bold text-[#0F2137]">{V4_DRIVER.name}</h2>
                  <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[11px] font-bold">
                    NID ✓
                  </span>
                </div>
                <p className="font-en text-[12.5px] font-extrabold text-[#475569] mt-0.5">
                  {V4_DRIVER.plate} • কোড: {V4_DRIVER.code}
                </p>
              </div>
            </div>
          </div>

          {/* Rating, Trips, Zone KPIs */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-[#FEF9EC] p-2.5">
              <p className="text-[15px] font-extrabold text-[#B45309]">
                {toBn(displayRating.toFixed(1))} ★
              </p>
              <p className="text-[11px] font-semibold text-[#78350F]">যাত্রী রেটিং</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] p-2.5">
              <p className="text-[15px] font-extrabold text-[#0F2137]">
                {toBn(V4_DRIVER.totalTrips)}টি
              </p>
              <p className="text-[11px] font-semibold text-[#64748B]">যাচাইকৃত ট্রিপ</p>
            </div>
            <div className="rounded-2xl bg-[#E6F7EE] p-2.5">
              <p className="font-en text-[13.5px] font-extrabold text-[#00824B]">ZONE-A</p>
              <p className="text-[11px] font-semibold text-[#00824B]">সবুজ জোন বৈধ</p>
            </div>
          </div>

          {/* Official Permit & Garage Details */}
          <div className="rounded-2xl bg-[#FBF7F0] p-3.5 space-y-2 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">অনুমোদিত করিডোর:</span>
              <strong className="text-[#00824B]">{V4_DRIVER.corridor}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">নিবন্ধিত গ্যারেজ:</span>
              <strong className="text-[#0F2137]">{V4_DRIVER.garage}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">লাইসেন্স মেয়াদ:</span>
              <strong className="text-[#00824B]">{V4_DRIVER.licenceValidTill}</strong>
            </div>
          </div>

            {/* Recent Passenger Review */}
            <div className="rounded-2xl bg-[#F8FAFC] p-3 space-y-1">
              <div className="flex items-center justify-between text-[12px]">
                <strong className="text-[#0F2137]">সাম্প্রতিক যাত্রী মতামত • {V4_DRIVER.recentReview.author}</strong>
                <span className="text-[#B45309] font-bold">{V4_DRIVER.recentReview.stars}</span>
              </div>
              <p className="text-[12px] text-[#475569] leading-relaxed">
                {V4_DRIVER.recentReview.text}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                haptic(18);
                onStartSafeRide();
              }}
              className="w-full h-[48px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
            >
              সেফ রাইড শুরু করুন (সরকারি {toBn(selectedRoute.officialFare)} টাকা) →
            </button>

            <button
              type="button"
              onClick={() => onReportMismatch()}
              className="w-full h-[42px] rounded-xl bg-[#FEF2F2] text-[#E62E2D] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>ছবি বা চালক মিলছে না — রিপোর্ট করুন</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 13: 6-CHAR BOLD CODE (`K74-39M`) / CITY PLATE (`DNCC-14820`) VERIFY
  // =========================================================================
  if (subView === 'code') {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-3.5 flex flex-col justify-between gap-2.5">
        <div className="flex-1 rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] flex flex-col justify-between gap-3.5">
          <div className="space-y-3.5">
          {/* Mode Switcher */}
          <div className="bg-[#F1F5F9] rounded-full p-1 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => {
                setLookupMode('code');
                setQuery(V4_DRIVER.code);
              }}
              className={`py-1.5 rounded-full text-[12px] font-bold cursor-pointer ${
                lookupMode === 'code' ? 'bg-[#0F2137] text-white' : 'text-[#475569]'
              }`}
            >
              ৬-অক্ষরের কোড (K74-39M)
            </button>
            <button
              type="button"
              onClick={() => {
                setLookupMode('plate');
                setQuery(V4_DRIVER.plate);
              }}
              className={`py-1.5 rounded-full text-[12px] font-bold cursor-pointer ${
                lookupMode === 'plate' ? 'bg-[#0F2137] text-white' : 'text-[#475569]'
              }`}
            >
              সিটি প্লেট (DNCC-14820)
            </button>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
              রিকশার পেছনে লেখা বড় কোড বা প্লেট নম্বর লিখুন
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value.toUpperCase())}
                className="flex-1 h-[46px] rounded-xl bg-[#FEF9EC] ring-2 ring-[#F5A623] px-3.5 font-en text-[17px] font-extrabold tracking-widest text-[#0F2137] outline-none"
              />
              <span className="h-[46px] px-3 rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12.5px] font-bold inline-flex items-center gap-1 shrink-0">
                <CheckCircle2 className="w-4 h-4" /> সঠিক ✓
              </span>
            </div>
          </div>

          {/* Verified Match Card */}
          <div className="rounded-2xl bg-[#FBF7F0] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-[#009E5C] text-white text-[13.5px] font-bold flex items-center justify-center shrink-0">
                  {matchedRickshaw.initials}
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#0F2137]">{matchedRickshaw.driver}</p>
                  <p className="font-en text-[11.5px] font-bold text-[#475569]">
                    {matchedRickshaw.plate} • {matchedRickshaw.code}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onChangeSubView('driver-profile')}
                className="text-[12px] font-bold text-[#00824B] cursor-pointer"
              >
                প্রোফাইল →
              </button>
            </div>

            <div className="flex items-center justify-between text-[12px] pt-1 border-t border-[#E8DEC8]/70">
              <span className="text-[#00824B] font-bold">● {matchedRickshaw.zone}</span>
              <span className="text-[#B45309] font-bold">
                <Star className="w-3.5 h-3.5 inline mr-0.5 fill-[#F5A623] text-[#F5A623]" />
                {toBn(displayRating.toFixed(1))} ({toBn(matchedRickshaw.trips)} ট্রিপ)
              </span>
            </div>
          </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                haptic(18);
                onStartSafeRide();
              }}
              className="w-full h-[48px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
            >
              সেফ রাইড শুরু করুন ({toBn(selectedRoute.officialFare)} টাকা) →
            </button>

            <button
              type="button"
              onClick={() => onChangeSubView('qr')}
              className="w-full h-[40px] rounded-xl bg-[#F8FAFC] text-[#475569] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <QrCode className="w-4 h-4" /> ক্যামেরা QR স্ক্যানারে ফিরে যান
            </button>
          </div>
        </div>

        {/* Offline SMS bar */}
        <a
          href={`sms:16247?body=CHAKA%20${matchedRickshaw.code}`}
          className="block rounded-2xl bg-[#E6F7EE]/85 ring-1 ring-[#009E5C]/30 px-3.5 py-2.5 text-center text-[12px] font-semibold text-[#0F2137]"
        >
          ইন্টারনেট নেই? বাটন ফোনে লিখুন{' '}
          <strong className="font-en text-[#00824B]">CHAKA {matchedRickshaw.code}</strong> → পাঠান{' '}
          <strong>১৬২৪৭</strong>-এ
        </a>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 12: QR SCANNER VIEWFINDER (Full-Height Balanced)
  // =========================================================================
  return (
    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-3.5 flex flex-col justify-between gap-2.5">
      <div className="flex-1 rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] flex flex-col justify-between gap-3 text-center">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E6F7EE] text-[#00824B] text-[11.5px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" /> অফিসিয়াল QR যাচাইকৃত ✓
          </span>
          <span className="font-en px-2.5 py-1 rounded-lg bg-[#FEF9EC] text-[#B45309] text-[12px] font-extrabold">
            {V4_DRIVER.code}
          </span>
        </div>

        {/* Viewfinder Frame with Animated Green Laser Line */}
        <div className="relative mx-auto w-[172px] h-[172px] rounded-3xl bg-[#FBF7F0] ring-2 ring-[#009E5C] p-3.5 flex items-center justify-center overflow-hidden">
          <RealisticQrGraphic size={136} />
          <div className="anim-qr-laser absolute inset-x-3 top-0 h-[2.5px] rounded-full bg-[#009E5C] shadow-[0_0_12px_#009E5C]" />
        </div>

        <p className="text-[12px] text-[#475569]">
          রিকশার পেছনের টিন প্লেট স্ক্যান সম্পন্ন • <strong className="font-en">{V4_DRIVER.plate}</strong>
        </p>
      </div>

      {/* Instant Verified Driver Card */}
      <div className="rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-[#009E5C]/25 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shrink-0">
              {V4_DRIVER.initials}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-[15px] font-bold text-[#0F2137]">{V4_DRIVER.name}</h3>
                <span className="px-1.5 py-0.5 rounded bg-[#E6F7EE] text-[#00824B] text-[10.5px] font-bold">
                  NID ✓
                </span>
              </div>
              <p className="text-[12px] text-[#00824B] font-bold flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5" /> {V4_DRIVER.zoneLabel} • বৈধ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeSubView('driver-profile')}
            className="px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] text-[#0F2137] text-[12px] font-bold cursor-pointer"
          >
            প্রোফাইল →
          </button>
        </div>

        <div className="rounded-xl bg-[#FBF7F0] px-3 py-2 flex items-center justify-between text-[12px]">
          <span className="text-[#64748B]">
            রুট ভাড়া ({toBn(selectedRoute.km)} কিমি):{' '}
            <strong className="text-[#00824B]">{toBn(selectedRoute.officialFare)} টাকা</strong>
          </span>
          <span className="font-bold text-[#B45309]">{toBn(displayRating.toFixed(1))} ★</span>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              haptic(18);
              onStartSafeRide();
            }}
            className="w-full h-[48px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
          >
            সেফ রাইড শুরু করুন ({toBn(selectedRoute.officialFare)} টাকা) →
          </button>

          <button
            type="button"
            onClick={() => {
              haptic(12);
              onChangeSubView('code');
            }}
            className="w-full h-[42px] rounded-xl bg-[#FEF9EC] ring-1 ring-[#F5A623]/45 text-[#92400E] text-[12px] font-bold cursor-pointer"
          >
            QR অস্পষ্ট? ৬-অক্ষরের বোল্ড কোড ({V4_DRIVER.code}) লিখুন →
          </button>
        </div>
      </div>
    </div>
  );
}
