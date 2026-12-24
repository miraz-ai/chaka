import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Spoked cycle-rickshaw wheel rotating purely on GPU transform. */
function Wheel({ cx, cy, r, duration = 3.2, tone = '#1E293B', far = false }) {
  const reduce = useReducedMotion();
  const spokes = 18;
  return (
    <g transform={`translate(${cx} ${cy})`} opacity={far ? 0.58 : 1}>
      <circle r={r} fill="none" stroke={tone} strokeWidth={far ? 6.5 : 8.5} />
      <circle r={r - 6.5} fill="none" stroke="#E2E8F0" strokeWidth="2.2" />
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        animate={reduce ? undefined : { rotate: -360 }}
        transition={{ duration, ease: 'linear', repeat: Infinity }}
      >
        <circle r={r - 7} fill="none" stroke="transparent" />
        {Array.from({ length: spokes }).map((_, i) => {
          const a = (i * (360 / spokes) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={0}
              y1={0}
              x2={Math.cos(a) * (r - 8)}
              y2={Math.sin(a) * (r - 8)}
              stroke="#94A3B8"
              strokeWidth="1.25"
            />
          );
        })}
        {!far && (
          <>
            <circle
              r={r * 0.42}
              fill="none"
              stroke="#DC2626"
              strokeWidth="2"
              strokeDasharray="4 5"
            />
            <circle cx={0} cy={-(r - 14)} r="2.6" fill="#F59E0B" />
          </>
        )}
      </motion.g>
      <circle r="7.5" fill="#FFFFFF" stroke={tone} strokeWidth="2.8" />
      <circle r="3" fill="#DC2626" />
    </g>
  );
}

/**
 * Hand-crafted Dhaka painted cycle-rickshaw matching the Figma artwork:
 * peacock-blue & crimson arch canopy, marigold scalloped fringe, painted side
 * folk curtain, and tamper-proof ZONE-A / DNCC-12408 rear QR plate.
 */
