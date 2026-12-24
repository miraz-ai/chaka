import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  Receipt,
  CreditCard,
  Store,
  Lock,
  Check,
  Star,
  Ban,
  RefreshCw,
} from 'lucide-react';
import { FolkCornerAccent } from '../landing/primitives';
import { PAYMENT_CHANNELS, isZoneInRoleScope, toBn } from './adminRbacData';

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

/** Visual colored Trust Score (0–100) pill */
function TrustScorePill({ score }) {
  if (score >= 85) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950 ring-1 ring-amber-400">
        <Star className="h-3 w-3 fill-[#F59E0B] text-[#D97706]" />
        {toBn(score)} • মাল্টি-জোন যোগ্য
      </span>
    );
  }
  if (score >= 50) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#059669] ring-1 ring-emerald-200">
        {toBn(score)} • স্বাভাবিক
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-extrabold text-[#DC2626] ring-1 ring-rose-300">
      {toBn(score)} • অটো-সাসপেন্ড
    </span>
  );
}

/**
 * Tab 5: `ই-চালান ও ভাড়া` (#6 Fare Rules, #8 e-Challan & Repeat-Offender Auto-Fine,
 * #9 Mobile Payments + Cash Reconciliation, #10 Fixed Jama & Garage Accountability + Trust Score)
 */
