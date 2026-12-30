import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BellRing,
  Check,
  CheckCircle2,
  Copy,
  Flashlight,
  MessageSquare,
  QrCode,
  Receipt,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { FolkCornerAccent, RealisticQrSvg } from '../landing/primitives';
import {
  RICKSHAW_RECORDS,
  TRAFFIC_OFFICER,
  findRickshawRecord,
  toBn,
} from './trafficData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

/**
 * `QR ও প্লেট যাচাই` Tab — Covers Master Pack Screens 09, 10, 11, 12 & 16:
 * - Screen 09: Checkpoint Camera QR Scanner (`K74-39M` + flash toggle + `#CHK-410` flag preview)
 * - Screen 10: Offline-Capable Bold Code (`K74-39M`) & City Plate Lookup + SMS fallback (`POL K74-39M → ১৬২৪৭`)
 * - Screen 11: Flagged Rickshaw & Driver Record (`DNCC-14820 • মোঃ কামাল হোসেন • #CHK-410 • TRX-CHK-8421`)
 * - Screen 12: Clean Rickshaw & Driver Record (`DSCC-09341 • রফিকুল ইসলাম • ৫ দিন নবায়ন বাকি`)
 * - Screen 16: Official Warning Issued (`WRN-2026-318` • জরিমানা ০৳) Animated Success Modal/View
 */
