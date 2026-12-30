import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  CheckCircle2,
  Paperclip,
  Plus,
  Receipt,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { FolkCornerAccent } from '../landing/primitives';
import {
  PAYMENT_METHODS,
  RICKSHAW_RECORDS,
  VIOLATION_CLAUSES,
  formatBdtBn,
  toBn,
} from './trafficData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

function PaymentLogoBadge({ method }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (method.img && !imgFailed) {
    return (
      <div className="flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E8DEC8] bg-white p-1.5">
        <img
          src={method.img}
          alt={method.shortLabel}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`font-en flex h-10 w-12 shrink-0 items-center justify-center rounded-xl text-[11px] font-extrabold text-white ${method.badgeBg}`}
    >
      {method.fallbackText}
    </div>
  );
}

/**
 * `ই-চালান ও নবায়ন` Tab — Covers Master Pack Screens 07, 13, 14, 15, 16 & 23:
 * - `'log'`: Initial (6 issued • 1,550৳) -> Updated (7 issued • 1,750৳) + Permit Renewal Reminders (`DSCC-09341` 5 days, `DNCC-14820` 27 days)
 * - `'form'`: Digital E-Challan Issue Form (`ECH-2026-9042` • 200৳ • `#CHK-410` + `TRX-CHK-8421` • Driver SMS Receipt toggle + Warning `WRN-2026-318` option)
 * - `'payment'`: Payment Selector (`bKash`, `Nagad`, `Bangla QR`, `নগদ গ্রহণ`) + Transparency Guarantee
 * - `'receipt-success'`: Animated E-Challan Receipt & Button-Phone SMS Confirmation
 * - `'warning-success'`: Animated Official Warning (`WRN-2026-318` • জরিমানা ০৳) Confirmation
 */
