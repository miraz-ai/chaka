import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Calculator,
  CheckCircle2,
  FileText,
  Mic,
  Navigation,
  Phone,
  PhoneCall,
  QrCode,
  Siren,
  Volume2,
} from 'lucide-react';
import PassengerLiveMap from './PassengerLiveMap';
import { AnimatedSuccessScreen } from './PassengerChrome';
import {
  V4_DRIVER,
  V4_FEEDER_ROUTES,
  V4_PRIMARY_ROUTE,
  calcV4OfficialFare,
  haptic,
  toBn,
} from './passengerData';

/**
 * Screen 07: Passenger Home Dashboard
 * Combines the live interactive OpenStreetMap Leaflet view with V4's Red QR Scan CTA,
 * quick `K74-39M` lookup, current trip status, 2x2 action grid, and `১৬২৪৭` offline SMS strip.
 */
export function HomeDashboardView({
  user,
  isGuest,
  totalTripsCount,
  activeComplaintCount,
  liveRideActive,
  selectedRoute,
  onOpenScanQr,
  onOpenScanCode,
  onOpenFareCalc,
  onOpenLiveRide,
  onOpenSosHub,
  onOpenComplaints,
  onOpenLostItem,
  onRequireLogin,
}) {
  const [quickCode, setQuickCode] = useState(V4_DRIVER.code);

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-24 space-y-3">
      {/* Guest Banner if browsing without login */}
      {isGuest && (
        <div className="rounded-2xl bg-[#FEF9EC] ring-1 ring-[#F5A623]/40 px-3.5 py-2.5 flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-[#92400E]">
            গেস্ট মোড চালু • অভিযোগ ও প্রোফাইলের জন্য লগইন করুন
          </span>
          <button
            type="button"
            onClick={onRequireLogin}
            className="px-2.5 py-1 rounded-lg bg-[#0F2137] text-white text-[11.5px] font-bold shrink-0 cursor-pointer"
          >
            লগইন
          </button>
        </div>
      )}

      {/* Active Safe Ride Resume Banner */}
      {liveRideActive && (
        <button
          type="button"
          onClick={onOpenLiveRide}
          className="w-full rounded-2xl bg-[#009E5C] text-white p-3.5 shadow-[0_8px_20px_rgba(0,158,92,0.24)] flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <div className="flex items-center gap-1.5">
              <span className="anim-live-dot w-2 h-2 rounded-full bg-white" />
              <span className="text-[11.5px] font-bold text-[#E6F7EE]">
                চলমান সেফ রাইড • {V4_DRIVER.plate}
              </span>
            </div>
            <p className="text-[13.5px] font-bold mt-0.5">{selectedRoute.shortLabel}</p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-white text-[#00824B] text-[12px] font-bold shrink-0">
            লাইভ ম্যাপ →
          </span>
        </button>
      )}

      {/* Live Interactive OpenStreetMap Leaflet Preview Card */}
      <div className="rounded-3xl bg-white p-2.5 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] space-y-2">
        <div className="relative">
          <PassengerLiveMap
            mode="home"
            route={selectedRoute}
            selectedPlate={V4_DRIVER.plate}
            onSelectRickshaw={() => onOpenScanQr()}
            className="h-[176px] w-full rounded-2xl"
          />
          <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 shadow-xs ring-1 ring-slate-900/5 text-[11px] font-bold text-[#00824B]">
            <span className="w-2 h-2 rounded-full bg-[#009E5C]" />
            <span>সবুজ জোন (ZONE-A) • ৩টি বৈধ রিকশা</span>
          </div>
        </div>

        <div className="px-1 flex items-center justify-between text-[12px]">
          <span className="text-[#475569] font-medium">
            স্বাগতম, <strong className="text-[#0F2137]">{user?.name || 'গেস্ট যাত্রী'}</strong> •{' '}
            {toBn(totalTripsCount)}টি নিরাপদ যাত্রা
          </span>
          <button
            type="button"
            onClick={onOpenFareCalc}
            className="font-bold text-[#00824B] cursor-pointer whitespace-nowrap"
          >
            আগে ভাড়া দেখুন →
          </button>
        </div>
      </div>

      {/* Screen 07 Signature Red QR Scan Hero CTA + Instant 6-Char Code Input */}
      <div className="rounded-3xl bg-white p-3.5 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] space-y-2.5">
        <button
          type="button"
          onClick={() => {
            haptic(16);
            onOpenScanQr();
          }}
          className="w-full rounded-2xl bg-[#E62E2D] text-white p-3.5 flex items-center justify-between shadow-[0_10px_22px_rgba(230,46,45,0.24)] active:scale-[0.985] transition-transform cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <QrCode className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold leading-snug">রিকশার QR স্ক্যান করুন</h2>
              <p className="text-[11.5px] text-white/90">
                উঠার আগে চালকের NID, জোন ও ভাড়া যাচাই করুন
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-white text-[#E62E2D] text-[11.5px] font-bold shrink-0">
            স্ক্যান →
          </span>
        </button>

        {/* Quick 6-Char Bold Code Strip (`K74-39M`) */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={quickCode}
            onChange={(e) => setQuickCode(e.target.value.toUpperCase())}
            placeholder="৬-অক্ষরের কোড (যেমন K74-39M)"
            className="flex-1 h-[40px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 font-en text-[13px] font-extrabold tracking-wider text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
          />
          <button
            type="button"
            onClick={() => {
              haptic(14);
              onOpenScanCode(quickCode);
            }}
            className="h-[40px] px-3.5 rounded-xl bg-[#0F2137] text-white text-[12.5px] font-bold shrink-0 active:scale-95 transition-transform cursor-pointer"
          >
            যাচাই করুন
          </button>
        </div>
      </div>

      {/* 2x2 Core Passenger Services Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            haptic(12);
            onOpenFareCalc();
          }}
          className="rounded-2xl bg-white p-3.5 text-left shadow-[0_4px_16px_-6px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#E6F7EE] text-[#00824B] flex items-center justify-center mb-2">
            <Calculator className="w-5 h-5" />
          </div>
          <p className="text-[13.5px] font-bold text-[#0F2137]">ভাড়া ক্যালকুলেটর</p>
          <p className="text-[11.5px] text-[#64748B] mt-0.5">
            ২.৮ কিমি = ৪৭ টাকা সরকারি হার
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            haptic(12);
            onOpenLiveRide();
          }}
          className="rounded-2xl bg-white p-3.5 text-left shadow-[0_4px_16px_-6px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-2">
            <Navigation className="w-5 h-5" />
          </div>
          <p className="text-[13.5px] font-bold text-[#0F2137]">লাইভ সেফ রাইড</p>
          <p className="text-[11.5px] text-[#64748B] mt-0.5">
            WhatsApp ও লাইভ GPS ট্র্যাকিং
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            haptic(18);
            onOpenSosHub();
          }}
          className="rounded-2xl bg-[#FFF5F5] p-3.5 text-left shadow-[0_4px_16px_-6px_rgba(230,46,45,0.1)] ring-1 ring-[#FECACA] active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#E62E2D] text-white flex items-center justify-center mb-2">
            <Siren className="w-5 h-5" />
          </div>
          <p className="text-[13.5px] font-bold text-[#991B1B]">জরুরি SOS ও ৯৯৯</p>
          <p className="text-[11.5px] text-[#B91C1C] mt-0.5">
            ৯৯৯ পুলিশ + ৩টি পরিবার নম্বর
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            haptic(12);
            onOpenComplaints();
          }}
          className="relative rounded-2xl bg-white p-3.5 text-left shadow-[0_4px_16px_-6px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] active:scale-[0.98] transition-transform cursor-pointer"
        >
          {activeComplaintCount > 0 && (
            <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-[#FEF9EC] ring-1 ring-[#F5A623]/50 text-[#B45309] text-[10.5px] font-bold">
              {toBn(activeComplaintCount)}টি চলমান
            </span>
          )}
          <div className="w-9 h-9 rounded-xl bg-[#FEF9EC] text-[#B45309] flex items-center justify-center mb-2">
            <FileText className="w-5 h-5" />
          </div>
          <p className="text-[13.5px] font-bold text-[#0F2137]">অভিযোগ সেল</p>
          <p className="text-[11.5px] text-[#64748B] mt-0.5">
            অতিরিক্ত ভাড়া ও গোপন রিপোর্ট
          </p>
        </button>
      </div>

      {/* Lost-Item Recovery + 16247 Offline SMS Row */}
      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={() => {
            haptic(12);
            onOpenLostItem();
          }}
          className="w-full rounded-2xl bg-white px-3.5 py-3 shadow-[0_4px_14px_-6px_rgba(15,33,55,0.07)] ring-1 ring-slate-900/[0.05] flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FEF9EC] text-[#B45309] flex items-center justify-center shrink-0">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[13px] font-bold text-[#0F2137]">রিকশায় কিছু ফেলে এসেছেন?</p>
              <p className="text-[11.5px] text-[#64748B]">
                গ্যারেজ ও ১৬২৪৭ গোপন নম্বরে তাৎক্ষণিক হারানো রিপোর্ট
              </p>
            </div>
          </div>
          <span className="text-[12px] font-bold text-[#B45309] shrink-0">রিপোর্ট →</span>
        </button>

        <a
          href="sms:16247?body=CHAKA%20K74-39M"
          className="w-full rounded-2xl bg-[#E6F7EE]/80 ring-1 ring-[#009E5C]/25 px-3.5 py-2.5 flex items-center justify-between text-[12px]"
        >
          <span className="font-semibold text-[#0F2137]">
            বাটন ফোন SMS: <strong className="font-en text-[#00824B]">CHAKA K74-39M</strong> →{' '}
            <strong>১৬২৪৭</strong>
          </span>
          <span className="font-bold text-[#00824B]">ফ্রি SMS →</span>
        </a>
      </div>
    </div>
  );
}

/**
 * Screen 11: Official Fare Calculator (`৪৭ টাকা` = 20 first km + 1.8 * 15 = 27)
 */
export function OfficialFareCalcView({
  selectedRoute,
  onSelectRoute,
  onStartVerifyAndRide,
}) {
  const [customKm, setCustomKm] = useState(selectedRoute?.km || V4_PRIMARY_ROUTE.km);
  const officialFare = calcV4OfficialFare(customKm);
  const extraKm = Math.max(0, Number((customKm - 1).toFixed(1)));
  const extraCharge = Math.max(0, officialFare - 20);

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-24 space-y-3">
      <div className="rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-full bg-[#E6F7EE] text-[#00824B] text-[11.5px] font-bold">
            সিটি কর্পোরেশন নির্ধারিত ভাড়া • ZONE-A
          </span>
          <span className="text-[12px] font-bold text-[#475569]">দরদাম মুক্ত</span>
        </div>

        {/* Origin -> Destination Box */}
        <div className="rounded-2xl bg-[#FBF7F0] p-3 space-y-2 text-[12.5px]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#009E5C] shrink-0" />
            <span className="text-[#64748B] shrink-0">শুরু:</span>
            <strong className="text-[#0F2137] truncate">{selectedRoute.from}</strong>
          </div>
          <div className="border-t border-[#E8DEC8]/70 pt-2 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E62E2D] shrink-0" />
            <span className="text-[#64748B] shrink-0">গন্তব্য:</span>
            <strong className="text-[#0F2137] truncate">{selectedRoute.to}</strong>
          </div>
        </div>

        {/* Distance Slider + Stepper */}
        <div>
          <div className="flex items-center justify-between text-[12.5px] mb-1.5">
            <span className="font-bold text-[#0F2137]">দূরত্ব নির্বাচন করুন</span>
            <strong className="text-[14px] text-[#00824B]">{toBn(customKm.toFixed(1))} কিমি</strong>
          </div>
          <input
            type="range"
            min="1.0"
            max="6.0"
            step="0.2"
            value={customKm}
            onChange={(e) => setCustomKm(Number(e.target.value))}
            className="w-full accent-[#009E5C] cursor-pointer"
          />
        </div>

        {/* Big Official Fare Display (`৪৭ টাকা`) */}
        <div className="rounded-2xl bg-[#E6F7EE]/75 ring-1 ring-[#009E5C]/30 p-3.5 text-center space-y-1">
          <p className="text-[12px] font-bold text-[#00824B]">সরকারি নির্ধারিত মোট ভাড়া</p>
          <p className="text-[32px] font-extrabold text-[#0F2137] leading-tight">
            {toBn(officialFare)} টাকা
          </p>
          <p className="text-[11.5px] text-[#334155]">
            প্রথম ১ কিমি ২০ টাকা + পরবর্তী {toBn(extraKm)} কিমি × ১৫ = {toBn(extraCharge)} টাকা
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            haptic(16);
            onStartVerifyAndRide();
          }}
          className="w-full h-[48px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
        >
          রিকশা যাচাই ও যাত্রা শুরু করুন →
        </button>
      </div>

      {/* Popular Feeder Route Presets */}
      <div className="rounded-3xl bg-white p-4 shadow-[0_6px_20px_-10px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] space-y-2.5">
        <h3 className="text-[13px] font-bold text-[#0F2137]">
          জনপ্রিয় অনুমোদিত ফিডার রুট (ZONE-A)
        </h3>
        <div className="space-y-2">
          {V4_FEEDER_ROUTES.map((rt) => {
            const active = rt.id === selectedRoute.id && Math.abs(customKm - rt.km) < 0.05;
            return (
              <button
                key={rt.id}
                type="button"
                onClick={() => {
                  haptic(12);
                  onSelectRoute(rt);
                  setCustomKm(rt.km);
                }}
                className={`w-full rounded-xl p-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E6F7EE] ring-1 ring-[#009E5C]'
                    : 'bg-[#F8FAFC] hover:bg-[#F1F5F9]'
                }`}
              >
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F2137]">{rt.shortLabel}</p>
                  <p className="text-[11px] text-[#64748B]">{toBn(rt.km)} কিমি • সবুজ জোন</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white text-[#00824B] text-[12.5px] font-extrabold shadow-2xs">
                  {toBn(rt.officialFare)} টাকা
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Screens 19, 20, 21, 22: Emergency SOS Hub -> Active SOS -> 999 Light Call -> Animated Safe Success
 */
export function EmergencySosFlowView({
  sosStep,
  onChangeSosStep,
  contacts,
  onReturnHome,
  onShowToast,
}) {
  const [elapsedSec, setElapsedSec] = useState(18);
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);

  useEffect(() => {
    if (sosStep !== 'sos-active' && sosStep !== 'call-999') return undefined;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [sosStep]);

  const fmtTimer = (sec) => {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `${toBn(mm)}:${toBn(ss)}`;
  };

  // SCREEN 22: Animated SOS Deactivated Safe Success
  if (sosStep === 'sos-safe-success') {
    return (
      <AnimatedSuccessScreen
        badgeText="নিরাপত্তা নিশ্চিত • স্ট্যাটাস আপডেট ✓"
        title="SOS অ্যালার্ট বন্ধ করা হয়েছে!"
        description="পরিবারের ৩টি জরুরি নম্বরে এবং সিটি কর্পোরেশন কন্ট্রোল রুমে ‘আমি এখন নিরাপদ আছি’ বার্তা পাঠানো হয়েছে।"
        rows={[
          { label: 'বর্তমান স্ট্যাটাস:', value: 'যাত্রী নিরাপদ ✓', tone: 'green' },
          { label: 'রেকর্ডকৃত অডিও লগ:', value: 'ক্লাউডে সংরক্ষিত (৩০ দিন)', tone: 'amber' },
          { label: 'রিকশা রেফারেন্স:', value: `${V4_DRIVER.plate} (${V4_DRIVER.code})`, en: true },
        ]}
        primaryLabel="হোম স্ক্রিনে ফিরে যান →"
        onPrimary={onReturnHome}
      />
    );
  }

  // SCREEN 21: Light-Mode 999 National Emergency Calling Screen (Full-Height Balanced)
  if (sosStep === 'call-999') {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-24 flex flex-col">
        <div className="flex-1 rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-[#FECACA] text-center flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF2F2] text-[#E62E2D] text-[11.5px] font-bold">
              <span className="anim-live-dot w-2 h-2 rounded-full bg-[#E62E2D]" />
              জাতীয় জরুরি সেবা সংযুক্ত • {fmtTimer(elapsedSec)}
            </span>

            <div className="w-16 h-16 rounded-full bg-[#E62E2D] text-white mx-auto flex items-center justify-center shadow-[0_10px_24px_rgba(230,46,45,0.3)]">
              <PhoneCall className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-[22px] font-extrabold text-[#0F2137]">৯৯৯ জরুরি পুলিশ কন্ট্রোল</h2>
              <p className="text-[12px] text-[#64748B]">
                ধানমন্ডি–মোহাম্মদপুর টহল ডেস্ক অটো-লোকেশন গ্রহণ করেছে
              </p>
            </div>

            {/* Auto-shared Live Rickshaw & GPS Metadata Box */}
            <div className="rounded-2xl bg-[#FBF7F0] p-3 text-left text-[12px] space-y-1.5">
              <p className="text-[11.5px] font-bold text-[#B45309]">
                ৯৯৯ ডেস্কে স্বয়ংক্রিয়ভাবে পাঠানো তথ্য:
              </p>
              <div className="flex justify-between">
                <span className="text-[#64748B]">লাইভ GPS অবস্থান:</span>
                <strong className="text-[#0F2137]">সাতমসজিদ রোড, ধানমন্ডি</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">রিকশা ও কোড:</span>
                <strong className="font-en text-[#0F2137]">
                  {V4_DRIVER.plate} • {V4_DRIVER.code}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">চালক ও গ্যারেজ:</span>
                <strong className="text-[#0F2137]">{V4_DRIVER.name}</strong>
              </div>
            </div>

            {/* Light Call Controls */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className={`h-[44px] rounded-xl text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  muted ? 'bg-[#0F2137] text-white' : 'bg-[#F8FAFC] text-[#0F2137]'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>{muted ? 'মিউট চালু' : 'মাইক্রোফোন'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSpeakerOn((s) => !s)}
                className={`h-[44px] rounded-xl text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  speakerOn ? 'bg-[#E6F7EE] text-[#00824B]' : 'bg-[#F8FAFC] text-[#0F2137]'
                }`}
              >
                <Volume2 className="w-4 h-4" />
                <span>{speakerOn ? 'স্পিকার চালু ✓' : 'স্পিকার'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                haptic(18);
                onChangeSosStep('sos-safe-success');
              }}
              className="w-full h-[48px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold cursor-pointer"
            >
              কল শেষ করুন — আমি নিরাপদ আছি ✓
            </button>
            <button
              type="button"
              onClick={() => onChangeSosStep('sos-active')}
              className="w-full h-[40px] rounded-xl bg-[#F8FAFC] text-[#475569] text-[12.5px] font-bold cursor-pointer"
            >
              ← লাইভ SOS স্ট্যাটাসে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 20: Active SOS Alert Broadcasted (Full-Height Balanced)
  if (sosStep === 'sos-active') {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-24 flex flex-col">
        <div className="flex-1 rounded-3xl bg-[#FFF5F5] p-4 ring-2 ring-[#E62E2D] flex flex-col justify-between gap-3 text-center">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-[#E62E2D] text-white text-[11.5px] font-bold">
                ● SOS সক্রিয় • {fmtTimer(elapsedSec)}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white text-[#B91C1C] text-[11px] font-bold">
                ক্লাউড অডিও রেকর্ডিং চালু
              </span>
            </div>

            <h2 className="text-[19px] font-extrabold text-[#991B1B]">
              ৯৯৯ ও পরিবারের ৩টি নম্বরে অ্যালার্ট গেছে!
            </h2>
            <p className="text-[12px] text-[#7F1D1D]">
              লাইভ GPS লোকেশন, রিকশা প্লেট <strong className="font-en">{V4_DRIVER.plate}</strong> এবং চালকের NID তথ্য পাঠানো হয়েছে।
            </p>

            <div className="rounded-2xl bg-white p-3 text-left space-y-2 text-[12px]">
              <div className="flex items-center justify-between">
                <strong className="text-[#0F2137]">৯৯৯ জাতীয় জরুরি সেবা</strong>
                <span className="text-[#00824B] font-bold">লোকেশন গৃহীত ✓</span>
              </div>
              {contacts.map((c) => (
                <div key={c.id} className="flex items-center justify-between border-t border-slate-100 pt-1.5">
                  <span className="text-[#334155] font-semibold">{c.name}</span>
                  <span className="text-[#00824B] font-bold">SMS ও লিংক গেছে ✓</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                haptic(20);
                onChangeSosStep('call-999');
              }}
              className="w-full h-[48px] rounded-xl bg-[#E62E2D] text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-[0_8px_18px_rgba(230,46,45,0.28)] cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              <span>৯৯৯ জরুরি কলে কথা বলুন</span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptic(16);
                onChangeSosStep('sos-safe-success');
              }}
              className="w-full h-[44px] rounded-xl bg-white ring-1 ring-[#009E5C] text-[#00824B] text-[13px] font-bold cursor-pointer"
            >
              আমি এখন নিরাপদ — SOS বন্ধ করুন ✓
            </button>
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 19: Emergency SOS Hub (Default)
  return (
    <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-24 space-y-3">
      <div className="rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF2F2] text-[#E62E2D] text-[11.5px] font-bold">
          <AlertTriangle className="w-3.5 h-3.5" />
          এক চাপেই ৯৯৯ পুলিশ + পরিবারে লাইভ অ্যালার্ট
        </span>

        <button
          type="button"
          onClick={() => {
            haptic(30);
            setElapsedSec(1);
            onChangeSosStep('sos-active');
            onShowToast?.('জরুরি SOS চালু হয়েছে — ৯৯৯ ও পরিবারে বার্তা গেছে!');
          }}
          className="mx-auto w-[124px] h-[124px] rounded-full bg-[#E62E2D] border-8 border-[#FEE2E2] text-white flex flex-col items-center justify-center shadow-[0_14px_32px_rgba(230,46,45,0.34)] active:scale-95 transition-transform cursor-pointer"
        >
          <Siren className="w-9 h-9 mb-0.5" />
          <span className="font-en text-[18px] font-extrabold leading-none">SOS</span>
          <span className="text-[11px] font-bold mt-0.5">চাপ দিন</span>
        </button>

        <p className="text-[12px] text-[#475569]">
          বর্তমান রিকশা <strong className="font-en text-[#0F2137]">{V4_DRIVER.plate}</strong> ({V4_DRIVER.name}) ও লাইভ GPS লোকেশন সঙ্গে সঙ্গে শেয়ার হবে।
        </p>

        <button
          type="button"
          onClick={() => {
            haptic(20);
            setElapsedSec(1);
            onChangeSosStep('call-999');
          }}
          className="w-full h-[44px] rounded-xl bg-[#FEF2F2] ring-1 ring-[#FECACA] text-[#E62E2D] text-[13px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Phone className="w-4 h-4" />
          <span>সরাসরি ৯৯৯ পুলিশ হেল্পলাইনে কল করুন</span>
        </button>
      </div>

      {/* Trusted Family Contacts (3/3) */}
      <div className="rounded-3xl bg-white p-4 shadow-[0_6px_20px_-10px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[13px] font-bold text-[#0F2137]">জরুরি SOS পরিবার তালিকা</h3>
          <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[11px] font-bold">
            {toBn(contacts.length)}/৩ সক্রিয়
          </span>
        </div>

        <div className="space-y-2">
          {contacts.map((c) => (
            <div
              key={c.id}
              className="rounded-xl bg-[#F8FAFC] px-3 py-2.5 flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: c.avatarBg, color: c.avatarColor }}
                >
                  {c.initials}
                </div>
                <div>
                  <p className="text-[13px] font-bold text-[#0F2137] leading-tight">{c.name}</p>
                  <p className="text-[11.5px] text-[#64748B]">{c.phone}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00824B]">
                <CheckCircle2 className="w-3.5 h-3.5" /> {c.mode}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
