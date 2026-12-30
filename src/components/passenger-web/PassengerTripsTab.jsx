import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Check,
  Copy,
  CreditCard,
  Receipt,
  Star,
  X,
} from 'lucide-react';
import { FolkCornerAccent } from '../landing/primitives';
import { V4_DRIVER, toBn } from '../passenger/passengerData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const PAYMENT_OPTIONS = [
  {
    id: 'bkash',
    label: 'বিকাশ (bKash)',
    shortLabel: 'বিকাশ',
    img: '/payments/bkash.png',
    fallback: 'bKash',
    badgeBg: 'bg-[#E2136E]',
    borderCls: 'border-[#E2136E] bg-[#FDF2F8]',
  },
  {
    id: 'nagad',
    label: 'নগদ (Nagad)',
    shortLabel: 'নগদ',
    img: '/payments/nagad.png',
    fallback: 'Nagad',
    badgeBg: 'bg-[#F97316]',
    borderCls: 'border-[#F97316] bg-[#FFF7ED]',
  },
  {
    id: 'bangla-qr',
    label: 'বাংলা কিউআর (Bangla QR)',
    shortLabel: 'বাংলা QR',
    img: '/payments/bangla-qr.png',
    fallback: 'B-QR',
    badgeBg: 'bg-[#0F2137]',
    borderCls: 'border-[#0F2137] bg-[#FBF7EE]',
  },
  {
    id: 'cash',
    label: 'নগদ ক্যাশ (ডিজিটাল লগসহ)',
    shortLabel: 'নগদ ক্যাশ',
    img: null,
    fallback: '৳',
    badgeBg: 'bg-[#009E5C]',
    borderCls: 'border-[#009E5C] bg-[#F2FBF6]',
  },
];

