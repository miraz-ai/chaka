import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  ChakaWheel,
  FolkCornerAccent,
  FolkMotif,
  RealisticQrSvg,
} from '../components/landing/primitives';
import {
  loadStoredAdminRoleId,
  saveStoredAdminRoleId,
} from '../components/admin/adminRbacData';

const EASE = [0.22, 1, 0.36, 1];

const ADMIN_ROLES = [
  {
    id: 'super_admin',
    label: 'সুপার অ্যাডমিন (DTCA / কেন্দ্রীয় কর্তৃপক্ষ)',
    shortLabel: 'সুপার অ্যাডমিন (DTCA)',
    deptTag: 'DTCA কেন্দ্রীয় কর্তৃপক্ষ • Tasmin Sanjida (DNCC + DSCC)',
    subtitle:
      'Tasmin Sanjida (DNCC + DSCC) — সমগ্র ঢাকা নেটওয়ার্কের কেন্দ্রীয় গভর্নেন্স পর্যবেক্ষণ (Read-Only) ও অপরিবর্তনীয় অডিট রিভিউ',
    idLabel: 'DTCA সুপার অ্যাডমিন ইমেইল অথবা আইডি',
    placeholder: 'tasmin.sanjida@dtca.gov.bd / DTCA-SA-01',
    sampleId: 'tasmin.sanjida@dtca.gov.bd',
    scopeNote:
      'প্রবেশাধিকার: কেন্দ্রীয় গভর্নেন্স মোড (Read-Only) ও অপরিবর্তনীয় টাইমস্ট্যাম্পড অডিট লগ (দৈনন্দিন অপারেশন সিটি অ্যাডমিন ও বুথ অপারেটরের এখতিয়ার)',
  },
  {
    id: 'dncc_admin',
    label: 'DNCC অ্যাডমিন - উত্তর সিটি',
    shortLabel: 'DNCC অ্যাডমিন - উত্তর সিটি',
    deptTag: 'ঢাকা উত্তর সিটি কর্পোরেশন (DNCC)',
    subtitle:
      'DNCC জোনসমূহের (মোহাম্মদপুর–আদাবর, মিরপুর ১০–১১) নিবন্ধন অনুমোদন, লাইভ ম্যাপ, SOS ও ই-চালান পরিচালনা',
    idLabel: 'DNCC প্রশাসনিক ইমেইল অথবা কর্মকর্তা আইডি',
    placeholder: 'admin@dncc.gov.bd / EMP-DNCC-042',
    sampleId: 'admin@dncc.gov.bd',
    scopeNote:
      'প্রবেশাধিকার: DNCC আঞ্চলিক লাইভ ম্যাপ, জোন ও অফিসার, ৯৯৯ SOS ও অভিযোগ ট্রায়াজ এবং চূড়ান্ত QR প্লেট অনুমোদন',
  },
  {
    id: 'dscc_admin',
    label: 'DSCC অ্যাডমিন - দক্ষিণ সিটি',
    shortLabel: 'DSCC অ্যাডমিন - দক্ষিণ সিটি',
    deptTag: 'ঢাকা দক্ষিণ সিটি কর্পোরেশন (DSCC)',
    subtitle:
      'DSCC জোনসমূহের (ধানমন্ডি–কলাবাগান) নিবন্ধন অনুমোদন, লাইভ ম্যাপ, SOS ও ই-চালান পরিচালনা',
    idLabel: 'DSCC প্রশাসনিক ইমেইল অথবা কর্মকর্তা আইডি',
    placeholder: 'admin@dscc.gov.bd / EMP-DSCC-019',
    sampleId: 'admin@dscc.gov.bd',
    scopeNote:
      'প্রবেশাধিকার: DSCC আঞ্চলিক লাইভ ম্যাপ, জোন ও অফিসার, ৯৯৯ SOS ও অভিযোগ ট্রায়াজ এবং চূড়ান্ত QR প্লেট অনুমোদন',
  },
  {
    id: 'booth_operator',
    label: 'বুথ অপারেটর',
    shortLabel: 'বুথ অপারেটর',
    deptTag: 'সিটি কর্পোরেশন সহায়তা বুথ ডেস্ক',
    subtitle:
      'কাউন্টার বুথে চালক ও রিকশা NID নিবন্ধন আবেদন এন্ট্রি, প্রাথমিক যাচাই এবং সিটি অ্যাডমিনে প্রেরণ',
    idLabel: 'বুথ অপারেটর ইমেইল অথবা ডেস্ক আইডি',
    placeholder: 'booth02@chaka.gov.bd / BOOTH-02',
    sampleId: 'booth02@chaka.gov.bd',
    scopeNote:
      'প্রবেশাধিকার: শুধুমাত্র নিবন্ধন ও QR বুথ কিউ (লাইভ ম্যাপ, জোন, SOS, ই-চালান ও অডিট ও ব্রডকাস্ট সংরক্ষিত)',
  },
];

