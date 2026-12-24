import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ScanQrCode,
  CircleCheck,
  User,
  Landmark,
  Navigation,
  Calculator,
  Signature,
  BookOpenText,
  Scale,
  Smartphone,
  LayoutDashboard,
  Receipt,
  Copy,
  ChartColumn,
  ArrowRight,
  Phone,
  Check,
  BadgeCheck,
  Star,
  Mic,
} from 'lucide-react';
import {
  ChakaWheel,
  Counter,
  DhakaGpsMap,
  FolkCornerAccent,
  FolkMotif,
  GoldBorder,
  LivePulse,
  RealisticQrSvg,
  Reveal,
  SectionHeading,
} from './primitives';

const EASE = [0.22, 1, 0.36, 1];

/* ================================================================== */
/*  কীভাবে কাজ করে? — Connected Story Cards with Live Mini-UI          */
/* ================================================================== */

function StepQrVisual({ reduce }) {
  return (
    <div className="relative flex h-[140px] items-center justify-center overflow-hidden rounded-2xl border border-[#EAE0C8] bg-white/90 px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(5,150,105,0.08),transparent_70%)]" />

      {/* Mini QR Plate inside viewfinder corner brackets */}
      <div className="relative flex items-center gap-3 rounded-xl border border-[#E5D9BE] bg-[#FFFCF5] px-3.5 py-2.5 shadow-[0_8px_20px_-12px_rgba(15,23,42,0.2)]">
        <span className="pointer-events-none absolute -left-1.5 -top-1.5 h-3.5 w-3.5 rounded-tl-[4px] border-l-2 border-t-2 border-emerald-600" />
        <span className="pointer-events-none absolute -right-1.5 -top-1.5 h-3.5 w-3.5 rounded-tr-[4px] border-r-2 border-t-2 border-emerald-600" />
        <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5 rounded-bl-[4px] border-b-2 border-l-2 border-emerald-600" />
        <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 rounded-br-[4px] border-b-2 border-r-2 border-emerald-600" />

        <div className="relative overflow-hidden rounded-lg bg-white p-1.5 ring-1 ring-[#EFE6D2]">
          <RealisticQrSvg size={58} />
          {!reduce && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1 h-[2px] rounded-full bg-gradient-to-r from-transparent via-emerald-500 to-transparent shadow-[0_0_8px_rgba(5,150,105,0.85)]"
              initial={{ y: -26 }}
              animate={{ y: 26 }}
              transition={{
                duration: 1.9,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              }}
            />
          )}
        </div>

        <div className="leading-tight">
          <span className="inline-block rounded-md bg-emerald-50 px-1.5 py-0.5 font-en text-[9.5px] font-extrabold text-emerald-700 ring-1 ring-emerald-200/80">
            ZONE-A
          </span>
          <p className="mt-1 font-en text-[12px] font-extrabold text-[#0F172A]">DNCC-12408</p>
          <p className="mt-0.5 text-[10px] font-semibold text-slate-500">কাদা-নিরোধক প্লেট</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Step 02 Visual — Cleanly stacked Driver ID card (back card strictly at z-0,
 * populated front driver ID card strictly at z-10 with zero badge overlap).
 */
function StepIdentityVisual() {
  return (
    <div className="relative flex h-[140px] items-center justify-center overflow-hidden rounded-2xl border border-[#EAE0C8] bg-white/90 px-3.5 py-2.5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(245,158,11,0.10),transparent_72%)]" />

      {/* Decorative stacked back card — strictly z-0 behind the front card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-0 h-[104px] w-[82%] max-w-[218px] translate-y-2 rotate-[2.4deg] rounded-2xl border border-[#EED39B] bg-[#FAF2DF] transition-transform duration-300 group-hover:translate-y-2.5 group-hover:rotate-[3.8deg]"
      />

      {/* Populated Front Driver ID Card — strictly z-10 */}
      <div className="relative z-10 w-full max-w-[236px] rounded-2xl border border-[#E5D8BC] bg-[#FFFCF5] p-3 shadow-[0_12px_26px_-16px_rgba(120,72,10,0.34)] transition-transform duration-300 group-hover:-translate-y-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-[12px] font-bold text-emerald-800 ring-1 ring-emerald-300/70">
              আক
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-bold leading-tight text-[#0F172A]">
                মোঃ আব্দুল করিম
              </p>
              <p className="mt-0.5 font-en text-[10px] font-semibold text-slate-500">
                ID: #DCC-74829
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-bold text-amber-800 ring-1 ring-amber-200/80">
            <Star className="h-3 w-3 fill-amber-400 text-amber-500" /> ৪.৮
          </span>
        </div>

        {/* Clean non-overlapping verification & zone badges below */}
        <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-[#EFE6D2] pt-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200/80">
            <Check className="h-2.5 w-2.5 text-emerald-600" strokeWidth={3} /> NID যাচাইকৃত
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-bold text-[#059669] ring-1 ring-emerald-300/70">
            <LivePulse size={5} /> সবুজ জোন
          </span>
        </div>
      </div>
    </div>
  );
}

function StepJourneyVisual() {
  return <DhakaGpsMap rightPill="৳৩০ ফিক্সড" rightPillTone="amber" className="h-[140px]" />;
}

const STORY_STEPS = [
  {
    n: '০১',
    title: 'QR কোড স্ক্যান করুন',
    desc: 'রিকশার পেছনের কিউআর প্লেট ফোনের ক্যামেরা দিয়ে স্ক্যান করুন — আলাদা কোনো অ্যাপ লাগবে না।',
    badge: 'bg-emerald-600',
    Visual: StepQrVisual,
  },
  {
    n: '০২',
    title: 'পরিচয় ও জোন যাচাই',
    desc: 'চালকের এনআইডি, ছবি, রেটিং ও অনুমোদিত সবুজ জোন রুট এক মুহূর্তেই ফোনের পর্দায় দেখুন।',
    badge: 'bg-amber-500',
    Visual: StepIdentityVisual,
  },
  {
    n: '০৩',
    title: 'নিরাপদ ও স্বচ্ছ যাত্রা',
    desc: 'নির্ধারিত ফিক্সড ভাড়ায় দরদাম ছাড়া যাত্রা শুরু করুন এবং পরিবারকে লাইভ লোকেশন পাঠান।',
    badge: 'bg-rose-600',
    Visual: StepJourneyVisual,
  },
];

export function HowItWorks() {
  const reduce = useReducedMotion();
  return (
    <section id="how" className="relative scroll-mt-28 bg-[#F6F2E8] py-22">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          eyebrow="৩টি সংযুক্ত ধাপ"
          title="কীভাবে কাজ করে?"
          subtitle="সহজ ৩টি ধাপে রিকশা ও চালক যাচাই করে নিশ্চিত করুন স্বচ্ছ যাত্রা"
        />

        <div className="relative mt-14 grid gap-6 md:grid-cols-3">
          {/* Desktop dashed golden-green connected route line (GPU scaleX reveal) */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12%] right-[12%] top-[100px] hidden h-[3px] origin-left bg-[repeating-linear-gradient(90deg,#F59E0B_0_8px,transparent_8px_14px,#059669_14px_22px,transparent_22px_28px)] md:block"
            initial={{ scaleX: reduce ? 1 : 0, opacity: reduce ? 1 : 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 1.15, ease: EASE, delay: 0.15 }}
          />

          {/* Mobile vertical dashed golden-green connector */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 left-1/2 top-12 w-[2px] -translate-x-1/2 origin-top bg-[repeating-linear-gradient(180deg,#F59E0B_0_7px,transparent_7px_13px,#059669_13px_20px,transparent_20px_26px)] md:hidden"
            initial={{ scaleY: reduce ? 1 : 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 1, ease: EASE }}
          />

          {STORY_STEPS.map((s, i) => {
            const Visual = s.Visual;
            return (
              <motion.article
                key={s.n}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.65, delay: i * 0.11, ease: EASE }}
                whileHover={{ y: -5 }}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#E8DEC8] bg-[#FFFCF5] p-5 shadow-[0_16px_38px_-24px_rgba(120,72,10,0.28)]"
              >
                <FolkMotif opacity={0.05} />
                <FolkCornerAccent className="absolute -right-2 -top-2 opacity-35 transition-opacity duration-300 group-hover:opacity-75" />

                {/* Live Mini-UI Visual Stage */}
                <div className="relative z-10">
                  <Visual reduce={reduce} />
                </div>

                {/* Step Badge + Copy */}
                <div className="relative z-10 mt-5 flex items-center gap-2.5">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${s.badge} text-[13px] font-bold text-white shadow-sm ring-2 ring-white`}
                  >
                    {s.n}
                  </span>
                  <h3 className="text-[18.5px] font-bold text-[#0F172A]">{s.title}</h3>
                </div>
                <p className="relative z-10 mt-2 text-[14px] leading-relaxed text-slate-600">
                  {s.desc}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ================================================================== */
/*  কার জন্য চাকা? — Warm Harmonized Asymmetric Bento Grid             */
/* ================================================================== */

function PassengerBento({ reduce }) {
  const [qrHover, setQrHover] = useState(false);
  const [ticketHover, setTicketHover] = useState(false);

  return (
    <motion.div
      key="passenger"
      initial="hidden"
      animate="show"
      exit="exit"
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: 0.07 } },
        exit: { opacity: 0, transition: { duration: 0.16 } },
      }}
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      {/* 1. Wide Card (col-span-2) — অ্যাপ ছাড়া QR যাচাই */}
      <motion.article
        variants={{
          hidden: { opacity: 0, y: 18 },
          show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
        }}
        onMouseEnter={() => setQrHover(true)}
        onMouseLeave={() => setQrHover(false)}
        whileHover={{ y: -4 }}
        className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-[#E8DEC8] bg-[#FFFCF5] p-6 shadow-[0_16px_40px_-26px_rgba(120,72,10,0.28)] sm:flex-row sm:items-center md:col-span-2 lg:col-span-2"
      >
        <FolkMotif opacity={0.05} />
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30 transition-opacity duration-300 group-hover:opacity-70" />

        <div className="relative z-10 max-w-md">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100/80 text-amber-700 ring-1 ring-amber-300/60">
            <ScanQrCode className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-[19px] font-bold text-[#0F172A]">অ্যাপ ছাড়া QR যাচাই</h3>
          <p className="font-en text-[12px] font-semibold text-slate-400">(Web-QR Verification)</p>
          <p className="mt-2.5 text-[14px] leading-relaxed text-slate-600">
            ফোনের ক্যামেরা দিয়ে পেছনের QR প্লেট স্ক্যান করলেই চালকের NID, ছবি, অনুমোদিত জোন ও
            লাইসেন্স স্ট্যাটাস তাৎক্ষণিক দৃশ্যমান — আলাদা অ্যাপ ইনস্টল করার ঝামেলা নেই।
          </p>
        </div>

        {/* Mini Phone Frame with Realistic 3-Corner QR + Hover Scan Toast */}
        <div className="relative z-10 mx-auto shrink-0 sm:mx-0">
          <div className="relative w-[158px] rounded-[24px] border-2 border-[#1E293B] bg-white p-3 shadow-[0_16px_32px_-16px_rgba(15,23,42,0.35)]">
            <span className="mx-auto mb-2 block h-1 w-9 rounded-full bg-slate-200" />
            <div className="relative grid place-items-center overflow-hidden rounded-xl border border-[#EAE0C8] bg-[#FFFCF5] p-2.5">
              <RealisticQrSvg size={78} />
              {!reduce && (
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 h-[2.5px] rounded-full bg-gradient-to-r from-transparent via-emerald-500 to-transparent shadow-[0_0_10px_rgba(5,150,105,0.9)]"
                  initial={{ y: -36 }}
                  animate={{ y: qrHover ? [-36, 36, -36] : [-32, 32] }}
                  transition={{
                    duration: qrHover ? 1.05 : 2.3,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut',
                  }}
                />
              )}
            </div>
            <motion.div
              animate={
                qrHover
                  ? { scale: 1.04, y: -1, backgroundColor: '#059669', color: '#FFFFFF' }
                  : { scale: 1, y: 0, backgroundColor: '#ECFDF5', color: '#065F46' }
              }
              transition={{ duration: 0.24 }}
              className="mt-2 flex items-center justify-center gap-1 rounded-full px-2.5 py-1 font-en text-[10.5px] font-extrabold ring-1 ring-emerald-200"
            >
              <span>DNCC-12408 বৈধ ✓</span>
            </motion.div>
          </div>
        </div>
      </motion.article>

      {/* 2. Warm Rose-Ivory Accent Card (col-span-1) — জরুরি SOS (৯৯৯ ও পরিবার) */}
      <motion.article
        variants={{
          hidden: { opacity: 0, y: 18 },
          show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
        }}
        whileHover={{ y: -4 }}
        className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#FECDD3] bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6] p-6 shadow-[0_16px_38px_-24px_rgba(225,29,72,0.28)]"
      >
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30 transition-opacity duration-300 group-hover:opacity-65" />

        {/* Signal-Red Pulsing SOS Emblem */}
        <div className="relative flex flex-col items-center py-2">
          <div className="relative grid h-16 w-16 place-items-center">
            {!reduce && (
              <>
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-rose-500/45 bg-rose-500/15"
                  animate={{ scale: [1, 1.85], opacity: [0.55, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                />
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-rose-500/30"
                  animate={{ scale: [1, 2.2], opacity: [0.4, 0] }}
                  transition={{ duration: 2, delay: 0.55, repeat: Infinity, ease: 'easeOut' }}
                />
              </>
            )}
            <span className="relative grid h-14 w-14 place-items-center rounded-full bg-[#DC2626] font-en text-[15px] font-extrabold tracking-wider text-white shadow-[0_10px_22px_-4px_rgba(220,38,38,0.55)] ring-4 ring-white/80">
              SOS
            </span>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-bold text-rose-800 shadow-2xs ring-1 ring-rose-200">
              <LivePulse color="#DC2626" size={5.5} /> ৯৯৯ কানেক্টেড
            </span>
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-900 shadow-2xs ring-1 ring-amber-200">
              পরিবারের ৩ নম্বর
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-3">
          <h3 className="text-[18px] font-bold text-[#0F172A]">জরুরি SOS</h3>
          <p className="text-[12px] font-semibold text-rose-800/80">(৯৯৯ ও পরিবার একসাথে)</p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-slate-700">
            যেকোনো বিপদে এক চাপে জাতীয় জরুরি সেবা ৯৯৯ ও পরিবারের ৩টি নম্বরে লাইভ লোকেশনসহ তাৎক্ষণিক অ্যালার্ট।
          </p>
        </div>
      </motion.article>

      {/* 3. Mint-Cream Tinted Card (col-span-1) — লাইভ সেফ রাইড (Realistic Dhaka GPS Map) */}
      <motion.article
        variants={{
          hidden: { opacity: 0, y: 18 },
          show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
        }}
        whileHover={{ y: -4 }}
        className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#C8E7D5] bg-[#F3FBF6] p-5 shadow-[0_14px_34px_-24px_rgba(5,150,105,0.28)]"
      >
        <DhakaGpsMap
          rightPill="WhatsApp শেয়ার"
          rightPillTone="emerald"
          className="h-[118px]"
        />

        <div className="mt-4">
          <div className="flex items-center gap-2">
            <Navigation className="h-4.5 w-4.5 text-emerald-700" />
            <h3 className="text-[18px] font-bold text-[#0F172A]">লাইভ সেফ রাইড</h3>
          </div>
          <p className="font-en text-[12px] font-semibold text-emerald-800/70">(Safe Ride Track)</p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
            এক ক্লিকে WhatsApp বা Messenger-এ পরিবারের সাথে লাইভ লোকেশন ও রুট শেয়ারিং, গভীর রাতেও নিরাপদ।
          </p>
        </div>
      </motion.article>

      {/* 4. Wide Card with Paper-Ticket Notch Feel (col-span-2) — নির্ধারিত ভাড়া ক্যালকুলেটর */}
      <motion.article
        variants={{
          hidden: { opacity: 0, y: 18 },
          show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
        }}
        onMouseEnter={() => setTicketHover(true)}
        onMouseLeave={() => setTicketHover(false)}
        whileHover={{ y: -4 }}
        className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-[#E8DEC8] bg-[#FFFCF5] p-6 shadow-[0_16px_40px_-26px_rgba(120,72,10,0.28)] sm:flex-row sm:items-center md:col-span-2 lg:col-span-2"
      >
        <FolkMotif opacity={0.05} />

        <div className="relative z-10 max-w-md">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FAF5EB] text-amber-800 ring-1 ring-[#EBC98A]">
            <Calculator className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-[19px] font-bold text-[#0F172A]">নির্ধারিত ভাড়া ক্যালকুলেটর</h3>
          <p className="font-en text-[12px] font-semibold text-slate-400">(Fair Fare)</p>
          <p className="mt-2.5 text-[14px] leading-relaxed text-slate-600">
            দূরত্ব ও জোন অনুযায়ী নির্ধারিত সঠিক ভাড়া ওঠার আগেই জানুন — দরদাম বা অতিরিক্ত ভাড়ার ঝামেলা ছাড়াই স্বচ্ছ যাতায়াত।
          </p>
        </div>

        {/* Perforated Paper Fare Ticket Stub */}
        <motion.div
          animate={
            ticketHover && !reduce
              ? { rotate: 0, y: -3, scale: 1.02 }
              : { rotate: -1.8, y: 0, scale: 1 }
          }
          transition={{ duration: 0.3, ease: EASE }}
          className="relative z-10 mx-auto flex w-full max-w-[258px] shrink-0 items-stretch overflow-hidden rounded-2xl border border-[#DFC99B] bg-white shadow-[0_14px_28px_-16px_rgba(120,72,10,0.38)] sm:mx-0"
        >
          <div className="flex-1 p-3.5">
            <span className="inline-block rounded-md bg-[#FAF5EB] px-2 py-0.5 text-[9.5px] font-bold text-amber-900 ring-1 ring-[#F3D299]">
              সরকারি ভাড়া স্লিপ
            </span>
            <p className="mt-2 text-[13px] font-bold text-[#0F172A]">ধানমন্ডি → আসাদগেট</p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500">দূরত্ব ১.৪ কিমি • সবুজ জোন</p>
          </div>

          {/* Perforation divider with top & bottom semicircular punch notches */}
          <div className="relative flex flex-col items-center justify-center">
            <span className="absolute -top-2.5 h-5 w-5 rounded-full border border-[#DFC99B] bg-[#FFFCF5]" />
            <span className="h-full border-l border-dashed border-[#DFC99B]" />
            <span className="absolute -bottom-2.5 h-5 w-5 rounded-full border border-[#DFC99B] bg-[#FFFCF5]" />
          </div>

          <div
            className={`flex w-[86px] flex-col items-center justify-center px-2.5 py-3 text-center transition-colors duration-300 ${
              ticketHover ? 'bg-emerald-50/90' : 'bg-[#FAF5EB]/70'
            }`}
          >
            <span className="text-[10px] font-bold text-slate-500">নির্ধারিত</span>
            <span className="mt-0.5 text-[25px] font-extrabold leading-none text-[#059669]">৳৩০</span>
            <span className="mt-1 rounded-full bg-white px-2 py-0.5 text-[9.5px] font-bold text-emerald-800 ring-1 ring-emerald-200">
              ফিক্সড ✓
            </span>
          </div>
        </motion.div>
      </motion.article>
    </motion.div>
  );
}

function SecondaryBento({ items, reduce }) {
  const [wide1, accentCard, mint, wide2] = items;
  const isMarigoldAccent = accentCard.theme === 'marigold';

  return (
    <motion.div
      initial="hidden"
      animate="show"
      exit="exit"
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: 0.07 } },
        exit: { opacity: 0, transition: { duration: 0.16 } },
      }}
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      {/* Wide Card 1 */}
      <motion.article
        variants={{
          hidden: { opacity: 0, y: 18 },
          show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
        }}
        whileHover={{ y: -4 }}
        className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-3xl border border-[#E8DEC8] bg-[#FFFCF5] p-6 shadow-[0_16px_40px_-26px_rgba(120,72,10,0.28)] sm:flex-row sm:items-center md:col-span-2 lg:col-span-2"
      >
        <FolkMotif opacity={0.05} />
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30 transition-opacity duration-300 group-hover:opacity-70" />
        <div className="relative z-10 max-w-md">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
            <wide1.icon className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-[19px] font-bold text-[#0F172A]">{wide1.title}</h3>
          <p className="font-en text-[12px] font-semibold text-slate-400">({wide1.en})</p>
          <p className="mt-2.5 text-[14px] leading-relaxed text-slate-600">{wide1.desc}</p>
        </div>
        <div className="relative z-10 w-full max-w-[214px] shrink-0 rounded-2xl border border-[#E5D7B8] bg-white p-3.5 shadow-xs">
          <p className="text-[10.5px] font-bold text-amber-800">{wide1.widgetTag}</p>
          <p className="mt-1 text-[20px] font-extrabold text-[#0F172A]">{wide1.widgetMain}</p>
          <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 ring-1 ring-emerald-200">
            <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
            <span>{wide1.widgetBadge}</span>
          </p>
        </div>
      </motion.article>

      {/* Warm Heritage Accent Card (Marigold-Cream or Sage-Emerald — zero dark holes) */}
      <motion.article
        variants={{
          hidden: { opacity: 0, y: 18 },
          show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
        }}
        whileHover={{ y: -4 }}
        className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 ${
          isMarigoldAccent
            ? 'border-[#FDE68A] bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] shadow-[0_16px_38px_-24px_rgba(217,119,6,0.28)]'
            : 'border-[#A7F3D0] bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]/80 shadow-[0_16px_38px_-24px_rgba(5,150,105,0.28)]'
        }`}
      >
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30 transition-opacity duration-300 group-hover:opacity-65" />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span
            className={`grid h-11 w-11 place-items-center rounded-2xl bg-white shadow-2xs ring-1 ${
              isMarigoldAccent ? 'text-amber-700 ring-amber-300' : 'text-emerald-700 ring-emerald-300'
            }`}
          >
            <accentCard.icon className="h-5 w-5" />
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold shadow-2xs ring-1 ${
              isMarigoldAccent
                ? 'text-amber-900 ring-amber-300/80'
                : 'text-emerald-900 ring-emerald-300/80'
            }`}
          >
            <LivePulse color={isMarigoldAccent ? '#D97706' : '#059669'} size={5.5} />
            {accentCard.pill}
          </span>
        </div>
        <div className="relative z-10 mt-6">
          <h3 className="text-[18px] font-bold text-[#0F172A]">{accentCard.title}</h3>
          <p
            className={`font-en text-[12px] font-semibold ${
              isMarigoldAccent ? 'text-amber-800/80' : 'text-emerald-800/80'
            }`}
          >
            ({accentCard.en})
          </p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-slate-700">{accentCard.desc}</p>
        </div>
      </motion.article>

      {/* Mint-Cream Card */}
      <motion.article
        variants={{
          hidden: { opacity: 0, y: 18 },
          show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
        }}
        whileHover={{ y: -4 }}
        className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#C8E7D5] bg-[#F3FBF6] p-6 shadow-[0_14px_34px_-24px_rgba(5,150,105,0.28)]"
      >
        <div className="flex items-center justify-between">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-emerald-700 ring-1 ring-emerald-200">
            <mint.icon className="h-5 w-5" />
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[10.5px] font-bold text-emerald-900 ring-1 ring-emerald-300/60">
            {mint.icon === BookOpenText && <Mic className="h-3 w-3 text-emerald-700" />}
            {mint.pill}
          </span>
        </div>
        <div className="mt-6">
          <h3 className="text-[18px] font-bold text-[#0F172A]">{mint.title}</h3>
          <p className="font-en text-[12px] font-semibold text-emerald-800/70">({mint.en})</p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">{mint.desc}</p>
        </div>
      </motion.article>

      {/* Wide Ticket Stub Card 2 */}
      <motion.article
        variants={{
          hidden: { opacity: 0, y: 18 },
          show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
        }}
        whileHover={{ y: -4 }}
        className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-3xl border border-[#E8DEC8] bg-[#FFFCF5] p-6 shadow-[0_16px_40px_-26px_rgba(120,72,10,0.28)] sm:flex-row sm:items-center md:col-span-2 lg:col-span-2"
      >
        <FolkMotif opacity={0.05} />
        <div className="relative z-10 max-w-md">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FAF5EB] text-amber-800 ring-1 ring-[#EBC98A]">
            <wide2.icon className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-[19px] font-bold text-[#0F172A]">{wide2.title}</h3>
          <p className="font-en text-[12px] font-semibold text-slate-400">({wide2.en})</p>
          <p className="mt-2.5 text-[14px] leading-relaxed text-slate-600">{wide2.desc}</p>
        </div>

        <motion.div
          whileHover={reduce ? undefined : { rotate: 0, y: -2 }}
          style={{ rotate: -1.4 }}
          className="relative z-10 flex w-full max-w-[244px] shrink-0 items-stretch overflow-hidden rounded-2xl border border-[#DFC99B] bg-white shadow-sm"
        >
          <div className="flex-1 p-3.5">
            <span className="inline-block rounded-md bg-[#FAF5EB] px-2 py-0.5 text-[9.5px] font-bold text-amber-900 ring-1 ring-[#F3D299]">
              {wide2.stubTag}
            </span>
            <p className="mt-1.5 text-[12.5px] font-bold text-[#0F172A]">{wide2.stubTitle}</p>
            <p className="mt-0.5 text-[10.5px] text-slate-500">{wide2.stubSub}</p>
          </div>
          <div className="relative flex flex-col items-center justify-center">
            <span className="absolute -top-2.5 h-5 w-5 rounded-full border border-[#DFC99B] bg-[#FFFCF5]" />
            <span className="h-full border-l border-dashed border-[#DFC99B]" />
            <span className="absolute -bottom-2.5 h-5 w-5 rounded-full border border-[#DFC99B] bg-[#FFFCF5]" />
          </div>
          <div className="flex w-[80px] flex-col items-center justify-center bg-[#FAF5EB]/70 px-2 py-3 text-center">
            <span className="text-[17px] font-extrabold text-[#059669]">{wide2.stubValue}</span>
            <span className="mt-1 text-[9.5px] font-bold text-emerald-800">{wide2.stubFoot}</span>
          </div>
        </motion.div>
      </motion.article>
    </motion.div>
  );
}

const SECONDARY_TAB_DATA = {
  garage: [
    {
      icon: Signature,
      title: 'ডিজিটাল চুক্তি ও স্থির জমা',
      en: 'Fair Rent Agreement',
      desc: 'মালিক–চালক দৈনিক জমা লিখিত ও স্থির — বৃষ্টি বা ঈদে হঠাৎ জমা বাড়ানোর কোনো সুযোগ নেই।',
      widgetTag: 'মায়ের দোয়া রিকশা গ্যারেজ',
      widgetMain: '৳৫০০ / দিন',
      widgetBadge: 'স্থির জমা চুক্তি',
    },
    {
      theme: 'marigold',
      icon: Smartphone,
      title: 'বাটন ফোনে পূর্ণ সেবা',
      en: 'SMS ১৬২৪৭',
      desc: 'স্মার্টফোন ছাড়াই ১৬২৪৭ SMS-এ জমা রসিদ, প্লেট যাচাই ও জরুরি সহায়তা — ইন্টারনেট লাগবে না।',
      pill: '১৬২৪৭ অফলাইন সচল',
    },
    {
      icon: BookOpenText,
      title: 'বাংলা ভয়েস খাতা',
      en: 'Voice Ledger',
      desc: 'পড়তে-লিখতে না জানলেও মুখে বলে আয়-খরচ হিসাব রাখুন, দিন শেষে নিট আয় বাংলা ভয়েসে শুনে নিন।',
      pill: 'বাংলা ভয়েস ইনপুট',
    },
    {
      icon: Scale,
      title: 'রসিদসহ ই-চালান ও আপিল',
      en: 'e-Challan & Fair Appeal',
      desc: 'রসিদ ছাড়া অন্যায্য জরিমানা বন্ধ; বিকাশ/নগদ বা ক্যাশে পরিশোধ ও ভয়েস আপিলের সুবিধা।',
      stubTag: 'ডিজিটাল রসিদ',
      stubTitle: 'ই-চালান পরিশোধ',
      stubSub: 'বিকাশ / নগদ / ক্যাশ',
      stubValue: '১০০%',
      stubFoot: 'রসিদযুক্ত ✓',
    },
  ],
  city: [
    {
      icon: LayoutDashboard,
      title: 'লাইভ জোন ও রুট শৃঙ্খলা',
      en: 'Zone Visibility',
      desc: 'কোন জোনে কতগুলো নিবন্ধিত রিকশা সচল এবং কোথায় ইউ-টার্ন গ্রেস মার্জিন বা সীমানা লঙ্ঘন — এক নজরে পর্যবেক্ষণ।',
      widgetTag: 'ধানমন্ডি–মোহাম্মদপুর',
      widgetMain: 'ZONE-A সচল',
      widgetBadge: '৫ মি. বর্ডার গ্রেস',
    },
    {
      theme: 'emerald',
      icon: Copy,
      title: 'নকল প্লেট প্রতিরোধ',
      en: 'Tamper-Proof Plate',
      desc: 'একই নম্বর প্লেট নকল করে একাধিক রিকশা চালানো বন্ধে কিউআর-ভিত্তিক তাৎক্ষণিক পরিচয় যাচাই।',
      pill: 'ক্লোন-প্রুফ QR',
    },
    {
      icon: Receipt,
      title: 'ডিজিটাল ই-চালান ও নবায়ন',
      en: 'e-Challan & Renewal',
      desc: 'নগদ লেনদেনের ঝামেলা ছাড়াই সরকারি রসিদসহ জরিমানা ও বার্ষিক লাইসেন্স নবায়নের স্বচ্ছ ব্যবস্থা।',
      pill: 'অটো SMS রিমাইন্ডার',
    },
    {
      icon: ChartColumn,
      title: 'ডেটাভিত্তিক নগর পরিকল্পনা',
      en: 'Urban Mobility Data',
      desc: 'যাত্রী চাহিদা ও ফিডার রুটের বাস্তব তথ্যের ভিত্তিতে নিরাপদ ও সুশৃঙ্খল সড়ক পরিকল্পনা।',
      stubTag: 'ফিডার রুট ডেটা',
      stubTitle: 'Fe-15 করিডোর',
      stubSub: 'দৈনিক ট্রিপ ঘনত্ব',
      stubValue: '৯৪%',
      stubFoot: 'শৃঙ্খলা বৃদ্ধি',
    },
  ],
};

const AUDIENCE_TABS = [
  { id: 'passenger', label: 'যাত্রীদের নিরাপত্তা ও সেবা', icon: CircleCheck },
  { id: 'garage', label: 'চালক ও গ্যারেজ কল্যাণ', icon: User },
  { id: 'city', label: 'সিটি কর্পোরেশন ও ট্রাফিক পুলিশ', icon: Landmark },
];

export function Audience({ tab, onTab }) {
  const reduce = useReducedMotion();
  const activeTab = AUDIENCE_TABS.some((a) => a.id === tab) ? tab : 'passenger';

  return (
    <section id="audience" className="relative scroll-mt-28 bg-white py-22">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          eyebrow="সবার জন্য চাকা"
          title="কার জন্য চাকা?"
          subtitle="যাত্রী, রিকশাচালক ও নগর ট্রাফিক ব্যবস্থাপনায় বাস্তব সমস্যার মানবিক ও ডিজিটাল সমাধান"
        />

        <Reveal delay={0.08} className="mt-8 flex justify-center">
          <div
            role="tablist"
            aria-label="ব্যবহারকারীর ধরন"
            className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-[#E8DEC8] bg-[#FAF5EB] p-1.5"
          >
            {AUDIENCE_TABS.map((a) => {
              const on = a.id === activeTab;
              return (
                <button
                  key={a.id}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  onClick={() => onTab(a.id)}
                  className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-bold transition-colors ${
                    on ? 'text-white' : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="audience-pill"
                      className="absolute inset-0 rounded-full bg-[#059669] shadow-[0_8px_20px_-8px_rgba(5,150,105,0.7)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <a.icon className="relative h-4 w-4" />
                  <span className="relative whitespace-nowrap">{a.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="relative mt-10">
          <AnimatePresence mode="wait">
            {activeTab === 'passenger' ? (
              <PassengerBento key="passenger" reduce={reduce} />
            ) : (
              <SecondaryBento
                key={activeTab}
                items={SECONDARY_TAB_DATA[activeTab]}
                reduce={reduce}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ================================================================== */
/*  High-Contrast Navy Button-Phone SMS Card (Signature Golden Band)  */
/* ================================================================== */
export function SmsBand() {
  const reduce = useReducedMotion();
  const stats = [
    { node: <Counter to={87.5} decimals={1} suffix="%" />, label: 'ওভারচার্জ প্রতিরোধ' },
    {
      node: (
        <>
          <Counter to={24} />
          /৭
        </>
      ),
      label: 'জরুরি SOS (৯৯৯)',
      live: true,
    },
    { node: <Counter to={100} suffix="%" />, label: 'বাংলা ভয়েস ও SMS' },
  ];

  return (
    <section id="sms" className="relative scroll-mt-28 bg-white px-5 pb-20 pt-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.985 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-[28px] bg-[#0F172A] shadow-[0_38px_80px_-38px_rgba(15,23,42,0.72)]"
      >
        <GoldBorder />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.14),transparent_60%)]" />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 h-72 w-72 -translate-y-1/2 opacity-[0.06]"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        >
          <ChakaWheel size="100%" />
        </motion.div>

        <div className="relative px-6 py-12 text-center sm:px-12">
          <Reveal>
            <h2 className="text-[25px] font-bold leading-tight text-white sm:text-[34px]">
              স্মার্টফোন বা ইন্টারনেট নেই? কোনো চিন্তা নেই!
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-3 text-[15px] text-slate-300">
              যেকোনো বাটন ফোন থেকে সহজে রিকশা যাচাই ও জরুরি সাহায্য
            </p>
          </Reveal>

          <Reveal delay={0.14} className="mt-7 flex justify-center">
            <a
              href="sms:16247?body=CHAKA%20DNCC-12408"
              className="group inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl bg-white/[0.07] px-5 py-3 text-[14.5px] text-white ring-1 ring-white/15 transition hover:bg-white/[0.11] hover:ring-amber-300/45"
            >
              <Phone className="h-4 w-4 text-amber-300" />
              <span>
                SMS করুন: <b className="font-en tracking-wide text-amber-300">CHAKA</b>
              </span>
              <span className="text-slate-300">[প্লেট নম্বর]</span>
              <ArrowRight className="h-4 w-4 text-amber-300 transition-transform group-hover:translate-x-1" />
              <b className="text-white">১৬২৪৭</b>
              <span className="text-slate-300">নম্বরে</span>
            </a>
          </Reveal>

          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={0.14 + i * 0.09} className="px-4 py-4 sm:py-1">
                <p className="text-[38px] font-bold leading-none text-amber-400 sm:text-[46px]">
                  {s.node}
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-slate-300">
                  {s.live && <LivePulse color="#FB7185" size={6} />}
                  {s.label}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
        <GoldBorder className="rotate-180" />
      </motion.div>
    </section>
  );
}

/* ================================================================== */
/*  Final CTA + Clean Public Footer                                   */
/* ================================================================== */
export function FinalCta({ onScan }) {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden bg-white pb-20 pt-2">
      <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-6">
        <Reveal>
          <h2 className="text-[28px] font-bold leading-tight text-[#0F172A] sm:text-[38px]">
            নিরাপদ ও স্বচ্ছ যাত্রা শুরু করুন আজই
          </h2>
        </Reveal>
        <Reveal delay={0.12} className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <motion.button
            type="button"
            onClick={onScan}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-2xl bg-[#DC2626] px-8 py-3.5 text-[15.5px] font-bold text-white shadow-[0_16px_30px_-12px_rgba(220,38,38,0.65)]"
          >
            {!reduce && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-20deg] bg-white/25"
                animate={{ x: ['0%', '420%'] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1.8, ease: 'easeInOut' }}
              />
            )}
            <ScanQrCode className="relative h-5 w-5" />
            <span className="relative">QR স্ক্যান করুন</span>
          </motion.button>
          <a
            href="/passenger"
            className="inline-flex items-center gap-2 rounded-2xl border border-[#F3D299] bg-[#FAF5EB] px-6 py-3.5 text-[15px] font-bold text-[#0F172A] transition-colors hover:bg-[#FEF3C7]"
          >
            <span>যাত্রী অ্যাপ খুলুন</span>
            <ArrowRight className="h-4 w-4 text-[#059669]" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-[#EFE6D2] bg-[#FAF5EB]/70">
      <FolkMotif opacity={0.18} />
      <div className="relative mx-auto flex max-w-6xl items-center justify-center px-5 py-7 text-center sm:px-6">
        <p className="text-[13px] font-semibold text-slate-500">
          © ২০২৬ চাকা • টিম ৪ গিগাবাইট
        </p>
      </div>
    </footer>
  );
}
