import { useId } from 'react';
import { motion } from 'framer-motion';
import { House, Navigation, QrCode, Siren, User } from 'lucide-react';
import { haptic, toBn } from './passengerData';

/** Global Passenger V4 Animations & Styles (Exact Driver + V4 HTML parity) */
export function PassengerStyles() {
  return (
    <style>{`
      .font-bn { font-family: 'Hind Siliguri', sans-serif; }
      .font-en { font-family: 'Plus Jakarta Sans', 'Hind Siliguri', sans-serif; }
      .no-scrollbar::-webkit-scrollbar { display: none; }
      .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

      @keyframes waveBar {
        0%, 100% { transform: scaleY(0.32); }
        50% { transform: scaleY(1); }
      }
      .anim-w1 { animation: waveBar 0.7s ease-in-out infinite 0s; }
      .anim-w2 { animation: waveBar 0.7s ease-in-out infinite 0.12s; }
      .anim-w3 { animation: waveBar 0.7s ease-in-out infinite 0.24s; }
      .anim-w4 { animation: waveBar 0.7s ease-in-out infinite 0.36s; }
      .anim-w5 { animation: waveBar 0.7s ease-in-out infinite 0.48s; }

      @keyframes logoWheelIn {
        from { transform: rotate(-360deg) scale(0.88); opacity: 0.4; }
        to { transform: rotate(0deg) scale(1); opacity: 1; }
      }
      @keyframes logoWordReveal {
        from { opacity: 0; max-width: 0; transform: translateX(-12px); }
        to { opacity: 1; max-width: 140px; transform: translateX(0); }
      }
      .anim-logo-wheel { animation: logoWheelIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .anim-logo-word {
        display: inline-block;
        overflow: hidden;
        white-space: nowrap;
        animation: logoWordReveal 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both;
      }

      /* Exact V4 HTML Animated Success Screen Keyframes */
      @keyframes pulseOuter {
        0%, 100% { transform: scale(0.92); opacity: 0.75; }
        50% { transform: scale(1.08); opacity: 0.25; }
      }
      @keyframes pulseInner {
        0%, 100% { transform: scale(0.95); opacity: 0.85; }
        50% { transform: scale(1.05); opacity: 0.45; }
      }
      @keyframes badgePop {
        0% { transform: scale(0.65); opacity: 0.4; }
        65% { transform: scale(1.08); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes checkDraw {
        0% { stroke-dashoffset: 28; }
        100% { stroke-dashoffset: 0; }
      }
      @keyframes sparkleFloat {
        0%, 100% { transform: translateY(0px) scale(1); opacity: 0.95; }
        50% { transform: translateY(-4px) scale(1.25); opacity: 1; }
      }
      @keyframes cardRise {
        0% { transform: translateY(10px); opacity: 0.85; }
        100% { transform: translateY(0px); opacity: 1; }
      }
      @keyframes qrScanLaser {
        0%, 100% { transform: translateY(8px); opacity: 0.88; }
        50% { transform: translateY(144px); opacity: 1; }
      }
      @keyframes liveDot {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.45; transform: scale(0.85); }
      }

      .anim-pulse-outer { animation: pulseOuter 2.4s ease-in-out infinite; }
      .anim-pulse-inner { animation: pulseInner 2.4s ease-in-out infinite 0.3s; }
      .anim-badge-pop { animation: badgePop 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      .anim-check-path { stroke-dasharray: 28; stroke-dashoffset: 0; animation: checkDraw 0.6s ease-out 0.2s backwards; }
      .anim-sparkle-1 { animation: sparkleFloat 2.1s ease-in-out infinite; }
      .anim-sparkle-2 { animation: sparkleFloat 2.3s ease-in-out infinite 0.35s; }
      .anim-sparkle-3 { animation: sparkleFloat 2.0s ease-in-out infinite 0.6s; }
      .anim-sparkle-4 { animation: sparkleFloat 2.4s ease-in-out infinite 0.2s; }
      .anim-card-rise { animation: cardRise 0.55s ease-out 0.15s forwards; }
      .anim-qr-laser { animation: qrScanLaser 2.4s ease-in-out infinite; }
      .anim-live-dot { animation: liveDot 1.5s ease-in-out infinite; }

      @media (prefers-reduced-motion: reduce) {
        .anim-logo-wheel,
        .anim-logo-word,
        .anim-pulse-outer,
        .anim-pulse-inner,
        .anim-badge-pop,
        .anim-check-path,
        .anim-sparkle-1,
        .anim-sparkle-2,
        .anim-sparkle-3,
        .anim-sparkle-4,
        .anim-card-rise,
        .anim-qr-laser,
        .anim-live-dot {
          animation: none !important;
          opacity: 1 !important;
          max-width: none !important;
          transform: none !important;
        }
      }
    `}</style>
  );
}