function MethodBadge({ option }) {
  const [failed, setFailed] = useState(false);
  if (option.img && !failed) {
    return (
      <div className="flex h-9 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E8DEC8] bg-white p-1">
        <img
          src={option.img}
          alt={option.shortLabel}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }
  return (
    <div
      className={`font-en flex h-9 w-11 shrink-0 items-center justify-center rounded-lg text-[10.5px] font-extrabold text-white ${option.badgeBg}`}
    >
      {option.fallback}
    </div>
  );
}

/**
 * `আমার ট্রিপ` Tab — Active Ride Payment Checkout, Fare Breakdown, Trip History Table & Digital Receipts (`TRX-CHK-8421`)
 */
export default function PassengerTripsTab({
  selectedRoute,
  liveRideActive,
  completedTrips,
  onCompletePayment,
  onFileOverchargeComplaint,
  onCopyReceipt,
}) {
  const [paidInput, setPaidInput] = useState(selectedRoute.demandedFare || 80);
  const [selectedMethod, setSelectedMethod] = useState('bkash');
  const [ratingStars, setRatingStars] = useState(2);
  const [selectedReceiptTrip, setSelectedReceiptTrip] = useState(null);

  const officialFare = selectedRoute.officialFare || 47;
  const overchargeAmount = Math.max(0, Number(paidInput || 0) - officialFare);
  const activeOption =
    PAYMENT_OPTIONS.find((o) => o.id === selectedMethod) || PAYMENT_OPTIONS[0];

  const handlePayNow = () => {
    onCompletePayment?.({
      paidAmount: Number(paidInput || officialFare),
      officialFare,
      overchargeDiff: overchargeAmount,
      methodLabel: activeOption.shortLabel,
      stars: ratingStars,
      trxId: 'TRX-CHK-8421',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-5"
    >
      {/* Top 2-Column Section: Active Trip Checkout & Digital Receipt Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left 7 Cols: Active Ride Fare Breakdown & Digital Payment */}
        <section className={`${CARD_CLS} space-y-4 p-5 lg:col-span-7`}>
          <FolkCornerAccent className="absolute -right-2 -top-2 opacity-25" />

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-3.5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[18px] font-bold text-[#0F2137]">
                  চলমান ট্রিপ ও ডিজিটাল ভাড়া পরিশোধ
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                    liveRideActive
                      ? 'bg-[#E6F7EE] text-[#00824B]'
                      : 'bg-amber-50 text-[#B45309]'
                  }`}
                >
                  {liveRideActive ? 'চলমান রাইড' : 'রসিদ সংরক্ষিত ✓'}
                </span>
              </div>
              <p className="mt-0.5 text-[12px] text-[#475569]">
                {selectedRoute.shortLabel} ({toBn(selectedRoute.km)} কিমি) • চালক:{' '}
                <strong className="text-[#0F2137]">{V4_DRIVER.name}</strong> (
                <span className="font-en font-semibold">{V4_DRIVER.plate}</span>)
              </p>
            </div>

            <span className="font-en rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1 text-[11px] font-bold text-[#0F2137]">
              TRX-CHK-8421
            </span>
          </div>

          {/* Official vs Demanded/Paid Fare Comparison */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#CBEAD9] bg-[#F2FBF6] p-3.5">
              <p className="text-[11px] font-semibold text-[#007A47]">
                সরকারি নির্ধারিত ভাড়া
              </p>
              <p className="mt-0.5 text-[24px] font-extrabold text-[#00824B]">
                {toBn(officialFare)}৳
              </p>
              <p className="text-[10.5px] text-[#64748B]">
                {toBn(selectedRoute.km)} কিমি অনুমোদিত হার
              </p>
            </div>

            <div className="rounded-xl border border-[#E8DEC8] bg-white p-3.5">
              <label className="block text-[11px] font-semibold text-[#64748B]">
                প্রদেয় / চালকের দাবিকৃত ভাড়া (৳)
              </label>
              <div className="mt-1 flex items-center gap-1.5">
                <input
                  type="number"
                  min={20}
                  max={500}
                  value={paidInput}
                  onChange={(e) => setPaidInput(Number(e.target.value))}
                  className="font-en w-full rounded-lg border border-[#E2D9C5] bg-[#FBF7EE] px-2.5 py-1 text-[18px] font-extrabold text-[#0F2137] outline-none focus:border-[#009E5C]"
                />
              </div>
              <div className="mt-1.5 flex gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    setPaidInput(officialFare);
                    setRatingStars(5);
                  }}
                  className="cursor-pointer rounded bg-[#E6F7EE] px-2 py-0.5 font-bold text-[#00824B]"
                >
                  ৪৭৳ (সঠিক)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaidInput(80);
                    setRatingStars(2);
                  }}
                  className="cursor-pointer rounded bg-rose-50 px-2 py-0.5 font-bold text-[#DC2626]"
                >
                  ৮০৳ (অতিরিক্ত)
                </button>
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                overchargeAmount > 0
                  ? 'border-rose-200 bg-[#FFF5F5]'
                  : 'border-[#CBEAD9] bg-[#F2FBF6]'
              }`}
            >
              <p className="text-[11px] font-semibold text-[#64748B]">
                ভাড়ার পার্থক্য ও রেটিং
              </p>
              <p
                className={`mt-0.5 text-[20px] font-extrabold ${
                  overchargeAmount > 0 ? 'text-[#DC2626]' : 'text-[#00824B]'
                }`}
              >
                {overchargeAmount > 0
                  ? `+${toBn(overchargeAmount)}৳ অতিরিক্ত`
                  : '০৳ সঠিক ভাড়া ✓'}
              </p>
              <div className="mt-1 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRatingStars(s)}
                    className="cursor-pointer"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        s <= ratingStars
                          ? 'fill-[#F59E0B] text-[#D97706]'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Payment Method Pills */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PAYMENT_OPTIONS.map((opt) => {
              const active = opt.id === selectedMethod;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedMethod(opt.id)}
                  className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border-2 p-2.5 text-left transition ${
                    active ? opt.borderCls : 'border-[#E8DEC8] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <MethodBadge option={opt} />
                    <span className="text-[12.5px] font-bold text-[#0F2137]">
                      {opt.label}
                    </span>
                  </div>
                  {active && (
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-[#009E5C] text-[11px] font-bold text-white">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Checkout + Overcharge Complaint Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={handlePayNow}
              className="inline-flex h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[13.5px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
            >
              <CreditCard className="h-4 w-4" />
              <span>
                {activeOption.shortLabel} দিয়ে {toBn(paidInput)}৳ পরিশোধ ও রসিদ সংরক্ষণ করুন
              </span>
            </button>

            {overchargeAmount > 0 && (
              <button
                type="button"
                onClick={onFileOverchargeComplaint}
                className="inline-flex h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-[#FFF5F5] px-4 text-[12.5px] font-bold text-[#DC2626] transition hover:bg-rose-100"
              >
                <AlertTriangle className="h-4 w-4" />
                <span>অতিরিক্ত ভাড়ার অভিযোগ (#CHK-410)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* Right 5 Cols: Latest Digital Payment Receipt Card (`TRX-CHK-8421`) */}
        <aside className={`${CARD_CLS} flex flex-col justify-between p-5 lg:col-span-5`}>
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-[#009E5C]" />
                <h3 className="text-[16.5px] font-bold text-[#0F2137]">
                  ডিজিটাল পেমেন্ট রসিদ প্রমাণ
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                <BadgeCheck className="h-3 w-3" /> যাচাইকৃত
              </span>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4 text-[12.5px]">
              <div className="flex items-center justify-between border-b border-[#E8DEC8] pb-2">
                <span className="text-[#64748B]">ট্রানজেকশন আইডি:</span>
                <span className="font-en font-extrabold text-[#0F2137]">
                  TRX-CHK-8421
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">রুট ও দূরত্ব:</span>
                <strong className="text-[#0F2137]">
                  {selectedRoute.shortLabel} ({toBn(selectedRoute.km)} কিমি)
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">রিকশা ও চালক:</span>
                <strong className="text-[#0F2137]">
                  <span className="font-en">{V4_DRIVER.plate}</span> •{' '}
                  {V4_DRIVER.name}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">সরকারি ভাড়া বনাম পরিশোধিত:</span>
                <strong
                  className={
                    overchargeAmount > 0 ? 'text-[#DC2626]' : 'text-[#00824B]'
                  }
                >
                  {toBn(officialFare)}৳ → {toBn(paidInput)}৳ ({activeOption.shortLabel})
                </strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCopyReceipt?.('TRX-CHK-8421')}
            className="mt-4 flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#E8DEC8] bg-white text-[12.5px] font-bold text-[#0F2137] transition hover:border-[#F59E0B]"
          >
            <Copy className="h-3.5 w-3.5 text-[#009E5C]" />
            <span>রসিদ নম্বর কপি করুন (TRX-CHK-8421)</span>
          </button>
        </aside>
      </div>

      {/* Bottom Full-Width Table: Past & Active Trips History */}
      <section className={`${CARD_CLS} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DEC8] px-5 py-4">
          <div>
            <h3 className="text-[17px] font-bold text-[#0F2137]">
              আমার ট্রিপ ইতিহাস ও ভাড়া বিবরণী
            </h3>
            <p className="text-[12px] text-[#64748B]">
              প্রতিটি যাত্রার যাচাইকৃত রিকশা প্লেট, দূরত্ব, সরকারি ভাড়া এবং ডিজিটাল রসিদ সংরক্ষিত থাকে
            </p>
          </div>
          <span className="rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1 text-[11.5px] font-bold text-[#0F2137]">
            সাম্প্রতিক {toBn(completedTrips.length)}টি রেকর্ড
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#FBF7EE] text-[11.5px] font-bold text-[#475569]">
              <tr>
                <th className="px-5 py-3">তারিখ ও রুট</th>
                <th className="px-4 py-3">চালক ও প্লেট</th>
                <th className="px-4 py-3">দূরত্ব</th>
                <th className="px-4 py-3">সরকারি ভাড়া</th>
                <th className="px-4 py-3">পরিশোধিত</th>
                <th className="px-4 py-3">রেটিং</th>
                <th className="px-5 py-3 text-right">রসিদ</th>
              </tr>
            </thead>
            <tbody>
              {completedTrips.map((trip) => (
                <tr
                  key={trip.id}
                  className="border-t border-[#EFE6D2] transition hover:bg-[#FBF7EE]/50"
                >
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-[#0F2137]">{trip.route}</p>
                    <p className="text-[11px] text-[#64748B]">{trip.dateLabel}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F2137]">{trip.driver}</p>
                    <p className="font-en text-[11px] font-bold text-[#475569]">
                      {trip.plate} • {trip.code}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[#475569]">
                    {toBn(trip.km)} কিমি
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#00824B]">
                    {toBn(trip.officialFare)}৳
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                        trip.overcharged
                          ? 'bg-rose-50 text-[#DC2626] ring-1 ring-rose-200'
                          : 'bg-[#E6F7EE] text-[#00824B]'
                      }`}
                    >
                      {toBn(trip.paidFare)}৳
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#B45309]">
                    {trip.rating}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedReceiptTrip(trip)}
                      className="cursor-pointer rounded-full border border-[#E8DEC8] bg-white px-3 py-1 text-[11.5px] font-bold text-[#0F2137] transition hover:border-[#F59E0B]"
                    >
                      রসিদ দেখুন
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Receipt Preview Modal */}
      <AnimatePresence>
        {selectedReceiptTrip && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedReceiptTrip(null)}
            className="fixed inset-0 z-50 grid place-items-center bg-[#0F2137]/50 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[440px] rounded-3xl border border-[#E8DEC8] bg-[#FFFCF5] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3">
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-[#009E5C]" />
                  <h4 className="text-[16px] font-bold text-[#0F2137]">
                    যাত্রার ডিজিটাল রসিদ
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReceiptTrip(null)}
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#E8DEC8] bg-white text-[#475569]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="my-4 space-y-2 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4 text-[12.5px]">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">রসিদ আইডি:</span>
                  <strong className="font-en text-[#0F2137]">
                    {selectedReceiptTrip.trxId || 'TRX-CHK-8421'}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">রুট:</span>
                  <strong className="text-[#0F2137]">
                    {selectedReceiptTrip.route}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">চালক ও প্লেট:</span>
                  <strong className="text-[#0F2137]">
                    {selectedReceiptTrip.driver} ({selectedReceiptTrip.plate})
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">পরিশোধিত ভাড়া:</span>
                  <strong className="text-[#00824B]">
                    {toBn(selectedReceiptTrip.paidFare)} টাকা ✓
                  </strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onCopyReceipt?.(selectedReceiptTrip.trxId || 'TRX-CHK-8421');
                  setSelectedReceiptTrip(null);
                }}
                className="flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] text-[13.5px] font-bold text-white"
              >
                <Check className="h-4 w-4" />
                <span>কপি ও বন্ধ করুন</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