// Real Dhaka road corridor: Dhanmondi 27 -> Asad Gate -> Mohammadpur -> Shyamoli -> Rokeya Sarani -> Mirpur 10
const DHAKA_CORRIDOR_COORDS = [
  [23.7509, 90.3752], // ধানমন্ডি ২৭ (Rapa Plaza)
  [23.7546, 90.3746], // Satmasjid / Mirpur Rd connector
  [23.7576, 90.3728], // Asad Gate
  [23.7596, 90.3638], // মোহাম্মদপুর (Town Hall / Bus Stand)
  [23.7672, 90.3651], // Ring Road / Shia Mosque
  [23.7746, 90.3654], // Shyamoli Square
  [23.7826, 90.3618], // Kalyanpur
  [23.7908, 90.3698], // Shewrapara (Rokeya Sarani)
  [23.7988, 90.3716], // Kazipara
  [23.8069, 90.3687], // মিরপুর ১০ (Mirpur 10 Circle)
];

const ZONE_A_POLYGON = [
  [23.7478, 90.3585],
  [23.7652, 90.3588],
  [23.7658, 90.3782],
  [23.7484, 90.3791],
];

const KEY_ZONES = [
  {
    name: 'ধানমন্ডি ২৭',
    coords: [23.7509, 90.3752],
    direction: 'right',
    offset: [9, -2],
  },
  {
    name: 'মোহাম্মদপুর',
    coords: [23.7596, 90.3638],
    direction: 'left',
    offset: [-9, 0],
  },
  {
    name: 'মিরপুর ১০',
    coords: [23.8069, 90.3687],
    direction: 'right',
    offset: [9, 2],
  },
];

/** Interpolate a smooth position at normalized progress t in [0, 1] along a polyline */
function interpolateAlongCoords(pts, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const segLengths = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const dLat = pts[i + 1][0] - pts[i][0];
    const dLng = pts[i + 1][1] - pts[i][1];
    const len = Math.hypot(dLat, dLng);
    segLengths.push(len);
    total += len;
  }
  if (total === 0) return pts[0];

  let target = clamped * total;
  for (let i = 0; i < segLengths.length; i += 1) {
    if (target <= segLengths[i] || i === segLengths.length - 1) {
      const frac = segLengths[i] > 0 ? target / segLengths[i] : 0;
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * frac,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * frac,
      ];
    }
    target -= segLengths[i];
  }
  return pts[pts.length - 1];
}

/**
 * Live Dhaka Monitoring Stage powered by real Leaflet + CartoDB Positron light tiles.
 * Connects Mohammadpur, Dhanmondi 27, and Mirpur 10 along real Dhaka coordinates
 * with smooth gliding verified rickshaw markers and floating CHAKA micro-cards.
 */