/** Exact CHAKA Wheel Logo from Driver App (`src/App.jsx`) */
export function ChakaLogo({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-label="চাকা লোগো"
    >
      <circle cx="32" cy="32" r="29.5" fill="#D32F2F" stroke="#D4A017" strokeWidth="3" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return (
          <circle
            key={i}
            cx={32 + Math.cos(a) * 24.5}
            cy={32 + Math.sin(a) * 24.5}
            r="1.55"
            fill="#FDE047"
          />
        );
      })}
      <circle cx="32" cy="32" r="19.5" fill="#FFFFFF" stroke="#D4A017" strokeWidth="2.5" />
      <g stroke="#D4A017" strokeWidth="3.1" strokeLinecap="round">
        <line x1="32" y1="13" x2="32" y2="51" />
        <line x1="13" y1="32" x2="51" y2="32" />
        <line x1="18.56" y1="18.56" x2="45.44" y2="45.44" />
        <line x1="45.44" y1="18.56" x2="18.56" y2="45.44" />
      </g>
      <circle cx="32" cy="32" r="7.5" fill="#FFFFFF" stroke="#D4A017" strokeWidth="2.8" />
      <circle cx="32" cy="32" r="4.5" fill="#DC2626" />
    </svg>
  );
}

/** Animated 5-Bar Voice Pill from Driver App (`src/App.jsx`) */
export function VoicePill({ speaking, onClick, label = 'শুনুন' }) {
  return (
    <button
      type="button"
      onClick={() => {
        haptic(16);
        onClick?.();
      }}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FFFBEB] ring-1 ring-[#F59E0B]/45 shadow-2xs text-[#B45309] text-[11.5px] font-bold active:scale-[0.96] transition-transform cursor-pointer whitespace-nowrap shrink-0 ${
        speaking ? 'ring-2 ring-[#F59E0B]/60' : ''
      }`}
    >
      <span className="inline-flex items-center gap-[2px] h-3">
        <span className={`w-[2px] h-full rounded-full bg-[#F5A623] ${speaking ? 'anim-w1' : 'scale-y-50'}`} />
        <span className={`w-[2px] h-full rounded-full bg-[#E62E2D] ${speaking ? 'anim-w2' : 'scale-y-75'}`} />
        <span className={`w-[2px] h-full rounded-full bg-[#F5A623] ${speaking ? 'anim-w3' : 'scale-y-50'}`} />
        <span className={`w-[2px] h-full rounded-full bg-[#009E5C] ${speaking ? 'anim-w4' : 'scale-y-60'}`} />
        <span className={`w-[2px] h-full rounded-full bg-[#F5A623] ${speaking ? 'anim-w5' : 'scale-y-45'}`} />
      </span>
      <span>{label}</span>
    </button>
  );
}

/** Dhaka Rickshaw Lata-Pata Floral & Vine Corner Flourish from Driver App (`src/App.jsx`) */
export function RickshawCornerFlourish({ position = 'bottom-right', size = 34, opacity = 0.16 }) {
  const posCls =
    position === 'top-left'
      ? 'top-0.5 left-0.5 rotate-0'
      : position === 'top-right'
      ? 'top-0.5 right-0.5 rotate-90'
      : position === 'bottom-left'
      ? 'bottom-0.5 left-0.5 -rotate-90'
      : 'bottom-0.5 right-0.5 rotate-180';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      style={{ margin: 0, opacity }}
      className={`pointer-events-none select-none absolute z-0 ${posCls}`}
    >
      <path d="M4 11 C4 20, 5 27, 9 34" stroke="#009E5C" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M11 4 C20 4, 27 5, 34 9" stroke="#009E5C" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M4.5 19 C9 17.5, 10.5 21, 6 23.5 Z" fill="#009E5C" />
      <path d="M19 4.5 C17.5 9, 21 10.5, 23.5 6 Z" fill="#009E5C" />
      <path d="M9 34 C7 36, 9.5 38.5, 11.5 36 C12.5 34.5, 10.5 33, 9 34 Z" fill="#DC2626" />
      <path d="M34 9 C36 7, 38.5 9.5, 36 11.5 C34.5 12.5, 33 10.5, 34 9 Z" fill="#F59E0B" />
      <circle cx="7.5" cy="7.5" r="5.4" fill="#DC2626" />
      <circle cx="7.5" cy="7.5" r="3.6" fill="#F59E0B" />
      <circle cx="7.5" cy="7.5" r="1.6" fill="#FEF08A" />
    </svg>
  );
}

