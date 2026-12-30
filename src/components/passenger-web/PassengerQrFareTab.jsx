import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Camera,
  CheckCircle2,
  Lock,
  MessageSquare,
  QrCode,
  Search,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { FolkCornerAccent, RealisticQrSvg } from '../landing/primitives';
import {
  NEARBY_RICKSHAWS,
  V4_DRIVER,
  V4_FEEDER_ROUTES,
  calcV4OfficialFare,
  toBn,
} from '../passenger/passengerData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

/**
 * `QR যাচাই ও ভাড়া` Tab — Desktop 2-Column Tool
 * - Left: `K74-39M` bold code / plate lookup, Camera QR Scan Modal, & `১৬২৪৭` offline SMS helper
 * - Right: Verified Driver & Rickshaw Card (`NID ✓`, `জোন পারমিট বৈধ`) + Official Government Fare Calculator (`৪৭৳`)
 */
export default function PassengerQrFareTab({
  driverRating,
  selectedRoute,
  onSelectRoute,
  onStartSafeRide,
  onOpenComplaintForMismatch,
}) {
  const [query, setQuery] = useState(V4_DRIVER.code);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [customKm, setCustomKm] = useState(selectedRoute.km || 2.8);

  const normalized = query.trim().toUpperCase();
  const matched =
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
    matched.plate === V4_DRIVER.plate ? driverRating : matched.rating;
  const calculatedFare = calcV4OfficialFare(customKm);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-4"
    >
      <style>{`
        @keyframes psgQrLaser {
          0%, 100% { transform: translateY(-64px); opacity: 0.85; }
          50% { transform: translateY(64px); opacity: 1; }
        }
        .psg-qr-laser { animation: psgQrLaser 2.2s ease-in-out infinite; }
      `}</style>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* ================================================================= */}
        {/* LEFT COLUMN (5 cols): BOLD CODE / PLATE LOOKUP + CAMERA QR MODAL  */}
        {/* ================================================================= */}
        <div className="space-y-4 lg:col-span-5">
          <section className={`${CARD_CLS} space-y-4 p-5`}>
            <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3.5">
              <div>
                <h2 className="text-[17.5px] font-bold text-[#0F2137]">
                  রিকশার QR ও বোল্ড কোড যাচাই
                </h2>
                <p className="mt-0.5 text-[12px] text-[#475569]">
                  উঠার আগে ৬-অক্ষরের বোল্ড কোড বা সিটি প্লেট লিখে চালক যাচাই করুন
                </p>
              </div>
              <span className="rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                লাইভ ডাটাবেস
              </span>
            </div>

            {/* Bold Code / Plate Input */}
            <div className="space-y-2">
              <label className="block text-[12px] font-bold text-[#0F2137]">
                ৬-অক্ষরের বোল্ড কোড অথবা প্লেট নম্বর
              </label>
              <div className="flex items-center gap-2">
                <div className="flex h-[48px] flex-1 items-center justify-between rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] px-3.5">
                  <Search className="mr-2 h-4 w-4 shrink-0 text-[#B45309]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value.toUpperCase())}
                    placeholder="K74-39M / DNCC-14820"
                    className="font-en w-full bg-transparent text-[17px] font-extrabold tracking-[0.1em] text-[#0F2137] outline-none"
                  />
                  <span className="ml-2 shrink-0 rounded-full bg-[#E6F7EE] px-2 py-0.5 text-[10px] font-bold text-[#00824B]">
                    যাচাইকৃত ✓
                  </span>
                </div>
              </div>

              {/* Quick Sample Rickshaw Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11.5px]">
                <span className="text-[#64748B]">নমুনা প্লেট:</span>
                {NEARBY_RICKSHAWS.map((rk) => (
                  <button
                    key={rk.plate}
                    type="button"
                    onClick={() => setQuery(rk.code)}
                    className={`font-en cursor-pointer rounded-full px-2.5 py-0.5 font-bold transition ${
                      matched.plate === rk.plate
                        ? 'border border-[#F59E0B]/40 bg-[#F59E0B]/[0.16] text-[#991B1B]'
                        : 'border border-[#E8DEC8] bg-[#FBF7EE] text-[#475569] hover:text-[#0F2137]'
                    }`}
                  >
                    {rk.code} ({rk.plate})
                  </button>
                ))}
              </div>
            </div>

            {/* Camera QR Scan Modal Trigger */}
            <button
              type="button"
              onClick={() => setCameraModalOpen(true)}
              className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F2137] px-5 text-[13.5px] font-bold text-white shadow-sm transition hover:bg-[#193252]"
            >
              <Camera className="h-4 w-4 text-[#F59E0B]" />
              <span>ওয়েবক্যাম / ক্যামেরা দিয়ে QR স্ক্যান করুন</span>
            </button>

            {/* Offline Button-Phone 16247 SMS Verification */}
            <div className="rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] p-3.5 text-[12px]">
              <div className="flex items-center gap-2 font-bold text-[#0F2137]">
                <MessageSquare className="h-4 w-4 text-[#009E5C]" />
                <span>ইন্টারনেট ছাড়া বাটন ফোনে যাচাই:</span>
              </div>
              <p className="mt-1 text-[#475569]">
                SMS করুন:{' '}
                <strong className="font-en text-[#0F2137]">
                  CHAKA {matched.code}
                </strong>{' '}
                পাঠিয়ে দিন <strong>১৬২৪৭</strong> নম্বরে (ফ্রি)।
              </p>
            </div>
          </section>
        </div>

        {/* ================================================================= */}
        {/* RIGHT COLUMN (7 cols): VERIFIED DRIVER CARD + GOVT FARE CALC      */}
        {/* ================================================================= */}
        <div className="space-y-4 lg:col-span-7">
          {/* 1. Verified Driver & Rickshaw Permit Card */}
          <section className={`${CARD_CLS} space-y-4 p-5`}>
            <FolkCornerAccent className="absolute -right-2 -top-2 opacity-25" />

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-3.5">
              <div className="flex items-center gap-3.5">
                <div className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-[#009E5C] text-[17px] font-bold text-white shadow-2xs">
                  {matched.initials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[19px] font-bold text-[#0F2137]">
                      {matched.driver}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[11px] font-bold text-[#00824B]">
                      <BadgeCheck className="h-3.5 w-3.5" /> NID ✓
                    </span>
                  </div>
                  <p className="font-en mt-0.5 text-[12.5px] font-extrabold text-[#475569]">
                    প্লেট: {matched.plate} • বোল্ড কোড: {matched.code}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#009E5C] px-3 py-1 text-[11.5px] font-bold text-white">
                <ShieldCheck className="h-4 w-4" />
                <span>জোন পারমিট বৈধ</span>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-[#F3D299] bg-[#FFFBEB] p-3">
                <p className="inline-flex items-center gap-1 text-[17px] font-extrabold text-[#B45309]">
                  <Star className="h-4 w-4 fill-[#F59E0B] text-[#D97706]" />
                  <span>{toBn(displayRating.toFixed(1))} ★</span>
                </p>
                <p className="text-[11px] font-semibold text-[#92400E]">
                  যাত্রী রেটিং
                </p>
              </div>
              <div className="rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] p-3">
                <p className="text-[17px] font-extrabold text-[#0F2137]">
                  {toBn(matched.trips)}টি
                </p>
                <p className="text-[11px] font-semibold text-[#64748B]">
                  যাচাইকৃত ট্রিপ
                </p>
              </div>
              <div className="rounded-xl border border-[#CBEAD9] bg-[#E6F7EE] p-3">
                <p className="font-en text-[15px] font-extrabold text-[#00824B]">
                  ZONE-A
                </p>
                <p className="text-[11px] font-semibold text-[#00824B]">
                  সবুজ জোন অনুমোদিত
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/80 p-3.5 text-[12.5px] sm:grid-cols-2">
              <div>
                <span className="text-[#64748B]">নিবন্ধিত গ্যারেজ: </span>
                <strong className="text-[#0F2137]">{matched.garage}</strong>
              </div>
              <div>
                <span className="text-[#64748B]">লাইসেন্স মেয়াদ: </span>
                <strong className="text-[#00824B]">
                  {V4_DRIVER.licenceValidTill}
                </strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[#64748B]">সাম্প্রতিক রিভিউ: </span>
                <span className="italic text-[#475569]">
                  {V4_DRIVER.recentReview.text} —{' '}
                  <strong className="not-italic text-[#0F2137]">
                    {V4_DRIVER.recentReview.author} ({V4_DRIVER.recentReview.stars})
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenComplaintForMismatch}
                className="cursor-pointer text-[12px] font-bold text-[#DC2626] hover:underline"
              >
                ছবির সাথে চালকের মিল নেই? রিপোর্ট করুন
              </button>

              <button
                type="button"
                onClick={onStartSafeRide}
                className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#009E5C] px-5 text-[13.5px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>ভাড়া লক ও সেফ রাইড শুরু করুন ({toBn(calculatedFare)}৳)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>

          {/* 2. Official Government Fare Calculator (`দূরত্ব অনুযায়ী সরকারি ভাড়া: ৪৭৳`) */}
          <section className={`${CARD_CLS} space-y-4 p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-[#D97706]" />
                <div>
                  <h3 className="text-[16.5px] font-bold text-[#0F2137]">
                    সরকারি রিকশা ভাড়া ক্যালকুলেটর
                  </h3>
                  <p className="text-[11.5px] text-[#64748B]">
                    প্রথম ১ কিমি ২০৳ + পরবর্তী প্রতি কিমি ১৫৳ • উঠার আগেই স্বচ্ছ ভাড়া নির্ধারণ
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#F3D299] bg-[#FFFBEB] px-3 py-0.5 text-[11px] font-bold text-[#92400E]">
                সরকারি হার অনুমোদিত
              </span>
            </div>

            {/* Preset Route Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {V4_FEEDER_ROUTES.map((rt) => {
                const isSelected =
                  Math.abs(customKm - rt.km) < 0.05 &&
                  selectedRoute.id === rt.id;
                return (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => {
                      onSelectRoute?.(rt);
                      setCustomKm(rt.km);
                    }}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] transition ${
                      isSelected
                        ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                        : 'border border-[#E8DEC8] bg-[#FBF7EE] font-semibold text-[#475569]'
                    }`}
                  >
                    {rt.shortLabel} • {toBn(rt.km)} কিমি ({toBn(rt.officialFare)}৳)
                  </button>
                );
              })}
            </div>

            {/* Slider + Live Fare Output Box */}
            <div className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-[#CBEAD9] bg-[#F2FBF6] p-4 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <div className="mb-1.5 flex items-center justify-between text-[12.5px] font-bold text-[#0F2137]">
                  <span>নির্বাচিত দূরত্ব: {toBn(customKm.toFixed(1))} কিলোমিটার</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="10.0"
                  step="0.1"
                  value={customKm}
                  onChange={(e) => setCustomKm(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-[#009E5C]"
                />
                <p className="mt-1.5 text-[11px] text-[#007A47]">
                  যাত্রা শুরুর আগে এই ভাড়া চালককে দেখিয়ে রাইড লক করলে গন্তব্যে অতিরিক্ত ভাড়া দাবি প্রতিরোধ হয়।
                </p>
              </div>

              <div className="rounded-xl border border-[#CBEAD9] bg-white p-3.5 text-center sm:col-span-5">
                <p className="text-[11px] font-semibold text-[#64748B]">
                  দূরত্ব অনুযায়ী সরকারি ভাড়া
                </p>
                <p className="mt-0.5 text-[28px] font-extrabold leading-tight text-[#00824B]">
                  {toBn(calculatedFare)}৳
                </p>
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#009E5C]">
                  <CheckCircle2 className="h-3 w-3" /> কোনো লুকানো চার্জ নেই
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Camera QR Scan Modal */}
      <AnimatePresence>
        {cameraModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCameraModalOpen(false)}
            className="fixed inset-0 z-50 grid place-items-center bg-[#0F2137]/50 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[440px] overflow-hidden rounded-3xl border border-[#E8DEC8] bg-[#FFFCF5] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3">
                <div className="flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-[#009E5C]" />
                  <h3 className="text-[16.5px] font-bold text-[#0F2137]">
                    রিকশা QR প্লেট স্ক্যানার
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCameraModalOpen(false)}
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#E8DEC8] bg-white text-[#475569]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="my-5 flex flex-col items-center">
                <div className="relative flex h-[216px] w-[216px] items-center justify-center rounded-3xl border-2 border-[#E8DEC8] bg-[#FBF7EE]">
                  <span className="absolute left-3 top-3 h-7 w-7 rounded-tl-xl border-l-4 border-t-4 border-[#009E5C]" />
                  <span className="absolute right-3 top-3 h-7 w-7 rounded-tr-xl border-r-4 border-t-4 border-[#009E5C]" />
                  <span className="absolute bottom-3 left-3 h-7 w-7 rounded-bl-xl border-b-4 border-l-4 border-[#009E5C]" />
                  <span className="absolute bottom-3 right-3 h-7 w-7 rounded-br-xl border-b-4 border-r-4 border-[#009E5C]" />

                  <div className="flex h-[142px] w-[142px] flex-col items-center justify-between rounded-2xl border border-[#E8DEC8] bg-white p-3 shadow-sm">
                    <div className="h-[94px] w-[94px]">
                      <RealisticQrSvg className="h-full w-full" />
                    </div>
                    <span className="font-en text-[11px] font-extrabold tracking-widest text-[#0F2137]">
                      {V4_DRIVER.code}
                    </span>
                  </div>

                  <div className="psg-qr-laser pointer-events-none absolute h-[3px] w-[180px] rounded-full bg-[#009E5C] shadow-[0_0_12px_rgba(0,158,92,0.55)]" />
                </div>

                <div className="mt-4 w-full rounded-2xl border border-[#CBEAD9] bg-[#F2FBF6] p-3 text-center">
                  <p className="text-[13px] font-bold text-[#00824B]">
                    ✓ প্লেট শনাক্ত হয়েছে: <span className="font-en">{V4_DRIVER.plate}</span> ({V4_DRIVER.name})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setQuery(V4_DRIVER.code);
                  setCameraModalOpen(false);
                }}
                className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] text-[14px] font-bold text-white shadow-sm transition hover:bg-[#00874E]"
              >
                <span>চালকের রেকর্ড ও ভাড়া নিশ্চিত করুন</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