function DhakaCorridorStage({ activeRole }) {
  const reduce = useReducedMotion();
  const mapHostRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    const el = mapHostRef.current;
    if (!el || mapInstanceRef.current) return undefined;

    const map = L.map(el, {
      center: [23.7785, 90.369],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      boxZoom: false,
      keyboard: false,
    });

    // Free OpenStreetMap tiles (no API key needed)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    // Subtle Mohammadpur–Dhanmondi ZONE-A green tint polygon
    L.polygon(ZONE_A_POLYGON, {
      color: '#009E5C',
      weight: 1.2,
      opacity: 0.35,
      fillColor: '#009E5C',
      fillOpacity: 0.05,
      dashArray: '5 5',
      interactive: false,
    }).addTo(map);

    // Crisp white road casing + verified emerald (#009E5C) corridor polyline
    L.polyline(DHAKA_CORRIDOR_COORDS, {
      color: '#FFFFFF',
      weight: 7.5,
      opacity: 0.92,
      lineCap: 'round',
      lineJoin: 'round',
      interactive: false,
    }).addTo(map);

    const routeLine = L.polyline(DHAKA_CORRIDOR_COORDS, {
      color: '#009E5C',
      weight: 3.8,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
      interactive: false,
    }).addTo(map);

    // Key zone anchor pins + non-overlapping Bangla tooltips
    const stationIcon = L.divIcon({
      className: 'chaka-admin-map-div',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      html: `<span style="display:block;width:12px;height:12px;border-radius:9999px;background:#FFFFFF;border:2.5px solid #0F2137;box-shadow:0 2px 6px rgba(15,33,55,0.18);"></span>`,
    });

    KEY_ZONES.forEach((zone) => {
      L.marker(zone.coords, {
        icon: stationIcon,
        interactive: false,
        zIndexOffset: 500,
      })
        .addTo(map)
        .bindTooltip(zone.name, {
          permanent: true,
          direction: zone.direction,
          offset: zone.offset,
          className: 'chaka-admin-zone-tip',
        });
    });

    const fitCorridor = () => {
      map.fitBounds(routeLine.getBounds(), {
        paddingTopLeft: [58, 66],
        paddingBottomRight: [68, 62],
        animate: false,
      });
    };
    fitCorridor();

    // 3 verified rickshaw markers with subtle pulsing emerald aura
    const createRickshawIcon = () =>
      L.divIcon({
        className: 'chaka-admin-map-div',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        html: `<div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
          <span class="chaka-admin-rk-aura"></span>
          <span style="position:relative;width:11px;height:11px;border-radius:9999px;background:#009E5C;border:2.2px solid #FFFFFF;box-shadow:0 2px 6px rgba(15,33,55,0.28);"></span>
        </div>`,
      });

    // Rickshaw 1: Northbound full corridor (Dhanmondi 27 -> Mohammadpur -> Mirpur 10)
    // Rickshaw 2: Southbound full corridor (Mirpur 10 -> Mohammadpur -> Dhanmondi 27)
    // Rickshaw 3: Local ZONE-A shuttle (Dhanmondi 27 <-> Mohammadpur <-> Shyamoli)
    const localShuttleCoords = DHAKA_CORRIDOR_COORDS.slice(0, 6);
    const movers = [
      {
        marker: L.marker(interpolateAlongCoords(DHAKA_CORRIDOR_COORDS, 0.16), {
          icon: createRickshawIcon(),
          interactive: false,
          zIndexOffset: 800,
        }).addTo(map),
        path: DHAKA_CORRIDOR_COORDS,
        phase: 0.16,
        speed: 1 / 19000,
        reverse: false,
      },
      {
        marker: L.marker(interpolateAlongCoords(DHAKA_CORRIDOR_COORDS, 0.74), {
          icon: createRickshawIcon(),
          interactive: false,
          zIndexOffset: 810,
        }).addTo(map),
        path: DHAKA_CORRIDOR_COORDS,
        phase: 0.26,
        speed: 1 / 22000,
        reverse: true,
      },
      {
        marker: L.marker(interpolateAlongCoords(localShuttleCoords, 0.52), {
          icon: createRickshawIcon(),
          interactive: false,
          zIndexOffset: 820,
        }).addTo(map),
        path: localShuttleCoords,
        phase: 0.52,
        speed: 1 / 14500,
        pingPong: true,
      },
    ];

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = null;
    if (!prefersReduced) {
      let prevTime = performance.now();
      const tick = (now) => {
        const dt = now - prevTime;
        prevTime = now;
        movers.forEach((m) => {
          m.phase = (m.phase + dt * m.speed) % 1;
          let t = m.phase;
          if (m.pingPong) {
            t = m.phase < 0.5 ? m.phase * 2 : (1 - m.phase) * 2;
          } else if (m.reverse) {
            t = 1 - m.phase;
          }
          m.marker.setLatLng(interpolateAlongCoords(m.path, t));
        });
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    mapInstanceRef.current = map;

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
      fitCorridor();
    });
    ro.observe(el);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E2D9C5] bg-[#FAF8F3] p-3.5 shadow-[0_18px_40px_-26px_rgba(15,33,55,0.2)] sm:p-4">
      <style>{`
        .chaka-admin-login-map .leaflet-tile-pane {
          filter: grayscale(35%) contrast(0.95) brightness(1.03);
        }
        .chaka-admin-login-map .leaflet-control-attribution {
          background: rgba(250, 248, 243, 0.82) !important;
          color: #64748B !important;
          font-size: 9px !important;
          padding: 1px 5px !important;
          border-top-left-radius: 6px;
        }
        .chaka-admin-map-div {
          background: transparent !important;
          border: 0 !important;
        }
        .chaka-admin-zone-tip {
          background: rgba(255, 255, 255, 0.94);
          color: #0F2137;
          border: 1px solid #E2D9C5;
          border-radius: 8px;
          padding: 2px 7px;
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 11.5px;
          font-weight: 600;
          box-shadow: 0 4px 12px -4px rgba(15, 33, 55, 0.16);
          white-space: nowrap;
        }
        .chaka-admin-zone-tip::before {
          display: none !important;
        }
        .chaka-admin-rk-aura {
          position: absolute;
          inset: 3px;
          border-radius: 9999px;
          background: rgba(0, 158, 92, 0.32);
          animation: chakaAdminRkPulse 2.3s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @keyframes chakaAdminRkPulse {
          0% { transform: scale(0.65); opacity: 0.8; }
          100% { transform: scale(1.75); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .chaka-admin-rk-aura {
            animation: none !important;
            opacity: 0.22;
          }
        }
      `}</style>

      {/* Top Instrument Strip */}
      <div className="mb-3 flex items-center justify-between border-b border-[#ECE5D5] pb-2.5 text-[11.5px]">
        <div className="flex items-center gap-2 font-semibold text-[#0F2137]">
          <span className="h-2 w-2 rounded-full bg-[#009E5C]" />
          <span>লাইভ করিডোর • মোহাম্মদপুর – ধানমন্ডি ২৭ – মিরপুর ১০</span>
        </div>
        <span className="font-en text-[11px] font-medium text-[#64748B] tabular-nums">
          ZONE-A · ZONE-B
        </span>
      </div>

      {/* Real Leaflet CartoDB Positron Map Stage */}
      <div className="chaka-admin-login-map relative isolate h-[264px] w-full overflow-hidden rounded-xl border border-[#E8E0CE] bg-[#F2EFE9] sm:h-[292px]">
        <div
          ref={mapHostRef}
          className="absolute inset-0 z-0 h-full w-full"
          role="region"
          aria-label="ঢাকা রিকশা জোন করিডোর লাইভ মানচিত্র"
        />

        {/* Micro-Card 1 (Top-Left): Verified Plate Preview (`DNCC-14820 • NID যাচাইকৃত`) */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={
            reduce
              ? { opacity: 1, y: 0 }
              : { opacity: 1, y: [0, -2.5, 0] }
          }
          transition={
            reduce
              ? { duration: 0.3 }
              : {
                  opacity: { duration: 0.55, delay: 0.3, ease: EASE },
                  y: { duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 },
                }
          }
          className="pointer-events-none absolute left-3 top-3 z-[500] flex items-center gap-2.5 rounded-xl border border-[#E6DEC8]/95 bg-white/88 px-3 py-2 shadow-[0_10px_24px_-14px_rgba(15,33,55,0.22)] backdrop-blur-md"
        >
          <div className="h-9 w-9 shrink-0 rounded-lg border border-[#ECE5D5] bg-[#FAF8F3]/90 p-1">
            <RealisticQrSvg className="h-full w-full" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-en text-[12px] font-semibold text-[#0F2137] tabular-nums">
                DNCC-14820
              </span>
              <span className="text-[#CBD5E1]">•</span>
              <span className="inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[#007A47]">
                <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
                NID যাচাইকৃত
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#526071]">
              মোঃ কামাল হোসেন • সবুজ জোন (ZONE-A)
            </p>
          </div>
        </motion.div>

        {/* Micro-Card 2 (Bottom-Right): Fare Integrity Pill (`সরকারি ৪৭৳ • রুট স্থিতিশীল`) */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={
            reduce
              ? { opacity: 1, y: 0 }
              : { opacity: 1, y: [0, 2.5, 0] }
          }
          transition={
            reduce
              ? { duration: 0.3 }
              : {
                  opacity: { duration: 0.55, delay: 0.6, ease: EASE },
                  y: { duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.85 },
                }
          }
          className="pointer-events-none absolute bottom-5 right-3 z-[500] inline-flex items-center gap-2 rounded-xl border border-[#E6DEC8]/95 bg-white/88 px-3 py-2 text-[12px] shadow-[0_10px_24px_-14px_rgba(15,33,55,0.22)] backdrop-blur-md"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E6F7EE] text-[#007A47]">
            <Check className="h-3 w-3" strokeWidth={2.2} />
          </span>
          <span className="font-medium text-[#0F2137] tabular-nums">
            সরকারি ৪৭৳ <span className="text-[#CBD5E1]">•</span>{' '}
            <span className="text-[#007A47]">রুট স্থিতিশীল</span>
          </span>
        </motion.div>
      </div>

      {/* Active Role Context Strip inside Stage Footer */}
      <div className="mt-3 flex items-center justify-between text-[12px] text-[#526071]">
        <span>নির্বাচিত ডেস্ক: {activeRole.deptTag}</span>
        <span className="font-medium text-[#007A47]">২৪/৭ মনিটরিং সচল</span>
      </div>
    </div>
  );
}

/**
 * চাকা (Chaka) — Studio-Grade Light Split-Screen Admin Login (`/admin/login`)
 * Aligned with `ChakaLanding.jsx` warm cream/white surfaces, `#0F2137` ink,
 * `#009E5C` emerald accent, and `Hind Siliguri` + `Plus Jakarta Sans`.
 */
export default function AdminLogin() {
  const [roleId, setRoleId] = useState(loadStoredAdminRoleId);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [notice, setNotice] = useState(null); // { tone: 'info' | 'error', text: string }
  const [submitting, setSubmitting] = useState(false);

  const activeRole = ADMIN_ROLES.find((r) => r.id === roleId) || ADMIN_ROLES[0];

  const handleSelectRole = (nextRole) => {
    setRoleId(nextRole.id);
    saveStoredAdminRoleId(nextRole.id);
    setNotice(null);
  };

  const completeNavigation = (mode = 'form') => {
    setSubmitting(true);
    saveStoredAdminRoleId(activeRole.id);
    try {
      localStorage.setItem(
        'chaka_admin_session',
        JSON.stringify({
          role: activeRole.id,
          roleLabel: activeRole.label,
          identifier: identifier.trim() || activeRole.sampleId,
          rememberMe,
          mode,
          loginAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage errors
    }
    window.location.assign('/admin');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setNotice(null);

    if (!identifier.trim()) {
      setNotice({
        tone: 'error',
        text: `অনুগ্রহ করে ${activeRole.idLabel} লিখুন`,
      });
      return;
    }

    if (!password.trim()) {
      setNotice({
        tone: 'error',
        text: 'পাসওয়ার্ড লিখুন অথবা নিচের ডেমো প্যানেল লিংক ব্যবহার করুন',
      });
      return;
    }

    completeNavigation('credentials');
  };

  const handleForgotPassword = () => {
    setNotice({
      tone: 'info',
      text: 'পাসওয়ার্ড রিসেটের জন্য সিটি কর্পোরেশন আইটি ডেস্কে (it-desk@chaka.gov.bd) অফিশিয়াল আইডি পাঠান। উপস্থাপনার জন্য নিচের ডেমো প্যানেল লিংক ব্যবহার করতে পারেন।',
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#0F2137] antialiased selection:bg-amber-200/70"
        style={{ fontFamily: "'Hind Siliguri', 'Plus Jakarta Sans', system-ui, sans-serif" }}
      >
        <style>{`
          .font-en { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
        `}</style>

        {/* ================================================================= */}
        {/* MINIMAL TOP BAR — CHAKA Brand + Back to Public Page (`/landing`)  */}
        {/* ================================================================= */}
        <header className="relative z-20 border-b border-[#E6DEC8] bg-[#FAF9F6]/92 backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
            <a href="/landing" className="inline-flex items-center gap-2.5">
              <ChakaWheel size={32} />
              <div className="flex items-baseline gap-2.5">
                <span className="text-[20px] font-semibold tracking-tight text-[#0F2137]">
                  চাকা
                </span>
                <span className="hidden border-l border-[#DDD5C4] pl-2.5 text-[12.5px] font-medium text-[#526071] sm:inline">
                  সিটি কর্পোরেশন নিয়ন্ত্রণ কক্ষ
                </span>
              </div>
            </a>

            <a
              href="/landing"
              className="inline-flex items-center gap-1.5 rounded-xl border border-transparent px-3 py-1.5 text-[13px] font-medium text-[#475569] transition-colors hover:border-[#E6DEC8] hover:bg-[#F4EFE6] hover:text-[#0F2137]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>পাবলিক পেজে ফিরুন</span>
            </a>
          </div>
        </header>

        {/* ================================================================= */}
        {/* SPLIT-SCREEN MAIN WORKSPACE (Light Warm Left + Crisp White Right) */}
        {/* ================================================================= */}
        <main className="grid flex-1 lg:grid-cols-[1.06fr_0.94fr]">
          {/* LEFT PANEL — Bespoke Warm Cream CHAKA Visual & Editorial Copy */}
          <section className="relative flex flex-col justify-center overflow-hidden border-b border-[#E6DEC8] bg-[#F4EFE6] px-5 py-10 sm:px-10 lg:border-b-0 lg:border-r lg:px-14 lg:py-12">
            {/* Subtle Rickshaw-Art Top Accent Bar */}
            <div aria-hidden="true" className="absolute inset-x-0 top-0 flex h-[3px]">
              <span className="flex-1 bg-[#059669]" />
              <span className="flex-1 bg-[#F59E0B]" />
              <span className="flex-1 bg-[#DC2626]" />
            </div>

            {/* Quiet Corner Heritage Vine Flourish (Never behind text) */}
            <FolkCornerAccent className="absolute right-3 top-3 opacity-45" />

            <div className="relative mx-auto w-full max-w-[540px]">
              {/* Animated Dhaka Corridor Stage */}
              <DhakaCorridorStage activeRole={activeRole} />

              {/* Editorial Bangla Headline & Context */}
              <div className="mt-7">
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="flex h-[3px] w-9 overflow-hidden rounded-full">
                    <span className="flex-1 bg-[#059669]" />
                    <span className="flex-1 bg-[#F59E0B]" />
                    <span className="flex-1 bg-[#DC2626]" />
                  </span>
                  <span className="text-[12px] font-medium text-[#526071]">
                    ঢাকা উত্তর ও দক্ষিণ সিটি কর্পোরেশন পাইলট অবকাঠামো
                  </span>
                </div>

                <h1 className="text-[23px] font-semibold leading-[1.34] tracking-tight text-[#0F2137] sm:text-[27px]">
                  <span className="block">ঢাকা সিটি কর্পোরেশন —</span>
                  <span className="block">
                    ডিজিটাল রিকশা <span className="whitespace-nowrap">নিয়ন্ত্রণ কক্ষ</span>
                  </span>
                </h1>

                <p className="mt-2.5 text-[14px] leading-relaxed text-[#475569]">
                  NID-ভিত্তিক চালক নিবন্ধন, টেম্পার-প্রুফ QR প্লেট, অনুমোদিত জোন করিডোর, সরকারি ভাড়া স্থিতিশীলতা এবং ৯৯৯ জরুরি SOS ও অভিযোগ সেলের কেন্দ্রীয় পরিচালনা পোর্টাল।
                </p>
              </div>
            </div>
          </section>

          {/* RIGHT PANEL — Clean, Authoritative Official Admin Login Form */}
          <section className="flex flex-col items-center justify-center bg-[#FAF9F6] px-4 py-10 sm:px-8 lg:px-12 lg:py-12">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="w-full max-w-[440px]"
            >
              <div className="overflow-hidden rounded-2xl border border-[#E6DEC8] bg-white p-6 shadow-[0_16px_42px_-26px_rgba(15,33,55,0.16)] sm:p-8">
                {/* Official Security Eyebrow */}
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-3 py-1 text-[12px] font-medium text-[#007A47]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                  <span>শুধুমাত্র অনুমোদিত কর্মকর্তাদের জন্য</span>
                </div>

                <h2 className="text-[23px] font-semibold leading-snug text-[#0F2137]">
                  প্রশাসনিক লগইন
                </h2>

                {/* Animated Role-Specific Subtitle */}
                <div className="mt-1.5 min-h-[42px]">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={activeRole.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: EASE }}
                      className="text-[13.5px] leading-relaxed text-[#526071]"
                    >
                      {activeRole.subtitle}
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* 4 Standardized Admin RBAC Profiles (3 Core Roles, Zero Duty Officer / Garage) */}
                <div className="mt-4">
                  <span className="mb-1.5 block text-[12px] font-medium text-[#526071]">
                    প্রশাসনিক প্রোফাইল নির্বাচন করুন
                  </span>
                  <div
                    role="tablist"
                    aria-label="প্রশাসনিক প্রোফাইল"
                    className="grid grid-cols-1 gap-1.5 rounded-xl border border-[#E6DEC8] bg-[#F6F2E9] p-1.5 sm:grid-cols-2"
                  >
                    {ADMIN_ROLES.map((r) => {
                      const active = roleId === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => handleSelectRole(r)}
                          className={`relative cursor-pointer rounded-lg px-2.5 py-2 text-left text-[12px] font-medium transition-colors sm:text-center ${
                            active
                              ? 'text-[#0F2137]'
                              : 'text-[#64748B] hover:text-[#0F2137]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="admin-role-active-pill"
                              transition={{ duration: 0.24, ease: EASE }}
                              className="pointer-events-none absolute inset-0 rounded-lg border border-[#E2D9C5] bg-white shadow-[0_1px_2px_rgba(15,33,55,0.06)]"
                            />
                          )}
                          <span className="relative z-10 block truncate" title={r.label}>
                            {r.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Inline Notice / Validation Status */}
                <AnimatePresence>
                  {notice && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      role="status"
                      className={`mt-4 rounded-xl border px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                        notice.tone === 'error'
                          ? 'border-[#F3C3C3] bg-[#FEF6F6] text-[#991B1B]'
                          : 'border-[#E6DEC8] bg-[#FAF8F3] text-[#475569]'
                      }`}
                    >
                      {notice.text}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Form */}
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  {/* Dynamic Official Email / Officer ID Field */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <AnimatePresence mode="wait">
                        <motion.label
                          key={activeRole.idLabel}
                          htmlFor="admin-official-id"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.16 }}
                          className="block text-[13px] font-medium text-[#0F2137]"
                        >
                          {activeRole.idLabel}
                        </motion.label>
                      </AnimatePresence>
                      <button
                        type="button"
                        onClick={() => {
                          setIdentifier(activeRole.sampleId);
                          setNotice(null);
                        }}
                        className="cursor-pointer text-[11.5px] font-medium text-[#007A47] transition-colors hover:text-[#0F2137]"
                      >
                        নমুনা আইডি বসান
                      </button>
                    </div>

                    <div className="flex h-11 items-center gap-2.5 rounded-xl border border-[#DDD5C4] bg-white px-3.5 transition-[border-color,box-shadow] focus-within:border-[#009E5C] focus-within:ring-3 focus-within:ring-[#009E5C]/14">
                      <UserCheck
                        className="h-4 w-4 shrink-0 text-[#64748B]"
                        strokeWidth={1.65}
                      />
                      <input
                        id="admin-official-id"
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={activeRole.placeholder}
                        autoComplete="username"
                        className="font-en w-full bg-transparent text-[13.5px] text-[#0F2137] outline-none placeholder:text-[#94A3B8]"
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="admin-official-password"
                        className="text-[13px] font-medium text-[#0F2137]"
                      >
                        পাসওয়ার্ড
                      </label>
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="cursor-pointer text-[12px] font-medium text-[#526071] transition-colors hover:text-[#007A47]"
                      >
                        পাসওয়ার্ড ভুলে গেছেন?
                      </button>
                    </div>

                    <div className="flex h-11 items-center justify-between gap-2 rounded-xl border border-[#DDD5C4] bg-white px-3.5 transition-[border-color,box-shadow] focus-within:border-[#009E5C] focus-within:ring-3 focus-within:ring-[#009E5C]/14">
                      <div className="flex flex-1 items-center gap-2.5">
                        <Lock
                          className="h-4 w-4 shrink-0 text-[#64748B]"
                          strokeWidth={1.65}
                        />
                        <input
                          id="admin-official-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="অফিশিয়াল পাসওয়ার্ড লিখুন"
                          autoComplete="current-password"
                          className="w-full bg-transparent text-[13.5px] text-[#0F2137] outline-none placeholder:text-[#94A3B8]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                        className="cursor-pointer text-[#64748B] transition-colors hover:text-[#0F2137]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" strokeWidth={1.65} />
                        ) : (
                          <Eye className="h-4 w-4" strokeWidth={1.65} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center justify-between pt-0.5 text-[12.5px]">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[#475569]">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 rounded border-[#CBD5E1] accent-[#009E5C]"
                      />
                      <span>এই ওয়ার্কস্টেশনে সেশন মনে রাখুন</span>
                    </label>
                    <span className="font-en text-[11px] font-medium text-[#64748B]">
                      RBAC · TLS
                    </span>
                  </div>

                  {/* Single Solid Primary CTA */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#009E5C] text-[14.5px] font-semibold text-white transition-colors hover:bg-[#00874E] active:scale-[0.99] disabled:opacity-70"
                  >
                    <span>{submitting ? 'নিয়ন্ত্রণ কক্ষে প্রবেশ হচ্ছে...' : 'প্রবেশ করুন'}</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.85} />
                  </button>
                </form>

                {/* Single Subtle Outline/Text Link for Presentation Demo Login */}
                <div className="mt-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => completeNavigation('demo')}
                    className="flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-[#E6DEC8] bg-[#FAF8F3] px-4 text-[13px] font-medium text-[#0F2137] transition-colors hover:border-[#009E5C]/45 hover:bg-[#F2FBF6] hover:text-[#007A47] disabled:opacity-60"
                  >
                    ডেমো প্যানেলে সরাসরি প্রবেশ করুন →
                  </button>
                </div>

                {/* Animated Role Access Scope Note */}
                <div className="mt-5 border-t border-[#EFEAE0] pt-4">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={activeRole.scopeNote}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.18, ease: EASE }}
                      className="text-[12px] leading-relaxed text-[#64748B]"
                    >
                      {activeRole.scopeNote}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </section>
        </main>

        {/* Quiet Heritage Footer matching ChakaLanding.jsx */}
        <footer className="relative overflow-hidden border-t border-[#E6DEC8] bg-[#FAF9F6]">
          <FolkMotif opacity={0.14} />
          <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-[12px] text-[#64748B] sm:px-8">
            <span>© ২০২৬ চাকা • টিম ৪ গিগাবাইট</span>
            <span>প্রশাসনিক প্রবেশাধিকার ও অডিট লগ সংরক্ষিত</span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