/** Exact Traditional Bangladeshi Rickshaw-Painting Backdrop from Driver App (`src/App.jsx`) */
export function RickshawNavBackdrop() {
  const rawId = useId();
  const patId = `rk-pnav-bg-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background:
            'linear-gradient(110deg, rgba(229,154,26,0.16) 0%, rgba(21,94,117,0.12) 40%, rgba(0,158,92,0.14) 72%, rgba(200,40,40,0.14) 100%)',
        }}
      />
      <svg className="w-full h-full opacity-[0.21]" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={patId} x="0" y="0" width="112" height="60" patternUnits="userSpaceOnUse">
            <path d="M0 44 C20 44, 28 20, 48 22 C68 24, 78 46, 112 44" fill="none" stroke="#009E5C" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M0 18 C24 16, 34 38, 56 38 C78 38, 90 16, 112 18" fill="none" stroke="#155E75" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.85" />
            <g transform="translate(26, 31)">
              <path d="M-10 5 C-6 1, -2 3, 0 7 C-4 8, -8 8, -10 5 Z" fill="#009E5C" />
              <path d="M10 5 C6 1, 2 3, 0 7 C4 8, 8 8, 10 5 Z" fill="#009E5C" />
              <path d="M0 -13 C4.5 -7, 4.5 1, 0 5 C-4.5 1, -4.5 -7, 0 -13 Z" fill="#C82828" />
              <path d="M-9 -8 C-3 -6, -1 0, -2 5 C-6 3, -9 -2, -9 -8 Z" fill="#C82828" fillOpacity="0.85" />
              <path d="M9 -8 C3 -6, 1 0, 2 5 C6 3, 9 -2, 9 -8 Z" fill="#C82828" fillOpacity="0.85" />
              <path d="M0 -8 C2.5 -4, 2.5 1, 0 4 C-2.5 1, -2.5 -4, 0 -8 Z" fill="#E59A1A" />
              <circle cx="0" cy="-1" r="1.6" fill="#FEF08A" />
            </g>
            <g transform="translate(82, 29)">
              <path
                d="M0 -12 C9 -12, 12 -2, 7 6 C4 10, -2 12, -6 9 C-10 6, -9 -2, -4 -6 C-1 -8, 1 -11, 0 -12 Z"
                fill="#155E75"
                fillOpacity="0.24"
                stroke="#155E75"
                strokeWidth="1.4"
              />
              <path
                d="M0 -7 C5 -7, 6.5 -1, 3.5 3.5 C1.5 6, -2 6.5, -3.5 4.5 C-5 2.5, -4 -2, -1.5 -4 Z"
                fill="#E59A1A"
                fillOpacity="0.8"
              />
              <circle cx="0" cy="0" r="1.8" fill="#C82828" />
            </g>
            <path d="M53 16 C56 12, 60 13, 58 17.5 C56 19, 53 18, 53 16 Z" fill="#009E5C" fillOpacity="0.85" />
            <path d="M56 44 C59 48, 63 47, 61 42.5 C59 41, 56 42, 56 44 Z" fill="#E59A1A" fillOpacity="0.85" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patId})`} />
      </svg>
      <RickshawCornerFlourish position="top-left" size={26} opacity={0.22} />
      <RickshawCornerFlourish position="bottom-right" size={26} opacity={0.22} />
    </div>
  );
}

