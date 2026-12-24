import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Navigation,
  Share2,
  Siren,
  Star,
} from 'lucide-react';
import PassengerLiveMap from './PassengerLiveMap';
import { AnimatedSuccessScreen } from './PassengerChrome';
import {
  V4_DRIVER,
  V4_PRIMARY_ROUTE,
  haptic,
  toBn,
} from './passengerData';

const PAYMENT_METHODS = [
  { id: 'bkash', label: 'বিকাশ', sub: 'ডিজিটাল রসিদসহ', img: '/payments/bkash.png', tint: '#E2136E' },
  { id: 'nagad', label: 'নগদ', sub: 'মোবাইল পেমেন্ট', img: '/payments/nagad.png', tint: '#F7941D' },
  { id: 'bangla-qr', label: 'বাংলা কিউআর', sub: 'স্ক্যান পেমেন্ট', img: '/payments/bangla-qr.png', tint: '#009E5C' },
  { id: 'cash', label: 'নগদ ক্যাশ', sub: 'হাতে পরিশোধ', img: '/payments/cash-taka.png', tint: '#0F2137' },
];

const QUICK_RATING_TAGS = [
  'অতিরিক্ত ভাড়া নিয়েছেন',
  'সঠিক রুট অনুসরণ',
  'ভদ্র ও নিরাপদ চালনা',
  'পরিচ্ছন্ন রিকশা',
];

/**
 * Tab 3 (`ট্রিপস`) & Complete Live Safe Ride -> Share -> Payment -> Rating Story:
 * - `list` (Screens 08 & 10: Active/Idle Safe Ride + Completed Trips History `১৪টি -> ১৫টি`)
 * - `live-ride` (Screen 15: Interactive OpenStreetMap Leaflet GPS Map + Driver Card + Share/Path/Finish)
 * - `path-finder` (Screen 16: OpenStreetMap Corridor Map + 3-Step Corridor Progress)
 * - `whatsapp-share` (Screen 17: Live Tracking Link + Family Contacts)
 * - `whatsapp-chat` (Screen 18: Parent WhatsApp Chat Demo `আব্বু`)
 * - `payment` (Screen 23: Official `৪৭ টাকা` vs Demanded `৮০ টাকা` + Payment Methods)
 * - `payment-success` (Screen 24: Animated Payment Proof `TRX-CHK-8421`)
 * - `rating` (Screen 25: `২.০ ★` Overcharge Rating + Feedback Tags)
 * - `rating-success` (Screen 26: Animated Rating Saved `৪.৬ ★ -> ৪.৪ ★` -> File `#CHK-410`)
 */
