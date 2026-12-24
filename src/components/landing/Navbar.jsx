import { useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValueEvent,
  useScroll,
  useReducedMotion,
} from 'framer-motion';
import { Menu, X, ScanQrCode } from 'lucide-react';
import { ChakaWheel, FolkMotif, LivePulse } from './primitives';

const PUBLIC_LINKS = [
  { id: 'verify', label: 'QR যাচাই' },
  { id: 'how', label: 'ভাড়া ও জোন' },
  { id: 'audience', label: 'অভিযোগ সেল' },
  { id: 'garage', label: 'গ্যারেজ ও চালক' },
];

/**
 * Signature Dhaka rickshaw-art floating rounded pill navbar.
 * GPU-only scroll transition (transform + opacity shadow layer, zero padding reflow).
 */
export default function Navbar({
  onNavigate,
  onPrimaryAction,
  primaryLabel = 'QR স্ক্যান করুন',
  subtitle = 'ডিজিটাল রিকশা নিবন্ধন ও নিরাপত্তা প্ল্যাটফর্ম',
  badgeText = 'পাইলট সক্রিয়',
  loginHref = '/',
  loginLabel = 'লগইন',
  links = PUBLIC_LINKS,
}) {
  const { scrollY } = useScroll();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [brandHovered, setBrandHovered] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, 'change', (v) => {
    const next = v > 24;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  const go = (item) => {
    setOpen(false);
    onNavigate?.(item.id);
  };

  return (
    <motion.header
      initial={{ y: -36, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-3.5 z-50 px-3 sm:top-4 sm:px-6"
    >
      <motion.nav
        aria-label="প্রধান নেভিগেশন"
        animate={scrolled ? { y: -2, scale: 0.992 } : { y: 0, scale: 1 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto flex max-w-6xl items-center justify-between gap-2.5 overflow-hidden rounded-full border border-[#F3D299] py-2 pl-2 pr-2 backdrop-blur-md"
        style={{ backgroundColor: 'rgba(250, 245, 235, 0.90)' }}
      >
        {/* GPU-only opacity shadow & crisp cream deepening layer on scroll */}
        <motion.span
          aria-hidden="true"
          animate={{ opacity: scrolled ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none absolute inset-0 rounded-full bg-[#FAF5EB]/70 shadow-[0_14px_38px_-14px_rgba(120,72,10,0.28)]"
        />

        {/* Faded Dhaka rickshaw-art floral motif watermark */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
          }}
        >
          <FolkMotif opacity={0.38} />
        </div>

        {/* Ultra-thin golden-marigold top highlight */}
        <span className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#EAB308]/75 to-transparent" />

        {/* Left — Bare Chaka wheel emblem (z-20) + চাকা text emerging directly from behind it (z-10) */}
        <a
          href="#top"
          onMouseEnter={() => setBrandHovered(true)}
          onMouseLeave={() => setBrandHovered(false)}
          onClick={(e) => {
            e.preventDefault();
            onNavigate?.('top');
          }}
          className="group relative z-10 flex items-center pl-1.5 pr-2 transition-transform active:scale-[0.98]"
        >
          <motion.span
            initial={reduce ? false : { rotate: -360 }}
            animate={{ rotate: 0 }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 inline-flex shrink-0 items-center justify-center"
          >
            <motion.span
              animate={{ rotate: brandHovered && !reduce ? 120 : 0 }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex"
            >
              <ChakaWheel size={38} />
            </motion.span>
          </motion.span>

          <span className="relative z-10 overflow-hidden py-0.5">
            <motion.span
              initial={reduce ? false : { x: '-100%', opacity: 0 }}
              animate={{ x: '0%', opacity: 1 }}
              transition={{ duration: 1.3, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col pl-2.5 leading-none"
            >
              <span className="flex items-center gap-2">
                <span className="text-[20px] font-bold tracking-tight text-[#0F172A] sm:text-[21px]">
                  চাকা
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <LivePulse size={5.5} />
                  {badgeText}
                </span>
              </span>
              <span className="mt-1 hidden text-[10.5px] font-medium text-slate-600 sm:inline">
                {subtitle}
              </span>
            </motion.span>
          </span>
        </a>

        {/* Center — Unboxed nav links with warm rickshaw-art marigold tint & tri-color stripe hover */}
        <ul
          className="relative z-10 hidden items-center gap-1 lg:flex"
          onMouseLeave={() => setHovered(null)}
        >
          {links.map((l) => {
            const isHovered = hovered === l.id;
            const hoverOverlay = isHovered && (
              <motion.span
                layoutId="chaka-nav-hover-pill"
                className="pointer-events-none absolute inset-0 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/[0.14]"
                transition={{ type: 'spring', stiffness: 400, damping: 34 }}
              >
                <span className="absolute inset-x-4 bottom-[3px] flex h-[1.5px] gap-1 opacity-85">
                  <span className="flex-1 rounded-full bg-[#DC2626]/70" />
                  <span className="flex-1 rounded-full bg-[#F59E0B]/90" />
                  <span className="flex-1 rounded-full bg-[#059669]/75" />
                </span>
              </motion.span>
            );

            return (
              <li key={l.id}>
                {l.href ? (
                  <a
                    href={l.href}
                    onMouseEnter={() => setHovered(l.id)}
                    onFocus={() => setHovered(l.id)}
                    className={`relative inline-block cursor-pointer rounded-full px-4 py-1.5 text-[13.5px] font-semibold transition-colors ${
                      isHovered ? 'text-[#991B1B]' : 'text-[#0F172A]/85 hover:text-[#991B1B]'
                    }`}
                  >
                    {hoverOverlay}
                    <span className="relative whitespace-nowrap">{l.label}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onMouseEnter={() => setHovered(l.id)}
                    onFocus={() => setHovered(l.id)}
                    onClick={() => go(l)}
                    className={`relative cursor-pointer rounded-full px-4 py-1.5 text-[13.5px] font-semibold transition-colors ${
                      isHovered ? 'text-[#991B1B]' : 'text-[#0F172A]/85 hover:text-[#991B1B]'
                    }`}
                  >
                    {hoverOverlay}
                    <span className="relative whitespace-nowrap">{l.label}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {/* Right — Passenger App + Login + clean QR Scanner pill CTA */}
        <div className="relative z-10 flex items-center gap-2 sm:gap-3">
          <a
            href="/passenger"
            className="hidden rounded-full px-3 py-2 text-[13px] font-bold text-[#059669] transition-colors hover:bg-[#F59E0B]/[0.15] hover:text-[#991B1B] xl:inline-flex"
          >
            যাত্রী অ্যাপ
          </a>
          <a
            href={loginHref}
            className="hidden rounded-full px-3.5 py-2 text-[13.5px] font-bold text-[#0F172A] transition-colors hover:bg-[#F59E0B]/[0.15] hover:text-[#991B1B] md:inline-flex"
          >
            {loginLabel}
          </a>
          <motion.button
            type="button"
            onClick={onPrimaryAction}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="group relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-[#EAB308]/70 bg-[#FFFDF8] py-2 pl-3.5 pr-4 text-[13.5px] font-bold text-[#0F172A] shadow-[0_4px_14px_-4px_rgba(180,83,9,0.24)] transition-colors hover:bg-white"
          >
            <span className="pointer-events-none absolute inset-x-3.5 bottom-0 flex h-[2px] gap-1">
              <span className="flex-1 rounded-full bg-[#DC2626]/70" />
              <span className="flex-1 rounded-full bg-[#F59E0B]/80" />
              <span className="flex-1 rounded-full bg-[#059669]/70" />
            </span>
            <ScanQrCode className="h-4 w-4 shrink-0 text-[#DC2626] transition-transform duration-300 group-hover:scale-110" />
            <span className="hidden sm:inline">{primaryLabel}</span>
          </motion.button>
          <button
            type="button"
            aria-label={open ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white text-[#0F172A] ring-1 ring-[#F3D299] lg:hidden"
          >
            {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile / Tablet dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="mx-auto mt-2 max-w-6xl overflow-hidden rounded-3xl border border-[#F3D299] bg-[#FAF5EB]/96 p-2.5 shadow-[0_18px_40px_-14px_rgba(120,72,10,0.28)] backdrop-blur-xl lg:hidden"
          >
            <div className="grid gap-1 sm:grid-cols-2">
              {links.map((l) =>
                l.href ? (
                  <a
                    key={l.id}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center justify-between rounded-2xl px-4 py-2.5 text-left text-[14.5px] font-semibold text-[#0F172A] transition-colors hover:bg-white"
                  >
                    <span>{l.label}</span>
                    <span className="text-amber-600">→</span>
                  </a>
                ) : (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => go(l)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-2.5 text-left text-[14.5px] font-semibold text-[#0F172A] transition-colors hover:bg-white"
                  >
                    <span>{l.label}</span>
                    <span className="text-amber-600">→</span>
                  </button>
                )
              )}
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-2 border-t border-[#EBC98A]/60 pt-2">
              <a
                href="/passenger"
                className="block w-full rounded-2xl bg-[#059669] px-4 py-2.5 text-center text-[14px] font-bold text-white"
              >
                যাত্রী অ্যাপ →
              </a>
              <a
                href={loginHref}
                className="block w-full rounded-2xl bg-white px-4 py-2.5 text-center text-[14px] font-bold text-[#059669] ring-1 ring-[#F3D299]"
              >
                {loginLabel} →
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