/**
 * Exact Driver App `FloatingNavCard` (`src/App.jsx`) reused across EVERY `/passenger` screen.
 * Keeps the identical folk backdrop, golden border, ChakaLogo ring, radial cream scrim,
 * optional navigation chip (`← ফিরে যান`), `VoicePill` (`শুনুন`), and optional SOS quick button.
 */
export function FloatingNavCard({
  title,
  subtitle,
  subtitleEn = false,
  statusDot = '#009E5C',
  chipLabel,
  onChipClick,
  onLogoTap,
  speaking = false,
  onVoice,
  voiceLabel = 'শুনুন',
  onSos,
  floating = false,
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className={
        floating
          ? 'absolute top-2.5 left-3 right-3 z-20'
          : 'px-3 pt-[max(0.65rem,env(safe-area-inset-top))] pb-1.5 shrink-0 z-20'
      }
    >
      <div
        style={{ border: '1px solid rgba(245, 158, 11, 0.45)' }}
        className="relative rounded-2xl bg-[#FBF7F0]/90 backdrop-blur-md shadow-[0_10px_28px_-8px_rgba(15,33,55,0.14),0_2px_6px_rgba(15,33,55,0.04)] overflow-hidden"
      >
        <RickshawNavBackdrop />

        <div className="relative z-10 px-2.5 py-2 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={onLogoTap}
              aria-label="চাকা লোগো"
              className="shrink-0 rounded-full bg-white/95 p-0.5 shadow-xs ring-1 ring-[#F59E0B]/35 cursor-pointer select-none active:scale-95 transition-transform"
            >
              <ChakaLogo size={29} />
            </button>
            <div
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(251,247,240,0.9) 45%, rgba(251,247,240,0.72) 100%)',
              }}
              className="text-left min-w-0 flex-1 rounded-xl px-2 py-1 backdrop-blur-[2px] shadow-2xs"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                {statusDot && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: statusDot }}
                  />
                )}
                <h1 className="text-[12.5px] font-bold text-[#0F2137] leading-tight truncate">
                  {title}
                </h1>
                {chipLabel && onChipClick && (
                  <button
                    type="button"
                    onClick={() => {
                      haptic(12);
                      onChipClick();
                    }}
                    className="px-1.5 py-0.5 rounded-full bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]/30 text-[10.5px] font-bold shrink-0 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
                  >
                    {chipLabel}
                  </button>
                )}
              </div>
              {subtitle && (
                <p
                  className={`${
                    subtitleEn ? 'font-en text-[10px]' : 'text-[10.5px]'
                  } font-semibold text-[#334155] truncate mt-0.5`}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onVoice && (
              <div className="rounded-full bg-[#FBF7F0]/85 p-0.5 backdrop-blur-xs shrink-0">
                <VoicePill speaking={speaking} onClick={onVoice} label={voiceLabel} />
              </div>
            )}
            {onSos && (
              <button
                type="button"
                onClick={() => {
                  haptic(20);
                  onSos();
                }}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#E62E2D] text-white text-[11px] font-extrabold shadow-[0_6px_16px_rgba(230,46,45,0.28)] active:scale-95 transition-transform cursor-pointer shrink-0"
              >
                <Siren className="w-3.5 h-3.5" />
                <span className="font-en">SOS</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}

/**
 * Exact V4 HTML Animated Success View (`anim-pulse-outer`, `anim-badge-pop`,
 * `anim-check-path`, `anim-sparkle-1..4`, `anim-card-rise`) used for all 7 success states:
 * 1) PIN Reset, 2) Registration, 3) SOS Safe, 4) Payment Proof Receipt,
 * 5) Rating Saved -> Complaint, 6) Complaint #CHK-410, 7) Lost-Item #LST-208.
 */
export function AnimatedSuccessScreen({
  badgeText,
  title,
  description,
  accentColor = '#009E5C',
  summaryHeader,
  rows = [],
  noticeBanner,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  footerHint,
}) {
  return (
    <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-24 flex flex-col justify-between items-center text-center">
      <div className="w-full flex flex-col items-center pt-1">
        {/* 108px Animated Checkmark Badge with Pulse Rings & 4 Sparkles */}
        <div className="relative w-[104px] h-[104px] flex items-center justify-center mx-auto mb-2.5 shrink-0">
          <span
            className="anim-pulse-outer absolute inset-0 rounded-full"
            style={{ backgroundColor: `${accentColor}26` }}
          />
          <span
            className="anim-pulse-inner absolute inset-2.5 rounded-full"
            style={{ backgroundColor: `${accentColor}33` }}
          />
          <span className="anim-sparkle-1 w-2.5 h-2.5 rounded-full bg-[#F5A623] absolute top-1 left-2" />
          <span className="anim-sparkle-2 w-2 h-2 rounded-full bg-[#E62E2D] absolute top-2 right-1.5" />
          <span className="anim-sparkle-3 w-2.5 h-2.5 rounded-xs rotate-45 bg-[#009E5C] absolute bottom-2 left-1.5" />
          <span className="anim-sparkle-4 w-2 h-2 rounded-full bg-[#F5A623] absolute bottom-1.5 right-2.5" />
          <div
            className="anim-badge-pop relative z-10 w-[72px] h-[72px] rounded-full border-4 border-[#E6F7EE] flex items-center justify-center shadow-[0_12px_28px_rgba(0,158,92,0.28)]"
            style={{ backgroundColor: accentColor }}
          >
            <svg
              className="w-9 h-9 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path className="anim-check-path" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        {badgeText && (
          <span className="px-3 py-1 rounded-full bg-[#E6F7EE] text-[#00824B] text-[11.5px] font-bold mb-2">
            {badgeText}
          </span>
        )}

        <h2 className="text-[20px] font-bold text-[#0F2137] leading-snug">{title}</h2>
        {description && (
          <p className="text-[12.5px] text-[#475569] mt-1 leading-relaxed max-w-[330px]">
            {description}
          </p>
        )}
      </div>

      {/* Rising Summary Card */}
      <div className="anim-card-rise w-full my-3 rounded-2xl bg-white shadow-[0_6px_22px_-8px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.06] p-4 text-left space-y-2.5 text-[12.5px]">
        {summaryHeader}
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-2">
            <span className="text-[#64748B]">{row.label}</span>
            <strong
              className={`text-right ${
                row.tone === 'green'
                  ? 'text-[#00824B]'
                  : row.tone === 'red'
                  ? 'text-[#E62E2D]'
                  : row.tone === 'amber'
                  ? 'text-[#B45309]'
                  : 'text-[#0F2137]'
              } ${row.en ? 'font-en' : ''}`}
            >
              {row.value}
            </strong>
          </div>
        ))}
        {noticeBanner}
      </div>

      {/* Action Stack */}
      <div className="w-full space-y-2 pt-1">
        <button
          type="button"
          onClick={() => {
            haptic(18);
            onPrimary?.();
          }}
          className="w-full min-h-[48px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center gap-1.5 shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
        >
          <span>{primaryLabel}</span>
        </button>

        {secondaryLabel && onSecondary && (
          <button
            type="button"
            onClick={() => {
              haptic(14);
              onSecondary();
            }}
            className="w-full min-h-[44px] rounded-xl bg-white ring-1 ring-slate-200 text-[#0F2137] text-[13px] font-bold flex items-center justify-center gap-1.5 active:scale-[0.985] transition-transform cursor-pointer"
          >
            <span>{secondaryLabel}</span>
          </button>
        )}

        {footerHint && <p className="text-[11.5px] text-[#64748B] pt-0.5">{footerHint}</p>}
      </div>
    </div>
  );
}