export default function TripsAndRideViews({
  subView = 'list',
  onChangeSubView,
  liveRideActive,
  selectedRoute = V4_PRIMARY_ROUTE,
  completedTrips,
  totalTripsCount,
  contacts,
  onToggleContactSelect,
  onScanNewRide,
  onOpenSos,
  onCompletePayment,
  onCompleteRating,
  onProceedToComplaint,
  onShowToast,
}) {
  const [paidAmount, setPaidAmount] = useState(selectedRoute.demandedFare || 80);
  const [payMethod, setPayMethod] = useState('bkash');
  const [imgErrors, setImgErrors] = useState({});

  const [stars, setStars] = useState(2);
  const [selectedTags, setSelectedTags] = useState([
    'অতিরিক্ত ভাড়া নিয়েছেন',
    'সঠিক রুট অনুসরণ',
  ]);
  const [ratingComment, setRatingComment] = useState(
    'গন্তব্যে পৌঁছানোর পর সরকারি ৪৭ টাকার বদলে ৮০ টাকা দাবি করেছেন।'
  );

  const officialFare = selectedRoute.officialFare || 47;
  const overchargeDiff = Math.max(0, paidAmount - officialFare);
  const selectedMethodObj =
    PAYMENT_METHODS.find((m) => m.id === payMethod) || PAYMENT_METHODS[0];

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // =========================================================================
  // SCREEN 15: LIVE SAFE RIDE (Dominant Full-Height OpenStreetMap + Pinned Bottom Card)
  // =========================================================================
  if (subView === 'live-ride') {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-3.5 flex flex-col gap-2.5">
        {/* Dominant Real Interactive OpenStreetMap Leaflet Map (`flex-1 min-h-[300px]`) */}
        <div className="relative flex-1 min-h-[300px] rounded-3xl bg-white p-2 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] flex flex-col">
          <PassengerLiveMap
            mode="live-ride"
            route={selectedRoute}
            selectedPlate={V4_DRIVER.plate}
            className="flex-1 min-h-[284px] h-full w-full rounded-2xl"
          />
          <div className="pointer-events-none absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F2137]/90 text-white text-[11.5px] font-bold shadow-md">
            <span className="anim-live-dot w-2 h-2 rounded-full bg-[#009E5C]" />
            <span>
              লাইভ GPS • বাকি {toBn(selectedRoute.remainingMin)} মিনিট (
              {toBn(selectedRoute.remainingKm)} কিমি)
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-4 left-4 z-10 px-2.5 py-1 rounded-xl bg-white/95 text-[#00824B] text-[11px] font-bold shadow-xs">
            ● সবুজ জোন (ZONE-A) করিডোর
          </div>
        </div>

        {/* Active Driver & Official Fare Card pinned cleanly above Bottom Nav */}
        <div className="shrink-0 rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-[#009E5C] text-white text-[13.5px] font-bold flex items-center justify-center shrink-0">
                {V4_DRIVER.initials}
              </div>
              <div>
                <h3 className="text-[14.5px] font-bold text-[#0F2137]">{V4_DRIVER.name}</h3>
                <p className="font-en text-[12px] font-bold text-[#475569]">
                  {V4_DRIVER.plate} • {V4_DRIVER.code}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="px-2.5 py-1 rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12.5px] font-extrabold">
                সরকারি {toBn(officialFare)} টাকা
              </span>
              <p className="text-[11px] text-[#64748B] mt-0.5">{toBn(selectedRoute.km)} কিমি</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                haptic(14);
                onChangeSubView('whatsapp-share');
              }}
              className="h-[42px] rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp-এ শেয়ার</span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptic(14);
                onChangeSubView('path-finder');
              }}
              className="h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 text-[#0F2137] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#009E5C]" />
              <span>গন্তব্যের পথ খুঁজুন</span>
            </button>
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => {
                haptic(18);
                onChangeSubView('payment');
              }}
              className="flex-1 h-[48px] rounded-xl bg-[#009E5C] text-white text-[13.5px] font-bold shadow-[0_8px_18px_rgba(0,158,92,0.22)] active:scale-[0.985] transition-transform cursor-pointer"
            >
              যাত্রা শেষ ও ভাড়া পরিশোধ →
            </button>

            <button
              type="button"
              onClick={onOpenSos}
              className="h-[48px] px-3.5 rounded-xl bg-[#FEF2F2] ring-1 ring-[#FECACA] text-[#E62E2D] text-[12.5px] font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Siren className="w-4 h-4" /> SOS
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 16: DESTINATION & FEEDER PATH FINDER (Full-Height Map + Corridor Card)
  // =========================================================================
  if (subView === 'path-finder') {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-3.5 flex flex-col gap-2.5">
        <div className="relative flex-1 min-h-[220px] rounded-3xl bg-white p-2 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] flex flex-col">
          <PassengerLiveMap
            mode="path-finder"
            route={selectedRoute}
            selectedPlate={V4_DRIVER.plate}
            className="flex-1 min-h-[204px] h-full w-full rounded-2xl"
          />
        </div>

        <div className="shrink-0 rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-[#0F2137]">অনুমোদিত সবুজ জোন করিডোর ট্র্যাকার</h3>
            <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[11px] font-bold">
              রুট গার্ড চালু ✓
            </span>
          </div>

          <div className="space-y-2.5">
            {selectedRoute.corridorSteps.map((st, idx) => (
              <div
                key={st.id}
                className={`rounded-2xl p-3 flex items-start gap-3 ${
                  st.status === 'current'
                    ? 'bg-[#EFF6FF] ring-1 ring-[#3B82F6]/40'
                    : st.status === 'done'
                    ? 'bg-[#E6F7EE]/60'
                    : 'bg-[#F8FAFC]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11.5px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                    st.status === 'done'
                      ? 'bg-[#009E5C] text-white'
                      : st.status === 'current'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-200 text-[#475569]'
                  }`}
                >
                  {st.status === 'done' ? '✓' : toBn(idx + 1)}
                </span>
                <div>
                  <p className="text-[13px] font-bold text-[#0F2137]">{st.title}</p>
                  <p className="text-[11.5px] text-[#475569] mt-0.5">{st.sub}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onChangeSubView('live-ride')}
            className="w-full h-[46px] rounded-xl bg-[#0F2137] text-white text-[13.5px] font-bold cursor-pointer"
          >
            ← লাইভ GPS ম্যাপে ফিরে যান
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 17: WHATSAPP LIVE SHARE SELECTOR (Full-Height Balanced Layout)
  // =========================================================================
  if (subView === 'whatsapp-share') {
    const shareUrl = `https://chaka.bd/live/${V4_DRIVER.code}`;
    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-3.5 flex flex-col">
        <div className="flex-1 rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] flex flex-col justify-between gap-3.5">
          <div className="space-y-3">
            <div className="rounded-2xl bg-[#E6F7EE] p-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11.5px] font-bold text-[#00824B]">লাইভ ট্র্যাকিং ওয়েব লিংক</p>
                <p className="font-en text-[13px] font-extrabold text-[#0F2137]">
                  chaka.bd/live/{V4_DRIVER.code}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(shareUrl).catch(() => {});
                  onShowToast?.('লাইভ ট্র্যাকিং লিংক কপি হয়েছে ✓');
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white text-[#00824B] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> কপি
              </button>
            </div>

            <p className="text-[12.5px] font-bold text-[#0F2137]">
              কার সাথে লাইভ যাত্রা শেয়ার করবেন?
            </p>

            <div className="space-y-2">
              {contacts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onToggleContactSelect(c.id)}
                  className={`w-full rounded-2xl p-3 flex items-center justify-between text-left cursor-pointer ${
                    c.selected
                      ? 'bg-[#E6F7EE]/70 ring-1 ring-[#009E5C]'
                      : 'bg-[#F8FAFC] ring-1 ring-slate-200/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-full text-[12.5px] font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: c.avatarBg, color: c.avatarColor }}
                    >
                      {c.initials}
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-[#0F2137]">{c.name}</p>
                      <p className="text-[11.5px] text-[#64748B]">{c.phone}</p>
                    </div>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      c.selected ? 'bg-[#009E5C] text-white' : 'bg-white ring-1 ring-slate-300'
                    }`}
                  >
                    {c.selected && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                haptic(16);
                onShowToast?.('WhatsApp-এ লাইভ সেফ রাইড লিংক পাঠানো হয়েছে!');
                onChangeSubView('whatsapp-chat');
              }}
              className="w-full h-[48px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-[0_10px_22px_rgba(0,158,92,0.24)] cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp-এ লিংক পাঠান →</span>
            </button>
            <p className="text-center text-[11px] text-[#64748B]">
              পরিবারের সদস্যের ফোনে আলাদা চাকা অ্যাপ ইনস্টল থাকার প্রয়োজন নেই
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 18: PARENT WHATSAPP CHAT PREVIEW (`আব্বু`)
  // =========================================================================
  if (subView === 'whatsapp-chat') {
    const waText = encodeURIComponent(
      `আমি চাকা যাচাইকৃত রিকশায় (${V4_DRIVER.plate} / ${V4_DRIVER.code}, চালক: ${V4_DRIVER.name}) ${selectedRoute.shortLabel} যাচ্ছি। লাইভ লোকেশন: https://chaka.bd/live/${V4_DRIVER.code}`
    );
    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-3.5 flex flex-col justify-between gap-3">
        <div className="flex-1 rounded-3xl bg-[#ECE5DD] p-3.5 shadow-inner flex flex-col justify-between gap-2.5">
          <div className="space-y-2.5">
            <div className="rounded-2xl bg-white px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#009E5C] text-white text-[12px] font-bold flex items-center justify-center">
                  আ
                </div>
                <div>
                  <p className="text-[13px] font-bold text-[#0F2137]">আব্বু (WhatsApp লাইভ প্রিভিউ)</p>
                  <p className="text-[11px] text-[#00824B] font-semibold">● অনলাইন</p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#64748B]">অ্যাপ ছাড়াই ট্র্যাকিং</span>
            </div>

            {/* Outgoing Passenger Share Bubble */}
            <div className="ml-6 rounded-2xl rounded-tr-xs bg-[#DCF8C6] p-3 text-[12px] text-[#0F2137] space-y-1.5 shadow-2xs">
              <div className="rounded-xl bg-white/90 p-2 text-[11.5px] border-l-4 border-[#009E5C]">
                <p className="font-bold text-[#00824B]">চাকা লাইভ সেফ রাইড • {V4_DRIVER.plate}</p>
                <p className="text-[#334155]">
                  চালক: {V4_DRIVER.name} (NID ✓) • কোড: <strong className="font-en">{V4_DRIVER.code}</strong>
                </p>
                <p className="font-en font-bold text-[#2563EB] mt-0.5">
                  chaka.bd/live/{V4_DRIVER.code}
                </p>
              </div>
              <p>
                আব্বু, আমি মোহাম্মদপুর থেকে ধানমন্ডি ২৭ যাচ্ছি। উপরের লিংকে আমার রিকশার লাইভ GPS দেখা যাচ্ছে।
              </p>
              <p className="text-right text-[10.5px] text-[#00824B] font-bold">পাঠানো হয়েছে ✓✓</p>
            </div>

            {/* Incoming Parent Reply Bubble */}
            <div className="mr-6 rounded-2xl rounded-tl-xs bg-white p-3 text-[12px] text-[#0F2137] shadow-2xs">
              <p className="font-bold text-[#00824B] mb-0.5">আব্বু</p>
              <p>
                “ঠিক আছে মা, আমি লিংকে ক্লিক করে তোমার লাইভ লোকেশন ও চালকের তথ্য দেখছি। সাবধানে এসো।”
              </p>
            </div>
          </div>

          <p className="text-center text-[11px] font-semibold text-[#54656F] pt-1">
            এন্ড-টু-এন্ড এনক্রিপ্টেড লাইভ যাত্রা লিংক সক্রিয়
          </p>
        </div>

        <div className="shrink-0 grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => onChangeSubView('live-ride')}
            className="w-full h-[46px] rounded-xl bg-[#009E5C] text-white text-[13.5px] font-bold cursor-pointer"
          >
            ← চলমান সেফ রাইডে ফিরে যান
          </button>
          <a
            href={`https://wa.me/?text=${waText}`}
            target="_blank"
            rel="noreferrer"
            className="w-full h-[42px] rounded-xl bg-white ring-1 ring-slate-200 text-[#0F2137] text-[12.5px] font-bold flex items-center justify-center"
          >
            আসল WhatsApp অ্যাপে ওপেন করুন ↗
          </a>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 23: RIDE COMPLETE & OVERCHARGE PAYMENT (`৪৭৳ -> ৮০৳`, Full-Height Balanced)
  // =========================================================================
  if (subView === 'payment') {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-3.5 flex flex-col">
        <div className="flex-1 rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] flex flex-col justify-between gap-3.5">
          <div className="space-y-3.5">
            {/* Compact Completed Trip Context Strip */}
            <div className="rounded-2xl bg-[#FBF7F0] px-3 py-2.5 flex items-center justify-between text-[12px]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#009E5C] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                  {V4_DRIVER.initials}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-[#0F2137] truncate">{selectedRoute.shortLabel}</p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {V4_DRIVER.name} • <span className="font-en font-bold">{V4_DRIVER.plate}</span>
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-white text-[#00824B] text-[11px] font-bold shrink-0">
                {toBn(selectedRoute.km)} কিমি
              </span>
            </div>

            {/* Official vs Demanded Comparison */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-[#E6F7EE] p-3">
                <p className="text-[11.5px] font-bold text-[#00824B]">সরকারি নির্ধারিত ভাড়া</p>
                <p className="text-[22px] font-extrabold text-[#0F2137] mt-0.5">
                  {toBn(officialFare)} টাকা
                </p>
                <p className="text-[11px] text-[#00824B]">{toBn(selectedRoute.km)} কিমি • ZONE-A</p>
              </div>

              <div
                className={`rounded-2xl p-3 ${
                  overchargeDiff > 0 ? 'bg-[#FEF2F2] ring-1 ring-[#FECACA]' : 'bg-[#F8FAFC]'
                }`}
              >
                <p className="text-[11.5px] font-bold text-[#E62E2D]">চালকের দাবিকৃত ভাড়া</p>
                <p className="text-[22px] font-extrabold text-[#E62E2D] mt-0.5">
                  {toBn(paidAmount)} টাকা
                </p>
                <p className="text-[11px] font-bold text-[#B91C1C]">
                  {overchargeDiff > 0
                    ? `+${toBn(overchargeDiff)} টাকা অতিরিক্ত দাবি!`
                    : 'সঠিক সরকারি ভাড়া'}
                </p>
              </div>
            </div>

            {/* Toggle to inspect V4 Overcharge Scenario (80 BDT) vs Exact Fare (47 BDT) */}
            <div className="flex items-center justify-between rounded-xl bg-[#FBF7F0] px-3 py-2 text-[12px]">
              <span className="font-bold text-[#0F2137]">পরিশোধের পরিমাণ:</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPaidAmount(80)}
                  className={`px-2.5 py-1 rounded-lg text-[11.5px] font-bold cursor-pointer ${
                    paidAmount === 80
                      ? 'bg-[#E62E2D] text-white'
                      : 'bg-white text-[#475569] ring-1 ring-slate-200'
                  }`}
                >
                  ৮০৳ (অতিরিক্ত দাবি)
                </button>
                <button
                  type="button"
                  onClick={() => setPaidAmount(officialFare)}
                  className={`px-2.5 py-1 rounded-lg text-[11.5px] font-bold cursor-pointer ${
                    paidAmount === officialFare
                      ? 'bg-[#009E5C] text-white'
                      : 'bg-white text-[#475569] ring-1 ring-slate-200'
                  }`}
                >
                  {toBn(officialFare)}৳ (সরকারি)
                </button>
              </div>
            </div>

            {overchargeDiff > 0 && (
              <div className="rounded-2xl bg-[#FEF9EC] ring-1 ring-[#F5A623]/40 p-3 flex items-start gap-2.5 text-[12px]">
                <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <p className="text-[#92400E] leading-relaxed">
                  ডিজিটাল পেমেন্ট করলে <strong className="font-en">TRX-CHK-8421</strong> রসিদ স্বয়ংক্রিয়ভাবে অতিরিক্ত ভাড়ার প্রমাণ হিসেবে সংরক্ষিত হবে।
                </p>
              </div>
            )}

            {/* 4 Payment Methods */}
            <div>
              <p className="text-[12.5px] font-bold text-[#0F2137] mb-2">পেমেন্ট মাধ্যম বেছে নিন</p>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((m) => {
                  const active = payMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        haptic(12);
                        setPayMethod(m.id);
                      }}
                      className={`rounded-2xl p-2.5 flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#E6F7EE]/75 ring-2 ring-[#009E5C]'
                          : 'bg-[#F8FAFC] ring-1 ring-slate-200/80'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-white ring-1 ring-slate-200/70 flex items-center justify-center overflow-hidden shrink-0">
                        {!imgErrors[m.id] ? (
                          <img
                            src={m.img}
                            alt={m.label}
                            onError={() => setImgErrors((prev) => ({ ...prev, [m.id]: true }))}
                            className="w-6 h-6 object-contain"
                          />
                        ) : (
                          <span
                            className="text-[11px] font-extrabold"
                            style={{ color: m.tint }}
                          >
                            ৳
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#0F2137] truncate">{m.label}</p>
                        <p className="text-[10.5px] text-[#64748B] truncate">{m.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary CTA Pinned Cleanly Near Bottom Above Navbar */}
          <div className="space-y-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                haptic(20);
                onCompletePayment({
                  paidAmount,
                  officialFare,
                  overchargeDiff,
                  methodLabel: selectedMethodObj.label,
                });
              }}
              className="w-full h-[50px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
            >
              {selectedMethodObj.label} দিয়ে {toBn(paidAmount)} টাকা পরিশোধ ও প্রমাণ রাখুন →
            </button>
            <p className="text-center text-[11px] text-[#64748B]">
              সিটি কর্পোরেশন ভেরিফায়েড রসিদ • অভিযোগ সেলে সরাসরি প্রমাণযোগ্য
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 24: ANIMATED PAYMENT PROOF RECEIPT (`TRX-CHK-8421`)
  // =========================================================================
  if (subView === 'payment-success') {
    return (
      <AnimatedSuccessScreen
        badgeText="ডিজিটাল পেমেন্ট রসিদ • TRX-CHK-8421"
        title={`${toBn(paidAmount)} টাকা পেমেন্ট সম্পন্ন!`}
        description={
          overchargeDiff > 0
            ? `সরকারি ${toBn(officialFare)} টাকার বিপরীতে ${toBn(paidAmount)} টাকা (+${toBn(overchargeDiff)}৳ বেশি) লেনদেনের প্রমাণ সংরক্ষিত হয়েছে।`
            : 'নির্ধারিত সরকারি ভাড়ায় আপনার পেমেন্ট সফলভাবে সম্পন্ন হয়েছে।'
        }
        rows={[
          { label: 'রসিদ আইডি:', value: 'TRX-CHK-8421', en: true },
          { label: 'চালক ও প্লেট:', value: `${V4_DRIVER.name} (${V4_DRIVER.plate})` },
          { label: 'সরকারি নির্ধারিত ভাড়া:', value: `${toBn(officialFare)} টাকা`, tone: 'green' },
          {
            label: 'পরিশোধিত পরিমাণ:',
            value:
              overchargeDiff > 0
                ? `${toBn(paidAmount)} টাকা (+${toBn(overchargeDiff)}৳ বেশি)`
                : `${toBn(paidAmount)} টাকা`,
            tone: overchargeDiff > 0 ? 'red' : 'green',
          },
          { label: 'পেমেন্ট মাধ্যম:', value: selectedMethodObj.label },
        ]}
        primaryLabel="চালককে রেটিং ও মতামত দিন →"
        onPrimary={() => onChangeSubView('rating')}
        secondaryLabel={
          overchargeDiff > 0 ? 'সরাসরি অতিরিক্ত ভাড়ার অভিযোগ করুন →' : undefined
        }
        onSecondary={overchargeDiff > 0 ? onProceedToComplaint : undefined}
      />
    );
  }

  // =========================================================================
  // SCREEN 25: POST-TRIP RATING (`২.০ ★` OVERCHARGE, Full-Height Balanced)
  // =========================================================================
  if (subView === 'rating') {
    const ratingMeaning =
      stars <= 2
        ? `${toBn(stars)}.০ ★ — অতিরিক্ত ভাড়া দাবি / অসন্তোষজনক`
        : stars === 3
        ? '৩.০ ★ — মোটামুটি অভিজ্ঞতা'
        : `${toBn(stars)}.০ ★ — নিরাপদ ও সন্তোষজনক যাত্রা`;

    return (
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-3.5 flex flex-col">
        <div className="flex-1 rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] flex flex-col justify-between gap-3.5 text-center">
          <div className="space-y-4">
            {/* Driver & Trip Summary Header */}
            <div className="rounded-2xl bg-[#FBF7F0] p-3 flex items-center justify-between text-left">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-11 h-11 rounded-full bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shrink-0">
                  {V4_DRIVER.initials}
                </div>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-bold text-[#0F2137] truncate">{V4_DRIVER.name}</h3>
                  <p className="font-en text-[11.5px] font-bold text-[#64748B] truncate">
                    {V4_DRIVER.plate} • রসিদ TRX-CHK-8421
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[12.5px] font-extrabold text-[#E62E2D]">
                  {toBn(paidAmount)} টাকা
                </p>
                <p className="text-[10.5px] text-[#64748B]">সরকারি {toBn(officialFare)}৳</p>
              </div>
            </div>

            {/* 1-5 Interactive Stars */}
            <div className="py-1">
              <p className="text-[12.5px] font-bold text-[#475569] mb-1">
                আজকের যাত্রার অভিজ্ঞতা কেমন ছিল?
              </p>
              <div className="flex items-center justify-center gap-2 my-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      haptic(12);
                      setStars(n);
                    }}
                    className="p-1 cursor-pointer active:scale-90 transition-transform"
                    aria-label={`${n} তারকা`}
                  >
                    <Star
                      className={`w-10 h-10 ${
                        n <= stars
                          ? 'fill-[#F5A623] text-[#F5A623]'
                          : 'fill-slate-100 text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p
                className={`text-[13px] font-bold mt-1 ${
                  stars <= 2 ? 'text-[#E62E2D]' : 'text-[#00824B]'
                }`}
              >
                {ratingMeaning}
              </p>
            </div>

            {/* Quick Feedback Pills */}
            <div className="flex flex-wrap gap-2 justify-center">
              {QUICK_RATING_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                const isAlertTag = tag.includes('অতিরিক্ত');
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-bold cursor-pointer ${
                      active
                        ? isAlertTag
                          ? 'bg-[#FEF2F2] text-[#E62E2D] ring-1 ring-[#E62E2D]'
                          : 'bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]'
                        : 'bg-[#F8FAFC] text-[#475569] ring-1 ring-slate-200'
                    }`}
                  >
                    {active ? `✓ ${tag}` : tag}
                  </button>
                );
              })}
            </div>

            <div className="text-left">
              <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                আপনার মন্তব্য (ঐচ্ছিক)
              </label>
              <textarea
                rows={3}
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="আপনার অভিজ্ঞতা লিখুন (ঐচ্ছিক)"
                className="w-full rounded-2xl bg-[#F8FAFC] ring-1 ring-slate-200 p-3 text-[12.5px] text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
              />
            </div>

            {stars <= 2 && (
              <div className="rounded-2xl bg-[#FEF9EC] ring-1 ring-[#F5A623]/40 px-3 py-2.5 text-left text-[11.5px] text-[#92400E]">
                রেটিং জমা দেওয়ার পর পরবর্তী ধাপে এক ক্লিকেই রসিদসহ গোপন অভিযোগ দাখিল করতে পারবেন।
              </div>
            )}
          </div>

          {/* Primary CTA Pinned Cleanly Near Bottom Above Navbar */}
          <div className="space-y-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                haptic(18);
                onCompleteRating({ stars, tags: selectedTags, comment: ratingComment });
              }}
              className="w-full h-[50px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
            >
              রেটিং জমা দিন →
            </button>
            <p className="text-[11px] text-[#64748B]">
              আপনার মূল্যায়ন চালকের ট্রাস্ট স্কোর ও জোন পারমিটে সরাসরি প্রভাব ফেলে
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SCREEN 26: ANIMATED RATING SAVED (`৪.৬ ★ -> ৪.৪ ★`) -> FILE COMPLAINT
  // =========================================================================
  if (subView === 'rating-success') {
    return (
      <AnimatedSuccessScreen
        badgeText="যাত্রী মূল্যায়ন সংরক্ষিত ✓"
        title="রেটিং ও মতামত জমা হয়েছে!"
        description={`আপনার ${toBn(stars)}.০ ★ রেটিং চালক ${V4_DRIVER.name}-এর রেকর্ডে যুক্ত হয়েছে এবং গড় রেটিং ৪.৬ ★ থেকে ৪.৪ ★-এ আপডেট হয়েছে।`}
        rows={[
          { label: 'চালক ও প্লেট:', value: `${V4_DRIVER.name} (${V4_DRIVER.plate})` },
          { label: 'আপনার প্রদত্ত রেটিং:', value: `${toBn(stars)}.০ ★`, tone: stars <= 2 ? 'red' : 'green' },
          { label: 'চালকের আপডেটকৃত রেটিং:', value: '৪.৬ ★ → ৪.৪ ★', tone: 'amber' },
          { label: 'সংযুক্ত পেমেন্ট প্রমাণ:', value: 'TRX-CHK-8421 (৪৭৳ → ৮০৳)', en: true },
        ]}
        primaryLabel="অতিরিক্ত ভাড়ার অভিযোগ দাখিল করুন →"
        onPrimary={onProceedToComplaint}
        secondaryLabel="ট্রিপ তালিকায় ফিরে যান"
        onSecondary={() => onChangeSubView('list')}
      />
    );
  }

  // =========================================================================
  // SCREENS 08 & 10: TRIPS LIST (`১৪টি -> ১৫টি`) & IDLE / ACTIVE SAFE RIDE
  // =========================================================================
  return (
    <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-5 space-y-3">
      {/* Active or Idle Safe Ride Card */}
      {liveRideActive ? (
        <div className="rounded-3xl bg-[#E6F7EE] ring-1 ring-[#009E5C]/35 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#00824B]">
              <span className="anim-live-dot w-2.5 h-2.5 rounded-full bg-[#009E5C]" />
              চলমান লাইভ সেফ রাইড
            </span>
            <span className="font-en text-[12px] font-extrabold text-[#0F2137]">
              {V4_DRIVER.plate}
            </span>
          </div>
          <p className="text-[14.5px] font-bold text-[#0F2137]">{selectedRoute.shortLabel}</p>
          <button
            type="button"
            onClick={() => onChangeSubView('live-ride')}
            className="w-full h-[44px] rounded-xl bg-[#009E5C] text-white text-[13.5px] font-bold cursor-pointer"
          >
            লাইভ GPS ম্যাপে ফিরে যান →
          </button>
        </div>
      ) : (
        <div className="rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.09)] ring-1 ring-slate-900/[0.05] text-center space-y-2.5">
          <div className="w-11 h-11 rounded-2xl bg-[#E6F7EE] text-[#00824B] mx-auto flex items-center justify-center">
            <Navigation className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[15px] font-bold text-[#0F2137]">
              এই মুহূর্তে কোনো চলমান যাত্রা নেই
            </h3>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              রিকশায় ওঠার আগে QR স্ক্যান করে লাইভ GPS সেফ রাইড শুরু করুন
            </p>
          </div>
          <button
            type="button"
            onClick={onScanNewRide}
            className="w-full h-[44px] rounded-xl bg-[#009E5C] text-white text-[13.5px] font-bold cursor-pointer"
          >
            নতুন রিকশা স্ক্যান করুন →
          </button>
        </div>
      )}

      {/* Completed Trips List (`১৪টি -> ১৫টি`) */}
      <div className="rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.09)] ring-1 ring-slate-900/[0.05] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-bold text-[#0F2137]">সম্পন্ন যাত্রাসমূহ</h3>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E6F7EE] text-[#00824B] text-[11.5px] font-bold">
            মোট {toBn(totalTripsCount)}টি যাত্রা
          </span>
        </div>

        <div className="space-y-2.5">
          {completedTrips.map((tr) => (
            <div
              key={tr.id}
              className={`rounded-2xl p-3 space-y-1.5 ${
                tr.overcharged
                  ? 'bg-[#FEF9EC] ring-1 ring-[#F5A623]/45'
                  : 'bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-bold text-[#0F2137]">{tr.route}</p>
                <span
                  className={`text-[13px] font-extrabold ${
                    tr.overcharged ? 'text-[#E62E2D]' : 'text-[#00824B]'
                  }`}
                >
                  {toBn(tr.paidFare)} টাকা
                </span>
              </div>

              <div className="flex items-center justify-between text-[11.5px] text-[#64748B]">
                <span>
                  {tr.driver} • <strong className="font-en">{tr.plate}</strong>
                </span>
                <span>{tr.dateLabel}</span>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11.5px]">
                <span className="font-bold text-[#B45309]">{tr.rating}</span>
                {tr.overcharged ? (
                  <button
                    type="button"
                    onClick={onProceedToComplaint}
                    className="font-bold text-[#E62E2D] cursor-pointer"
                  >
                    {tr.complaintId ? `অভিযোগ ${tr.complaintId} দেখুন →` : 'অভিযোগ করুন →'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-[#00824B]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> নির্ধারিত ভাড়া
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