export default function TrafficChallanTab({
  subView,
  onChangeSubView,
  targetPlate,
  onChangeTargetPlate,
  selectedClauseId,
  onChangeClauseId,
  challanLogs,
  renewalReminders,
  lastIssuedReceipt,
  onConfirmIssueChallan,
  onConfirmIssueWarning,
  onSendRenewalSms,
  onInspectPlate,
  onReturnHomeMap,
}) {
  const [smsReceiptToggle, setSmsReceiptToggle] = useState(true);
  const [paymentMethodId, setPaymentMethodId] = useState('bkash');

  const record =
    RICKSHAW_RECORDS[targetPlate] || RICKSHAW_RECORDS['DNCC-14820'];
  const clause =
    VIOLATION_CLAUSES.find((c) => c.id === selectedClauseId) ||
    VIOLATION_CLAUSES[0];
  const activePayment =
    PAYMENT_METHODS.find((m) => m.id === paymentMethodId) || PAYMENT_METHODS[0];

  const totalAmount = challanLogs.reduce((sum, item) => sum + item.amount, 0);
  const nextChallanId =
    record.plate === 'DNCC-14820' ? 'ECH-2026-9042' : 'ECH-2026-9043';

  const handleCompletePayment = () => {
    onConfirmIssueChallan?.({
      id: nextChallanId,
      plate: record.plate,
      driverName: record.driverName,
      clause,
      paymentMethod: activePayment,
      smsReceiptSent: smsReceiptToggle,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-4"
    >
      <style>{`
        @keyframes tpSuccessPulse {
          0%, 100% { transform: scale(0.92); opacity: 0.72; }
          50% { transform: scale(1.08); opacity: 0.24; }
        }
        @keyframes tpSuccessPop {
          0% { transform: scale(0.65); opacity: 0.4; }
          65% { transform: scale(1.07); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .tp-success-pulse { animation: tpSuccessPulse 2.3s ease-in-out infinite; }
        .tp-success-pop { animation: tpSuccessPop 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>

      <AnimatePresence mode="wait">
        {/* ================================================================= */}
        {/* SUB-VIEW 1: E-CHALLAN LOG & RENEWAL REMINDERS (Screens 07 & 23)   */}
        {/* ================================================================= */}
        {subView === 'log' && (
          <motion.div
            key="challan-log"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="grid grid-cols-1 gap-4 lg:grid-cols-12"
          >
            {/* Left 7 Cols: E-Challan Log */}
            <section className={`${CARD_CLS} p-5 lg:col-span-7`}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-3.5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[18.5px] font-bold text-[#0F2137]">
                      আজকের ই-চালান রসিদ লগ
                    </h2>
                    <span className="rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[11px] font-bold text-[#00824B]">
                      আজ {toBn(challanLogs.length)}টি ইস্যু
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-[#475569]">
                    সরকারি কোষাগারে মোট আদায়:{' '}
                    <strong className="text-[#00824B]">
                      {formatBdtBn(totalAmount)} টাকা
                    </strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onChangeSubView?.('form')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#009E5C] px-4 py-2 text-[12.5px] font-bold text-white shadow-sm transition hover:bg-[#00874E]"
                >
                  <Plus className="h-4 w-4" />
                  <span>নতুন ই-চালান কাটুন</span>
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {challanLogs.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-3.5 transition ${
                      item.isNew
                        ? 'border-2 border-[#009E5C] bg-[#F2FBF6]'
                        : 'border-[#E8DEC8] bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`font-en text-[12px] ${
                          item.isNew
                            ? 'font-extrabold text-[#0F2137]'
                            : 'font-bold text-[#64748B]'
                        }`}
                      >
                        {item.id} • {item.time}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                          item.isNew
                            ? 'bg-[#009E5C] text-white'
                            : 'bg-[#E6F7EE] text-[#00824B]'
                        }`}
                      >
                        {toBn(item.amount)} টাকা ({item.method} ✓)
                      </span>
                    </div>
                    <p className="mt-1 text-[14px] font-bold text-[#0F2137]">
                      {item.driverName} (
                      <span className="font-en">{item.plate}</span>)
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#475569]">
                      {item.reason}
                      {item.isNew ? ' • বাটন ফোনে SMS রসিদ ডেলিভার্ড ✓' : ''}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Right 5 Cols: Permit Expiry & Renewal Reminders */}
            <aside className={`${CARD_CLS} flex flex-col justify-between p-5 lg:col-span-5`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3.5">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-5 w-5 text-[#D97706]" />
                    <h3 className="text-[16.5px] font-bold text-[#0F2137]">
                      মেয়াদোত্তীর্ণ ও নবায়ন রিমাইন্ডার
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-bold text-[#B45309] ring-1 ring-[#F3D299]">
                    {toBn(renewalReminders.length)}টি আসন্ন
                  </span>
                </div>

                <div className="space-y-3">
                  {renewalReminders.map((rem) => (
                    <div
                      key={rem.id}
                      className={`rounded-2xl border p-3.5 ${
                        rem.daysLeft <= 7
                          ? 'border-[#F59E0B] bg-[#FFFBEB]'
                          : 'border-[#E8DEC8] bg-[#FBF7EE]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[13.5px] font-bold text-[#0F2137]">
                            {rem.driverName} (
                            <span className="font-en">{rem.plate}</span>)
                          </p>
                          <p
                            className={`mt-0.5 text-[11.5px] font-semibold ${
                              rem.daysLeft <= 7
                                ? 'text-[#B45309]'
                                : 'text-[#475569]'
                            }`}
                          >
                            {rem.note}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#64748B]">
                            মোবাইল: {rem.phone}
                          </p>
                        </div>

                        {rem.smsSent ? (
                          <span className="shrink-0 rounded-full bg-[#E6F7EE] px-2.5 py-1 text-[10.5px] font-bold text-[#00824B]">
                            পাঠানো হয়েছে ✓
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSendRenewalSms?.(rem.plate)}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#009E5C] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#00874E]"
                          >
                            <Send className="h-3 w-3" />
                            <span>SMS রিমাইন্ডার</span>
                          </button>
                        )}
                      </div>

                      <div className="mt-2.5 flex justify-end border-t border-[#E8DEC8]/70 pt-2">
                        <button
                          type="button"
                          onClick={() => onInspectPlate?.(rem.plate)}
                          className="cursor-pointer text-[11.5px] font-bold text-[#0F2137] hover:text-[#009E5C]"
                        >
                          চালকের পূর্ণ প্রোফাইল দেখুন →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-[#CBEAD9] bg-[#F2FBF6] p-3.5 text-[11.5px] leading-relaxed text-[#007A47]">
                <strong>মানবিক এনফোর্সমেন্ট নীতি:</strong> পারমিট মেয়াদ শেষ হওয়ার আগে জরিমানা না করে চালকের বাটন ফোনে ১৬২৪৭ থেকে আগাম নবায়ন রিমাইন্ডার পাঠানো হয়।
              </div>
            </aside>
          </motion.div>
        )}

        {/* ================================================================= */}
        {/* SUB-VIEW 2: ISSUE DIGITAL E-CHALLAN FORM (Screen 13)              */}
        {/* ================================================================= */}
        {subView === 'form' && (
          <motion.section
            key="challan-form"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className={`${CARD_CLS} mx-auto max-w-[780px] space-y-4 p-6`}
          >
            <FolkCornerAccent className="absolute -right-2 -top-2 opacity-25" />

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-3.5">
              <button
                type="button"
                onClick={() => onChangeSubView?.('log')}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[17px] font-bold text-[#0F2137] hover:text-[#009E5C]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>ডিজিটাল ই-চালান ফর্ম</span>
              </button>
              <span className="font-en rounded-full border border-rose-200 bg-rose-50 px-3 py-0.5 text-[11.5px] font-extrabold text-[#DC2626]">
                {nextChallanId}
              </span>
            </div>

            {/* Target Rickshaw Switcher + Info */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4">
              <div>
                <p className="text-[11px] font-semibold text-[#64748B]">
                  অভিযুক্ত রিকশা ও চালক
                </p>
                <p className="mt-0.5 text-[15px] font-bold text-[#0F2137]">
                  <span className="font-en">{record.plate}</span> •{' '}
                  {record.driverName} ({record.code})
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#475569]">
                  {record.garageName} • {record.phone}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onChangeTargetPlate?.('DNCC-14820');
                    onChangeClauseId?.('overcharge');
                  }}
                  className={`font-en cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold ${
                    record.plate === 'DNCC-14820'
                      ? 'bg-[#0F2137] text-white'
                      : 'border border-[#E8DEC8] bg-white text-[#475569]'
                  }`}
                >
                  DNCC-14820
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeTargetPlate?.('DNCC-08719');
                    onChangeClauseId?.('zone_breach');
                  }}
                  className={`font-en cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold ${
                    record.plate === 'DNCC-08719'
                      ? 'bg-[#0F2137] text-white'
                      : 'border border-[#E8DEC8] bg-white text-[#475569]'
                  }`}
                >
                  DNCC-08719
                </button>
                <span className="rounded-full bg-[#E6F7EE] px-2.5 py-1 text-[10.5px] font-bold text-[#00824B]">
                  বাটন ফোন SMS ✓
                </span>
              </div>
            </div>

            {/* 4 Violation Clauses Grid */}
            <div>
              <p className="mb-2 text-[12.5px] font-bold text-[#0F2137]">
                আইন লঙ্ঘনের ধারা নির্বাচন করুন
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {VIOLATION_CLAUSES.map((item) => {
                  const selected = item.id === clause.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChangeClauseId?.(item.id)}
                      className={`cursor-pointer rounded-xl border-2 p-3 text-left transition ${
                        selected
                          ? 'border-[#DC2626] bg-[#FFF5F5]'
                          : 'border-[#E8DEC8] bg-white hover:border-[#F59E0B]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[13px] font-bold ${
                            selected ? 'text-[#DC2626]' : 'text-[#0F2137]'
                          }`}
                        >
                          {selected ? '✓ ' : ''}
                          {item.title}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            selected
                              ? 'bg-[#DC2626] text-white'
                              : 'bg-[#FBF7EE] text-[#475569]'
                          }`}
                        >
                          {toBn(item.fine)}৳
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#64748B]">
                        {item.section}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Linked Evidence Strip */}
            {record.complaint && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBEAD9] bg-[#E6F7EE] px-4 py-2.5 text-[12px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#00824B]">
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>
                    সংযুক্ত প্রমাণ: {record.complaint.id} +{' '}
                    <span className="font-en">{record.complaint.proofTrx}</span>
                  </span>
                </span>
                <strong className="text-[#0F2137]">যাচাইকৃত ✓</strong>
              </div>
            )}

            {/* Official Fine Display Box */}
            <div className="flex items-center justify-between rounded-2xl border-2 border-[#0F2137] bg-white p-4">
              <div>
                <p className="text-[11.5px] font-semibold text-[#64748B]">
                  সরকারি নির্ধারিত জরিমানা
                </p>
                <p className="text-[26px] font-bold leading-tight text-[#0F2137]">
                  {toBn(clause.fine)} টাকা
                </p>
              </div>
              <div className="text-right text-[11.5px]">
                <p className="font-bold text-[#00824B]">✓ ডিজিটাল রসিদ বাধ্যতামূলক</p>
                <p className="mt-0.5 font-medium text-[#64748B]">
                  চালকের ভয়েস আপিল অপশন খোলা থাকবে
                </p>
              </div>
            </div>

            {/* Garage & Driver SMS Toggle */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-4 py-3">
              <div>
                <p className="text-[13px] font-bold text-[#0F2137]">
                  গ্যারেজ ও চালকের ফোনে অফিশিয়াল SMS রসিদ
                </p>
                <p className="text-[11px] text-[#64748B]">
                  {record.garageName} ও {record.phone} (১৬২৪৭ শর্টকোড)
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={smsReceiptToggle}
                onClick={() => setSmsReceiptToggle((v) => !v)}
                className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition ${
                  smsReceiptToggle
                    ? 'justify-end bg-[#009E5C]'
                    : 'justify-start bg-slate-300'
                }`}
              >
                <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
              </button>
            </div>

            {/* Form Actions */}
            <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => onConfirmIssueWarning?.(record.plate)}
                className="flex h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#F59E0B]/45 bg-[#FFFBEB] px-4 text-[12.5px] font-bold text-[#92400E] transition hover:bg-amber-100/80"
              >
                <AlertTriangle className="h-4 w-4 text-[#D97706]" />
                <span>সতর্কবার্তা দিন (০৳)</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSubView?.('payment')}
                className="flex h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#DC2626] px-5 text-[14px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(220,38,38,0.4)] transition hover:bg-[#B91C1C] sm:col-span-2"
              >
                <span>
                  ই-চালান জরিমানা পরিশোধে যান ({toBn(clause.fine)} টাকা)
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.section>
        )}

        {/* ================================================================= */}
        {/* SUB-VIEW 3: E-CHALLAN PAYMENT STEP (Screen 14)                    */}
        {/* ================================================================= */}
        {subView === 'payment' && (
          <motion.section
            key="challan-payment"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className={`${CARD_CLS} mx-auto max-w-[760px] space-y-4 p-6`}
          >
            <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3.5">
              <button
                type="button"
                onClick={() => onChangeSubView?.('form')}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[17px] font-bold text-[#0F2137] hover:text-[#009E5C]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>ই-চালান জরিমানা পরিশোধ</span>
              </button>
              <span className="font-en rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-3 py-0.5 text-[11.5px] font-extrabold text-[#00824B]">
                {nextChallanId}
              </span>
            </div>

            {/* Amount Summary */}
            <div className="rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4">
              <div className="flex items-center justify-between border-b border-[#E8DEC8] pb-2.5">
                <div>
                  <p className="text-[11.5px] font-semibold text-[#64748B]">
                    সরকারি কোষাগারে প্রদেয় জরিমানা
                  </p>
                  <p className="text-[28px] font-bold leading-tight text-[#0F2137]">
                    {toBn(clause.fine)} টাকা
                  </p>
                </div>
                <span className="font-en rounded-xl border border-[#E8DEC8] bg-white px-3 py-1 text-[12px] font-extrabold text-[#0F2137]">
                  {record.plate}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <span className="text-[#475569]">
                  চালক: <strong className="text-[#0F2137]">{record.driverName}</strong>
                </span>
                <span className="font-bold text-[#DC2626]">
                  ধারা: {clause.title}
                  {record.complaint ? ` (${record.complaint.id})` : ''}
                </span>
              </div>
            </div>

            {/* Transparency Guarantee */}
            <div className="flex items-start gap-2.5 rounded-xl border border-[#CBEAD9] bg-[#E6F7EE] px-4 py-3 text-[12px] text-[#065F46]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#009E5C]" />
              <span>
                <strong>স্বচ্ছতা গ্যারান্টি:</strong> সরকারি চালানের বাইরে কোনো অতিরিক্ত টাকা নেওয়া যাবে না। পেমেন্টের সাথে সাথেই চালকের বাটন ফোনে অফিশিয়াল ১৬২৪৭ SMS রসিদ যাবে।
              </span>
            </div>

            {/* 4 Payment Method Cards */}
            <div>
              <p className="mb-2 text-[12.5px] font-bold text-[#0F2137]">
                চালকের পরিশোধের মাধ্যম নির্বাচন করুন
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {PAYMENT_METHODS.map((m) => {
                  const selected = m.id === paymentMethodId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethodId(m.id)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 p-3 text-left transition ${
                        selected
                          ? `${m.accentBorder} ${m.accentBg}`
                          : 'border-[#E8DEC8] bg-white hover:border-[#F59E0B]/55'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <PaymentLogoBadge method={m} />
                        <div>
                          <p className="text-[13px] font-bold text-[#0F2137]">
                            {m.label}
                          </p>
                          <p className="text-[10.5px] text-[#64748B]">
                            {m.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                          selected
                            ? 'bg-[#009E5C] text-white'
                            : 'border border-slate-300 bg-white'
                        }`}
                      >
                        {selected ? '✓' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCompletePayment}
              className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[14.5px] font-bold text-white shadow-[0_10px_22px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
            >
              <Check className="h-4 w-4" strokeWidth={2.6} />
              <span>
                {activePayment.shortLabel} দিয়ে {toBn(clause.fine)}৳ নিশ্চিত ও রসিদ ইস্যু করুন
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.section>
        )}

        {/* ================================================================= */}
        {/* SUB-VIEW 4: ANIMATED E-CHALLAN RECEIPT SUCCESS (Screen 15)        */}
        {/* ================================================================= */}
        {subView === 'receipt-success' && (
          <motion.section
            key="challan-receipt-success"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: EASE }}
            className={`${CARD_CLS} mx-auto max-w-[640px] space-y-5 p-6 text-center`}
          >
            <div className="relative mx-auto flex h-[104px] w-[104px] items-center justify-center">
              <span className="tp-success-pulse absolute inset-0 rounded-full bg-[#009E5C]/15" />
              <div className="tp-success-pop relative z-10 grid h-[74px] w-[74px] place-items-center rounded-full border-4 border-[#E6F7EE] bg-[#009E5C] text-white shadow-[0_12px_28px_rgba(0,158,92,0.28)]">
                <Check className="h-9 w-9" strokeWidth={3} />
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-3 py-1 text-[11px] font-bold text-[#00824B]">
                <BadgeCheck className="h-3.5 w-3.5" />
                <span>ডিজিটাল ই-চালান সম্পন্ন • SMS পাঠানো হয়েছে ✓</span>
              </span>
              <h2 className="mt-2 text-[22px] font-bold text-[#0F2137]">
                ই-চালান রসিদ ইস্যু সফল!
              </h2>
              <p className="mx-auto mt-1 max-w-[460px] text-[12.5px] leading-relaxed text-[#475569]">
                চালক{' '}
                <strong className="text-[#0F2137]">
                  {lastIssuedReceipt?.driverName || 'মোঃ কামাল হোসেন'}
                </strong>
                -এর বাটন ফোনে অফিশিয়াল ১৬২৪৭ SMS রসিদ এবং অভিযোগকারী যাত্রীকে সমাধানের আপডেট পাঠানো হয়েছে।
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4 text-left text-[12.5px]">
              <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-2">
                <span className="text-[#64748B]">ই-চালান রসিদ নম্বর:</span>
                <span className="font-en rounded-md bg-[#0F2137] px-2.5 py-0.5 text-[11.5px] font-bold text-white">
                  {lastIssuedReceipt?.id || 'ECH-2026-9042'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">রিকশা ও চালক:</span>
                <strong className="text-[#0F2137]">
                  <span className="font-en">
                    {lastIssuedReceipt?.plate || 'DNCC-14820'}
                  </span>{' '}
                  • {lastIssuedReceipt?.driverName || 'মোঃ কামাল হোসেন'}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">পরিশোধিত জরিমানা:</span>
                <strong className="text-[#00824B]">
                  {toBn(lastIssuedReceipt?.amount || 200)} টাকা (
                  {lastIssuedReceipt?.method || 'বিকাশ'} ✓)
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">সংশ্লিষ্ট অভিযোগ:</span>
                <strong className="text-[#00824B]">
                  {lastIssuedReceipt?.complaintId || '#CHK-410'} সমাধানকৃত ✓
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">চালকের SMS রসিদ:</span>
                <strong className="text-[#00824B]">ডেলিভার্ড (১৬২৪৭) ✓</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onChangeSubView?.('log')}
                className="flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[13.5px] font-bold text-white shadow-sm transition hover:bg-[#00874E]"
              >
                <Receipt className="h-4 w-4" />
                <span>আপডেটেড ই-চালান লগ দেখুন</span>
              </button>

              <button
                type="button"
                onClick={onReturnHomeMap}
                className="flex h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E8DEC8] bg-white px-5 text-[13.5px] font-bold text-[#0F2137] transition hover:border-[#F59E0B]"
              >
                <span>আপডেটেড জোন ম্যাপে ফিরে যান</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.section>
        )}

        {/* ================================================================= */}
        {/* SUB-VIEW 5: OFFICIAL WARNING ISSUED SUCCESS (Screen 16)           */}
        {/* ================================================================= */}
        {subView === 'warning-success' && (
          <motion.section
            key="warning-issued-success"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: EASE }}
            className={`${CARD_CLS} mx-auto max-w-[640px] space-y-5 p-6 text-center`}
          >
            <div className="relative mx-auto flex h-[104px] w-[104px] items-center justify-center">
              <span className="tp-success-pulse absolute inset-0 rounded-full bg-[#D97706]/18" />
              <div className="tp-success-pop relative z-10 grid h-[74px] w-[74px] place-items-center rounded-full border-4 border-[#FEF3C7] bg-[#D97706] text-white shadow-[0_12px_28px_rgba(217,119,6,0.28)]">
                <CheckCircle2 className="h-9 w-9" />
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#F3D299] bg-[#FFFBEB] px-3 py-1 text-[11px] font-bold text-[#B45309]">
                <span>অফিশিয়াল সতর্কবার্তা • জরিমানা ০৳</span>
              </span>
              <h2 className="mt-2 text-[22px] font-bold text-[#0F2137]">
                সতর্কবার্তা নথিভুক্ত হয়েছে!
              </h2>
              <p className="mx-auto mt-1 max-w-[460px] text-[12.5px] leading-relaxed text-[#475569]">
                প্রথমবার হিসেবে জরিমানা না করে চালক{' '}
                <strong className="text-[#0F2137]">{record.driverName}</strong> ও{' '}
                <strong className="text-[#0F2137]">{record.garageName}</strong>-এ অফিশিয়াল সতর্কবার্তা SMS পাঠানো হয়েছে।
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4 text-left text-[12.5px]">
              <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-2">
                <span className="text-[#64748B]">সতর্কবার্তা আইডি:</span>
                <strong className="font-en text-[#0F2137]">WRN-2026-318</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">রিকশা ও চালক:</span>
                <strong className="text-[#0F2137]">
                  <span className="font-en">{record.plate}</span> •{' '}
                  {record.driverName}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">নির্দেশনা:</span>
                <strong className="text-[#B45309]">
                  নির্ধারিত ভাড়া (৪৭৳) ও জোন অনুসরণের নির্দেশ
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">SMS নোটিশ:</span>
                <strong className="text-[#00824B]">
                  চালক ও গ্যারেজে পাঠানো ✓
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={onReturnHomeMap}
                className="flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F2137] px-5 text-[13.5px] font-bold text-white transition hover:bg-[#193252]"
              >
                <span>জোন ম্যাপে ফিরে যান</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeSubView?.('log')}
                className="flex h-[46px] cursor-pointer items-center justify-center rounded-full border border-[#E8DEC8] bg-white px-5 text-[13.5px] font-bold text-[#0F2137]"
              >
                ই-চালান লগে ফিরুন
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