export default function TrafficScanInspectTab({
  selectedPlate,
  onSelectPlate,
  scanMode,
  onChangeScanMode,
  chk410Resolved,
  chk410ResolutionLabel,
  warningIssued,
  dsccRenewalSmsSent,
  onIssueChallan,
  onIssueWarning,
  onClearCleanRecord,
  onCopyText,
}) {
  const [flashOn, setFlashOn] = useState(true);
  const [codeTab, setCodeTab] = useState('bold'); // 'bold' | 'plate'
  const [queryInput, setQueryInput] = useState('K74-39M');
  const [lookupError, setLookupError] = useState('');

  const activeRecord =
    RICKSHAW_RECORDS[selectedPlate] || RICKSHAW_RECORDS['DNCC-14820'];

  const isKamal = activeRecord.plate === 'DNCC-14820';
  const hasActiveComplaint =
    Boolean(activeRecord.complaint) && !(isKamal && chk410Resolved);

  const handleLookup = (e) => {
    e?.preventDefault();
    const match = findRickshawRecord(queryInput);
    if (!match) {
      setLookupError(
        'এই কোড বা প্লেট পাওয়া যায়নি। উদাহরণ: K74-39M, DNCC-14820, R42-81P, DSCC-09341, DNCC-08719'
      );
      return;
    }
    setLookupError('');
    onSelectPlate?.(match.plate);
  };

  const quickSelectRecord = (plateKey, codeVal) => {
    setLookupError('');
    setQueryInput(codeTab === 'bold' ? codeVal : plateKey);
    onSelectPlate?.(plateKey);
  };

  const smsCommand = `POL ${activeRecord.code}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-4"
    >
      <style>{`
        @keyframes tpScanBeam {
          0%, 100% { transform: translateY(-68px); opacity: 0.85; }
          50% { transform: translateY(68px); opacity: 1; }
        }
        .tp-scan-beam { animation: tpScanBeam 2.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .tp-scan-beam { animation: none !important; }
        }
      `}</style>

      {/* Top Mode Switcher Bar + Quick Record Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] px-4 py-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeScanMode?.('camera')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] transition ${
              scanMode === 'camera'
                ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                : 'border border-[#E8DEC8] bg-[#FBF7EE] font-semibold text-[#475569]'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>চেকপোস্ট QR ক্যামেরা স্ক্যান</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeScanMode?.('code')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] transition ${
              scanMode === 'code'
                ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                : 'border border-[#E8DEC8] bg-[#FBF7EE] font-semibold text-[#475569]'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span>বোল্ড কোড ও প্লেট চেক (অফলাইন)</span>
          </button>
        </div>

        {/* Quick Demo Record Switcher Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
          <span className="font-semibold text-[#64748B]">চেকপোস্ট রেকর্ড:</span>
          <button
            type="button"
            onClick={() => quickSelectRecord('DNCC-14820', 'K74-39M')}
            className={`font-en cursor-pointer rounded-full px-3 py-1 font-bold transition ${
              activeRecord.plate === 'DNCC-14820'
                ? 'bg-[#DC2626] text-white'
                : 'border border-rose-200 bg-rose-50 text-[#DC2626]'
            }`}
          >
            DNCC-14820 • K74-39M
          </button>
          <button
            type="button"
            onClick={() => quickSelectRecord('DSCC-09341', 'R42-81P')}
            className={`font-en cursor-pointer rounded-full px-3 py-1 font-bold transition ${
              activeRecord.plate === 'DSCC-09341'
                ? 'bg-[#009E5C] text-white'
                : 'border border-[#CBEAD9] bg-[#F2FBF6] text-[#00824B]'
            }`}
          >
            DSCC-09341 • ক্লিন
          </button>
          <button
            type="button"
            onClick={() => quickSelectRecord('DNCC-08719', 'J19-08B')}
            className={`font-en cursor-pointer rounded-full px-3 py-1 font-bold transition ${
              activeRecord.plate === 'DNCC-08719'
                ? 'bg-[#D97706] text-white'
                : 'border border-[#F3D299] bg-[#FFFBEB] text-[#92400E]'
            }`}
          >
            DNCC-08719 • জোন লঙ্ঘন
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout: Left = QR Camera / Bold Code Lookup | Right = Full Driver & Rickshaw Record */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* ================================================================= */}
        {/* LEFT COLUMN (5 cols): CAMERA QR SCANNER OR OFFLINE BOLD CODE      */}
        {/* ================================================================= */}
        <div className="space-y-4 lg:col-span-5">
          <AnimatePresence mode="wait">
            {scanMode === 'camera' ? (
              <motion.section
                key="camera-mode"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE }}
                className={`${CARD_CLS} p-5`}
              >
                <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3">
                  <div>
                    <h2 className="text-[16.5px] font-bold text-[#0F2137]">
                      চেকপোস্ট QR স্ক্যান
                    </h2>
                    <p className="text-[11.5px] text-[#475569]">
                      রিকশার QR প্লেটে ক্যামেরা ধরুন — অভিযোগ থাকলে তাৎক্ষণিক সতর্কতা আসবে
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFlashOn((v) => !v)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                      flashOn
                        ? 'border-[#F59E0B]/45 bg-[#FFFBEB] text-[#B45309]'
                        : 'border-[#E8DEC8] bg-[#FBF7EE] text-[#64748B]'
                    }`}
                  >
                    <Flashlight className="h-3.5 w-3.5" />
                    <span>{flashOn ? 'ফ্ল্যাশ চালু' : 'ফ্ল্যাশ বন্ধ'}</span>
                  </button>
                </div>

                {/* Camera Viewfinder Box */}
                <div className="my-4 flex flex-col items-center">
                  <div className="relative flex h-[220px] w-[220px] items-center justify-center rounded-3xl border-2 border-[#E8DEC8] bg-[#FBF7EE]">
                    {/* Viewfinder Corner Brackets */}
                    <span className="absolute left-3.5 top-3.5 h-7 w-7 rounded-tl-xl border-l-4 border-t-4 border-[#0F2137]" />
                    <span className="absolute right-3.5 top-3.5 h-7 w-7 rounded-tr-xl border-r-4 border-t-4 border-[#0F2137]" />
                    <span className="absolute bottom-3.5 left-3.5 h-7 w-7 rounded-bl-xl border-b-4 border-l-4 border-[#0F2137]" />
                    <span className="absolute bottom-3.5 right-3.5 h-7 w-7 rounded-br-xl border-b-4 border-r-4 border-[#0F2137]" />

                    {/* Tin QR Plate Target */}
                    <div className="flex h-[142px] w-[142px] flex-col items-center justify-between rounded-2xl border border-[#E8DEC8] bg-white p-3 shadow-sm">
                      <div className="h-[94px] w-[94px]">
                        <RealisticQrSvg className="h-full w-full" />
                      </div>
                      <span className="font-en text-[11px] font-extrabold tracking-widest text-[#0F2137]">
                        {activeRecord.code}
                      </span>
                    </div>

                    {/* Laser Scan Line */}
                    <div
                      className={`tp-scan-beam pointer-events-none absolute h-[3px] w-[184px] rounded-full ${
                        hasActiveComplaint
                          ? 'bg-[#DC2626] shadow-[0_0_12px_rgba(220,38,38,0.5)]'
                          : 'bg-[#009E5C] shadow-[0_0_12px_rgba(0,158,92,0.5)]'
                      }`}
                    />
                  </div>
                </div>

                {/* Live Scan Result Summary Card */}
                <div
                  className={`rounded-2xl border-2 p-3.5 ${
                    hasActiveComplaint
                      ? 'border-[#DC2626] bg-[#FFF5F5]'
                      : 'border-[#009E5C] bg-[#F2FBF6]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {hasActiveComplaint ? (
                      <span className="rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[10.5px] font-bold text-white">
                        সক্রিয় অভিযোগ {activeRecord.complaint.id}
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#009E5C] px-2.5 py-0.5 text-[10.5px] font-bold text-white">
                        ক্লিন ও বৈধ রেকর্ড ✓
                      </span>
                    )}
                    <span className="font-en text-[12px] font-extrabold text-[#0F2137]">
                      {activeRecord.plate}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-2.5">
                    <div
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white ${
                        hasActiveComplaint ? 'bg-[#0F2137]' : 'bg-[#009E5C]'
                      }`}
                    >
                      {activeRecord.initials}
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-[#0F2137]">
                        {activeRecord.driverName}{' '}
                        <span className="text-[11px] font-bold text-[#00824B]">
                          NID ✓
                        </span>
                      </p>
                      <p
                        className={`text-[11.5px] font-semibold ${
                          hasActiveComplaint ? 'text-[#991B1B]' : 'text-[#007A47]'
                        }`}
                      >
                        {hasActiveComplaint
                          ? `${activeRecord.complaint.shortReason} • প্রমাণ আছে`
                          : `${activeRecord.zoneLabel} • ${toBn(activeRecord.expiryDays)} দিন নবায়ন বাকি`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Muddy QR Fallback Switcher */}
                <button
                  type="button"
                  onClick={() => onChangeScanMode?.('code')}
                  className="mt-3.5 flex h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#F3D299] bg-[#FFFBEB] px-4 text-[12px] font-bold text-[#92400E] transition hover:bg-amber-100/70"
                >
                  <span>QR কাদায় ঢাকা? বোল্ড কোড ({activeRecord.code}) লিখুন</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </motion.section>
            ) : (
              /* Screen 10: Offline-Capable Bold Code & Plate Check */
              <motion.section
                key="code-mode"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE }}
                className={`${CARD_CLS} space-y-4 p-5`}
              >
                <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3">
                  <div>
                    <h2 className="text-[16.5px] font-bold text-[#0F2137]">
                      বোল্ড কোড ও প্লেট চেক
                    </h2>
                    <p className="text-[11.5px] text-[#475569]">
                      QR প্লেট ক্ষতিগ্রস্ত বা অফলাইন থাকলে ৬-অক্ষরের বোল্ড কোড ব্যবহার করুন
                    </p>
                  </div>
                  <span className="rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                    অফলাইন-সাপোর্টেড
                  </span>
                </div>

                {/* Segmented Pill Switch: 6-Char Bold Code vs City Plate */}
                <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCodeTab('bold');
                      setQueryInput(activeRecord.code);
                    }}
                    className={`cursor-pointer rounded-full py-1.5 text-[12px] font-bold transition ${
                      codeTab === 'bold'
                        ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.16] text-[#991B1B]'
                        : 'text-[#475569]'
                    }`}
                  >
                    ৬-অক্ষরের বোল্ড কোড
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCodeTab('plate');
                      setQueryInput(activeRecord.plate);
                    }}
                    className={`cursor-pointer rounded-full py-1.5 text-[12px] font-bold transition ${
                      codeTab === 'plate'
                        ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.16] text-[#991B1B]'
                        : 'text-[#475569]'
                    }`}
                  >
                    সিটি প্লেট নম্বর
                  </button>
                </div>

                <form onSubmit={handleLookup} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-[48px] flex-1 items-center justify-between rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] px-3.5">
                      <input
                        type="text"
                        value={queryInput}
                        onChange={(e) => setQueryInput(e.target.value.toUpperCase())}
                        placeholder={codeTab === 'bold' ? 'K74-39M' : 'DNCC-14820'}
                        className="font-en w-full bg-transparent text-[18px] font-extrabold tracking-[0.12em] text-[#0F2137] outline-none"
                      />
                      <span className="ml-2 shrink-0 rounded-full bg-[#E6F7EE] px-2 py-0.5 text-[10px] font-bold text-[#00824B]">
                        পাওয়া গেছে
                      </span>
                    </div>
                    <button
                      type="submit"
                      className="h-[48px] shrink-0 cursor-pointer rounded-xl bg-[#0F2137] px-4 text-[13.5px] font-bold text-white transition hover:bg-[#193252]"
                    >
                      খুঁজুন
                    </button>
                  </div>

                  {lookupError && (
                    <p className="text-[11.5px] font-semibold text-[#DC2626]">
                      {lookupError}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[11.5px] text-[#475569]">
                    <span>
                      প্লেট:{' '}
                      <strong className="font-en text-[#0F2137]">
                        {activeRecord.plate}
                      </strong>
                    </span>
                    <span className="font-bold text-[#00824B]">
                      {activeRecord.zoneLabel}
                    </span>
                  </div>
                </form>

                {/* Offline 16247 Button-Phone / Police SMS Fallback Strip */}
                <div className="rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 shrink-0 text-[#009E5C]" />
                      <span className="text-[12px] font-semibold text-[#475569]">
                        ইন্টারনেট না থাকলে SMS যাচাই:
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onCopyText?.(
                          `${smsCommand} → ${TRAFFIC_OFFICER.helpline}`,
                          `SMS কমান্ড কপি হয়েছে (${smsCommand})`
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E8DEC8] bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-[#0F2137] hover:border-[#F59E0B]"
                    >
                      <Copy className="h-3 w-3" />
                      <span>কপি</span>
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between rounded-xl border border-[#E8DEC8] bg-white px-3 py-2">
                    <span className="font-en text-[13px] font-extrabold text-[#0F2137]">
                      {smsCommand} → ১৬২৪৭
                    </span>
                    <a
                      href={`sms:16247?body=${encodeURIComponent(smsCommand)}`}
                      className="rounded-full bg-[#009E5C] px-3 py-1 text-[11px] font-bold text-white"
                    >
                      SMS পাঠান
                    </a>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* ================================================================= */}
        {/* RIGHT COLUMN (7 cols): FULL RICKSHAW & DRIVER RECORD (11 & 12)    */}
        {/* ================================================================= */}
        <section className={`${CARD_CLS} flex flex-col justify-between p-5 lg:col-span-7`}>
          <FolkCornerAccent className="absolute -right-2 -top-2 opacity-25" />

          <div className="space-y-4">
            {/* Record Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[18px] font-bold text-[#0F2137]">
                    রিকশা ও চালক রেকর্ড
                  </h2>
                  <span
                    className={`font-en rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${
                      hasActiveComplaint
                        ? 'border border-rose-200 bg-rose-50 text-[#DC2626]'
                        : 'border border-[#CBEAD9] bg-[#E6F7EE] text-[#00824B]'
                    }`}
                  >
                    {activeRecord.plate}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-[#475569]">
                  সিটি কর্পোরেশন নিবন্ধিত ডাটাবেস ও অভিযোগ সেল লাইভ সিঙ্ক
                </p>
              </div>

              {hasActiveComplaint ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DC2626] px-3 py-1 text-[11px] font-bold text-white">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>ফ্ল্যাগড রেকর্ড ({activeRecord.complaint.id})</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#009E5C] px-3 py-1 text-[11px] font-bold text-white">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>ক্লিন রেকর্ড ✓</span>
                </span>
              )}
            </div>

            {/* Driver Profile Summary Box */}
            <div
              className={`rounded-2xl border p-4 ${
                hasActiveComplaint
                  ? 'border-[#E8DEC8] bg-[#FBF7EE]'
                  : 'border-[#009E5C]/50 bg-[#F2FBF6]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DEC8]/80 pb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-[15px] font-bold text-white ${
                      hasActiveComplaint ? 'bg-[#0F2137]' : 'bg-[#009E5C]'
                    }`}
                  >
                    {activeRecord.initials}
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-[16px] font-bold text-[#0F2137]">
                      <span>{activeRecord.driverName}</span>
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E6F7EE] px-2 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                        <BadgeCheck className="h-3 w-3" /> NID ✓
                      </span>
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#475569]">
                      বোল্ড কোড:{' '}
                      <strong className="font-en text-[#0F2137]">
                        {activeRecord.code}
                      </strong>{' '}
                      • রেটিং:{' '}
                      <strong
                        className={
                          hasActiveComplaint ? 'text-[#DC2626]' : 'text-[#D97706]'
                        }
                      >
                        {activeRecord.rating}
                      </strong>{' '}
                      • ফোন: <strong>{activeRecord.phone}</strong>
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    activeRecord.zoneValid
                      ? 'border border-[#CBEAD9] bg-white text-[#00824B]'
                      : 'border border-rose-200 bg-rose-50 text-[#DC2626]'
                  }`}
                >
                  {activeRecord.zoneLabel}
                </span>
              </div>

              {/* 3 Quick Status Tiles */}
              <div className="mt-3 grid grid-cols-3 gap-2.5 text-center text-[11.5px]">
                <div className="rounded-xl border border-[#E8DEC8] bg-white py-2">
                  <p
                    className={`font-bold ${
                      activeRecord.zoneValid ? 'text-[#00824B]' : 'text-[#DC2626]'
                    }`}
                  >
                    {activeRecord.zoneValid ? 'বৈধ ✓' : 'লঙ্ঘন !'}
                  </p>
                  <p className="text-[10px] text-[#64748B]">জোন পারমিট</p>
                </div>

                <div className="rounded-xl border border-[#E8DEC8] bg-white py-2">
                  <p
                    className={`font-bold ${
                      activeRecord.recordType === 'breach'
                        ? 'text-[#DC2626]'
                        : 'text-[#00824B]'
                    }`}
                  >
                    {activeRecord.recordType === 'breach'
                      ? '৭মি ২৪সে বাইরে'
                      : hasActiveComplaint
                      ? 'সীমানায় ✓'
                      : '০টি অভিযোগ'}
                  </p>
                  <p className="text-[10px] text-[#64748B]">GPS ও অভিযোগ</p>
                </div>

                <div className="rounded-xl border border-[#F3D299] bg-[#FFFBEB] py-2">
                  <p className="font-bold text-[#B45309]">
                    {toBn(activeRecord.expiryDays)} দিন
                  </p>
                  <p className="text-[10px] text-[#92400E]">নবায়ন বাকি</p>
                </div>
              </div>
            </div>

            {/* Conditional Evidence Card (Screen 11 Flagged) OR Clean Renewal Reminder (Screen 12 Clean) */}
            {hasActiveComplaint ? (
              <div className="space-y-2.5 rounded-2xl border-2 border-[#DC2626] bg-[#FFF5F5] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-en rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    অভিযোগ {activeRecord.complaint.id}
                  </span>
                  <span className="text-[11px] font-bold text-[#991B1B]">
                    অভিযোগকারী: {activeRecord.complaint.reporterType}
                  </span>
                </div>

                <p className="text-[14px] font-bold text-[#0F2137]">
                  {activeRecord.complaint.category}
                </p>

                <div className="space-y-1.5 rounded-xl border border-rose-200 bg-white p-3 text-[12px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B]">প্রমাণ / ট্রানজেকশন রসিদ:</span>
                    <strong className="font-en text-[#0F2137]">
                      {activeRecord.complaint.proofTrx} ✓
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B]">রুট ও সময়:</span>
                    <strong className="text-[#0F2137]">
                      {activeRecord.complaint.routeTime}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#64748B]">গ্যারেজ মহাজন:</span>
                    <strong className="text-[#0F2137]">
                      {activeRecord.garageName}
                    </strong>
                  </div>
                </div>
              </div>
            ) : isKamal && chk410Resolved ? (
              <div className="rounded-2xl border border-[#CBEAD9] bg-[#F2FBF6] p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#00824B]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>অভিযোগ #CHK-410 নিষ্পত্তি সম্পন্ন ✓</span>
                  </span>
                  <span className="font-en rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#007A47] ring-1 ring-[#CBEAD9]">
                    {chk410ResolutionLabel || 'ECH-2026-9042'}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-[#475569]">
                  চালক মোঃ কামাল হোসেনের বাটন ফোনে অফিশিয়াল SMS রসিদ ও গোপন অভিযোগকারী যাত্রীকে সমাধানের আপডেট পাঠানো হয়েছে।
                </p>
              </div>
            ) : activeRecord.plate === 'DSCC-09341' ? (
              <div className="space-y-1.5 rounded-2xl border border-[#F3D299] bg-[#FFFBEB] p-4">
                <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#92400E]">
                  <BellRing className="h-4 w-4 text-[#D97706]" />
                  <span>আসন্ন নবায়ন রিমাইন্ডার (জরিমানা নয়)</span>
                </div>
                <p className="text-[12px] leading-relaxed text-[#475569]">
                  এই চালকের কোনো অভিযোগ বা জোন লঙ্ঘন নেই। পারমিট মেয়াদ ২৪ ডিসেম্বর শেষ হবে—বাটন ফোনে (
                  <strong className="text-[#0F2137]">{activeRecord.phone}</strong>) নবায়ন SMS পাঠিয়ে ছাড়পত্র দিন।
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#CBEAD9] bg-[#F2FBF6] p-4 text-[12.5px] text-[#007A47]">
                <strong>গ্রেস মার্জিন সুরক্ষা:</strong> চালক সোহেল রানা ইউ-টার্নের জন্য ১ মিনিট ৪০ সেকেন্ড সীমানার বাইরে আছেন (৫ মিনিটের গ্রেস সীমার ভেতরে)। কোনো জরিমানা প্রযোজ্য নয়।
              </div>
            )}

            {/* Garage & Ledger Metadata */}
            <div className="space-y-1.5 rounded-2xl border border-[#E8DEC8] bg-white p-3.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">ডিজিটাল গ্যারেজ চুক্তি:</span>
                <strong className="text-[#00824B]">
                  {activeRecord.agreementStatus}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">পূর্বের ই-চালান / বকেয়া:</span>
                <strong className="text-[#0F2137]">
                  {activeRecord.pastChallans}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">মোট নিরাপদ ট্রিপ:</span>
                <strong className="text-[#0F2137]">
                  {toBn(activeRecord.safeTrips)}টি ({activeRecord.rating})
                </strong>
              </div>
            </div>
          </div>

          {/* Bottom Enforcement Action Buttons */}
          <div className="mt-4 space-y-2.5 border-t border-[#EFE6D2] pt-4">
            {hasActiveComplaint ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    onIssueChallan?.(
                      activeRecord.plate,
                      activeRecord.complaint?.defaultClauseId || 'overcharge'
                    )
                  }
                  className="flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#DC2626] px-5 text-[13.5px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(220,38,38,0.38)] transition hover:bg-[#B91C1C]"
                >
                  <Receipt className="h-4 w-4" />
                  <span>ডিজিটাল ই-চালান ইস্যু করুন</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onIssueWarning?.(activeRecord.plate)}
                  className="flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#F59E0B]/45 bg-[#FFFBEB] px-5 text-[13px] font-bold text-[#92400E] transition hover:bg-amber-100/80"
                >
                  <AlertTriangle className="h-4 w-4 text-[#D97706]" />
                  <span>
                    {warningIssued && isKamal
                      ? 'সতর্কবার্তা পাঠানো হয়েছে (WRN-2026-318)'
                      : 'সতর্কবার্তা দিয়ে ছেড়ে দিন (০৳)'}
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onClearCleanRecord?.(activeRecord.plate)}
                className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[14px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
              >
                <Check className="h-4 w-4" strokeWidth={2.6} />
                <span>
                  {activeRecord.plate === 'DSCC-09341' && dsccRenewalSmsSent
                    ? 'নবায়ন SMS ও ছাড়পত্র দেওয়া হয়েছে ✓'
                    : 'যাচাই সম্পন্ন • নবায়ন SMS ও ছাড়পত্র দিন'}
                </span>
              </button>
            )}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