/** Realistic Crisp Vector QR Code SVG for Scan & Guest Verify Views */
export function RealisticQrGraphic({ size = 136 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="#0F2137"
      aria-label="অফিসিয়াল চাকা QR কোড"
      className="mx-auto"
    >
      {/* 3 Corner Finder Patterns */}
      <rect x="4" y="4" width="18" height="18" rx="2.5" />
      <rect x="7.5" y="7.5" width="11" height="11" rx="1" fill="#FFFFFF" />
      <rect x="10" y="10" width="6" height="6" rx="0.8" />

      <rect x="42" y="4" width="18" height="18" rx="2.5" />
      <rect x="45.5" y="7.5" width="11" height="11" rx="1" fill="#FFFFFF" />
      <rect x="48" y="10" width="6" height="6" rx="0.8" />

      <rect x="4" y="42" width="18" height="18" rx="2.5" />
      <rect x="7.5" y="45.5" width="11" height="11" rx="1" fill="#FFFFFF" />
      <rect x="10" y="48" width="6" height="6" rx="0.8" />

      {/* Timing & Data Modules */}
      <rect x="26" y="5" width="4" height="4" />
      <rect x="33" y="5" width="5" height="4" />
      <rect x="26" y="12" width="5" height="5" />
      <rect x="34" y="14" width="4" height="6" />

      <rect x="5" y="26" width="5" height="4" />
      <rect x="13" y="26" width="6" height="5" />
      <rect x="6" y="34" width="4" height="5" />
      <rect x="14" y="34" width="5" height="4" />

      <rect x="24" y="24" width="6" height="6" fill="#009E5C" rx="1" />
      <rect x="33" y="24" width="5" height="4" />
      <rect x="24" y="33" width="4" height="6" />
      <rect x="31" y="31" width="7" height="5" />

      <rect x="42" y="26" width="6" height="4" />
      <rect x="51" y="26" width="8" height="4" />
      <rect x="43" y="33" width="5" height="6" />
      <rect x="52" y="33" width="7" height="5" />

      <rect x="26" y="43" width="5" height="5" />
      <rect x="34" y="42" width="5" height="7" />
      <rect x="25" y="52" width="7" height="7" />
      <rect x="35" y="53" width="4" height="6" />

      <rect x="43" y="43" width="6" height="6" />
      <rect x="52" y="43" width="7" height="4" />
      <rect x="44" y="52" width="5" height="7" />
      <rect x="52" y="50" width="7" height="9" />
    </svg>
  );
}