export default function RickshawIllustration({ className = '' }) {
  const uid = useId().replace(/:/g, '');
  const hoodClip = `hood-${uid}`;
  const panelClip = `panel-${uid}`;

  const hoodPath =
    'M286 226 C284 120 346 60 444 68 L476 76 C490 140 482 204 460 236 Z';

  return (
    <svg
      viewBox="0 0 560 436"
      className={className}
      role="img"
      aria-label="ঐতিহ্যবাহী ঢাকাই রিকশা ও ডিজিটাল QR প্লেট"
    >
      <defs>
        <clipPath id={hoodClip}>
          <path d={hoodPath} />
        </clipPath>
        <clipPath id={panelClip}>
          <rect x="302" y="252" width="138" height="58" rx="8" />
        </clipPath>
        <linearGradient id={`canopy-${uid}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#1E5B94" />
          <stop offset="0.55" stopColor="#15467A" />
          <stop offset="1" stopColor="#0E345E" />
        </linearGradient>
        <linearGradient id={`seat-${uid}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#DC2626" />
          <stop offset="1" stopColor="#991B1B" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="276" cy="418" rx="228" ry="11" fill="#0F172A" opacity="0.09" />

      {/* Far rear wheel */}
      <Wheel cx={424} cy={340} r={64} far duration={3.5} />

      {/* Cycle frame & chassis */}
      <g
        stroke="#1E293B"
        strokeWidth="5.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M98 358 L128 248" />
        <path d="M130 258 L202 350 L386 342" />
        <path d="M130 258 L198 246" />
        <path d="M198 244 L202 350" />
        <path d="M202 334 L448 328" strokeWidth="4.8" />
        <path d="M248 310 L220 338" strokeWidth="4" />
      </g>

      {/* Chainring + chain */}
      <ellipse
        cx="270"
        cy="348"
        rx="68"
        ry="10"
        fill="none"
        stroke="#64748B"
        strokeWidth="1.8"
        strokeDasharray="3 3"
      />
      <circle cx="202" cy="350" r="13" fill="#FFFDF8" stroke="#1E293B" strokeWidth="3.8" />
      <path d="M202 350 L215 368" stroke="#1E293B" strokeWidth="3.8" strokeLinecap="round" />
      <rect x="208" y="366" width="16" height="5" rx="2" fill="#F59E0B" />

      {/* Handlebar + brass bell */}
      <path
        d="M110 232 C120 222 138 224 148 233"
        stroke="#1E293B"
        strokeWidth="5.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="148" cy="233" r="4" fill="#DC2626" />
      <circle cx="118" cy="242" r="5.5" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />

      {/* Driver saddle */}
      <path d="M178 234 C188 224 212 226 220 236 L184 240 Z" fill="#0F172A" />

      {/* Footboard with brass trim */}
      <path d="M242 298 L302 298 L302 312 L236 312 Z" fill="#334155" />
      <path d="M242 298 L302 298" stroke="#F59E0B" strokeWidth="2.4" />

      {/* Painted carriage body */}
      <path
        d="M292 244 L456 244 L448 322 L298 322 Z"
        fill="#0F3D3E"
        stroke="#D4A017"
        strokeWidth="3"
      />
      <rect x="302" y="252" width="138" height="58" rx="8" fill="#FFF7E6" />
      <g clipPath={`url(#${panelClip})`}>
        <rect x="302" y="252" width="138" height="10" fill="#059669" />
        <path
          d="M298 298 C326 270 348 308 378 284 S420 268 444 292"
          stroke="#059669"
          strokeWidth="2.8"
          fill="none"
        />
        {[
          [320, 280],
          [424, 280],
        ].map(([x, y], idx) => (
          <g key={idx} transform={`translate(${x} ${y})`}>
            {Array.from({ length: 7 }).map((_, k) => {
              const a = (k * (360 / 7) * Math.PI) / 180;
              return (
                <circle
                  key={k}
                  cx={Math.cos(a) * 5.5}
                  cy={Math.sin(a) * 5.5}
                  r="3"
                  fill="#E11D48"
                />
              );
            })}
            <circle r="3.2" fill="#F59E0B" />
          </g>
        ))}
      </g>

      {/* Official Rear Tamper-Proof QR Plate (ZONE-A / DNCC-12408) */}
      <g transform="translate(337 260)">
        <rect
          width="68"
          height="44"
          rx="5.5"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.8"
        />
        <rect x="4.5" y="5" width="18" height="18" rx="1.5" fill="#0F172A" />
        <rect x="7.5" y="8" width="12" height="12" fill="#FFFFFF" />
        <rect x="10.2" y="10.7" width="6.6" height="6.6" fill="#0F172A" />
        <rect x="4.5" y="26" width="4.5" height="4.5" fill="#0F172A" />
        <rect x="11.5" y="27.5" width="5.5" height="3" fill="#0F172A" />
        <rect x="18.5" y="25.5" width="4" height="5" fill="#0F172A" />
        <rect x="26" y="5" width="37" height="10" rx="3" fill="#ECFDF5" />
        <text
          x="44.5"
          y="12.2"
          textAnchor="middle"
          fontSize="6.8"
          fontWeight="800"
          fill="#059669"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          ZONE-A
        </text>
        <text
          x="27"
          y="23"
          fontSize="6"
          fontWeight="700"
          fill="#475569"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          NID • QR ✓
        </text>
        <text
          x="5.5"
          y="39.5"
          fontSize="8"
          fontWeight="800"
          fill="#0F172A"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          DNCC-12408
        </text>
      </g>

      {/* Upholstered passenger seat */}
      <rect x="290" y="220" width="160" height="24" rx="10" fill={`url(#seat-${uid})`} />
      <path d="M302 227 L440 227" stroke="#FDE68A" strokeWidth="1.6" strokeDasharray="3 4" />

      {/* Artisanal Peacock-Blue & Folk-Art Hood */}
      <path d={hoodPath} fill={`url(#canopy-${uid})`} />
      <g clipPath={`url(#${hoodClip})`}>
        {/* Warm crimson & emerald folk bands */}
        <path
          d="M276 116 C340 76 420 68 498 88 L498 110 C420 92 340 98 276 138 Z"
          fill="#DC2626"
        />
        <path
          d="M276 160 C340 124 420 116 498 136 L498 154 C420 136 340 142 276 178 Z"
          fill="#059669"
        />
        <path
          d="M276 196 C340 166 420 158 498 176 L498 190 C420 174 340 180 276 208 Z"
          fill="#F59E0B"
        />
        {/* Hand-painted blossoms across canopy */}
        {[
          [348, 152],
          [396, 134],
          [444, 154],
          [374, 188],
          [428, 106],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {Array.from({ length: 6 }).map((_, k) => {
              const a = (k * 60 * Math.PI) / 180;
              return (
                <circle
                  key={k}
                  cx={Math.cos(a) * 5.5}
                  cy={Math.sin(a) * 5.5}
                  r="3.1"
                  fill="#FFF7ED"
                />
              );
            })}
            <circle r="3.2" fill="#F59E0B" />
          </g>
        ))}
        {/* Bamboo / brass canopy ribs */}
        <path
          d="M326 226 C326 146 370 98 442 86"
          stroke="#FDE68A"
          strokeWidth="1.8"
          fill="none"
          opacity="0.7"
        />
        <path
          d="M370 230 C370 162 406 118 466 106"
          stroke="#FDE68A"
          strokeWidth="1.8"
          fill="none"
          opacity="0.7"
        />
      </g>
      <path d={hoodPath} fill="none" stroke="#D4A017" strokeWidth="3.2" />

      {/* Golden scalloped tassel fringe along hood arch */}
      <path
        d="M286 222 C284 120 346 62 444 70"
        fill="none"
        stroke="#F5C542"
        strokeWidth="8.5"
        strokeDasharray="2.5 4.2"
        transform="translate(-3 5)"
      />
      <path d="M460 236 L448 322" stroke="#1E293B" strokeWidth="4" />

      {/* Rear mudguard with heritage stripe */}
      <path
        d="M316 334 A72 72 0 0 1 454 316"
        stroke="#D4A017"
        strokeWidth="6.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M322 334 A68 68 0 0 1 448 318"
        stroke="#DC2626"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Front + near rear wheels */}
      <Wheel cx={98} cy={358} r={52} duration={2.5} />
      <Wheel cx={386} cy={342} r={68} duration={3.2} />
      <path
        d="M54 334 A52 52 0 0 1 134 316"
        stroke="#DC2626"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
