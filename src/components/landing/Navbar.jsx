import { useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValueEvent,
  useScroll,
  useReducedMotion,
} from 'framer-motion';
import { Menu, X, ScanQrCode } from 'lucide-react';
import { ChakaWheel, FolkMotif } from './primitives';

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
  brandHref = '#top',
  loginHref = '/',
  loginLabel = 'লগইন',
  loginActive = false,
  activeTab: controlledActiveTab,
  links = PUBLIC_LINKS,
}) {
  const { scrollY } = useScroll();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [brandHovered, setBrandHovered] = useState(false);
  const [open, setOpen] = useState(false);
  const [internalActiveTab, setInternalActiveTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const h = window.location.hash.replace('#', '');
      if (links.some((l) => l.id === h)) return h;
    }
    return null;
  });

  const activeTab = controlledActiveTab !== undefined ? controlledActiveTab : internalActiveTab;

  useMotionValueEvent(scrollY, 'change', (v) => {
    const next = v > 24;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  const go = (item) => {
    setOpen(false);
    if (controlledActiveTab === undefined) {
      setInternalActiveTab(item.id);
    }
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
          href={brandHref}
          onMouseEnter={() => setBrandHovered(true)}
          onMouseLeave={() => setBrandHovered(false)}
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate('top');
            }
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
              <span className="text-[20px] font-bold tracking-tight text-[#0F172A] sm:text-[21px]">
                চাকা
              </span>
              <span className="mt-1 hidden text-[10.5px] font-medium text-slate-600 sm:inline">
                {subtitle}
              </span>
            </motion.span>
          </span>
        </a>

        {/* Center — Unboxed nav links matching AdminTopBar active/hover pill (zero bottom bars) */}
        <ul
          className="relative z-10 hidden items-center gap-1 lg:flex"
          onMouseLeave={() => setHovered(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setHovered(null);
            }
          }}
        >
          {links.map((l) => {
            const isActive = activeTab === l.id;
            const isHighlighted = (hovered ?? activeTab) === l.id;
            const pillOverlay = isHighlighted && (
              <motion.span
                layoutId="chaka-nav-hover-pill"
                className="pointer-events-none absolute inset-0 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/[0.14]"
                transition={{ type: 'spring', stiffness: 400, damping: 34 }}
              />
            );

            return (
              <li key={l.id}>
                {l.href ? (
                  <a
                    href={l.href}
                    aria-current={isActive ? 'page' : undefined}
                    onMouseEnter={() => setHovered(l.id)}
                    onFocus={() => setHovered(l.id)}
                    className={`relative inline-block cursor-pointer rounded-full px-4 py-1.5 text-[13.5px] transition-colors ${
                      isHighlighted
                        ? `${isActive ? 'font-bold' : 'font-semibold'} text-[#991B1B]`
                        : isActive
                        ? 'font-bold text-[#0F172A] hover:text-[#991B1B]'
                        : 'font-semibold text-[#0F172A]/85 hover:text-[#991B1B]'
                    }`}
                  >
                    {pillOverlay}
                    <span className="relative whitespace-nowrap">{l.label}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onMouseEnter={() => setHovered(l.id)}
                    onFocus={() => setHovered(l.id)}
                    onClick={() => go(l)}
                    className={`relative cursor-pointer rounded-full px-4 py-1.5 text-[13.5px] transition-colors ${
                      isHighlighted
                        ? `${isActive ? 'font-bold' : 'font-semibold'} text-[#991B1B]`
                        : isActive
                        ? 'font-bold text-[#0F172A] hover:text-[#991B1B]'
                        : 'font-semibold text-[#0F172A]/85 hover:text-[#991B1B]'
                    }`}
                  >
                    {pillOverlay}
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
            aria-current={loginActive ? 'page' : undefined}
            className={`relative hidden rounded-full px-3.5 py-2 text-[13.5px] font-bold transition-colors md:inline-flex ${
              loginActive
                ? 'border border-[#F59E0B]/30 bg-[#F59E0B]/[0.14] text-[#991B1B]'
                : 'text-[#0F172A] hover:bg-[#F59E0B]/[0.15] hover:text-[#991B1B]'
            }`}
          >
            <span>{loginLabel}</span>
          </a>
          <motion.button
            type="button"
            onClick={onPrimaryAction}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="group relative inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#EAB308]/70 bg-[#FFFDF8] py-2 pl-3.5 pr-4 text-[13.5px] font-bold text-[#0F172A] shadow-[0_4px_14px_-4px_rgba(180,83,9,0.24)] transition-colors hover:bg-white"
          >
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
              {links.map((l) => {
                const isActive = activeTab === l.id;
                const cls = `flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-2.5 text-left text-[14.5px] transition-colors ${
                  isActive
                    ? 'border border-[#F59E0B]/30 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                    : 'border border-transparent font-semibold text-[#0F172A] hover:bg-white'
                }`;
                return l.href ? (
                  <a
                    key={l.id}
                    href={l.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={cls}
                  >
                    <span>{l.label}</span>
                    <span className={isActive ? 'text-[#991B1B]' : 'text-amber-600'}>→</span>
                  </a>
                ) : (
                  <button
                    key={l.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => go(l)}
                    className={cls}
                  >
                    <span>{l.label}</span>
                    <span className={isActive ? 'text-[#991B1B]' : 'text-amber-600'}>→</span>
                  </button>
                );
              })}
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
                aria-current={loginActive ? 'page' : undefined}
                className={`block w-full rounded-2xl px-4 py-2.5 text-center text-[14px] font-bold ring-1 ${
                  loginActive
                    ? 'bg-[#F59E0B]/[0.16] text-[#991B1B] ring-[#F59E0B]/55'
                    : 'bg-white text-[#059669] ring-[#F3D299]'
                }`}
              >
                {loginActive ? `${loginLabel} ✓` : `${loginLabel} →`}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