/**
 * Permanent 4-Tab Mobile Bottom Navigation (`হোম`, `স্ক্যান`, `ট্রিপস`, `প্রোফাইল`)
 * Styled with the Driver App's exact elevated spring indicator (`src/App.jsx`).
 */
export function PassengerBottomNav({
  activeTab,
  onSelectTab,
  liveRideActive = false,
  activeComplaintCount = 0,
}) {
  const tabs = [
    { id: 'home', label: 'হোম', icon: House, badge: 0 },
    { id: 'scan', label: 'স্ক্যান', icon: QrCode, badge: 0 },
    { id: 'trips', label: 'ট্রিপস', icon: Navigation, dot: liveRideActive },
    { id: 'profile', label: 'প্রোফাইল', icon: User, badge: activeComplaintCount },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 sm:max-w-[430px] sm:mx-auto w-full bg-white/95 backdrop-blur-md shadow-[0_-10px_28px_-10px_rgba(15,33,55,0.12)] ring-1 ring-slate-900/[0.05] pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-2.5 shrink-0 z-30">
      <div className="grid grid-cols-4 gap-1">
        {tabs.map((tab) => {
          const TIcon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              aria-current={active ? 'page' : undefined}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                haptic(14);
                onSelectTab(tab.id);
              }}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition-colors cursor-pointer ${
                active ? 'text-[#00824B] font-bold' : 'text-[#64748B] font-semibold'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="passenger-nav-active-pill"
                  transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                  className="absolute inset-x-1 inset-y-0.5 rounded-2xl bg-[#E6F7EE]/85 pointer-events-none"
                />
              )}
              {active && (
                <motion.span
                  layoutId="passenger-nav-active-bar"
                  transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-[#009E5C] pointer-events-none"
                />
              )}
              <motion.span
                animate={active ? { y: -1.5, scale: 1.07 } : { y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                className="relative z-10 inline-flex"
              >
                <TIcon className="w-[20px] h-[20px]" strokeWidth={active ? 2.4 : 2} />
              </motion.span>
              <span className="relative z-10 text-[12px] whitespace-nowrap">{tab.label}</span>
              {tab.dot && (
                <span className="anim-live-dot absolute top-1.5 right-4 z-20 w-2.5 h-2.5 rounded-full bg-[#009E5C] ring-2 ring-white" />
              )}
              {tab.badge > 0 && (
                <span className="absolute top-0.5 right-3 z-20 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E62E2D] text-white text-[11px] font-bold flex items-center justify-center shadow-2xs">
                  {toBn(tab.badge)}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