export default function ChallanFareTab({
  role,
  zones,
  fareRules,
  challans,
  paymentReceipts,
  garages,
  onUpdateFareRules,
  onSettleChallan,
  onReconcilePayments,
  onToggleGaragePermit,
}) {
  const [baseDraft, setBaseDraft] = useState(fareRules.baseFare);
  const [kmDraft, setKmDraft] = useState(fareRules.perKmRate);
  const [reconciledNow, setReconciledNow] = useState(false);

  const p = role.permissions;

  const zoneMap = useMemo(() => {
    const m = {};
    zones.forEach((z) => {
      m[z.id] = z;
    });
    return m;
  }, [zones]);

  const visibleChallans = useMemo(
    () => challans.filter((ch) => isZoneInRoleScope(zoneMap[ch.zoneId], role)),
    [challans, zoneMap, role]
  );

  const visibleGarages = useMemo(
    () => garages.filter((g) => isZoneInRoleScope(zoneMap[g.zoneId], role)),
    [garages, zoneMap, role]
  );

  const sample2KmFare = Number(baseDraft || 0) + Number(kmDraft || 0) * 2;

  const submitFareUpdate = (e) => {
    e.preventDefault();
    if (!p.editFares) return;
    onUpdateFareRules({
      baseFare: Math.max(10, Number(baseDraft) || 20),
      perKmRate: Math.max(5, Number(kmDraft) || 10),
    });
  };

  return (
    <div className="space-y-6">
      {/* ================================================================ */}
      {/* TOP SPLIT — #6 Official Fare Rules + #9 Mobile/Cash Payments     */}
      {/* ================================================================ */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* #6 Official Fare Calculator Rules */}
        <section aria-labelledby="fare-rules-heading" className={`${CARD_CLS} p-5`}>
          <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30" />

          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EFE6D2] pb-3.5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#059669]">
                <Calculator className="h-3.5 w-3.5" /> ফিচার #০৬ • সরকারি ভাড়া ক্যালকুলেটর নীতিমালা
              </span>
              <h2
                id="fare-rules-heading"
                className="mt-0.5 text-[18.5px] font-bold tracking-tight text-[#0F172A]"
              >
                অফিসিয়াল দূরত্বভিত্তিক ভাড়া ইঞ্জিন
              </h2>
            </div>

            {!p.editFares && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-1 text-[11px] font-bold text-amber-950">
                <Lock className="h-3 w-3 text-[#F59E0B]" /> শুধুমাত্র সুপার/সিটি অ্যাডমিন সম্পাদনাযোগ্য
              </span>
            )}
          </div>

          <form onSubmit={submitFareUpdate} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] p-3">
                <label
                  htmlFor="base-fare-input"
                  className="block text-[11.5px] font-bold text-[#475569]"
                >
                  বেস ভাড়া (প্রথম কিমি)
                </label>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="text-[18px] font-extrabold text-[#059669]">৳</span>
                  <input
                    id="base-fare-input"
                    type="number"
                    min={10}
                    max={100}
                    disabled={!p.editFares}
                    value={baseDraft}
                    onChange={(e) => setBaseDraft(e.target.value)}
                    className="w-full rounded-lg border border-[#E8DEC8] bg-[#FFFCF5] px-2.5 py-1.5 text-[16px] font-extrabold text-[#0F172A] outline-none focus:border-[#059669] disabled:cursor-not-allowed disabled:opacity-70"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] p-3">
                <label
                  htmlFor="km-rate-input"
                  className="block text-[11.5px] font-bold text-[#475569]"
                >
                  প্রতি কিমি রেট
                </label>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="text-[18px] font-extrabold text-[#D97706]">৳</span>
                  <input
                    id="km-rate-input"
                    type="number"
                    min={5}
                    max={60}
                    disabled={!p.editFares}
                    value={kmDraft}
                    onChange={(e) => setKmDraft(e.target.value)}
                    className="w-full rounded-lg border border-[#E8DEC8] bg-[#FFFCF5] px-2.5 py-1.5 text-[16px] font-extrabold text-[#0F172A] outline-none focus:border-[#059669] disabled:cursor-not-allowed disabled:opacity-70"
                  />
                  <span className="text-[11.5px] font-bold text-[#475569]">/কিমি</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFE6D2] bg-[#FAF5EB] px-3.5 py-2.5 text-[12px]">
              <span className="font-semibold text-[#0F172A]">
                লাইভ হিসাব (ধানমন্ডি ২৭ → আসাদগেট, ২ কিমি):{' '}
                <b className="text-[14px] text-[#059669]">৳{toBn(sample2KmFare)}</b>
              </span>
              <span className="text-[11px] text-[#475569]">
                সর্বশেষ আপডেট: {fareRules.lastUpdatedAt}
              </span>
            </div>

            {p.editFares ? (
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#059669] py-2.5 text-[13px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
              >
                <Check className="h-4 w-4" strokeWidth={2.8} />
                <span>ভাড়ার নতুন হার পাবলিশ ও ১৬২৪৭-এ সিঙ্ক করুন</span>
              </motion.button>
            ) : (
              <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] py-2.5 text-[12px] font-semibold text-[#475569]/75">
                <Lock className="h-3.5 w-3.5 text-[#F59E0B]" />
                রিড-অনলি ভিউ (ডিউটি অফিসার ও বুথ অপারেটরের জন্য ভাড়া সম্পাদনা লকড)
              </div>
            )}
          </form>
        </section>

        {/* #9 Mobile Payments (bKash/Nagad/Bangla QR) + Cash Reconciliation */}
        <section aria-labelledby="payments-heading" className={`${CARD_CLS} p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-3.5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#D97706]">
                <CreditCard className="h-3.5 w-3.5" /> ফিচার #০৯ • মোবাইল পেমেন্ট ও নগদ ক্যাশ রিকনসিলিয়েশন
              </span>
              <h2
                id="payments-heading"
                className="mt-0.5 text-[18.5px] font-bold tracking-tight text-[#0F172A]"
              >
                বিকাশ, নগদ, বাংলা কিউআর ও ক্যাশ লেজার
              </h2>
            </div>

            {p.reconcilePayments ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setReconciledNow(true);
                  onReconcilePayments();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1.5 text-[12px] font-bold text-[#0F172A] transition hover:bg-[#F59E0B]/15"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#059669]" />
                <span>{reconciledNow ? 'রিকনসাইলড ✓' : 'লেজার রিকনসাইল'}</span>
              </motion.button>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-1 text-[11px] font-semibold text-[#475569]/70">
                <Lock className="h-3 w-3 text-[#F59E0B]" /> রোল লকড
              </span>
            )}
          </div>

          {/* Channel Breakdown */}
          <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {PAYMENT_CHANNELS.map((ch) => (
              <div
                key={ch.name}
                className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/85 p-2.5 text-center"
              >
                <p className="text-[11px] font-bold text-[#475569]">{ch.name}</p>
                <p className="mt-0.5 text-[15.5px] font-extrabold text-[#0F172A]">
                  {toBn(ch.sharePct)}%
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E8DEC8]">
                  <div className={`h-full rounded-full ${ch.tone}`} style={{ width: `${ch.sharePct}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Recent Receipts Ledger */}
          <div className="mt-3.5 space-y-1.5">
            <p className="text-[11.5px] font-bold text-[#475569]">সাম্প্রতিক ভেরিফাইড রসিদসমূহ</p>
            {paymentReceipts.slice(0, 4).map((rcp) => (
              <div
                key={rcp.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/70 px-3 py-2 text-[12px]"
              >
                <div className="min-w-0">
                  <span className="font-en font-extrabold text-[#0F172A]">{rcp.id}</span>
                  <span className="ml-2 text-[#475569]">
                    {rcp.purpose} (<span className="font-en font-semibold">{rcp.plate}</span>)
                  </span>
                </div>
                <div className="shrink-0 text-right">
                  <span className="rounded-md bg-white px-2 py-0.5 text-[10.5px] font-bold text-[#059669] ring-1 ring-[#E8DEC8]">
                    {rcp.channel}
                  </span>
                  <span className="ml-2 font-extrabold text-[#0F172A]">৳{toBn(rcp.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ================================================================ */}
      {/* #8 e-Challan, Repeat-Offender Auto-Fine & Trust Score Table      */}
      {/* ================================================================ */}
      <section aria-labelledby="echallan-heading" className={`${CARD_CLS} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#DC2626]">
              <Receipt className="h-3.5 w-3.5" /> ফিচার #০৮ • ডিজিটাল ই-চালান, রিপিট-অফেন্ডার অটো-ফাইন ও ট্রাস্ট স্কোর
            </span>
            <h2
              id="echallan-heading"
              className="mt-0.5 text-[19px] font-bold tracking-tight text-[#0F172A]"
            >
              ই-চালান ও লাইসেন্স নবায়ন ব্লক লেজার ({toBn(visibleChallans.length)}টি রেকর্ড)
            </h2>
          </div>
          <span className="rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1.5 text-[11.5px] font-semibold text-[#475569]">
            নীতি: ১ম বার শুধু সতর্ক SMS (৳০) • ২য়+ বার অটো জরিমানা • বকেয়া থাকলে নবায়ন ব্লকড
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[12.5px]">
            <thead className="border-b border-[#EFE6D2] text-[11.5px] font-bold text-[#475569]">
              <tr>
                <th className="pb-3 pr-3">চালান আইডি ও প্লেট</th>
                <th className="px-3 pb-3">চালক ও গ্যারেজ</th>
                <th className="px-3 pb-3">ট্রাস্ট স্কোর (০–১০০)</th>
                <th className="px-3 pb-3">লঙ্ঘনের নিয়ম ও কারণ</th>
                <th className="px-3 pb-3">জরিমানা ও স্ট্যাটাস</th>
                <th className="pb-3 pl-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE6D2]/75">
              {visibleChallans.map((ch) => (
                <tr key={ch.id} className="transition-colors hover:bg-[#FBF7EE]/65">
                  <td className="py-3.5 pr-3">
                    <p className="font-en font-extrabold text-[#0F172A]">{ch.id}</p>
                    <p className="font-en text-[11.5px] font-bold text-[#059669]">{ch.plate}</p>
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="font-bold text-[#0F172A]">{ch.puller}</p>
                    <p className="text-[11px] text-[#475569]">{ch.garage}</p>
                  </td>
                  <td className="px-3 py-3.5">
                    <TrustScorePill score={ch.trustScore ?? 75} />
                  </td>
                  <td className="max-w-[240px] px-3 py-3.5">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                        ch.amount === 0
                          ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-300'
                          : 'bg-rose-50 text-[#DC2626] ring-1 ring-rose-200'
                      }`}
                    >
                      {ch.ruleLabel || '২য়+ বার: অটো জরিমানা'}
                    </span>
                    <p className="mt-1 text-[11.5px] text-[#475569]">
                      {ch.reason || 'গ্রেস-পরবর্তী জোন সীমা লঙ্ঘন'}
                    </p>
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="text-[14px] font-extrabold text-[#0F172A]">
                      ৳{toBn(ch.amount)}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1">
                      {ch.paid ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.2 text-[10.5px] font-bold text-[#059669] ring-1 ring-emerald-200">
                          পরিশোধিত ({ch.method || 'বিকাশ'})
                        </span>
                      ) : (
                        <>
                          <span className="rounded-full bg-amber-100 px-2 py-0.2 text-[10.5px] font-bold text-amber-950">
                            বকেয়া
                          </span>
                          <span className="rounded-full bg-[#DC2626] px-2 py-0.2 text-[10px] font-extrabold text-white">
                            নবায়ন ব্লকড
                          </span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    {ch.paid ? (
                      <span className="text-[11.5px] font-bold text-[#059669]">রসিদ ক্লিয়ার ✓</span>
                    ) : p.reconcilePayments || p.issueSpotChallan ? (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onSettleChallan(ch.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#059669] px-3 py-1.5 text-[11.5px] font-bold text-white transition hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                        <span>পরিশোধ নিশ্চিত</span>
                      </motion.button>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-1.5 text-[11px] font-semibold text-[#475569]/70">
                        <Lock className="h-3 w-3 text-[#F59E0B]" /> রোল লকড
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ================================================================ */}
      {/* #10 Fixed Daily Jama Agreement & Garage Accountability Table     */}
      {/* ================================================================ */}
      <section aria-labelledby="garage-acc-heading" className={`${CARD_CLS} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#059669]">
              <Store className="h-3.5 w-3.5" /> ফিচার #১০ • স্থির দৈনিক জমা চুক্তি (৳৫০০/দিন) ও গ্যারেজ জবাবদিহিতা
            </span>
            <h2
              id="garage-acc-heading"
              className="mt-0.5 text-[19px] font-bold tracking-tight text-[#0F172A]"
            >
              অনুমোদিত গ্যারেজ রেটিং ও রিপিট-ভায়োলেশন মনিটর
            </h2>
          </div>
          <span className="text-[12px] font-semibold text-[#475569]">
            গ্যারেজের অধীনে বারবার নিয়ম ভাঙলে স্বয়ংক্রিয়ভাবে নতুন রিকশা পারমিট স্থগিত হয়
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12.5px]">
            <thead className="border-b border-[#EFE6D2] text-[11.5px] font-bold text-[#475569]">
              <tr>
                <th className="pb-3 pr-3">গ্যারেজ ও মালিক</th>
                <th className="px-3 pb-3 text-center">নিবন্ধিত ফ্লিট</th>
                <th className="px-3 pb-3">দৈনিক জমা চুক্তি</th>
                <th className="px-3 pb-3">গ্যারেজ রেটিং ও ট্রাস্ট</th>
                <th className="px-3 pb-3 text-center">৩০ দিনে লঙ্ঘন</th>
                <th className="px-3 pb-3">পারমিট স্ট্যাটাস</th>
                <th className="pb-3 pl-3 text-right">অ্যাডমিন অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE6D2]/75">
              {visibleGarages.map((g) => {
                const z = zoneMap[g.zoneId];
                return (
                  <tr key={g.id} className="transition-colors hover:bg-[#FBF7EE]/65">
                    <td className="py-3.5 pr-3">
                      <p className="font-bold text-[#0F172A]">{g.name}</p>
                      <p className="text-[11px] text-[#475569]">
                        {g.owner} • <span className="font-en font-semibold">{z?.code}</span>
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-center font-bold text-[#0F172A]">
                      {toBn(g.rickshawCount)}টি
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11.5px] font-extrabold text-[#059669] ring-1 ring-emerald-200">
                        ৳{toBn(g.fixedJama)}/দিন (স্থির লকড)
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                          <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#D97706]" />
                          {toBn(g.rating)}
                        </span>
                        <TrustScorePill score={g.trustScore} />
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${
                          g.repeatViolations30d >= 5
                            ? 'bg-rose-100 text-[#DC2626]'
                            : 'bg-[#FBF7EE] text-[#0F172A] ring-1 ring-[#E8DEC8]'
                        }`}
                      >
                        {toBn(g.repeatViolations30d)} বার
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      {g.permitSuspended ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[10.5px] font-extrabold text-white">
                          নতুন পারমিট স্থগিত
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#059669] ring-1 ring-emerald-200">
                          পারমিট সচল ✓
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      {p.manageGarages ? (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => onToggleGaragePermit(g.id)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-[11.5px] font-bold transition ${
                            g.permitSuspended
                              ? 'bg-[#059669] text-white hover:bg-emerald-700'
                              : 'border border-rose-200 bg-rose-50 text-[#DC2626] hover:bg-rose-100'
                          }`}
                        >
                          {g.permitSuspended ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> পুনর্বহাল করুন
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" /> পারমিট স্থগিত
                            </>
                          )}
                        </motion.button>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-1.5 text-[11px] font-semibold text-[#475569]/70">
                          <Lock className="h-3 w-3 text-[#F59E0B]" /> রোল লকড
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
