import { useEffect, useId, useRef } from 'react';
import {
  motion,
  animate,
  useInView,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from 'framer-motion';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (v) => String(v).replace(/[0-9]/g, (d) => BN_DIGITS[d]);

/** Chaka wheel emblem — crimson rim, marigold spokes, white hub. */
export function ChakaWheel({ size = 40, spin = false, className = '' }) {
  const reduce = useReducedMotion();
  const shouldSpin = spin && !reduce;
  const Comp = shouldSpin ? motion.svg : 'svg';
  const spinProps = shouldSpin
    ? {
        animate: { rotate: 360 },
        transition: { duration: 22, ease: 'linear', repeat: Infinity },
      }
    : {};
  return (
    <Comp
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      {...spinProps}
    >
      <circle cx="32" cy="32" r="29.5" fill="#DC2626" stroke="#D4A017" strokeWidth="3" />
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
    </Comp>
  );
}

/** One lotus / shapla bloom used by the folk motif. */
function Lotus({ x, y, s = 1, petal = '#E8A0A8', core = '#F59E0B' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C-6 -6 -6 -14 0 -20 C6 -14 6 -6 0 0Z" fill={petal} />
      <path d="M0 0 C-10 -3 -15 -10 -15 -16 C-8 -14 -3 -8 0 0Z" fill={petal} opacity="0.85" />
      <path d="M0 0 C10 -3 15 -10 15 -16 C8 -14 3 -8 0 0Z" fill={petal} opacity="0.85" />
      <path
        d="M-14 1 C-8 4 8 4 14 1"
        stroke="#7FB59A"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="0" cy="-6" r="2.2" fill={core} />
    </g>
  );
}

/** Tiny marigold flourish — a ring of dots around a gold core. */
function Marigold({ x, y, r = 4 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * 45 * Math.PI) / 180;
        return (
          <circle
            key={i}
            cx={Math.cos(a) * r}
            cy={Math.sin(a) * r}
            r={r * 0.42}
            fill="#F5B94A"
          />
        );
      })}
      <circle r={r * 0.55} fill="#E58A0C" />
    </g>
  );
}

/**
 * Faded Dhaka rickshaw-art watermark: pastel vines, muted lotus blooms and
 * marigold flourishes. Pure decoration — always sits behind a readable scrim.
 */
export function FolkMotif({ className = '', opacity = 0.34 }) {
  const tile = 240;
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      viewBox="0 0 960 64"
      preserveAspectRatio="xMidYMid slice"
      style={{ opacity }}
    >
      {Array.from({ length: 4 }).map((_, t) => (
        <g key={t} transform={`translate(${t * tile} 0)`}>
          <path
            d="M0 40 C30 16 60 56 90 34 S150 14 180 38 S220 50 240 34"
            stroke="#8CC5A6"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M44 30 C50 20 60 20 64 26 C56 28 50 30 44 30Z" fill="#9FD1B4" />
          <path d="M128 26 C134 34 144 36 150 32 C144 26 136 24 128 26Z" fill="#9FD1B4" />
          <path d="M200 42 C206 32 216 32 220 38 C212 40 206 42 200 42Z" fill="#9FD1B4" />
          <Lotus x={92} y={40} s={0.95} />
          <Lotus x={206} y={36} s={0.72} petal="#F2B8A0" />
          <Marigold x={24} y={22} r={3.6} />
          <Marigold x={160} y={50} r={3} />
          <circle cx="114" cy="18" r="1.6" fill="#E58A0C" />
          <circle cx="232" cy="16" r="1.4" fill="#C8475A" opacity="0.7" />
        </g>
      ))}
    </svg>
  );
}

/** Subtle corner rickshaw-art vine flourish for heritage cards (never under text). */
export function FolkCornerAccent({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 68 68"
      className={`pointer-events-none h-16 w-16 ${className}`}
    >
      <path
        d="M66 4 C44 8 30 22 26 42"
        stroke="#F59E0B"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M46 9 C49 17 56 20 63 18" stroke="#059669" strokeWidth="1.8" fill="none" />
      <circle cx="26" cy="44" r="3.6" fill="#E11D48" opacity="0.65" />
      <circle cx="26" cy="44" r="1.5" fill="#F59E0B" />
      <circle cx="56" cy="28" r="2" fill="#F59E0B" opacity="0.75" />
    </svg>
  );
}

