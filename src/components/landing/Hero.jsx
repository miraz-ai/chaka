import { useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import {
  Search,
  Camera,
  Check,
  Siren,
  MessageCircle,
  Star,
  BadgeCheck,
  MapPin,
  Sparkles,
} from 'lucide-react';
import RickshawIllustration from './RickshawIllustration';
import { ChakaWheel, LivePulse, RealisticQrSvg } from './primitives';

const EASE = [0.22, 1, 0.36, 1];

const HEADLINE = [
  [{ t: 'ঢাকার ঐতিহ্য, ' }, { t: 'আধুনিক শৃঙ্খলা', hl: true }, { t: ' —' }],
  [{ t: 'ডিজিটাল রিকশা নিবন্ধন ও' }],
  [{ t: 'নিরাপত্তা ব্যবস্থা' }],
];

const TRUST = [
  {
    icon: Check,
    label: '৮৭.৫% ওভারচার্জ প্রতিরোধ',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    icon: Siren,
    label: '২৪/৭ জরুরি SOS (৯৯৯ + পরিবার)',
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    pulse: true,
  },
  {
    icon: MessageCircle,
    label: '১০০% বাংলা ভয়েস ও ১৬২৪৭ SMS',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
];

const KNOWN_PLATES = {
  'DNCC-12408': {
    driver: 'মোঃ আব্দুল করিম',
    zone: 'ZONE-A (ধানমন্ডি – মোহাম্মদপুর)',
    garage: 'শাপলা রিকশা গ্যারেজ',
    rating: '৪.৮ ★',
  },
  'DNCC-14820': {
    driver: 'মোঃ কামাল হোসেন',
    zone: 'ZONE-A (মোহাম্মদপুর – ধানমন্ডি)',
    garage: 'মায়ের দোয়া রিকশা গ্যারেজ',
    rating: '৪.৯ ★',
  },
};

/**
 * Plate / QR verification capsule — full-width input so Bangla placeholder
 * never truncates on desktop or mobile, plus 1-tap sample plates.
 */
function VerifyBar({ onCamera, scanState }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  const runVerify = (raw) => {
    const q = raw.trim().toUpperCase().replace(/\s+/g, '');
    if (!q) {
      inputRef.current?.focus();
      return;
    }
    const normalized = q.includes('-') ? q : q.replace(/^(DNCC|DSCC)(\d+)$/, '$1-$2');
    const match = KNOWN_PLATES[normalized];
    const validPattern = /^(DNCC|DSCC)-\d{4,6}$/.test(normalized);
    setResult({
      ok: Boolean(match) || validPattern,
      plate: normalized,
      driver: match?.driver || 'মোঃ সাইফুল ইসলাম',
      zone: match?.zone || 'ZONE-B (কলাবাগান – গ্রিন রোড)',
      garage: match?.garage || 'সোনার বাংলা গ্যারেজ',
      rating: match?.rating || '৪.৭ ★',
    });
  };

  const submit = (e) => {
    e.preventDefault();
    runVerify(query);
  };

  return (
    <div id="verify" className="scroll-mt-32">
      <form onSubmit={submit} className="space-y-2.5">
        <label htmlFor="plate-search" className="sr-only">
          প্লেট নম্বর বা QR ID লিখুন
        </label>

        {/* Unified search capsule — zero placeholder truncation */}
        <div className="flex items-center gap-2 rounded-2xl border border-[#E6DEC8] bg-white p-1.5 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.18)] transition focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/12">
          <Search className="ml-2.5 h-4.5 w-4.5 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            id="plate-search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setResult(null);
            }}
            placeholder="প্লেট নম্বর / QR ID লিখুন (যেমন: DNCC-12408)"
            className="h-11 min-w-0 flex-1 bg-transparent px-1.5 text-[14.5px] font-medium text-[#0F172A] outline-none placeholder:text-slate-400 sm:text-[15px]"
          />
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-[14px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(15,23,42,0.6)] transition-colors hover:bg-[#1E293B] sm:px-5"
          >
            <span>যাচাই করুন</span>
          </motion.button>
        </div>

        {/* Action & quick-try strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onCamera}
            disabled={scanState === 'scanning'}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 text-[14px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(245,158,11,0.85)] transition-colors hover:bg-[#DF8B06] disabled:opacity-80"
          >
            <Camera className="h-4 w-4" />
            <span>
              {scanState === 'scanning' ? 'ক্যামেরা স্ক্যান হচ্ছে...' : 'ক্যামেরা দিয়ে QR স্ক্যান'}
            </span>
          </motion.button>

          <div className="flex items-center gap-1.5 text-[12px] text-slate-500">
            <span>টেস্ট প্লেট:</span>
            {['DNCC-12408', 'DNCC-14820'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  runVerify(sample);
                }}
                className="font-en cursor-pointer rounded-lg border border-[#EBC98A] bg-[#FAF5EB] px-2 py-1 text-[11.5px] font-bold text-[#0F172A] transition hover:bg-amber-100/70"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </form>

      <AnimatePresence mode="wait">
        {result ? (
          <motion.div
            key={result.plate + String(result.ok)}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            role="status"
            className={`mt-3 flex items-start gap-3 rounded-2xl px-4 py-3 text-[13.5px] ring-1 ${
              result.ok
                ? 'bg-emerald-50/90 text-emerald-900 ring-emerald-200'
                : 'bg-amber-50/90 text-amber-900 ring-amber-200'
            }`}
          >
            {result.ok ? (
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <Siren className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            )}
            <div className="min-w-0 flex-1 leading-snug">
              {result.ok ? (
                <>
                  <p className="font-bold">
                    <span className="font-en">{result.plate}</span> — সিটি কর্পোরেশন নিবন্ধিত ও সক্রিয়
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-emerald-800/90">
                    চালক: <b>{result.driver}</b> (NID যাচাইকৃত) • {result.rating} • {result.zone} •{' '}
                    {result.garage}
                  </p>
                </>
              ) : (
                <p>
                  <b className="font-en">{result.plate}</b> নিবন্ধিত তালিকায় পাওয়া যায়নি। সঠিক প্লেট লিখুন
                  অথবা <b>১৬২৪৭</b> হেল্পলাইনে রিপোর্ট করুন।
                </p>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.p
            key="hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-2.5 text-[12.5px] text-slate-500"
          >
            বাটন ফোনের জন্য: SMS করুন{' '}
            <b className="font-semibold text-slate-700">&apos;CHAKA DNCC-12408&apos;</b> পাঠিয়ে দিন{' '}
            <b className="font-semibold text-emerald-700">১৬২৪৭</b> নম্বরে।
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Elevated floating telemetry card (desktop/tablet stage). */
function FloatCard({ children, className = '', style, delay = 0, floatY = 7 }) {
  const reduce = useReducedMotion();
  return (
    <motion.div style={style} className={`absolute ${className}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.75, delay, ease: EASE }}
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -floatY, 0] }}
          transition={{ duration: 5.2 + delay, repeat: Infinity, ease: 'easeInOut' }}
          whileHover={{ scale: 1.025 }}
          className="rounded-2xl border border-[#EFE6D2] bg-white/95 p-3 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.32)] backdrop-blur"
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function Hero({ onCamera, scanState }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });

  const yRickshaw = useTransform(p, [0, 1], [0, reduce ? 0 : 75]);
  const yDriver = useTransform(p, [0, 1], [0, reduce ? 0 : -65]);
  const yMap = useTransform(p, [0, 1], [0, reduce ? 0 : -110]);
  const yQr = useTransform(p, [0, 1], [0, reduce ? 0 : 50]);
  const rotWheel = useTransform(p, [0, 1], [0, reduce ? 0 : 80]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative overflow-hidden bg-[#FAF9F6] pb-16 pt-28 sm:pt-34 lg:pb-24"
    >
      {/* Warm Dhaka heritage atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-36 top-10 h-[380px] w-[380px] rounded-full bg-amber-200/30 blur-3xl" />
        <div className="absolute right-0 top-36 h-[360px] w-[360px] rounded-full bg-emerald-200/25 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.32]"
          style={{
            backgroundImage: 'radial-gradient(rgba(15,23,42,0.08) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
            maskImage: 'radial-gradient(ellipse at 70% 42%, #000 18%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 70% 42%, #000 18%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-6 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12">
        {/* Left — Eyebrow, Masked Headline, Search Bar, Trust Pills */}
        <div>
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full border border-[#F3D299] bg-[#FAF5EB] px-3.5 py-1.5 text-[12.5px] font-bold text-amber-900"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
            ডিজিটাল রিকশা ব্যবস্থাপনা • DNCC ও DSCC সমন্বিত প্ল্যাটফর্ম
          </motion.span>

          <h1 className="mt-5 text-[32px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[44px] lg:text-[50px]">
            {HEADLINE.map((line, li) => (
              <span key={li} className="block overflow-hidden pb-1.5">
                <motion.span
                  className="block"
                  initial={reduce ? { opacity: 1, y: 0 } : { y: '108%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.82, delay: 0.12 + li * 0.11, ease: EASE }}
                >
                  {line.map((seg, si) =>
                    seg.hl ? (
                      <span key={si} className="relative inline-block text-[#059669]">
                        {seg.t}
                        {/* GPU-only scaleX marigold underline */}
                        <motion.span
                          aria-hidden="true"
                          initial={{ scaleX: reduce ? 1 : 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.85, delay: 0.75, ease: EASE }}
                          className="absolute -bottom-0.5 left-0 h-[4px] w-full origin-left rounded-full bg-gradient-to-r from-[#F59E0B] via-[#EAB308] to-[#059669]"
                        />
                      </span>
                    ) : (
                      <span key={si}>{seg.t}</span>
                    )
                  )}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.45, ease: EASE }}
            className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-slate-600 sm:text-[16px]"
          >
            ঢাকা উত্তর ও দক্ষিণ সিটি কর্পোরেশনের জন্য প্রস্তাবিত সমন্বিত প্ল্যাটফর্ম। টেম্পার-প্রুফ QR প্লেট,
            NID-যাচাইকৃত চালক ডাটাবেস, ডিজিটাল ভাড়া চুক্তি, রুট-ফেন্সিং ও তাৎক্ষণিক যাত্রী নিরাপত্তা।
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.58, ease: EASE }}
            className="mt-6"
          >
            <VerifyBar onCamera={onCamera} scanState={scanState} />
          </motion.div>

          <motion.ul
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.07, delayChildren: 0.75 } },
            }}
            className="mt-5 flex flex-wrap gap-2"
          >
            {TRUST.map(({ icon: Icon, label, color, bg, pulse }) => (
              <motion.li
                key={label}
                variants={{
                  hidden: { opacity: 0, y: 8 },
                  show: { opacity: 1, y: 0 },
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[#EFE6D2] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-slate-700 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.1)]"
              >
                <span className={`relative grid h-5 w-5 place-items-center rounded-full ${bg}`}>
                  {pulse && !reduce && (
                    <motion.span
                      className="absolute inset-0 rounded-full bg-rose-400"
                      animate={{ scale: [1, 1.85], opacity: [0.5, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity }}
                    />
                  )}
                  <Icon className={`relative h-3 w-3 ${color}`} strokeWidth={2.8} />
                </span>
                {label}
              </motion.li>
            ))}
          </motion.ul>
        </div>

        {/* Right — Rickshaw Stage + Non-overlapping Floating Telemetry */}
        <div className="mx-auto w-full max-w-[560px]">
          <div className="relative aspect-[1/0.86] w-full sm:aspect-[1/0.92]">
            {/* Faint rotating sun-wheel watermark */}
            <motion.div
              style={{ rotate: rotWheel }}
              className="pointer-events-none absolute left-1/2 top-1/2 h-[84%] w-[84%] -translate-x-1/2 -translate-y-1/2 opacity-[0.08]"
            >
              <ChakaWheel size="100%" />
            </motion.div>
            <div className="pointer-events-none absolute inset-x-[8%] bottom-[6%] top-[14%] rounded-[40%] bg-gradient-to-b from-amber-100/75 via-rose-50/40 to-transparent blur-2xl" />

            {/* Painted Dhaka Rickshaw */}
            <motion.div
              style={{ y: yRickshaw }}
              initial={{ opacity: 0, x: 42 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.95, delay: 0.25, ease: EASE }}
              className="absolute inset-x-0 bottom-0 top-[8%] sm:top-[12%]"
            >
              <RickshawIllustration className="h-full w-full drop-shadow-[0_22px_28px_rgba(15,23,42,0.14)]" />
            </motion.div>

            {/* Floating Driver NID Card (sm+ floating, mobile docked below) */}
            <FloatCard
              style={{ y: yDriver }}
              className="left-0 top-[2%] hidden w-[238px] sm:block lg:-left-3"
              delay={0.55}
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-[13px] font-bold text-emerald-800 ring-1 ring-emerald-300/60">
                  আক
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1 truncate text-[13px] font-bold text-[#0F172A]">
                    মোঃ আব্দুল করিম <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  </p>
                  <p className="font-en text-[10.5px] font-semibold text-slate-500">
                    ID: #DCC-74829 • NID যাচাইকৃত
                  </p>
                </div>
              </div>
              <div className="mt-2 rounded-xl bg-[#FAF5EB] px-2.5 py-1.5 text-[11px] ring-1 ring-[#F3D299]/60">
                <p className="text-slate-500">অনুমোদিত রুট • ZONE-A</p>
                <p className="font-bold text-[#0F172A]">ফিডার Fe-15 (ধানমন্ডি – মোহাম্মদপুর)</p>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> ৪.৮ (৩০০+ ট্রিপ)
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                  <LivePulse size={6} /> সক্রিয়
                </span>
              </div>
            </FloatCard>

            {/* Floating Live Route Map Card (sm+ floating, GPU dot motion) */}
            <FloatCard
              style={{ y: yMap }}
              className="right-0 top-0 hidden w-[148px] sm:block lg:-right-2"
              delay={0.72}
              floatY={9}
            >
              <div className="relative h-[88px] overflow-hidden rounded-xl bg-[#ECF4EE] ring-1 ring-emerald-900/10">
                <svg viewBox="0 0 150 88" className="absolute inset-0 h-full w-full">
                  <path
                    d="M0 28 H150 M0 62 H150 M42 0 V88 M102 0 V88"
                    stroke="#D5E4D9"
                    strokeWidth="5.5"
                  />
                  <path
                    d="M18 74 C42 66 46 44 74 42 S106 20 130 16"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeDasharray="4 3"
                  />
                  <circle cx="18" cy="74" r="3.8" fill="#0F172A" />
                </svg>
                {/* GPU-animated live rider beacon */}
                <motion.span
                  animate={reduce ? undefined : { x: [0, 52, 108], y: [0, -30, -56] }}
                  transition={{
                    duration: 3.6,
                    repeat: Infinity,
                    repeatType: 'mirror',
                    ease: 'easeInOut',
                  }}
                  className="absolute bottom-[11px] left-[15px] h-2.5 w-2.5 rounded-full bg-emerald-600 ring-2 ring-white"
                />
                <span className="absolute right-[12px] top-[7px]">
                  <MapPin className="h-4 w-4 fill-rose-500 text-white" />
                </span>
              </div>
              <p className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#059669] px-2 py-0.5 text-[10.5px] font-bold text-white">
                <LivePulse color="#A7F3D0" size={5.5} /> লাইভ ট্রিপ নিরাপদ
              </p>
            </FloatCard>

            {/* Floating Official QR Scan Card — realistic 3-corner QR, unobstructed */}
            <FloatCard
              style={{ y: yQr }}
              className="bottom-[6%] left-[1%] hidden w-[144px] sm:block"
              delay={0.9}
              floatY={6}
            >
              <p className="text-[10.5px] font-bold text-[#0F172A]">অফিসিয়াল QR স্ক্যান</p>
              <div className="relative mt-1.5 grid h-[94px] place-items-center overflow-hidden rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] p-2">
                {/* Corner viewfinder brackets */}
                <span className="pointer-events-none absolute left-1.5 top-1.5 h-2.5 w-2.5 rounded-tl-[3px] border-l-2 border-t-2 border-emerald-600/75" />
                <span className="pointer-events-none absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-tr-[3px] border-r-2 border-t-2 border-emerald-600/75" />
                <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 rounded-bl-[3px] border-b-2 border-l-2 border-emerald-600/75" />
                <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 rounded-br-[3px] border-b-2 border-r-2 border-emerald-600/75" />

                <RealisticQrSvg size={70} />

                {/* Subtle GPU green laser scan line — never blocks the QR */}
                {!reduce && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 h-[2px] rounded-full bg-gradient-to-r from-transparent via-emerald-500 to-transparent shadow-[0_0_10px_rgba(5,150,105,0.75)]"
                    initial={{ y: -33 }}
                    animate={{ y: 33 }}
                    transition={{
                      duration: scanState === 'scanning' ? 0.55 : 2.1,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      ease: 'easeInOut',
                    }}
                  />
                )}
              </div>
              <p className="mt-1.5 inline-flex w-full items-center justify-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800 ring-1 ring-emerald-200/80">
                <Check className="h-3 w-3 shrink-0 text-emerald-600" strokeWidth={3} />
                <span className="truncate font-en">
                  {scanState === 'scanning' ? 'স্ক্যান হচ্ছে...' : 'DNCC-12408 বৈধ'}
                </span>
              </p>
            </FloatCard>
          </div>

          {/* Mobile-only clean non-overlapping telemetry dock (<640px) */}
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:hidden">
            <div className="rounded-2xl border border-[#EFE6D2] bg-white p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#0F172A]">
                <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="truncate">মোঃ আব্দুল করিম</span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">NID যাচাইকৃত • ৪.৮ ★</p>
              <p className="mt-1 rounded-lg bg-[#FAF5EB] px-2 py-0.5 text-[10.5px] font-bold text-amber-900">
                ZONE-A • ধানমন্ডি
              </p>
            </div>
            <div className="rounded-2xl border border-[#EFE6D2] bg-white p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-700">
                <LivePulse size={6} />
                <span>{scanState === 'done' ? 'DNCC-12408 বৈধ ✓' : 'লাইভ ট্রিপ নিরাপদ'}</span>
              </div>
              <p className="mt-0.5 font-en text-[11px] font-semibold text-slate-500">
                Plate: DNCC-12408
              </p>
              <p className="mt-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">
                ওয়েব-QR ও ১৬২৪৭ সচল
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