/** Ornate golden traditional border strip (stars + diamonds + dots). */
export function GoldBorder({ className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg aria-hidden="true" className={`block h-6 w-full ${className}`} preserveAspectRatio="none">
      <defs>
        <pattern id={`gb-${id}`} width="44" height="24" patternUnits="userSpaceOnUse">
          <line x1="0" y1="12" x2="44" y2="12" stroke="#D4A017" strokeOpacity="0.45" strokeWidth="1" />
          <path
            d="M22 3 L24.2 9.8 L31 12 L24.2 14.2 L22 21 L19.8 14.2 L13 12 L19.8 9.8Z"
            fill="#F5C542"
          />
          <circle cx="22" cy="12" r="1.6" fill="#0F172A" />
          <path d="M3 12 L6 9 L9 12 L6 15Z" fill="#D4A017" />
          <circle cx="37" cy="7" r="1" fill="#FDE68A" />
          <circle cx="37" cy="17" r="1" fill="#FDE68A" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#gb-${id})`} />
    </svg>
  );
}

/** Red–gold–green equalizer bars (navbar voice/QR pill, matching reference image). */
export function Waveform({ playing = true, className = '' }) {
  const reduce = useReducedMotion();
  const bars = [
    { c: '#F59E0B', h: [0.4, 0.85, 0.45] },
    { c: '#DC2626', h: [0.95, 0.38, 1] },
    { c: '#F59E0B', h: [0.55, 1, 0.4] },
    { c: '#059669', h: [0.9, 0.42, 0.85] },
    { c: '#F59E0B', h: [0.38, 0.8, 0.5] },
  ];
  return (
    <span className={`inline-flex h-4 items-center gap-[2.5px] ${className}`} aria-hidden="true">
      {bars.map((b, i) => (
        <motion.span
          key={i}
          className="block h-full w-[2.8px] origin-center rounded-full"
          style={{ backgroundColor: b.c }}
          initial={{ scaleY: 0.45 }}
          animate={playing && !reduce ? { scaleY: b.h } : { scaleY: 0.55 }}
          transition={{
            duration: 0.85 + i * 0.08,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        />
      ))}
    </span>
  );
}

/** Soft GPU radar pulse for live indicators. */
export function LivePulse({ color = '#059669', size = 8 }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {!reduce && (
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ backgroundColor: color }}
          animate={{ scale: [1, 2.5], opacity: [0.55, 0] }}
          transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <span
        className="relative inline-flex h-full w-full rounded-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

/** Animated number counter rendered in Bangla digits (respects prefers-reduced-motion). */
export function Counter({ to, decimals = 0, suffix = '', duration = 1.6, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 'some' });
  const mv = useMotionValue(reduce ? to : 0);
  const text = useTransform(mv, (v) => `${toBn(v.toFixed(decimals))}${suffix}`);

  useEffect(() => {
    if (!inView) return undefined;
    if (reduce) {
      mv.set(to);
      return undefined;
    }
    const controls = animate(mv, to, { duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, mv, to, duration, reduce]);

  return (
    <motion.span ref={ref} className={`tabular-nums ${className}`}>
      {text}
    </motion.span>
  );
}

/** Staggered GPU-only scroll-reveal wrapper. */
export function Reveal({ children, delay = 0, y = 22, className = '', as = 'div' }) {
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Comp>
  );
}

/** Section eyebrow + title + subtitle. */
export function SectionHeading({ eyebrow, title, subtitle, light = false }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow && (
        <Reveal>
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[12.5px] font-semibold ${
              light
                ? 'bg-white/10 text-amber-300 ring-1 ring-amber-300/30'
                : 'bg-[#FAF5EB] text-amber-800 ring-1 ring-[#F3D299]'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
            {eyebrow}
          </span>
        </Reveal>
      )}
      <Reveal delay={0.05}>
        <h2
          className={`mt-4 text-[28px] font-bold leading-tight sm:text-[38px] ${
            light ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          {title}
        </h2>
      </Reveal>
      {subtitle && (
        <Reveal delay={0.1}>
          <p
            className={`mt-3 text-[15px] leading-relaxed ${
              light ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {subtitle}
          </p>
        </Reveal>
      )}
    </div>
  );
}

const QR_DATA_MODULES = [
  [8, 0], [10, 0], [12, 0],
  [9, 1], [11, 1],
  [8, 2], [10, 2], [11, 2], [12, 2],
  [9, 3], [12, 3],
  [8, 4], [10, 4], [11, 4],
  [9, 5], [12, 5],
  [8, 6], [10, 6], [12, 6],
  [8, 7], [11, 7],
  [0, 8], [2, 8], [3, 8], [5, 8], [6, 8], [8, 8], [10, 8], [13, 8], [15, 8], [17, 8], [19, 8], [20, 8],
  [1, 9], [4, 9], [7, 9], [9, 9], [11, 9], [12, 9], [14, 9], [16, 9], [18, 9],
  [0, 10], [2, 10], [5, 10], [6, 10], [8, 10], [10, 10], [13, 10], [15, 10], [17, 10], [20, 10],
  [1, 11], [3, 11], [4, 11], [9, 11], [11, 11], [14, 11], [16, 11], [18, 11], [19, 11],
  [0, 12], [2, 12], [6, 12], [8, 12], [10, 12], [12, 12], [15, 12], [17, 12], [20, 12],
  [9, 13], [11, 13], [13, 13], [16, 13], [18, 13],
  [8, 14], [10, 14], [12, 14], [14, 14], [15, 14], [17, 14], [19, 14],
  [9, 15], [11, 15], [14, 15], [18, 15], [20, 15],
  [8, 16], [10, 16], [12, 16], [14, 16], [16, 16], [18, 16],
  [9, 17], [13, 17], [14, 17], [18, 17], [19, 17],
  [8, 18], [11, 18], [12, 18], [14, 18], [15, 18], [16, 18], [17, 18], [18, 18], [20, 18],
  [9, 19], [10, 19], [13, 19], [19, 19],
  [8, 20], [11, 20], [12, 20], [15, 20], [17, 20], [18, 20], [20, 20],
];

/**
 * Realistic 21×21 QR code SVG with authentic 3-corner finder patterns
 * and crisp data modules (no dot-grid game-board mockup).
 */
export function RealisticQrSvg({ size = 76, fg = '#0F172A', accent = '#059669', className = '' }) {
  const finder = (x, y, highlight = false) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      <rect
        x="0.5"
        y="0.5"
        width="6"
        height="6"
        rx="0.9"
        fill="none"
        stroke={highlight ? accent : fg}
        strokeWidth="1"
      />
      <rect
        x="2"
        y="2"
        width="3"
        height="3"
        rx="0.45"
        fill={highlight ? accent : fg}
      />
    </g>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="-1 -1 23 23"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {finder(0, 0, true)}
      {finder(14, 0, false)}
      {finder(0, 14, false)}
      {QR_DATA_MODULES.map(([x, y], idx) => (
        <rect
          key={idx}
          x={x + 0.08}
          y={y + 0.08}
          width="0.84"
          height="0.84"
          rx="0.18"
          fill={fg}
        />
      ))}
    </svg>
  );
}

/**
 * Realistic Dhaka vector street map (Dhanmondi 27 → Asadgate / Mohammadpur)
 * with city blocks, lake/park patches, curved arterial roads, teardrop pins,
 * and a live GPU-animated GPS rickshaw puck that scales accurately with the SVG.
 */
export function DhakaGpsMap({ rightPill = '৳৩০ ফিক্সড', rightPillTone = 'amber', className = '' }) {
  const reduce = useReducedMotion();

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#DCE8DF] bg-[#F4F2E8] ${className}`}
    >
      <svg
        viewBox="0 0 264 124"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Warm city blocks */}
        <rect width="264" height="124" fill="#F5F2E7" />
        <rect x="8" y="10" width="58" height="34" rx="5" fill="#EBE6D5" />
        <rect x="78" y="8" width="66" height="28" rx="5" fill="#EDE9DA" />
        <rect x="160" y="44" width="52" height="34" rx="5" fill="#EBE6D5" />
        <rect x="92" y="76" width="68" height="36" rx="5" fill="#EDE9DA" />
        <rect x="218" y="50" width="38" height="58" rx="5" fill="#EBE6D5" />

        {/* Dhanmondi Lake & Lalmatia park patches */}
        <path
          d="M6 62 C26 56 46 62 56 78 C64 92 52 114 28 116 C12 116 4 102 6 62 Z"
          fill="#CDE6EE"
        />
        <path
          d="M154 8 C176 6 202 10 208 26 C202 36 172 36 154 28 Z"
          fill="#D3EBD7"
        />
        <rect x="72" y="44" width="44" height="22" rx="6" fill="#D7EEDB" />

        {/* Feeder alleys */}
        <g stroke="#FFFFFF" strokeWidth="3.2" fill="none" strokeLinecap="round">
          <path d="M72 0 V124" />
          <path d="M150 0 V124" />
          <path d="M0 46 H264" />
          <path d="M118 46 L136 124" />
        </g>

        {/* Curved main roads (Road 27 & Mirpur Road) — outer casing + inner surface */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M0 98 C54 96 86 84 126 62 S194 28 264 22"
            stroke="#D6CEB8"
            strokeWidth="10.5"
          />
          <path
            d="M214 0 C218 38 228 76 240 124"
            stroke="#D6CEB8"
            strokeWidth="11"
          />
          <path
            d="M0 98 C54 96 86 84 126 62 S194 28 264 22"
            stroke="#FFFFFF"
            strokeWidth="7.5"
          />
          <path
            d="M214 0 C218 38 228 76 240 124"
            stroke="#FEF9E7"
            strokeWidth="8"
          />
        </g>

        {/* Tiny street & area micro-labels */}
        <text
          x="80"
          y="57"
          fill="#5B7A67"
          fontSize="6.5"
          fontWeight="700"
          fontFamily="Hind Siliguri, sans-serif"
        >
          লালমাটিয়া পার্ক
        </text>
        <text
          x="14"
          y="88"
          fill="#4A7A8C"
          fontSize="6.3"
          fontWeight="700"
          fontFamily="Hind Siliguri, sans-serif"
        >
          ধানমন্ডি লেক
        </text>
        <text
          x="104"
          y="96"
          fill="#8C826B"
          fontSize="6.5"
          fontWeight="700"
          fontFamily="Hind Siliguri, sans-serif"
        >
          রোড ২৭
        </text>
        <text
          x="166"
          y="63"
          fill="#8C826B"
          fontSize="6.3"
          fontWeight="700"
          fontFamily="Hind Siliguri, sans-serif"
        >
          মিরপুর রোড
        </text>

        {/* Glowing Emerald GPS Route Polyline (Dhanmondi 27 -> Asadgate) */}
        <path
          d="M36 96 C74 92 98 80 130 60 S188 30 222 26"
          fill="none"
          stroke="#10B981"
          strokeOpacity="0.28"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <path
          d="M36 96 C74 92 98 80 130 60 S188 30 222 26"
          fill="none"
          stroke="#059669"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M36 96 C74 92 98 80 130 60 S188 30 222 26"
          fill="none"
          stroke="#A7F3D0"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeDasharray="3 5"
        />

        {/* Start GPS Pin (Dhanmondi 27) */}
        <g transform="translate(36 96)">
          <circle r="5.5" fill="#059669" opacity="0.2" />
          <circle r="3.6" fill="#FFFFFF" stroke="#059669" strokeWidth="2.2" />
        </g>

        {/* Destination Teardrop GPS Pin (Asadgate) */}
        <g transform="translate(222 26)">
          <ellipse cx="0" cy="1.5" rx="4.5" ry="2" fill="#0F172A" opacity="0.18" />
          <path
            d="M0 0 C-4.5 -5 -7 -8.5 -7 -12.2 A7 7 0 1 1 7 -12.2 C7 -8.5 4.5 -5 0 0 Z"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="1.3"
          />
          <circle cx="0" cy="-12.2" r="2.5" fill="#FFFFFF" />
        </g>

        {/* Live Animated GPS Rickshaw Puck gliding along the curved route */}
        <g transform="translate(36 96)">
          <motion.g
            animate={
              reduce
                ? { x: 94, y: -36 }
                : {
                    x: [0, 52, 94, 144, 186],
                    y: [0, -10, -36, -59, -70],
                  }
            }
            transition={{
              duration: 5.2,
              repeat: Infinity,
              repeatType: 'mirror',
              ease: 'easeInOut',
            }}
          >
            {!reduce && (
              <motion.circle
                r="6"
                fill="#059669"
                animate={{ scale: [1, 2.3], opacity: [0.45, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <circle r="5.2" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />
            <circle r="1.8" fill="#ECFDF5" />
          </motion.g>
        </g>
      </svg>

      {/* Top HUD Pills */}
      <div className="relative z-10 flex items-center justify-between gap-1.5 p-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0F172A] shadow-2xs ring-1 ring-emerald-900/10 backdrop-blur-xs">
          <LivePulse size={5.5} /> লাইভ GPS • ETA ৪ মিনিট
        </span>
        {rightPill && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold shadow-2xs ring-1 ${
              rightPillTone === 'emerald'
                ? 'bg-[#DCFCE7] text-emerald-900 ring-emerald-300/80'
                : 'bg-[#FFFBEB] text-amber-900 ring-[#F3D299]'
            }`}
          >
            {rightPill}
          </span>
        )}
      </div>

      {/* Bottom Start/End Place Labels */}
      <div className="pointer-events-none absolute inset-x-2.5 bottom-2 z-10 flex items-center justify-between text-[10px] font-bold">
        <span className="rounded-md bg-white/92 px-2 py-0.5 text-emerald-900 shadow-2xs ring-1 ring-slate-900/5">
          ধানমন্ডি ২৭
        </span>
        <span className="rounded-md bg-white/92 px-2 py-0.5 text-rose-700 shadow-2xs ring-1 ring-rose-200/70">
          আসাদগেট
        </span>
      </div>
    </div>
  );
}
