import { useState, useEffect, useRef, useMemo, useCallback, useId } from 'react';
import { createRoot } from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import AdminLanding from './pages/AdminLanding';
import AdminLogin from './pages/AdminLogin';
import ChakaLanding from './pages/ChakaLanding';
import PassengerApp from './pages/PassengerApp';
import PassengerLogin from './pages/PassengerLogin';
import TrafficApp from './pages/TrafficApp';
import TrafficLogin from './pages/TrafficLogin';
import {
  Fingerprint,
  PhoneCall,
  MapPin,
  Lock,
  Unlock,
  Mic,
  QrCode,
  Receipt,
  ShieldCheck,
  AlertTriangle,
  Check,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  X,
  MessageSquare,
  Sun,
  Type,
  Copy,
  RotateCcw,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Trash2,
  Maximize2,
  LogOut,
  FileText,
  BookOpen,
  User,
  CalendarClock,
  Volume2,
  Smartphone,
  Sparkles,
} from 'lucide-react';

// =============================================================================
// CHAKA DRIVER PORTAL V4 (চাকা চালক পোর্টাল) — PRODUCTION-READY PWA BUILD
// 100% Light Mode • Zero Notch • Single Source of Truth (Passenger V4 + Police V2 + Garage V1)
// =============================================================================

const DRIVER = {
  name: 'মোঃ কামাল হোসেন',
  initials: 'কহ',
  phone: '+৮৮০ ১৭১৫-৮৮২৪০৯',
  plate: 'DNCC-14820',
  code: 'K74-39M',
  zoneCode: 'ZONE-A',
  zoneName: 'সবুজ জোন',
  zoneArea: 'মোহাম্মদপুর ও ধানমন্ডি উত্তর',
  expiryDate: '১৫ জানু ২০২৭',
  expiryDays: 27,
  renewalFee: 500,
  garageName: 'মায়ের দোয়া রিকশা গ্যারেজ',
  garageId: 'GRG-DNCC-042',
  garageAddress: 'তাজমহল রোড, মোহাম্মদপুর',
  ownerName: 'হাজী মোঃ নূরুল ইসলাম',
  ownerPhone: '+৮৮০ ১৭১৫-৬৬৩৯০২',
  agreementId: 'AGR-2026-142',
  dailyJama: 500,
  shiftTime: 'সকাল ০৭:০০ – রাত ০৯:০০',
  jamaReceiptId: 'JMA-2026-774',
  challanId: 'ECH-2026-9042',
  challanFine: 200,
  challanOfficer: 'সার্জেন্ট মোঃ রাকিবুল ইসলাম',
  challanBadge: 'BP-8842105921',
  complaintId: '#CHK-410',
  proofTrx: 'TRX-CHK-8421',
  appealId: 'APL-2026-109',
  lostId: '#LST-208',
  lostItem: 'কালো ব্যাকপ্যাক ও চার্জার',
  lostPlace: 'ধানমন্ডি ২৭ রাপা প্লাজা',
  lostTime: '১১:৩৫',
  helpline: '১৬২৪৭',
};

const STORAGE_KEY_LOGS = 'chaka_driver_v4_silent_logs';

const INITIAL_KHATA = [
  { id: 'k1', type: 'income', title: 'মোহাম্মদপুর → ধানমন্ডি ২৭ (বিকাশ)', amount: 80, time: '১১:৩১' },
  { id: 'k2', type: 'income', title: 'আসাদগেট → শ্যামলী', amount: 50, time: '১০:২০' },
  { id: 'k3', type: 'income', title: 'সকালের ৩টি ট্রিপ', amount: 160, time: '০৯:১৫' },
  { id: 'k4', type: 'expense', title: 'সকালের চা-নাস্তা', amount: 30, time: '০৯:০০' },
];

const INITIAL_SMS = [
  {
    id: 'sms-1',
    sender: '16247 (চাকা)',
    time: '১১:৩৫ পূর্বাহ্ণ',
    title: 'হারানো জিনিস অ্যালার্ট (#LST-208)',
    body: 'কামাল ভাই, DNCC-14820 রিকশায় ধানমন্ডি ২৭-এ যাত্রীর কালো ব্যাকপ্যাক ও চার্জার রয়ে গেছে। পেলে মায়ের দোয়া গ্যারেজে জমা দিন। হেল্পলাইন: ১৬২৪৭।',
    tone: 'amber',
  },
  {
    id: 'sms-2',
    sender: '16247 (ডিএমপি চাকা)',
    time: '১১:৩৮ পূর্বাহ্ণ',
    title: 'ই-চালান নোটিশ',
    body: 'প্লেট DNCC-14820: অতিরিক্ত ভাড়া (#CHK-410) বাবদ ২০০৳ ই-চালান। সরকারি রসিদ ছাড়া ১ টাকাও দেবেন না। বিকাশ/নগদ বা ক্যাশে পরিশোধ করুন।',
    tone: 'red',
  },
  {
    id: 'sms-3',
    sender: '16247 (চাকা চুক্তি)',
    time: 'সকাল ০৭:০০',
    title: 'ডিজিটাল চুক্তি সক্রিয়',
    body: 'মায়ের দোয়া গ্যারেজ: আজকের স্থির জমা ৫০০৳ (সকাল ০৭–রাত ০৯)। বৃষ্টি বা ঈদে জমা বাড়ানো যাবে না।',
    tone: 'emerald',
  },
];

// Convert English digits to Bangla
const toBn = (val) => {
  const map = { 0: '০', 1: '১', 2: '২', 3: '৩', 4: '৪', 5: '৫', 6: '৬', 7: '৭', 8: '৮', 9: '৯' };
  return String(val).replace(/[0-9]/g, (d) => map[d] || d);
};

// Tactile haptic vibration
const haptic = (ms = 20) => {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(ms);
  } catch {
    // Graceful fallback
  }
};

const nowTimeStr = () => new Date().toTimeString().slice(0, 8);

const loadLogs = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return [{ id: 'init', time: nowTimeStr(), text: 'চাকা চালক V4 চালু হয়েছে' }];
};

// =============================================================================
// GLOBAL FONTS & FUNCTIONAL ANIMATIONS
// =============================================================================
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

    body {
      font-family: 'Hind Siliguri', sans-serif;
      background-color: #E2E8F0;
      color: #0F2137;
      margin: 0;
      -webkit-tap-highlight-color: transparent;
    }
    .font-bn { font-family: 'Hind Siliguri', sans-serif; }
    .font-en { font-family: 'Plus Jakarta Sans', sans-serif; font-variant-numeric: tabular-nums; }

    .leaflet-container { font-family: 'Hind Siliguri', sans-serif; background: #E8EEF3; }
    .leaflet-control-attribution { font-size: 9px; }
    .chaka-pin { background: transparent !important; border: 0 !important; }
    .chaka-tip {
      background: rgba(255,255,255,0.94); border: 0; border-radius: 10px;
      box-shadow: 0 1px 3px rgba(15,33,55,0.18); padding: 3px 8px;
      font-weight: 700; font-size: 10px; line-height: 1.25; text-align: center; white-space: nowrap;
    }
    .chaka-tip::before { display: none; }
    .chaka-tip small { display: block; font-size: 9px; font-weight: 600; color: #475569; }
    .chaka-tip-a { color: #00824B; }
    .chaka-tip-g { color: #B45309; background: #FFFBEB; }
    .chaka-tip-b { color: #E62E2D; }

    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .anim-fade-up { animation: fadeUp 0.22s cubic-bezier(0.22, 1, 0.36, 1); }

    @keyframes radarPulse {
      0% { transform: scale(0.85); opacity: 0.72; }
      75% { transform: scale(1.42); opacity: 0; }
      100% { transform: scale(0.85); opacity: 0; }
    }
    .anim-radar { animation: radarPulse 2s ease-out infinite; }

    @keyframes wheelSpin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .anim-wheel { animation: wheelSpin 2.4s linear infinite; }

    @keyframes waveBar {
      0%, 100% { transform: scaleY(0.32); }
      50% { transform: scaleY(1); }
    }
    .anim-w1 { animation: waveBar 0.7s ease-in-out infinite 0s; }
    .anim-w2 { animation: waveBar 0.7s ease-in-out infinite 0.12s; }
    .anim-w3 { animation: waveBar 0.7s ease-in-out infinite 0.24s; }
    .anim-w4 { animation: waveBar 0.7s ease-in-out infinite 0.36s; }
    .anim-w5 { animation: waveBar 0.7s ease-in-out infinite 0.48s; }

    @keyframes tinSheen {
      0% { transform: translateX(-140%) skewX(-22deg); }
      42%, 100% { transform: translateX(260%) skewX(-22deg); }
    }
    .anim-tin-sheen { animation: tinSheen 4.4s ease-in-out infinite; }

    @keyframes crimsonPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.2), 0 8px 20px -6px rgba(220, 38, 38, 0.14); }
      50% { box-shadow: 0 0 0 4px rgba(220, 38, 38, 0.1), 0 10px 24px -6px rgba(220, 38, 38, 0.22); }
    }
    .anim-crimson-pulse { animation: crimsonPulse 2.6s ease-in-out infinite; }

    @keyframes gentleFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2.5px); }
    }
    .anim-gentle-float { animation: gentleFloat 3.6s ease-in-out infinite; }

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

    @media (prefers-reduced-motion: reduce) {
      .anim-logo-wheel,
      .anim-logo-word,
      .anim-fade-up,
      .anim-radar,
      .anim-wheel,
      .anim-tin-sheen,
      .anim-crimson-pulse,
      .anim-gentle-float {
        animation: none !important;
        opacity: 1 !important;
        max-width: none !important;
        transform: none !important;
      }
    }
  `}</style>
);

// =============================================================================
// INLINE SVG BRAND ASSETS
// =============================================================================

/** Exact CHAKA Wheel Logo (Red rim + 12 gold studs + white inner + 8 gold spokes + red hub) */
const ChakaLogo = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0" aria-label="চাকা লোগো">
    <circle cx="32" cy="32" r="29.5" fill="#D32F2F" stroke="#D4A017" strokeWidth="3" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return <circle key={i} cx={32 + Math.cos(a) * 24.5} cy={32 + Math.sin(a) * 24.5} r="1.55" fill="#FDE047" />;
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

/** Animated Side-View Dhaka Rickshaw Pin for Live Zone Map */
const RickshawMapPin = ({ statusColor = '#009E5C' }) => (
  <div className="relative flex items-center justify-center">
    <span className="anim-radar absolute w-12 h-12 rounded-full" style={{ backgroundColor: `${statusColor}40` }} />
    <div className="relative z-10 bg-white rounded-2xl p-1 shadow-[0_6px_16px_rgba(15,33,55,0.22)] border-2" style={{ borderColor: statusColor }}>
      <svg className="w-10 h-6" viewBox="0 0 112 70" fill="none" aria-label="আমার রিকশা">
        <g transform="translate(26, 50)">
          <g className="anim-wheel" style={{ transformOrigin: '0px 0px' }}>
            <circle cx="0" cy="0" r="13.5" stroke="#0F2137" strokeWidth="3.2" fill="#FFFFFF" />
            <line x1="-10" y1="0" x2="10" y2="0" stroke="#0F2137" strokeWidth="1.4" />
            <line x1="0" y1="-10" x2="0" y2="10" stroke="#0F2137" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="3" fill="#E62E2D" />
          </g>
        </g>
        <g transform="translate(86, 50)">
          <g className="anim-wheel" style={{ transformOrigin: '0px 0px' }}>
            <circle cx="0" cy="0" r="12.5" stroke="#0F2137" strokeWidth="3.2" fill="#FFFFFF" />
            <line x1="-9.5" y1="0" x2="9.5" y2="0" stroke="#0F2137" strokeWidth="1.4" />
            <line x1="0" y1="-9.5" x2="0" y2="9.5" stroke="#0F2137" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="2.8" fill="#F5A623" />
          </g>
        </g>
        <path d="M18 39 L44 39 L49 49 L18 49 Z" fill="#009E5C" stroke="#0F2137" strokeWidth="2.2" />
        <path d="M12 34 C12 16, 26 9, 44 12 L48 34 Z" fill="#E62E2D" stroke="#0F2137" strokeWidth="2.2" />
        <path d="M21 34 C21 19, 30 12.5, 41 12.8 L42 34 Z" fill="#F5A623" />
        <path d="M46 46 L67 46 L78 27 L86 50" stroke="#0F2137" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="67" cy="18" r="5" fill="#0F2137" />
        <path d="M64 23 L72 28 L66 36" stroke="#0F2137" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

// =============================================================================
// REAL LEAFLET ZONE MAP — Mohammadpur–Dhanmondi
// Three adjacent, NON-overlapping polygons that share their boundary vertices:
//   ZONE-A (green, north)  |  5-min / 200 m grace corridor (amber)  |  ZONE-B (red, south)
// =============================================================================
const MAP_ZOOM = 15;
const ZONE_A_POLY = [
  [23.7566, 90.354], [23.7574, 90.368], [23.7562, 90.382],
  [23.7738, 90.3812], [23.7752, 90.369], [23.774, 90.3548],
];
const GRACE_POLY = [
  [23.7566, 90.354], [23.7574, 90.368], [23.7562, 90.382],
  [23.7544, 90.382], [23.7556, 90.368], [23.7548, 90.354],
];
const ZONE_B_POLY = [
  [23.7548, 90.354], [23.7556, 90.368], [23.7544, 90.382],
  [23.7372, 90.3812], [23.7364, 90.369], [23.7376, 90.3548],
];
const ZONE_PIN = {
  safe: [23.761, 90.365],
  grace: [23.7563, 90.3705],
  'zone-b': [23.75, 90.3705],
};

const ZoneMap = ({ zonePos, pinColor }) => {
  const hostRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const pinRootRef = useRef(null);
  const firstRunRef = useRef(true);

  // Build the map once
  useEffect(() => {
    const map = L.map(hostRef.current, {
      zoomControl: false,
      scrollWheelZoom: false,
      minZoom: 13,
      maxZoom: 17,
    }).setView(ZONE_PIN.safe, MAP_ZOOM);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap',
    }).addTo(map);

    const poly = (pts, color, extra = {}) =>
      L.polygon(pts, { color, weight: 2, fillColor: color, fillOpacity: 0.16, interactive: false, ...extra }).addTo(map);
    poly(ZONE_A_POLY, '#009E5C');
    poly(GRACE_POLY, '#F5A623', { dashArray: '8 6', fillOpacity: 0.3 });
    poly(ZONE_B_POLY, '#E62E2D');

    const tip = (latlng, html, cls) =>
      L.tooltip({ permanent: true, direction: 'center', className: `chaka-tip ${cls}`, interactive: false, opacity: 1 })
        .setContent(html)
        .setLatLng(latlng)
        .addTo(map);
    tip([23.764, 90.363], 'ZONE-A • সবুজ জোন<small>মোহাম্মদপুর • সাতমসজিদ রোড</small>', 'chaka-tip-a');
    tip([23.7565, 90.366], '৫ মি. / ২০০মি গ্রেস<small>ধানমন্ডি ২৭</small>', 'chaka-tip-g');
    tip([23.7482, 90.365], 'ZONE-B • লাল জোন', 'chaka-tip-b');

    const el = document.createElement('div');
    pinRootRef.current = createRoot(el);
    markerRef.current = L.marker(ZONE_PIN.safe, {
      icon: L.divIcon({ html: el, className: 'chaka-pin', iconSize: [60, 48], iconAnchor: [30, 24] }),
      interactive: false,
      keyboard: false,
      zIndexOffset: 1000,
    }).addTo(map);

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(hostRef.current);
    mapRef.current = map;

    return () => {
      ro.disconnect();
      const root = pinRootRef.current;
      setTimeout(() => root.unmount(), 0);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Move / recolor the rickshaw pin when position or status changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    pinRootRef.current.render(<RickshawMapPin statusColor={pinColor} />);
    const pos = ZONE_PIN[zonePos];
    markerRef.current.setLatLng(pos);
    if (firstRunRef.current) {
      firstRunRef.current = false;
      map.setView(pos, MAP_ZOOM);
    } else {
      map.flyTo(pos, MAP_ZOOM, { duration: 0.8 });
    }
  }, [zonePos, pinColor]);

  return <div ref={hostRef} className="absolute inset-0 z-0 isolate" aria-label="মোহাম্মদপুর–ধানমন্ডি জোন ম্যাপ" />;
};

/** Real payment logos from /payments/ with harmonized CHAKA cash tint & automatic SVG fallback */
const PAYMENT_IMG_MAP = {
  বিকাশ: '/payments/bkash.png',
  নগদ: '/payments/nagad.png',
  'বাংলা কিউআর': '/payments/bangla-qr.png',
  bKash: '/payments/bkash.png',
  Nagad: '/payments/nagad.png',
  'Bangla QR': '/payments/bangla-qr.png',
  'নগদ ক্যাশ': '/payments/cash-taka.png',
  'নগদ ক্যাশ (SMS রসিদ)': '/payments/cash-taka.png',
};

const CashTakaMark = ({ size = 28 }) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <span
        style={{ width: size, height: size }}
        className="relative inline-flex items-center justify-center rounded-lg bg-[#FBF7F0] ring-1 ring-[#009E5C]/25 p-0.5 overflow-hidden shrink-0"
      >
        <img
          src="/payments/cash-taka.png"
          alt="নগদ ক্যাশ"
          onError={() => setImgError(true)}
          style={{ filter: 'saturate(1.06) contrast(1.03)' }}
          className="w-full h-full object-contain relative z-10"
        />
        <span className="pointer-events-none absolute inset-0 bg-[#009E5C]/[0.07] mix-blend-multiply" />
      </span>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className="shrink-0" aria-hidden="true">
      <rect width="28" height="28" rx="8" fill="#FBF7F0" />
      <rect x="0.75" y="0.75" width="26.5" height="26.5" rx="7.25" stroke="#009E5C" strokeOpacity="0.32" strokeWidth="1.5" />
      <rect x="5.5" y="8" width="17" height="12" rx="2.5" fill="#E6F7EE" stroke="#009E5C" strokeWidth="1.6" />
      <circle cx="14" cy="14" r="3.4" fill="#009E5C" fillOpacity="0.16" />
      <text x="14" y="16.6" textAnchor="middle" fill="#00824B" fontSize="9.5" fontWeight="800" fontFamily="Hind Siliguri, sans-serif">
        ৳
      </text>
    </svg>
  );
};

const PaymentBadge = ({ method }) => {
  const [imgError, setImgError] = useState(false);

  if (method === 'নগদ ক্যাশ' || method === 'নগদ ক্যাশ (SMS রসিদ)') {
    return <CashTakaMark size={28} />;
  }

  const imgSrc = PAYMENT_IMG_MAP[method];

  if (imgSrc && !imgError) {
    return (
      <img
        src={imgSrc}
        alt={method}
        onError={() => setImgError(true)}
        className="w-7 h-7 rounded-lg object-contain bg-white p-0.5 shadow-2xs ring-1 ring-slate-900/[0.06] shrink-0"
      />
    );
  }

  if (method === 'বিকাশ' || method === 'bKash') {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="#E2136E" />
        <path d="M7.5 9.5L15 7L12.5 14.5L7.5 9.5Z" fill="#FFFFFF" />
        <path d="M12.5 14.5L15 7L20.5 12.5L14 21L12.5 14.5Z" fill="#FFD1E3" />
      </svg>
    );
  }
  if (method === 'নগদ' || method === 'Nagad') {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="#F7941D" />
        <circle cx="14" cy="14" r="7" fill="#ED1C24" />
        <path d="M14 9C16 11.5 16.8 13.4 15.8 16.2C14.9 18.2 12.2 18.2 11.7 15.9C11.3 14 12.8 11.6 14 9Z" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0" aria-hidden="true">
      <rect width="28" height="28" rx="8" fill="#009E5C" />
      <rect x="6.5" y="6.5" width="6" height="6" rx="1" stroke="#FFFFFF" strokeWidth="1.8" />
      <rect x="15.5" y="6.5" width="6" height="6" rx="1" stroke="#FFFFFF" strokeWidth="1.8" />
      <rect x="6.5" y="15.5" width="6" height="6" rx="1" stroke="#FFFFFF" strokeWidth="1.8" />
      <rect x="16" y="16" width="2.5" height="2.5" fill="#FFFFFF" />
      <rect x="19.5" y="19.5" width="2.5" height="2.5" fill="#FFFFFF" />
    </svg>
  );
};

/** Receipt modal — technical codes live here, collapsed by default */
const ReceiptModal = ({ data, onClose, onCopy }) => {
  const [showTech, setShowTech] = useState(false);
  const shareText = `${data.title} (${data.status})\n${data.amount}\n${data.rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n${data.tech.map(([k, v]) => `${k}: ${v}`).join('\n')}`;

  const handleShareOrCopy = async () => {
    haptic(14);
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: data.title, text: shareText });
        return;
      }
    } catch {
      // Fallback to clipboard
    }
    try {
      await navigator.clipboard?.writeText(shareText);
    } catch {
      // Ignore if unsupported
    }
    onCopy?.();
  };

  return (
    <div className="fixed inset-0 sm:max-w-[430px] sm:mx-auto z-50 bg-[#0F2137]/50 backdrop-blur-[2px] flex items-end p-3" onClick={onClose}>
      <div
        className="anim-fade-up relative w-full max-h-[88%] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={data.title}
      >
        <RickshawFolkCurtainTrim subtle />
        <RickshawCornerFlourish position="bottom-right" size={40} opacity={0.14} />
        <div className="relative z-10 px-4 pt-3.5 pb-3 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#E6F7EE] flex items-center justify-center shrink-0">
              <FileText className="w-[18px] h-[18px] text-[#00824B]" />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-[#0F2137] leading-tight">{data.title}</p>
              <p className="text-[11px] font-semibold text-[#00824B]">{data.status}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pb-3 overflow-y-auto no-scrollbar">
          <p className="text-[26px] font-bold text-[#0F2137] mb-1">{data.amount}</p>
          <dl className="divide-y divide-slate-100 text-[12.5px]">
            {data.rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-2">
                <dt className="text-[#475569]">{k}</dt>
                <dd className="font-bold text-[#0F2137] text-right">{v}</dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => setShowTech((v) => !v)}
            aria-expanded={showTech}
            className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#64748B] cursor-pointer"
          >
            {showTech ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            প্রযুক্তিগত তথ্য
          </button>
          {showTech && (
            <div className="anim-fade-up mt-1.5 rounded-xl bg-[#F8FAFC] px-3 py-2 space-y-1">
              {data.tech.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 text-[11.5px]">
                  <span className="text-[#64748B]">{k}</span>
                  <span className="font-en font-bold text-[#0F2137] select-all">{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2 shrink-0">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleShareOrCopy}
              className="min-h-[42px] rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12.5px] font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> কপি / শেয়ার
            </button>
            <button
              type="button"
              onClick={() => {
                haptic(14);
                try {
                  window.print?.();
                } catch {
                  // Ignore print errors
                }
              }}
              className="min-h-[42px] rounded-xl bg-[#F8FAFC] text-[#0F2137] text-[12.5px] font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" /> প্রিন্ট / সংরক্ষণ
            </button>
          </div>
          <button type="button" onClick={onClose} className="w-full min-h-[48px] rounded-2xl bg-[#0F2137] text-white text-[14px] font-bold cursor-pointer">
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};

/** Animated 5-Bar Voice Pill */
const VoicePill = ({ speaking, onClick, label = 'শুনুন' }) => (
  <button
    type="button"
    onClick={() => {
      haptic(16);
      onClick();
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

/** Ultra-thin 2px Rickshaw Heritage Accent Line (replaces dense scalloped/dotted trims) */
const RickshawFolkCurtainTrim = ({ subtle = false, absolute = false }) => (
  <div
    aria-hidden="true"
    style={{ margin: 0 }}
    className={`${
      absolute ? 'absolute top-0 inset-x-0 z-10' : 'relative w-full shrink-0'
    } h-[2px] ${subtle ? 'opacity-55' : 'opacity-80'} pointer-events-none select-none overflow-hidden flex`}
  >
    <span className="flex-1 bg-[#009E5C]" />
    <span className="flex-1 bg-[#F59E0B]" />
    <span className="flex-1 bg-[#DC2626]" />
    <span className="flex-1 bg-[#0284C7]" />
    <span className="flex-1 bg-[#009E5C]" />
  </div>
);

/** Traditional Bangladeshi Rickshaw-Painting Backdrop: Shapla/Lotus Petals, Kolka/Paisley Vines & Leaf Flourishes (~16–24% opacity) */
const RickshawNavBackdrop = () => {
  const rawId = useId();
  const patId = `rk-nav-bg-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden">
      {/* Subtle warm heritage wash */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background:
            'linear-gradient(110deg, rgba(229,154,26,0.16) 0%, rgba(21,94,117,0.12) 40%, rgba(0,158,92,0.14) 72%, rgba(200,40,40,0.14) 100%)',
        }}
      />
      {/* Repeating Shapla/Lotus + Kolka/Paisley + Vine Pattern (~21% opacity) */}
      <svg className="w-full h-full opacity-[0.21]" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={patId} x="0" y="0" width="112" height="60" patternUnits="userSpaceOnUse">
            {/* Flowing Emerald & Peacock-Blue Lata-Pata Vine */}
            <path d="M0 44 C20 44, 28 20, 48 22 C68 24, 78 46, 112 44" fill="none" stroke="#009E5C" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M0 18 C24 16, 34 38, 56 38 C78 38, 90 16, 112 18" fill="none" stroke="#155E75" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.85" />

            {/* Shapla / Lotus Flower (left cluster) */}
            <g transform="translate(26, 31)">
              {/* Emerald calyx leaves */}
              <path d="M-10 5 C-6 1, -2 3, 0 7 C-4 8, -8 8, -10 5 Z" fill="#009E5C" />
              <path d="M10 5 C6 1, 2 3, 0 7 C4 8, 8 8, 10 5 Z" fill="#009E5C" />
              {/* Vermilion outer lotus petals */}
              <path d="M0 -13 C4.5 -7, 4.5 1, 0 5 C-4.5 1, -4.5 -7, 0 -13 Z" fill="#C82828" />
              <path d="M-9 -8 C-3 -6, -1 0, -2 5 C-6 3, -9 -2, -9 -8 Z" fill="#C82828" fillOpacity="0.85" />
              <path d="M9 -8 C3 -6, 1 0, 2 5 C6 3, 9 -2, 9 -8 Z" fill="#C82828" fillOpacity="0.85" />
              {/* Marigold inner petals */}
              <path d="M0 -8 C2.5 -4, 2.5 1, 0 4 C-2.5 1, -2.5 -4, 0 -8 Z" fill="#E59A1A" />
              <circle cx="0" cy="-1" r="1.6" fill="#FEF08A" />
            </g>

            {/* Kolka / Paisley Motif (right cluster) */}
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

            {/* Delicate Vine Leaves */}
            <path d="M53 16 C56 12, 60 13, 58 17.5 C56 19, 53 18, 53 16 Z" fill="#009E5C" fillOpacity="0.85" />
            <path d="M56 44 C59 48, 63 47, 61 42.5 C59 41, 56 42, 56 44 Z" fill="#E59A1A" fillOpacity="0.85" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patId})`} />
      </svg>
      {/* Delicate corner leaf flourishes */}
      <RickshawCornerFlourish position="top-left" size={26} opacity={0.22} />
      <RickshawCornerFlourish position="bottom-right" size={26} opacity={0.22} />
    </div>
  );
};

/** Dhaka Rickshaw Lata-Pata (লতাপাতা) Floral & Vine Corner Flourish — strictly in outer corner, never behind copy */
const RickshawCornerFlourish = ({ position = 'bottom-right', size = 34, opacity = 0.16 }) => {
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
      {/* Sweeping Emerald Rickshaw Vine Stems hugging the L-corner */}
      <path d="M4 11 C4 20, 5 27, 9 34" stroke="#009E5C" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M11 4 C20 4, 27 5, 34 9" stroke="#009E5C" strokeWidth="1.6" strokeLinecap="round" />
      {/* Curling Emerald Leaves */}
      <path d="M4.5 19 C9 17.5, 10.5 21, 6 23.5 Z" fill="#009E5C" />
      <path d="M19 4.5 C17.5 9, 21 10.5, 23.5 6 Z" fill="#009E5C" />
      {/* Marigold & Crimson Lotus Buds at Vine Tips */}
      <path d="M9 34 C7 36, 9.5 38.5, 11.5 36 C12.5 34.5, 10.5 33, 9 34 Z" fill="#DC2626" />
      <path d="M34 9 C36 7, 38.5 9.5, 36 11.5 C34.5 12.5, 33 10.5, 34 9 Z" fill="#F59E0B" />
      {/* Corner Sunburst Rickshaw Medallion (Crimson Petals + Marigold Ring + Gold Center) */}
      <circle cx="7.5" cy="7.5" r="5.4" fill="#DC2626" />
      <circle cx="7.5" cy="7.5" r="3.6" fill="#F59E0B" />
      <circle cx="7.5" cy="7.5" r="1.6" fill="#FEF08A" />
    </svg>
  );
};

/** Rickshaw Folk Floating Navbar Card on EVERY page (5-tap logo + title/subtitle + optional chip + voice pill) */
const FloatingNavCard = ({
  title,
  subtitle,
  subtitleEn = false,
  statusDot,
  chipLabel,
  onChipClick,
  onLogoTap,
  speaking,
  onVoice,
  voiceLabel = 'শুনুন',
  floating = false,
}) => (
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
      {/* Full-bleed Dhaka rickshaw-art geometry (clearly visible around text & buttons) */}
      <RickshawNavBackdrop />

      <div className="relative z-10 px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onLogoTap}
            aria-label="চাকা লোগো"
            className="shrink-0 rounded-full bg-white/95 p-0.5 shadow-xs ring-1 ring-[#F59E0B]/35 cursor-pointer select-none active:scale-95 transition-transform"
          >
            <ChakaLogo size={30} />
          </button>
          <div
            style={{ background: 'radial-gradient(ellipse at center, rgba(251,247,240,0.86) 45%, rgba(251,247,240,0.68) 100%)' }}
            className="text-left min-w-0 rounded-xl px-2.5 py-1 backdrop-blur-[2px] shadow-2xs"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              {statusDot && <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: statusDot }} />}
              <h1 className="text-[13.5px] font-bold text-[#0F2137] leading-tight truncate">{title}</h1>
              {chipLabel && onChipClick && (
                <button
                  type="button"
                  onClick={() => {
                    haptic(12);
                    onChipClick();
                  }}
                  className="px-2 py-0.5 rounded-full bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]/30 text-[10px] font-bold shrink-0 active:scale-95 transition-transform cursor-pointer"
                >
                  {chipLabel}
                </button>
              )}
            </div>
            {subtitle && (
              <p className={`${subtitleEn ? 'font-en text-[9.5px]' : 'text-[10.5px]'} font-semibold text-[#334155] truncate mt-0.5`}>
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {onVoice && (
          <div className="rounded-full bg-[#FBF7F0]/85 p-0.5 backdrop-blur-xs shrink-0">
            <VoicePill speaking={speaking} onClick={onVoice} label={voiceLabel} />
          </div>
        )}
      </div>
    </div>
  </motion.header>
);

/** Folk-Accented Rickshaw-Heritage + Uber-grade Animated Card */
const HeritageCard = ({
  index = 0,
  className = '',
  interactive = false,
  folkCorner = true,
  children,
  ...rest
}) => {
  const isBareGrid = /\bgrid\b/.test(className);
  const showOrnament = !isBareGrid && folkCorner;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 370, damping: 29, delay: index * 0.055 }}
      whileHover={{ y: -1.5 }}
      whileTap={interactive ? { scale: 0.985 } : undefined}
      className={`${showOrnament ? 'relative overflow-hidden ' : ''}${className}`}
      {...rest}
    >
      {folkCorner && !isBareGrid && <RickshawCornerFlourish position="bottom-right" size={34} opacity={0.14} />}
      {children}
    </motion.div>
  );
};

/** Shared 4-Digit PIN + Hold-to-Confirm Circle Payment Sheet (NO 1-click payment, no boxy keypad) */
const UnifiedPaymentSheet = ({ request, initialMethod, onClose, onConfirm }) => {
  const [method, setMethod] = useState(initialMethod || 'বিকাশ');
  const [pin, setPin] = useState('');
  const [holdPct, setHoldPct] = useState(0);
  const [holding, setHolding] = useState(false);
  const pinInputRef = useRef(null);
  const holdTimerRef = useRef(null);
  const holdStartRef = useRef(0);
  const completedRef = useRef(false);

  const pinComplete = pin.length === 4;

  useEffect(() => () => clearInterval(holdTimerRef.current), []);

  const handlePinChange = (raw) => {
    const digits = raw.replace(/[^0-9০-৯]/g, '').slice(0, 4);
    if (digits.length !== pin.length) haptic(10);
    setPin(digits);
  };

  const startHold = () => {
    if (!pinComplete || completedRef.current) return;
    haptic(18);
    setHolding(true);
    holdStartRef.current = Date.now();
    clearInterval(holdTimerRef.current);
    holdTimerRef.current = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - holdStartRef.current) / 1200) * 100);
      setHoldPct(pct);
      if (pct >= 100) {
        clearInterval(holdTimerRef.current);
        completedRef.current = true;
        setHolding(false);
        haptic(45);
        onConfirm(request.type, method);
      }
    }, 24);
  };

  const cancelHold = () => {
    if (completedRef.current) return;
    clearInterval(holdTimerRef.current);
    setHolding(false);
    setHoldPct(0);
  };

  return (
    <div className="fixed inset-0 sm:max-w-[430px] sm:mx-auto z-50 bg-[#0F2137]/50 backdrop-blur-[2px] flex items-end p-3" onClick={onClose}>
      <div
        className="anim-fade-up relative w-full max-h-[92%] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={request.title}
      >
        <RickshawFolkCurtainTrim subtle />
        <RickshawCornerFlourish position="bottom-right" size={38} opacity={0.13} />
        <div className="relative z-10 px-4 pt-3.5 pb-2.5 flex items-start justify-between gap-2 border-b border-slate-100 shrink-0">
          <div className="min-w-0">
            <p className="text-[15.5px] font-bold text-[#0F2137] truncate">{request.title}</p>
            <p className="text-[11.5px] font-semibold text-[#64748B] truncate">
              {request.subtitle} • <strong className="text-[#00824B]">{toBn(request.amount)} টাকা</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative z-10 p-4 overflow-y-auto no-scrollbar space-y-4">
          {/* Step 1: Clean Method Selector */}
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-bold text-[#475569]">১. মাধ্যম বেছে নিন</p>
            <div className="grid grid-cols-2 gap-2">
              {['বিকাশ', 'নগদ', 'বাংলা কিউআর', 'নগদ ক্যাশ'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    haptic(12);
                    setMethod(m);
                  }}
                  className={`py-2.5 px-2.5 rounded-2xl text-[11.5px] font-bold flex items-center gap-2 active:scale-[0.97] transition-all cursor-pointer ${
                    method === m
                      ? 'bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]/40 shadow-2xs'
                      : 'bg-[#FBF7F0] text-[#475569] ring-1 ring-slate-900/[0.04]'
                  }`}
                >
                  <PaymentBadge method={m} />
                  <span className="truncate flex-1 text-left">{m}</span>
                  {method === m && <span className="shrink-0">✓</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Sleek Native-Feeling Segmented 4-Digit PIN Pill */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="payment-pin-input" className="text-[11.5px] font-bold text-[#475569]">
                ২. ৪-সংখ্যার পিন দিন
              </label>
              <div className="flex items-center gap-1.5">
                {pin.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      haptic(10);
                      setPin('');
                      pinInputRef.current?.focus();
                    }}
                    className="px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#E62E2D] text-[10.5px] font-bold cursor-pointer"
                  >
                    মুছুন
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    haptic(12);
                    setPin('1234');
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-[#E6F7EE] text-[#00824B] text-[10.5px] font-bold active:scale-95 transition-transform cursor-pointer"
                >
                  ডেমো পিন
                </button>
              </div>
            </div>

            <div
              onClick={() => pinInputRef.current?.focus()}
              className={`relative rounded-2xl px-4 py-3 flex items-center justify-between gap-3 cursor-text transition-all ${
                pinComplete
                  ? 'bg-[#E6F7EE]/70 ring-1 ring-[#009E5C]/45'
                  : 'bg-[#FBF7F0] ring-1 ring-slate-900/[0.06] focus-within:ring-2 focus-within:ring-[#009E5C]/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Lock className={`w-4 h-4 shrink-0 ${pinComplete ? 'text-[#00824B]' : 'text-[#64748B]'}`} />
                <div className="flex items-center gap-2.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((idx) => {
                    const filled = idx < pin.length;
                    const activeSlot = idx === pin.length;
                    return (
                      <span
                        key={idx}
                        className={`w-8 h-9 rounded-xl flex items-center justify-center transition-all ${
                          filled
                            ? 'bg-white shadow-2xs ring-1 ring-[#009E5C]/35'
                            : activeSlot
                            ? 'bg-white/90 ring-1 ring-[#009E5C]/30'
                            : 'bg-white/60'
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full transition-transform ${
                            filled ? 'bg-[#009E5C] scale-100' : 'bg-slate-300 scale-75'
                          }`}
                        />
                      </span>
                    );
                  })}
                </div>
              </div>
              <span className={`text-[11px] font-bold shrink-0 ${pinComplete ? 'text-[#00824B]' : 'text-[#64748B]'}`}>
                {pinComplete ? 'পিন প্রস্তুত ✓' : `${toBn(pin.length)}/৪`}
              </span>
              <input
                ref={pinInputRef}
                id="payment-pin-input"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={4}
                value={pin}
                onChange={(e) => handlePinChange(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-text"
                aria-label="৪-সংখ্যার পিন"
              />
            </div>
          </div>

          {/* Step 3: Press & Hold Circular Progress CTA (~1.2s, shows live ৳ amount + method) */}
          <div className="pt-1 flex flex-col items-center text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBF7F0] ring-1 ring-slate-900/[0.05] text-[11.5px] font-bold text-[#0F2137]">
              <span>{method}</span>
              <span>•</span>
              <span className="text-[#00824B]">{toBn(request.amount)}৳</span>
            </div>

            <button
              type="button"
              disabled={!pinComplete}
              onPointerDown={startHold}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onPointerCancel={cancelHold}
              className={`relative w-[92px] h-[92px] rounded-full flex items-center justify-center select-none touch-none transition-all ${
                pinComplete
                  ? 'bg-[#E6F7EE] text-[#00824B] active:scale-95 cursor-pointer shadow-[0_10px_24px_-8px_rgba(0,158,92,0.35)]'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
              aria-label={`${method} দিয়ে ${toBn(request.amount)} টাকা চেপে ধরে নিশ্চিত করুন`}
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 92 92">
                <circle cx="46" cy="46" r="40" fill="none" stroke={pinComplete ? '#BDEBD3' : '#E2E8F0'} strokeWidth="5.5" />
                <circle
                  cx="46"
                  cy="46"
                  r="40"
                  fill="none"
                  stroke="#009E5C"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 - holdPct}
                  className={holding ? '' : 'transition-[stroke-dashoffset] duration-150 ease-out'}
                />
              </svg>
              <div className="relative z-10 flex flex-col items-center leading-tight">
                <Fingerprint className="w-6 h-6" />
                <span className="text-[10px] font-bold mt-0.5">
                  {holding ? `${toBn(Math.round(holdPct))}%` : `${toBn(request.amount)}৳ ধরুন`}
                </span>
              </div>
            </button>

            <p className="text-[11px] font-semibold text-[#64748B]">
              {pinComplete ? 'নিশ্চিত করতে ১.২ সেকেন্ড চেপে ধরুন' : 'আগে ৪-সংখ্যার পিন দিন'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Universal Animated Success Screen for Registration, Jama, e-Challan, Renewal, Appeal & Lost Item */
const SuccessOverlay = ({ data, onClose, onReceipt, onCopy }) => {
  const shareText = `${data.title}\n${data.subtitle}\n${(data.chips || []).join(' • ')}`;
  const handleCopy = async () => {
    haptic(14);
    try {
      await navigator.clipboard?.writeText(shareText);
    } catch {
      // Ignore if unsupported
    }
    onCopy?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 sm:max-w-[430px] sm:mx-auto z-50 bg-[#0F2137]/55 backdrop-blur-[3px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 10 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className="relative w-full bg-white rounded-3xl shadow-2xl overflow-hidden text-center"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={data.title}
      >
        <RickshawFolkCurtainTrim />
        <RickshawCornerFlourish position="top-left" size={34} opacity={0.16} />
        <RickshawCornerFlourish position="bottom-right" size={36} opacity={0.16} />

        <div className="relative z-10 p-5 space-y-4">
          {/* Spinning/Settling CHAKA Emblem + Ripple Checkmark */}
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
            <span className="anim-radar absolute inset-0 rounded-full bg-[#009E5C]/25" />
            <motion.div
              initial={{ rotate: -220, scale: 0.72 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="relative z-10 rounded-full bg-white p-1.5 shadow-md ring-2 ring-[#009E5C]/30"
            >
              <ChakaLogo size={64} />
            </motion.div>
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22, delay: 0.16 }}
              className="absolute -bottom-0.5 -right-0.5 z-20 w-8 h-8 rounded-full bg-[#009E5C] text-white flex items-center justify-center shadow-md ring-2 ring-white"
            >
              <Check className="w-4 h-4" strokeWidth={3} />
            </motion.span>
          </div>

          <div className="space-y-1">
            <h2 className="text-[19px] font-bold text-[#0F2137] leading-snug">{data.title}</h2>
            <p className="text-[12.5px] font-semibold text-[#475569] leading-relaxed">{data.subtitle}</p>
          </div>

          {data.chips?.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {data.chips.map((chip) => (
                <span
                  key={chip}
                  className="px-2.5 py-1 rounded-full bg-[#FBF7F0] ring-1 ring-[#F59E0B]/30 text-[11px] font-bold text-[#0F2137]"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-2 gap-2">
              {data.receiptKey ? (
                <button
                  type="button"
                  onClick={() => {
                    haptic(14);
                    onReceipt?.(data.receiptKey);
                  }}
                  className="min-h-[42px] rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12px] font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" /> রসিদ দেখুন
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[42px] rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12px] font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> তথ্য কপি
                </button>
              )}
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[42px] rounded-xl bg-[#FBF7F0] text-[#0F2137] text-[12px] font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> কপি / শেয়ার
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                haptic(16);
                onClose();
              }}
              className="w-full min-h-[50px] rounded-2xl bg-[#009E5C] text-white text-[14.5px] font-bold shadow-[0_8px_18px_rgba(0,158,92,0.24)] active:scale-[0.98] transition-transform cursor-pointer"
            >
              {data.ctaLabel || 'ঠিক আছে ✓'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

/** Clean Switch */
const Switch = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => {
      haptic(15);
      onChange(!checked);
    }}
    aria-pressed={checked}
    className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 cursor-pointer ${
      checked ? 'bg-[#009E5C]' : 'bg-slate-300'
    }`}
  >
    <span className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
);

// =============================================================================
// MAIN PRODUCTION APPLICATION
// =============================================================================
export default function App() {
  // Auth flow: 'login' | 'voice-otp' | 'counter-reg' | 'main'
  const [authScreen, setAuthScreen] = useState('login');

  // Permanent 4-Tab Navigation: 'zone' | 'tasks' | 'khata' | 'profile'
  const [activeTab, setActiveTab] = useState('zone');
  const [tasksSubTab, setTasksSubTab] = useState('challan'); // 'challan' | 'alerts' | 'renewal'
  const [khataSubTab, setKhataSubTab] = useState('agreement'); // 'agreement' | 'khata'

  // Home Bottom Sheet Expandable State
  const [sheetExpanded, setSheetExpanded] = useState(false);

  // Live Zone Map State: 'safe' (ZONE-A) | 'grace' (5-min corridor) | 'zone-b' (ZONE-B Red Zone)
  const [zonePos, setZonePos] = useState('safe');
  const [graceSec, setGraceSec] = useState(300); // 05:00 ticking countdown
  const [dutyOn, setDutyOn] = useState(true);

  // Single Source of Truth Live Incident States (Start ACTIVE to match Passenger V4 & Police V2!)
  const [challanPaid, setChallanPaid] = useState(false);
  const [challanMethod, setChallanMethod] = useState('বিকাশ');
  const [appealRecording, setAppealRecording] = useState(false);
  const [appealDone, setAppealDone] = useState(false);
  const [complaints, setComplaints] = useState([
    {
      id: '#CHK-410',
      title: 'অতিরিক্ত ভাড়া দাবি (৪৭৳ → ৮০৳)',
      area: 'ধানমন্ডি ২৭ → আসাদগেট',
      time: 'সকাল ১১:২০',
      proof: DRIVER.proofTrx,
      status: 'active',
    },
    {
      id: '#CHK-418',
      title: 'রুট ও জোন সীমানা নিয়ে অভিযোগ',
      area: 'সাতমসজিদ রোড → কলাবাগান',
      time: 'দুপুর ১২:০৫',
      proof: 'TRX-CHK-8509',
      status: 'active',
    },
  ]);
  const [complaintIdx, setComplaintIdx] = useState(0);
  const [complaintPaused, setComplaintPaused] = useState(false);
  const [complaintProgress, setComplaintProgress] = useState(0);
  const complaintElapsedRef = useRef(0);
  const [appealTarget, setAppealTarget] = useState(null);
  const [appealReason, setAppealReason] = useState('ভাড়া আগে ঠিক ছিল');
  const [appealVoiceNote, setAppealVoiceNote] = useState(false);
  const [complaintDetail, setComplaintDetail] = useState(null);
  const lastNonTasksTabRef = useRef('zone');

  const [jamaPaid, setJamaPaid] = useState(false);
  const [jamaPaying, setJamaPaying] = useState(false);
  const [jamaMethod, setJamaMethod] = useState('বিকাশ');
  const [jamaReceiptMeta, setJamaReceiptMeta] = useState(null);
  const lastNonKhataTabRef = useRef('zone');

  const [lostFound, setLostFound] = useState(false);
  const [permitRenewed, setPermitRenewed] = useState(false);
  const [renewalReceiptMeta, setRenewalReceiptMeta] = useState(null);
  const [paymentRequest, setPaymentRequest] = useState(null); // { type: 'jama'|'challan'|'renewal', title, amount, subtitle }
  const [successModal, setSuccessModal] = useState(null);

  // Driver Registration Form State
  const [regName, setRegName] = useState(DRIVER.name);
  const [regNid, setRegNid] = useState('১৯৮৮২৬১৪৮২০৭৪');
  const [regRickshawType, setRegRickshawType] = useState('প্যাডেল রিকশা');
  const [regGarage, setRegGarage] = useState(DRIVER.garageName);

  // Weighted Multi-Zone Trust Bonus (Clean trips simulation -> unlocks 94/100)
  const [cleanTripsBonus, setCleanTripsBonus] = useState(false);

  // Voice Khata State
  const [khata, setKhata] = useState(INITIAL_KHATA);
  const [micListening, setMicListening] = useState(false);

  // Button-Phone SMS Inbox (১৬২৪৭)
  const [smsInbox, setSmsInbox] = useState(INITIAL_SMS);
  const [fullscreenQr, setFullscreenQr] = useState(false);
  const [selectedSms, setSelectedSms] = useState(null);
  const [receipt, setReceipt] = useState(null); // 'challan' | 'jama' | 'agreement' | null
  const [trustModalOpen, setTrustModalOpen] = useState(false);

  // Login Biometric & Voice OTP State
  const [fingerPct, setFingerPct] = useState(0);
  const [fingerDone, setFingerDone] = useState(false);
  const [loginStatus, setLoginStatus] = useState('');
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [loginPhone, setLoginPhone] = useState('০১৭১৫-৮৮২৪০৯');
  const [loginPin, setLoginPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const fingerTimerRef = useRef(null);

  // Voice & Accessibility Settings (Controlled in Secret 5-Tap Modal)
  const [sunlightMode, setSunlightMode] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [autoVoice, setAutoVoice] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceCaption, setVoiceCaption] = useState('');

  // Secret 5-Tap Field Observation Modal + Silent LocalStorage Logs
  const [secretModalOpen, setSecretModalOpen] = useState(false);
  const [silentLogs, setSilentLogs] = useState(loadLogs);
  const logoTapsRef = useRef([]);

  // Toast
  const [toast, setToast] = useState(null);
  const toastRef = useRef(null);

  // Persist silent usability logs
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(silentLogs));
    } catch {
      // Ignore storage errors
    }
  }, [silentLogs]);

  const recordLog = useCallback((text) => {
    setSilentLogs((prev) => [{ id: `l-${Date.now()}-${Math.random()}`, time: nowTimeStr(), text }, ...prev].slice(0, 45));
  }, []);

  const showToast = useCallback((text) => {
    setToast(text);
    clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(null), 2500);
  }, []);

  const pushSms = useCallback((title, body, tone = 'emerald') => {
    setSmsInbox((prev) => [{ id: `sms-${Date.now()}`, sender: '16247 (চাকা)', time: 'এইমাত্র', title, body, tone }, ...prev]);
  }, []);

  // Bangla Web Speech API + Visual Subtitle Fallback
  const speakBn = useCallback(
    (text) => {
      setVoiceCaption(text);
      setIsSpeaking(true);
      try {
        if (autoVoice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = 'bn-BD';
          utter.rate = 0.94;
          const voices = window.speechSynthesis.getVoices();
          const bn = voices.find((v) => v.lang && (v.lang.includes('bn-BD') || v.lang.includes('bn-IN')));
          if (bn) utter.voice = bn;
          window.speechSynthesis.speak(utter);
        }
      } catch {
        // Subtitle banner handles visual fallback
      }
      setTimeout(() => setIsSpeaking(false), 2500);
      setTimeout(() => setVoiceCaption((prev) => (prev === text ? '' : prev)), 3500);
    },
    [autoVoice]
  );

  // Secret 5-Tap Logo Trigger (5 taps within 2.5s)
  const handleLogoTap = () => {
    const now = Date.now();
    const recent = logoTapsRef.current.filter((t) => now - t <= 2500);
    recent.push(now);
    logoTapsRef.current = recent;
    if (recent.length >= 5) {
      logoTapsRef.current = [];
      haptic(45);
      setSecretModalOpen(true);
      recordLog('গোপন ৫-ট্যাপ ফিল্ড অবজারভেশন মডাল খোলা হয়েছে');
    }
  };

  // Weighted Feedback Multi-Zone Score (Exact Formula: 72/100 initial -> 94/100 unlocked)
  const trust = useMemo(() => {
    const isClean = cleanTripsBonus || (challanPaid && lostFound);
    const rating = isClean ? 4.6 : 4.4;
    const activeComplaints = challanPaid || cleanTripsBonus ? 0 : 1;
    const ratingPts = Math.round((rating / 5.0) * 50); // 44 or 46
    const complaintPts = Math.max(0, 35 - activeComplaints * 18); // 17 or 35
    const disciplinePts = isClean ? 13 : 11; // max 15
    const score = Math.min(100, ratingPts + complaintPts + disciplinePts); // 72 or 94
    const unlocked = score >= 80;
    const needed = Math.max(0, 80 - score);
    return { rating, activeComplaints, ratingPts, complaintPts, disciplinePts, score, unlocked, needed };
  }, [challanPaid, lostFound, cleanTripsBonus]);

  // Pending actions count for Tab 2 red badge
  const pendingTasksCount = useMemo(() => {
    let c = 0;
    if (!challanPaid && !appealDone) c += 1;
    if (!lostFound) c += 1;
    if (!permitRenewed) c += 1;
    return c;
  }, [challanPaid, appealDone, lostFound, permitRenewed]);

  // Voice Khata totals
  const khataTotals = useMemo(() => {
    const income = khata.filter((x) => x.type === 'income').reduce((a, b) => a + b.amount, 0);
    const expense = khata.filter((x) => x.type === 'expense').reduce((a, b) => a + b.amount, 0);
    return { income, expense, net: income - expense };
  }, [khata]);

  useEffect(() => {
    if (activeTab !== 'khata') lastNonKhataTabRef.current = activeTab;
    if (activeTab !== 'tasks') lastNonTasksTabRef.current = activeTab;
  }, [activeTab]);

  // 6-second auto-cycle timer for featured complaint cards (resumes cleanly after hold/modal)
  useEffect(() => {
    if (activeTab !== 'tasks' || tasksSubTab !== 'alerts' || complaintPaused || complaints.length < 2 || appealTarget || complaintDetail) {
      return;
    }
    const id = setInterval(() => {
      complaintElapsedRef.current += 50;
      const pct = Math.min(100, (complaintElapsedRef.current / 6000) * 100);
      setComplaintProgress(pct);
      if (complaintElapsedRef.current >= 6000) {
        complaintElapsedRef.current = 0;
        setComplaintProgress(0);
        setComplaintIdx((i) => (i + 1) % complaints.length);
      }
    }, 50);
    return () => clearInterval(id);
  }, [activeTab, tasksSubTab, complaintPaused, complaints.length, appealTarget, complaintDetail]);

  // 5-Minute Grace Countdown Timer
  useEffect(() => {
    if (zonePos !== 'grace') return;
    const id = setInterval(() => setGraceSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [zonePos]);

  useEffect(() => () => clearInterval(fingerTimerRef.current), []);

  // Fingerprint / WebAuthn Passkey Login Handler with smooth demo-safe fallback
  const triggerFingerprint = async () => {
    if (fingerDone || fingerPct > 0 || otpVerifying) return;
    haptic(25);
    setLoginStatus('আঙুলের ছাপ যাচাই হচ্ছে...');

    let webAuthnReady = false;
    try {
      if (
        typeof window !== 'undefined' &&
        window.PublicKeyCredential &&
        typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function'
      ) {
        webAuthnReady = await Promise.race([
          window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(),
          new Promise((resolve) => setTimeout(() => resolve(false), 350)),
        ]);
      }
    } catch {
      webAuthnReady = false;
    }

    const start = Date.now();
    clearInterval(fingerTimerRef.current);
    fingerTimerRef.current = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / 700) * 100);
      setFingerPct(pct);
      if (pct >= 100) {
        clearInterval(fingerTimerRef.current);
        setFingerDone(true);
        setLoginStatus('যাচাই সফল! প্রবেশ করছেন...');
        haptic(45);
        recordLog(webAuthnReady ? 'লগইন: WebAuthn বায়োমেট্রিক যাচাই সফল' : 'লগইন: আঙুলের ছাপ সফল (ডেমো ফলব্যাক)');
        speakBn('আঙুলের ছাপ যাচাই হয়েছে। স্বাগতম কামাল ভাই।');
        setTimeout(() => {
          setFingerDone(false);
          setFingerPct(0);
          setLoginStatus('');
          setAuthScreen('main');
        }, 480);
      }
    }, 28);
  };

  // Voice OTP Keypad
  const handleOtpKey = (k) => {
    haptic(14);
    if (k === 'del') {
      setOtpDigits((prev) => {
        const copy = [...prev];
        for (let i = 5; i >= 0; i--) {
          if (copy[i]) {
            copy[i] = '';
            break;
          }
        }
        return copy;
      });
      return;
    }
    setOtpDigits((prev) => {
      const idx = prev.findIndex((x) => !x);
      if (idx === -1) return prev;
      const copy = [...prev];
      copy[idx] = k;
      return copy;
    });
  };

  const confirmVoiceOtp = () => {
    if (otpVerifying || fingerPct > 0 || fingerDone) return;
    haptic(35);
    setOtpVerifying(true);
    setLoginStatus('১৬২৪৭ ভয়েস OTP যাচাই হচ্ছে...');
    setOtpDigits(['৫', '৮', '২', '৯', '১', '৪']);
    recordLog('লগইন: ভয়েস কল OTP (১৬২৪৭) সফল');
    speakBn('ওটিপি যাচাই হয়েছে। স্বাগতম কামাল ভাই।');
    setTimeout(() => {
      setOtpVerifying(false);
      setLoginStatus('');
      setAuthScreen('main');
    }, 520);
  };

  // Role switcher: যাত্রী routes to /passenger; গ্যারেজ shows a brief notice
  const handleRoleTap = (role) => {
    if (role === 'driver') return;
    haptic(12);
    if (role === 'passenger') {
      window.location.assign('/passenger');
      return;
    }
    showToast('গ্যারেজ পোর্টাল আলাদা — এখানে চালক হিসেবেই লগইন হবে');
  };

  const toggleLoginVoice = () => {
    haptic(12);
    if (autoVoice) {
      setAutoVoice(false);
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // ignore
      }
    } else {
      setAutoVoice(true);
    }
  };

  const handleCompletePayment = (type, method) => {
    setPaymentRequest(null);
    const rcpId = `RCP-${String(Date.now()).slice(-6)}`;
    const paidTime = nowTimeStr();

    if (type === 'challan') {
      setChallanMethod(method);
      setChallanPaid(true);
      recordLog(`ই-চালান ECH-2026-9042 (২০০৳ • ${method} • ${rcpId}) পরিশোধ`);
      pushSms(
        `ই-চালান পরিশোধ রসিদ (${rcpId})`,
        `২০০৳ (${method}) সরকারি কোষাগারে জমা হয়েছে। অভিযোগ #CHK-410 সমাধানকৃত। প্লেট: DNCC-14820।`,
        'emerald'
      );
      showToast('ই-চালান ২০০৳ পরিশোধ ও ডিজিটাল রসিদ তৈরি হয়েছে ✓');
      speakBn('২০০ টাকা ই-চালান পরিশোধ হয়েছে। আপনার ফোনে সরকারি রসিদ এসেছে।');
      setSuccessModal({
        title: 'ই-চালান পরিশোধ সম্পন্ন!',
        subtitle: `২০০৳ (${method}) সরকারি কোষাগারে সফলভাবে জমা হয়েছে।`,
        chips: [DRIVER.plate, DRIVER.complaintId, rcpId],
        receiptKey: 'challan',
        ctaLabel: 'ঠিক আছে ✓',
      });
      return;
    }

    if (type === 'renewal') {
      setRenewalReceiptMeta({ id: rcpId, time: paidTime, method });
      setPermitRenewed(true);
      recordLog(`পারমিট নবায়ন সম্পন্ন (${method} • ${rcpId})`);
      pushSms(
        `জোন পারমিট নবায়ন সফল (${rcpId})`,
        `৫০০৳ (${method}) পরিশোধে সবুজ জোন (ZONE-A) পারমিট ১৫ জানু ২০২৮ পর্যন্ত নবায়ন হয়েছে।`,
        'emerald'
      );
      showToast('পারমিট ১৫ জানু ২০২৮ পর্যন্ত নবায়ন হয়েছে ✓');
      speakBn('আপনার সবুজ জোন পারমিট ২০২৮ সাল পর্যন্ত নবায়ন সম্পন্ন হয়েছে।');
      setSuccessModal({
        title: 'পারমিট নবায়ন সফল!',
        subtitle: `${DRIVER.zoneName} পারমিট ১৫ জানু ২০২৮ পর্যন্ত নবায়ন হয়েছে।`,
        chips: [DRIVER.plate, DRIVER.zoneCode, `${toBn(DRIVER.renewalFee)}৳ • ${method}`],
        receiptKey: 'renewal',
        ctaLabel: 'ঠিক আছে ✓',
      });
      return;
    }

    // Daily Jama (500 BDT)
    setJamaMethod(method);
    setJamaPaying(true);
    setTimeout(() => {
      setJamaReceiptMeta({ id: rcpId, time: paidTime, method });
      setJamaPaid(true);
      setJamaPaying(false);
      setKhata((prev) => [{ id: `j-${Date.now()}`, type: 'expense', title: `গ্যারেজ জমা (${method})`, amount: 500, time: 'এইমাত্র' }, ...prev]);
      recordLog(`দৈনিক জমা ৫০০৳ পরিশোধ (${method} • ${rcpId})`);
      pushSms(
        `গ্যারেজ জমা রসিদ (${rcpId})`,
        `মায়ের দোয়া গ্যারেজে আজকের স্থির জমা ৫০০৳ (${method}) পরিশোধ হয়েছে।`,
        'emerald'
      );
      showToast('৫০০৳ জমা পরিশোধ ও ডিজিটাল রসিদ তৈরি হয়েছে ✓');
      speakBn('৫০০ টাকা গ্যারেজ জমা পরিশোধ হয়েছে এবং ডিজিটাল রসিদ তৈরি হয়েছে।');
      setSuccessModal({
        title: 'আজকের জমা সম্পন্ন!',
        subtitle: `${DRIVER.garageName}-এ স্থির জমা ৫০০৳ (${method}) পরিশোধ হয়েছে।`,
        chips: [DRIVER.plate, rcpId, '৫০০৳ / ৫০০৳'],
        receiptKey: 'jama',
        ctaLabel: 'ঠিক আছে ✓',
      });
    }, 360);
  };

  const handleVoiceAppeal = () => {
    if (appealRecording || appealDone) return;
    haptic(25);
    setAppealRecording(true);
    speakBn('বলুন কামাল ভাই, আপনার আপিল রেকর্ড হচ্ছে...');
    setTimeout(() => {
      setAppealRecording(false);
      setAppealDone(true);
      haptic(40);
      recordLog('ভয়েস আপিল জমা (APL-2026-109)');
      pushSms(
        'ভয়েস আপিল গৃহীত (APL-2026-109)',
        'ই-চালানের বিরুদ্ধে আপনার ভয়েস আপিল গৃহীত হয়েছে। ২৪ ঘণ্টায় SMS-এ সিদ্ধান্ত জানানো হবে।',
        'amber'
      );
      showToast('ভয়েস আপিল APL-2026-109 জমা হয়েছে ✓');
      speakBn('আপনার ভয়েস আপিল জমা হয়েছে। ২৪ ঘণ্টায় ফোনে জানানো হবে।');
    }, 1500);
  };

  const handleLostFound = () => {
    haptic(35);
    setLostFound(true);
    recordLog('হারানো ব্যাগ #LST-208 উদ্ধার');
    pushSms(
      'হারানো জিনিস উদ্ধার (#LST-208)',
      'ধন্যবাদ কামাল ভাই! কালো ব্যাকপ্যাকটি মায়ের দোয়া গ্যারেজে জমা দেওয়ার তথ্য ১৬২৪৭ মাধ্যমে যাত্রীকে জানানো হয়েছে।',
      'emerald'
    );
    showToast('গ্যারেজ ও ১৬২৪৭-এ SMS পাঠানো হয়েছে ✓');
    speakBn('ধন্যবাদ কামাল ভাই! কালো ব্যাকপ্যাক পাওয়ার খবর গ্যারেজ ও ১৬২৪৭-এ জানানো হয়েছে।');
    setSuccessModal({
      title: 'জিনিস উদ্ধারের তথ্য পাঠানো হয়েছে!',
      subtitle: 'যাত্রী ও গ্যারেজকে ১৬২৪৭ মাধ্যমে নিরাপদে জানানো হয়েছে।',
      chips: [DRIVER.lostId, DRIVER.garageName, '১৬২৪৭ SMS ✓'],
      ctaLabel: 'ঠিক আছে ✓',
    });
  };

  const addKhataItem = (type, title, amount) => {
    haptic(18);
    setKhata((prev) => [{ id: `k-${Date.now()}`, type, title, amount, time: 'এইমাত্র' }, ...prev]);
    recordLog(`খাতা: ${title} (${type === 'income' ? '+' : '−'}${toBn(amount)}৳)`);
    showToast(`${title} (${toBn(amount)}৳) খাতায় যোগ হয়েছে`);
    speakBn(`${title}, ${toBn(amount)} টাকা খাতায় লেখা হয়েছে।`);
  };

  const triggerKhataMic = () => {
    if (micListening) return;
    haptic(25);
    setMicListening(true);
    speakBn('বলুন কামাল ভাই, আমি শুনছি...');
    setTimeout(() => {
      setMicListening(false);
      addKhataItem('income', 'ধানমন্ডি ৩২ ট্রিপ (মুখে বলা)', 50);
    }, 1400);
  };

  const resetDemo = () => {
    haptic(25);
    setAuthScreen('login');
    setActiveTab('zone');
    setTasksSubTab('challan');
    setKhataSubTab('agreement');
    setSheetExpanded(false);
    setZonePos('safe');
    setGraceSec(300);
    setDutyOn(true);
    setChallanPaid(false);
    setAppealDone(false);
    setComplaints([
      {
        id: '#CHK-410',
        title: 'অতিরিক্ত ভাড়া দাবি (৪৭৳ → ৮০৳)',
        area: 'ধানমন্ডি ২৭ → আসাদগেট',
        time: 'সকাল ১১:২০',
        proof: DRIVER.proofTrx,
        status: 'active',
      },
      {
        id: '#CHK-418',
        title: 'রুট ও জোন সীমানা নিয়ে অভিযোগ',
        area: 'সাতমসজিদ রোড → কলাবাগান',
        time: 'দুপুর ১২:০৫',
        proof: 'TRX-CHK-8509',
        status: 'active',
      },
    ]);
    complaintElapsedRef.current = 0;
    setComplaintIdx(0);
    setComplaintProgress(0);
    setAppealTarget(null);
    setComplaintDetail(null);
    setJamaPaid(false);
    setJamaPaying(false);
    setJamaReceiptMeta(null);
    setLostFound(false);
    setPermitRenewed(false);
    setRenewalReceiptMeta(null);
    setPaymentRequest(null);
    setCleanTripsBonus(false);
    setKhata(INITIAL_KHATA);
    setSmsInbox(INITIAL_SMS);
    setOtpDigits(['', '', '', '', '', '']);
    setSilentLogs([{ id: `rst-${Date.now()}`, time: nowTimeStr(), text: 'সম্পূর্ণ ডেমো রিসেট করা হয়েছে' }]);
    setSecretModalOpen(false);
    setSelectedSms(null);
    setReceipt(null);
    setSuccessModal(null);
    showToast('সম্পূর্ণ ডেমো রিসেট হয়েছে');
  };

  const copyLogs = () => {
    const text = silentLogs.map((l) => `${l.time} — ${l.text}`).join('\n');
    try {
      navigator.clipboard?.writeText(text);
    } catch {
      // Ignore if unsupported
    }
    showToast('ইউজেবিলিটি লগ কপি হয়েছে ✓');
  };

  const handleSubmitComplaintAppeal = () => {
    if (!appealTarget) return;
    haptic(35);
    const targetId = appealTarget.id;
    setComplaints((prev) =>
      prev.map((c) => (c.id === targetId ? { ...c, status: 'appealed', appealReason, appealVoice: appealVoiceNote } : c))
    );
    recordLog(`অভিযোগ ${targetId} আপিল জমা (${appealReason}${appealVoiceNote ? ' • ভয়েস নোট' : ''})`);
    showToast(`অভিযোগ ${targetId} আপিল জমা হয়েছে — পর্যালোচনাধীন ✓`);
    speakBn(`আপনার ${targetId} অভিযোগের আপিল জমা হয়েছে। এটি এখন পর্যালোচনাধীন।`);
    setAppealTarget(null);
    setAppealVoiceNote(false);
    setSuccessModal({
      title: 'আপিল জমা হয়েছে!',
      subtitle: 'আপনার অভিযোগের আপিল এখন পর্যালোচনাধীন। ২৪ ঘণ্টায় SMS-এ জানানো হবে।',
      chips: [targetId, appealReason, 'পর্যালোচনাধীন'],
      ctaLabel: 'ঠিক আছে ✓',
    });
  };

  const handleCompleteRegistration = () => {
    haptic(35);
    recordLog(`চালক নিবন্ধন সম্পন্ন (${regName} • ${regRickshawType} • ${regGarage})`);
    pushSms(
      'চাকা চালক নিবন্ধন সফল',
      `${regName}, আপনার ${DRIVER.plate} (${DRIVER.zoneCode}) ও ${regGarage} নিবন্ধিত হয়েছে।`,
      'emerald'
    );
    speakBn('অভিনন্দন কামাল ভাই! আপনার চালক নিবন্ধন সফল হয়েছে।');
    setSuccessModal({
      title: 'চালক নিবন্ধন সফল!',
      subtitle: `${regName} • ${regGarage}-এর সাথে আপনার ডিজিটাল প্লেট যুক্ত হয়েছে।`,
      chips: [DRIVER.plate, DRIVER.code, DRIVER.zoneCode, regRickshawType],
      ctaLabel: 'চালক পোর্টালে প্রবেশ করুন →',
      onContinue: () => setAuthScreen('main'),
    });
  };

  const formatMMSS = (s) => `${toBn(String(Math.floor(s / 60)).padStart(2, '0'))}:${toBn(String(s % 60).padStart(2, '0'))}`;

  // Adaptive Contrast & Large Font
  const borderCls = sunlightMode
    ? 'border-2 border-slate-500 shadow-sm'
    : 'shadow-[0_10px_28px_-10px_rgba(15,33,55,0.11),0_2px_6px_rgba(15,33,55,0.04)] ring-1 ring-slate-900/[0.04]';
  const mutedCls = sunlightMode ? 'text-[#0F2137]' : 'text-[#475569]';

  const receiptData = (() => {
    if (receipt === 'challan')
      return {
        title: 'ই-চালান পরিশোধ রসিদ',
        status: 'পরিশোধিত ✓',
        amount: `${toBn(DRIVER.challanFine)} টাকা`,
        rows: [
          ['প্লেট', DRIVER.plate],
          ['রিকশা কোড', DRIVER.code],
          ['অভিযোগ', DRIVER.complaintId],
          ['পদ্ধতি', challanMethod],
          ['অফিসার', DRIVER.challanOfficer],
        ],
        tech: [
          ['ই-চালান নম্বর', DRIVER.challanId],
          ['প্রমাণ নম্বর', DRIVER.proofTrx],
        ],
      };
    if (receipt === 'jama')
      return {
        title: 'গ্যারেজ জমা রসিদ',
        status: 'পরিশোধিত ✓',
        amount: `${toBn(DRIVER.dailyJama)} টাকা (500 BDT)`,
        rows: [
          ['চালক', DRIVER.name],
          ['প্লেট ও কোড', `${DRIVER.plate} • ${DRIVER.code}`],
          ['গ্যারেজ', DRIVER.garageName],
          ['মালিক', DRIVER.ownerName],
          ['পদ্ধতি', jamaReceiptMeta?.method || jamaMethod],
          ['সময়', jamaReceiptMeta?.time || 'আজ'],
          ['রসিদ নং', jamaReceiptMeta?.id || DRIVER.jamaReceiptId],
        ],
        tech: [['চুক্তি নম্বর', DRIVER.agreementId]],
      };
    if (receipt === 'renewal')
      return {
        title: 'জোন পারমিট নবায়ন রসিদ',
        status: 'নবায়নকৃত ✓',
        amount: `${toBn(DRIVER.renewalFee)} টাকা (500 BDT)`,
        rows: [
          ['চালক', DRIVER.name],
          ['প্লেট ও কোড', `${DRIVER.plate} • ${DRIVER.code}`],
          ['জোন', `${DRIVER.zoneCode} • ${DRIVER.zoneName}`],
          ['নতুন মেয়াদ', '১৫ জানু ২০২৮'],
          ['পদ্ধতি', renewalReceiptMeta?.method || 'বিকাশ'],
          ['সময়', renewalReceiptMeta?.time || 'আজ'],
          ['রসিদ নং', renewalReceiptMeta?.id || 'RCP-RNW-2026'],
        ],
        tech: [['পারমিট রেফারেন্স', `${DRIVER.plate}-${DRIVER.zoneCode}`]],
      };
    if (receipt === 'agreement')
      return {
        title: 'ডিজিটাল চুক্তি',
        status: 'সক্রিয় ✓',
        amount: `${toBn(DRIVER.dailyJama)} টাকা / দিন`,
        rows: [
          ['গ্যারেজ', DRIVER.garageName],
          ['মালিক', DRIVER.ownerName],
          ['রিকশা প্লেট', DRIVER.plate],
          ['শিফট সময়', DRIVER.shiftTime],
        ],
        tech: [['চুক্তি নম্বর', DRIVER.agreementId]],
      };
    return null;
  })();

  // Map Zone Status Color
  const pinColor =
    zonePos === 'safe' || (zonePos === 'zone-b' && trust.unlocked)
      ? '#009E5C'
      : zonePos === 'grace'
      ? '#F5A623'
      : '#E62E2D';

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';

  if (pathname === '/passenger/login' || pathname.startsWith('/passenger/login/')) {
    return <PassengerLogin />;
  }

  if (pathname === '/passenger' || pathname.startsWith('/passenger/')) {
    return <PassengerApp />;
  }

  if (pathname === '/landing' || pathname.startsWith('/landing/')) {
    return <ChakaLanding />;
  }

  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
    return <AdminLogin />;
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <AdminLanding
        onEnterAdmin={() => {
          window.location.assign('/');
        }}
      />
    );
  }

  if (pathname === '/traffic/login' || pathname.startsWith('/traffic/login/')) {
    return <TrafficLogin />;
  }

  if (pathname === '/traffic' || pathname.startsWith('/traffic/')) {
    return <TrafficApp />;
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-[100dvh] w-full bg-[#EFE9DC] font-bn text-[#0F2137]">
      <GlobalStyles />

      {/* Unified Mobile-First App Shell: full-bleed on mobile (<640px), centered 430px on desktop */}
      <div className="relative w-full min-h-[100dvh] mx-0 rounded-none border-0 shadow-none sm:max-w-[430px] sm:mx-auto sm:min-h-[100dvh] sm:border-x sm:border-[#E8DEC8] sm:shadow-2xl bg-[#FBF7F0] flex flex-col overflow-x-hidden">
        {/* Floating Bangla Voice Subtitle Banner */}
        {voiceCaption && (
          <div className="anim-fade-up fixed top-3 inset-x-0 sm:max-w-[430px] sm:mx-auto px-3 z-50 pointer-events-none">
            <div className="rounded-2xl bg-[#FFFBEB] border-2 border-[#F5A623] px-3.5 py-2.5 shadow-xl flex items-center gap-2.5">
              <span className="inline-flex items-center gap-[2px] h-4 shrink-0">
                <span className="w-[2.5px] h-full rounded-full bg-[#F5A623] anim-w1" />
                <span className="w-[2.5px] h-full rounded-full bg-[#E62E2D] anim-w2" />
                <span className="w-[2.5px] h-full rounded-full bg-[#009E5C] anim-w3" />
              </span>
              <p className="text-[12px] font-bold text-[#0F2137] leading-snug">{voiceCaption}</p>
            </div>
          </div>
        )}

        {/* Toast Banner */}
        {toast && (
          <div className="anim-fade-up fixed top-20 inset-x-0 sm:max-w-[430px] sm:mx-auto px-4 z-50 pointer-events-none">
            <div className="rounded-2xl bg-[#0F2137] text-white px-4 py-2.5 shadow-xl flex items-center gap-2 text-[12px] font-bold">
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
              <span>{toast}</span>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 1. PASSWORDLESS LOW-LITERACY LOGIN (ROLE-LOCKED TO DRIVER)        */}
        {/* ================================================================= */}
        {authScreen === 'login' && (
          <div className="anim-fade-up relative flex-1 bg-[#FBF7F0] flex flex-col overflow-hidden p-0 sm:p-2.5">
            <div className="relative flex-1 bg-white rounded-none sm:rounded-[28px] shadow-none sm:shadow-[0_14px_34px_-14px_rgba(15,33,55,0.12)] ring-0 sm:ring-1 sm:ring-slate-900/[0.04] flex flex-col overflow-hidden">
              <RickshawCornerFlourish position="top-left" size={38} opacity={0.16} />
              <RickshawCornerFlourish position="top-right" size={38} opacity={0.16} />
              <div className="relative z-10 flex-1 flex flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] overflow-y-auto no-scrollbar">
            {/* Brand: wheel emblem + wordmark (5-tap secret trigger) */}
            <div className="flex flex-col items-center text-center">
              <button type="button" onClick={handleLogoTap} className="flex items-center gap-2.5 cursor-pointer select-none" aria-label="চাকা">
                <span className="anim-logo-wheel inline-flex shrink-0">
                  <ChakaLogo size={46} />
                </span>
                <span className="anim-logo-word text-[34px] font-bold text-[#0F2137] leading-none">চাকা</span>
              </button>
              <h1 className="mt-4 text-[25px] font-bold text-[#0F2137] leading-tight">স্বাগতম!</h1>
              <p className={`mt-1 text-[12.5px] ${mutedCls}`}>চালক পোর্টাল • মোবাইল নম্বর দিয়ে লগইন করুন</p>
            </div>

            {/* Role switcher: যাত্রী (/passenger) | চালক ✓ | গ্যারেজ */}
            <div className="mt-5 grid grid-cols-3 gap-1 p-1 rounded-full bg-[#F1F5F9]" role="tablist" aria-label="ভূমিকা">
              {[
                { id: 'passenger', label: 'যাত্রী', href: '/passenger' },
                { id: 'driver', label: 'চালক ✓' },
                { id: 'garage', label: 'গ্যারেজ' },
              ].map((r) =>
                r.href ? (
                  <a
                    key={r.id}
                    href={r.href}
                    role="tab"
                    aria-selected={false}
                    onClick={() => haptic(12)}
                    className="min-h-[40px] rounded-full text-[13px] font-bold transition cursor-pointer text-[#475569] hover:text-[#0F2137] flex items-center justify-center"
                  >
                    {r.label}
                  </a>
                ) : (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={r.id === 'driver'}
                    onClick={() => handleRoleTap(r.id)}
                    className={`min-h-[40px] rounded-full text-[13px] font-bold transition cursor-pointer ${
                      r.id === 'driver' ? 'bg-[#009E5C] text-white shadow-sm' : 'text-[#475569]'
                    }`}
                  >
                    {r.label}
                  </button>
                )
              )}
            </div>

            {/* Phone */}
            <div className="mt-5">
              <label htmlFor="login-phone" className="block text-[12.5px] font-bold text-[#0F2137] mb-1.5">
                চালকের মোবাইল নম্বর
              </label>
              <div className="flex items-center gap-2.5 min-h-[50px] rounded-2xl bg-[#FBF7F0] shadow-[inset_0_1px_2px_rgba(15,33,55,0.04)] ring-1 ring-slate-900/[0.06] px-3 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#009E5C]/60 focus-within:shadow-[0_4px_14px_-4px_rgba(0,158,92,0.18)] transition-all">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-white ring-1 ring-slate-900/[0.06] text-[12px] font-bold tabular-nums text-[#0F2137] shrink-0">
                  <span aria-hidden="true">🇧🇩</span>
                  <span className="font-en">+88</span>
                </span>
                <input
                  id="login-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  className="flex-1 min-w-0 bg-transparent outline-none text-[15px] font-bold tabular-nums text-[#0F2137]"
                />
              </div>

              {(loginPhone.replace(/[^0-9০-৯]/g, '').includes('১৭১৫৮৮২৪০৯') ||
                loginPhone.replace(/[^0-9০-৯]/g, '').includes('1715882409')) && (
                <div className="mt-2 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#E6F7EE]/85 ring-1 ring-[#009E5C]/15">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#009E5C] shrink-0" />
                    <span className="text-[11.5px] font-bold text-[#00824B] truncate">
                      <span className="font-en">{DRIVER.plate}</span> • মায়ের দোয়া গ্যারেজ
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      haptic(12);
                      speakBn(
                        'কামাল ভাই, আপনার নম্বর আগে থেকেই দেওয়া আছে। পিন লাগবে না — সবুজ বোতামে চাপ দিয়ে অথবা আঙুলের ছাপ দিয়ে সরাসরি ঢুকুন।'
                      );
                    }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#00824B] text-[10.5px] font-bold ring-1 ring-[#009E5C]/20 shrink-0 active:scale-95 transition-transform cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" /> শুনুন
                  </button>
                </div>
              )}
            </div>

            {/* Optional 6-digit PIN (strictly 6 dots, no heavy boxes) */}
            <div className="mt-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-pin" className="text-[12.5px] font-bold text-[#0F2137]">
                  ৬-সংখ্যার পিন <span className={`font-medium text-[11px] ${mutedCls}`}>(ঐচ্ছিক)</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    haptic(15);
                    recordLog('পিন ভুলে গেছেন: ভয়েস কল OTP (১৬২৪৭)');
                    setAuthScreen('voice-otp');
                    speakBn('১৬২৪৭ থেকে ফোন কল এসেছে। আপনার কোড: পাঁচ, আট, দুই, নয়, এক, চার।');
                  }}
                  className="text-[11.5px] font-semibold text-[#0F2137] hover:text-[#00824B] cursor-pointer"
                >
                  পিন ভুলে গেছেন?
                </button>
              </div>
              <div className="relative flex items-center justify-between gap-2 min-h-[48px] rounded-2xl bg-[#FBF7F0] shadow-[inset_0_1px_2px_rgba(15,33,55,0.04)] ring-1 ring-slate-900/[0.06] px-3.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#009E5C]/60 focus-within:shadow-[0_4px_14px_-4px_rgba(0,158,92,0.18)] transition-all">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Lock className="w-[17px] h-[17px] text-[#64748B] shrink-0" />
                  <div className="flex items-center gap-2.5 tabular-nums" aria-hidden="true">
                    {[0, 1, 2, 3, 4, 5].map((idx) => {
                      const char = loginPin[idx];
                      if (showPin && char) {
                        return (
                          <span key={idx} className="w-3 text-center font-en text-[15px] font-bold text-[#0F2137]">
                            {char}
                          </span>
                        );
                      }
                      return (
                        <span
                          key={idx}
                          className={`w-2.5 h-2.5 rounded-full transition-all ${
                            char ? 'bg-[#009E5C] scale-110' : 'bg-slate-300'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
                <input
                  id="login-pin"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={6}
                  value={loginPin}
                  onFocus={() => showToast('পিন ঐচ্ছিক — সরাসরি লগইন বা আঙুলের ছাপ ব্যবহার করুন')}
                  onChange={(e) => setLoginPin(e.target.value.replace(/[^0-9০-৯]/g, '').slice(0, 6))}
                  className="absolute inset-y-0 left-0 right-16 opacity-0 cursor-text"
                  aria-label="৬-সংখ্যার পিন (ঐচ্ছিক)"
                />
                <div className="relative z-10 flex items-center gap-1 shrink-0">
                  {loginPin.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        haptic(10);
                        setLoginPin('');
                      }}
                      aria-label="পিন মুছুন"
                      className="p-1 text-[#64748B] hover:text-[#E62E2D] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    aria-label={showPin ? 'পিন লুকান' : 'পিন দেখান'}
                    className="p-1 text-[#64748B] hover:text-[#0F2137] cursor-pointer"
                  >
                    {showPin ? <EyeOff className="w-[17px] h-[17px]" /> : <Eye className="w-[17px] h-[17px]" />}
                  </button>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={toggleLoginVoice}
                  aria-pressed={autoVoice}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                    autoVoice ? 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#F5A623]/40' : 'bg-slate-100 text-[#475569]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  {autoVoice ? 'বাংলা ভয়েস চালু' : 'বাংলা ভয়েস বন্ধ'}
                </button>
                <span className="text-[11px] text-[#64748B]">পিন ছাড়াও লগইন করা যাবে</span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-5 space-y-2.5">
              {loginStatus && (
                <p
                  role="status"
                  aria-live="polite"
                  className="anim-fade-up text-center text-[12px] font-bold text-[#00824B] bg-[#E6F7EE] rounded-xl py-1.5 px-3"
                >
                  {loginStatus}
                </p>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.975 }}
                transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                onClick={confirmVoiceOtp}
                disabled={fingerPct > 0 || fingerDone || otpVerifying}
                className="w-full min-h-[54px] rounded-2xl bg-[#009E5C] hover:bg-[#008C51] text-white text-[15.5px] font-bold flex items-center justify-center gap-2 shadow-[0_10px_24px_-6px_rgba(0,158,92,0.36)] transition-colors cursor-pointer disabled:opacity-70"
              >
                <span>{otpVerifying ? 'লগইন হচ্ছে...' : 'চালক হিসেবে লগইন করুন'}</span>
                {!otpVerifying && <ArrowRight className="w-4 h-4" />}
              </motion.button>

              <div className="grid grid-cols-2 gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.975 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  onClick={triggerFingerprint}
                  disabled={fingerPct > 0 || fingerDone || otpVerifying}
                  className={`relative overflow-hidden min-h-[46px] rounded-2xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    fingerDone
                      ? 'bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]/30'
                      : 'bg-[#FBF7F0] text-[#0F2137] ring-1 ring-slate-900/[0.07] hover:bg-white'
                  }`}
                >
                  {fingerPct > 0 && !fingerDone && (
                    <span
                      className="absolute inset-y-0 left-0 bg-[#009E5C]/12 transition-all duration-75 pointer-events-none"
                      style={{ width: `${fingerPct}%` }}
                    />
                  )}
                  {fingerDone ? (
                    <Check className="w-4 h-4 relative z-10 text-[#009E5C]" strokeWidth={3} />
                  ) : (
                    <Fingerprint className="w-4 h-4 relative z-10 text-[#009E5C]" />
                  )}
                  <span className="relative z-10">
                    {fingerDone ? 'সফল!' : fingerPct > 0 ? `${toBn(Math.round(fingerPct))}%` : 'আঙুলের ছাপ'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.975 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  onClick={() => {
                    haptic(15);
                    recordLog('ভয়েস OTP স্ক্রিন খোলা হয়েছে (১৬২৪৭)');
                    setAuthScreen('voice-otp');
                    speakBn('১৬২৪৭ থেকে ফোন কল এসেছে। আপনার কোড: পাঁচ, আট, দুই, নয়, এক, চার।');
                  }}
                  disabled={fingerPct > 0 || fingerDone || otpVerifying}
                  className="min-h-[46px] rounded-2xl bg-[#FBF7F0] text-[#0F2137] ring-1 ring-slate-900/[0.07] hover:bg-white text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 text-[#009E5C]" />
                  <span>ভয়েস OTP</span>
                </motion.button>
              </div>
            </div>

            {/* Quiet Offline Helper & Footer */}
            <div className="mt-auto pt-4 pb-1.5 text-center space-y-2">
              <a
                href="sms:16247?body=CHAKA%20K74-39M"
                className="inline-flex items-center justify-center gap-1 text-[12px] font-semibold text-[#00824B] hover:underline"
              >
                বাটন ফোন SMS হেল্পলাইন (১৬২৪৭) <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <p className={`text-[12.5px] ${mutedCls}`}>
                অ্যাকাউন্ট নেই?{' '}
                <button
                  type="button"
                  onClick={() => {
                    haptic(15);
                    setAuthScreen('counter-reg');
                  }}
                  className="font-bold text-[#00824B] hover:underline cursor-pointer"
                >
                  চালক নিবন্ধন করুন
                </button>
              </p>
            </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 2. VOICE CALL OTP VIEW                                            */}
        {/* ================================================================= */}
        {authScreen === 'voice-otp' && (
          <div className="anim-fade-up flex-1 bg-[#FBF7F0] flex flex-col justify-between">
            <FloatingNavCard
              title="১৬২৪৭ ভয়েস কল OTP"
              subtitle="ফোন কলে শোনা ৬-সংখ্যার কোড"
              chipLabel="লগইন"
              onChipClick={() => setAuthScreen('login')}
              onLogoTap={handleLogoTap}
              speaking={isSpeaking}
              voiceLabel="আবার শুনুন"
              onVoice={() => speakBn('আপনার কোড: পাঁচ, আট, দুই, নয়, এক, চার।')}
            />

            <div className="px-5 pb-[max(1rem,env(safe-area-inset-bottom))] flex-1 flex flex-col justify-between gap-3 pt-2">
              <HeritageCard folkTrim index={0} className="rounded-3xl bg-white shadow-[0_10px_26px_-10px_rgba(0,158,92,0.18)] ring-1 ring-[#009E5C]/20 p-3.5 pt-4 flex items-center gap-3">
                <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                  <span className="anim-radar absolute inset-0 rounded-full bg-[#009E5C]/30" />
                  <div className="relative z-10 w-11 h-11 rounded-full bg-[#009E5C] text-white flex items-center justify-center">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <p className="text-[14.5px] font-bold text-[#0F2137]">১৬২৪৭ ভয়েস কল চালু</p>
                  <p className="text-[13px] font-bold text-[#00824B]">কোড: ৫ • ৮ • ২ • ৯ • ১ • ৪</p>
                </div>
              </HeritageCard>

              <HeritageCard index={1} className="grid grid-cols-6 gap-1.5">
                {otpDigits.map((d, i) => (
                  <div
                    key={i}
                    className={`h-[48px] rounded-xl flex items-center justify-center text-[20px] font-bold transition-all ${
                      d ? 'bg-[#FFFBEB] ring-2 ring-[#F5A623] text-[#0F2137] shadow-xs' : 'bg-white ring-1 ring-slate-900/[0.06] text-slate-300 shadow-2xs'
                    }`}
                  >
                    {d || '•'}
                  </div>
                ))}
              </HeritageCard>

              <button
                type="button"
                onClick={confirmVoiceOtp}
                className="w-full min-h-[54px] rounded-2xl bg-[#009E5C] text-white text-[15px] font-bold shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.98] transition-transform cursor-pointer"
              >
                অটো-বসান ও ঢুকুন ✓
              </button>

              <div className="grid grid-cols-3 gap-2">
                {['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', 'মুছুন', '০', '✓'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      if (k === 'মুছুন') handleOtpKey('del');
                      else if (k === '✓') confirmVoiceOtp();
                      else handleOtpKey(k);
                    }}
                    className={`h-[50px] rounded-2xl text-[18px] font-bold active:scale-95 transition-transform cursor-pointer ${
                      k === '✓'
                        ? 'bg-[#0F2137] text-white shadow-sm'
                        : k === 'মুছুন'
                        ? 'bg-[#FEF2F2] text-[#E62E2D] text-[13px]'
                        : 'bg-white shadow-2xs ring-1 ring-slate-900/[0.05] text-[#0F2137]'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 3. DRIVER REGISTRATION FORM (FIGMA-ALIGNED)                       */}
        {/* ================================================================= */}
        {authScreen === 'counter-reg' && (
          <div className="anim-fade-up flex-1 bg-[#FBF7F0] flex flex-col justify-between overflow-hidden">
            <FloatingNavCard
              title="চালক নিবন্ধন ফর্ম"
              subtitle="নতুন চালক • ওয়ার্ড কাউন্টার ও গ্যারেজ"
              chipLabel="লগইন"
              onChipClick={() => setAuthScreen('login')}
              onLogoTap={handleLogoTap}
              speaking={isSpeaking}
              onVoice={() => speakBn('আপনার নাম, এনআইডি, রিকশার ধরন ও গ্যারেজ বেছে নিবন্ধন সম্পন্ন করুন।')}
            />

            <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 flex-1 flex flex-col justify-between overflow-y-auto no-scrollbar">
              <div className="space-y-3">
                <HeritageCard folkTrim index={0} className={`rounded-3xl bg-white ${borderCls} p-4 pt-4.5 space-y-3`}>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E6F7EE] font-en text-[11px] font-bold text-[#00824B]">
                      {DRIVER.plate} • {DRIVER.zoneCode}
                    </span>
                    <span className="text-[11px] font-bold text-[#475569]">{DRIVER.zoneName}</span>
                  </div>

                  <div>
                    <label htmlFor="reg-name" className="block text-[11.5px] font-bold text-[#475569] mb-1">
                      চালকের পূর্ণ নাম
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl bg-[#FBF7F0] ring-1 ring-slate-900/[0.06] px-3 text-[13.5px] font-bold text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]/50"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-nid" className="block text-[11.5px] font-bold text-[#475569] mb-1">
                      জাতীয় পরিচয়পত্র (NID নম্বর)
                    </label>
                    <input
                      id="reg-nid"
                      type="text"
                      inputMode="numeric"
                      value={regNid}
                      onChange={(e) => setRegNid(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl bg-[#FBF7F0] ring-1 ring-slate-900/[0.06] px-3 text-[13.5px] font-bold text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]/50"
                    />
                  </div>

                  <div>
                    <p className="text-[11.5px] font-bold text-[#475569] mb-1.5">রিকশার ধরন</p>
                    <div className="grid grid-cols-2 gap-2">
                      {['প্যাডেল রিকশা', 'ব্যাটারি-চালিত (অনুমোদিত)'].map((rt) => (
                        <button
                          key={rt}
                          type="button"
                          onClick={() => {
                            haptic(12);
                            setRegRickshawType(rt);
                          }}
                          className={`py-2 px-2.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer ${
                            regRickshawType === rt
                              ? 'bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]/35'
                              : 'bg-[#FBF7F0] text-[#475569]'
                          }`}
                        >
                          {regRickshawType === rt ? '✓ ' : ''}{rt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11.5px] font-bold text-[#475569] mb-1.5">গ্যারেজ নির্বাচন</p>
                    <div className="space-y-1.5">
                      {['মায়ের দোয়া রিকশা গ্যারেজ', 'বিসমিল্লাহ রিকশা গ্যারেজ', 'আল্লাহর দান গ্যারেজ'].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => {
                            haptic(12);
                            setRegGarage(g);
                          }}
                          className={`w-full py-2 px-3 rounded-xl text-[12px] font-bold flex items-center justify-between transition-all cursor-pointer ${
                            regGarage === g
                              ? 'bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]/35'
                              : 'bg-[#FBF7F0] text-[#475569]'
                          }`}
                        >
                          <span>{g}</span>
                          {regGarage === g && <span>✓</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                </HeritageCard>
              </div>

              <div className="space-y-2 pt-3">
                <button
                  type="button"
                  onClick={handleCompleteRegistration}
                  className="w-full min-h-[54px] rounded-2xl bg-[#009E5C] text-white text-[15px] font-bold shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.98] transition-transform cursor-pointer"
                >
                  নিবন্ধন সম্পন্ন করুন →
                </button>
                <a
                  href="sms:16247?body=REGISTER"
                  className="w-full min-h-[44px] rounded-2xl bg-white shadow-2xs ring-1 ring-slate-900/[0.05] text-[#0F2137] text-[12.5px] font-bold flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-[#00824B]" /> ১৬২৪৭-এ SMS সহায়তা
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 4. MAIN APP WITH PERMANENT 4-TAB BOTTOM NAVIGATION                */}
        {/* ================================================================= */}
        {authScreen === 'main' && (
          <>
            {/* MAIN CONTENT CONTAINER (ABOVE FIXED BOTTOM NAV) */}
            <div className="flex-1 overflow-hidden flex flex-col relative">
              {/* ========================================================= */}
              {/* TAB 1: UBER-STYLE LIVE COLOR-ZONE MAP HOME                */}
              {/* ========================================================= */}
              {activeTab === 'zone' && (
                <div className="flex-1 flex flex-col overflow-hidden bg-[#FBF7F0]">
                  {/* TOP MAP SECTION (Uber-style map height, shrinks smoothly when sheet expands) */}
                  <div
                    className={`relative w-full overflow-hidden transition-all duration-300 shrink-0 ${
                      sheetExpanded ? 'h-[28dvh]' : 'h-[44dvh]'
                    }`}
                  >
                    {/* Real Leaflet map: Mohammadpur–Dhanmondi zones + 5-min grace corridor */}
                    <ZoneMap zonePos={zonePos} pinColor={pinColor} />

                    {/* Floating Top Navbar Card (5-Tap Logo + Zone Status + Voice Pill) */}
                    <FloatingNavCard
                      floating
                      statusDot={pinColor}
                      title={
                        zonePos === 'safe'
                          ? 'সবুজ জোন • নিরাপদ'
                          : zonePos === 'grace'
                          ? `৫ মি. গ্রেস (${formatMMSS(graceSec)})`
                          : trust.unlocked
                          ? 'লাল জোন • পাস চালু ✓'
                          : 'লাল জোন সতর্কতা!'
                      }
                      subtitle={`${DRIVER.plate} • ${DRIVER.code}`}
                      subtitleEn
                      onLogoTap={handleLogoTap}
                      speaking={isSpeaking}
                      onVoice={() =>
                        speakBn(
                          zonePos === 'safe'
                            ? `আপনি সবুজ জোনে নিরাপদ আছেন। আপনার বিশ্বাস স্কোর ${toBn(trust.score)}।`
                            : zonePos === 'grace'
                            ? 'ইউ-টার্নের জন্য ৫ মিনিট ফ্রি — দ্রুত সবুজ জোনে ফিরলে জরিমানা হবে না।'
                            : trust.unlocked
                            ? 'মাল্টি-জোন পাসে আপনি লাল জোনেও বৈধভাবে চালাতে পারবেন।'
                            : 'সতর্কতা! লাল জোন এখন বন্ধ, দ্রুত সবুজ জোনে ফিরে আসুন।'
                        )
                      }
                    />

                    {/* ZONE-B Badge over Red Zone */}
                    {!sheetExpanded && (
                      <div
                        className={`absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-xl shadow-[0_6px_16px_rgba(15,33,55,0.14)] backdrop-blur-sm flex items-center gap-1.5 ${
                          trust.unlocked
                            ? 'bg-white/95 ring-1 ring-[#009E5C]/45 text-[#00824B]'
                            : 'bg-[#FEF2F2]/95 ring-1 ring-[#E62E2D]/45 text-[#E62E2D]'
                        }`}
                      >
                        {trust.unlocked ? <Unlock className="w-3.5 h-3.5 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0" />}
                        <span className="text-[10.5px] font-bold whitespace-nowrap">
                          {trust.unlocked ? 'লাল জোন পাস চালু (মাল্টি-জোন)' : 'লাল জোন বন্ধ (স্কোর ৮০+ লাগবে)'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* EXPANDABLE UBER-STYLE BOTTOM SHEET (CLEANLY ABOVE 4-TAB NAV) */}
                  <div className="flex-1 bg-white rounded-t-[26px] -mt-2.5 relative z-20 shadow-[0_-12px_30px_-8px_rgba(15,33,55,0.11)] ring-1 ring-slate-900/[0.04] flex flex-col overflow-hidden">
                    {/* Sheet Handle */}
                    <button
                      type="button"
                      onClick={() => {
                        haptic(14);
                        setSheetExpanded((v) => !v);
                      }}
                      className="w-full py-2 flex flex-col items-center justify-center shrink-0 cursor-pointer"
                    >
                      <div className="w-10 h-1 rounded-full bg-slate-300" />
                    </button>

                    {/* Sheet Scrollable Content */}
                    <div className="px-4 pb-24 flex-1 overflow-y-auto no-scrollbar space-y-2.5">
                      {/* Richer Trust / Zone Card: 92px Radial Ring + 3 Compact Breakdown Bars */}
                      <HeritageCard
                        folkTrim
                        index={0}
                        className={`rounded-3xl p-3.5 pt-4 space-y-3 shadow-[0_8px_22px_-10px_rgba(15,33,55,0.10)] ${
                          trust.unlocked ? 'bg-[#E6F7EE]' : 'bg-[#FEF2F2]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              haptic(14);
                              setTrustModalOpen(true);
                            }}
                            className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer active:scale-[0.98] transition-transform"
                          >
                            {/* 92px SVG Radial Ring Gauge */}
                            <div className="relative w-[92px] h-[92px] shrink-0 flex items-center justify-center">
                              <svg className="w-[92px] h-[92px] -rotate-90" viewBox="0 0 92 92" aria-hidden="true">
                                <circle cx="46" cy="46" r="38" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="7" />
                                <circle
                                  cx="46"
                                  cy="46"
                                  r="38"
                                  fill="none"
                                  stroke={trust.unlocked ? '#009E5C' : '#E62E2D'}
                                  strokeWidth="7"
                                  strokeLinecap="round"
                                  pathLength="100"
                                  strokeDasharray="100"
                                  strokeDashoffset={100 - trust.score}
                                  className="transition-all duration-500"
                                />
                              </svg>
                              <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                                <span className={`font-en text-[22px] font-extrabold ${trust.unlocked ? 'text-[#00824B]' : 'text-[#E62E2D]'}`}>
                                  {toBn(trust.score)}
                                </span>
                                <span className="text-[9.5px] font-bold text-[#64748B] mt-0.5">/ ১০০</span>
                              </div>
                            </div>

                            <div className="min-w-0 space-y-0.5">
                              <p className={`text-[14px] font-bold truncate flex items-center gap-1 ${trust.unlocked ? 'text-[#00824B]' : 'text-[#E62E2D]'}`}>
                                {trust.unlocked ? <Unlock className="w-3.5 h-3.5 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0" />}
                                <span>{trust.unlocked ? 'মাল্টি-জোন চালু' : 'লাল জোন বন্ধ'}</span>
                              </p>
                              <p className="text-[11.5px] font-semibold text-[#0F2137] truncate">
                                রেটিং {toBn(trust.rating)} ★
                              </p>
                              <p className="text-[10.5px] font-semibold text-[#475569] truncate">
                                {trust.unlocked ? 'সবুজ + লাল জোন সক্রিয় ✓' : `আনলক করতে আর ${toBn(trust.needed)} পয়েন্ট বাকি`}
                              </p>
                            </div>
                          </button>

                          <VoicePill
                            speaking={isSpeaking}
                            onClick={() =>
                              speakBn(
                                trust.unlocked
                                  ? `আপনার বিশ্বাস স্কোর ${toBn(trust.score)}, রেটিং ${toBn(trust.rating)}। সবুজ ও লাল দুই জোনেই চালাতে পারবেন।`
                                  : `আপনার বিশ্বাস স্কোর ${toBn(trust.score)}, রেটিং ${toBn(trust.rating)}। লাল জোন খুলতে আর ${toBn(trust.needed)} পয়েন্ট লাগবে।`
                              )
                            }
                          />
                        </div>

                        {/* 3 Compact Breakdown Bars Right Inside Sheet */}
                        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-black/5 text-[10px]">
                          <div>
                            <div className="flex justify-between font-bold text-[#0F2137] mb-1">
                              <span>রেটিং</span>
                              <span>{toBn(trust.ratingPts)}/৫০</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-white/90 overflow-hidden">
                              <div className="h-full bg-[#F5A623] rounded-full transition-all duration-500" style={{ width: `${(trust.ratingPts / 50) * 100}%` }} />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between font-bold text-[#0F2137] mb-1">
                              <span>অভিযোগমুক্ত</span>
                              <span>{toBn(trust.complaintPts)}/৩৫</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-white/90 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${trust.activeComplaints === 0 ? 'bg-[#009E5C]' : 'bg-[#E62E2D]'}`}
                                style={{ width: `${(trust.complaintPts / 35) * 100}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between font-bold text-[#0F2137] mb-1">
                              <span>জোন শৃঙ্খলা</span>
                              <span>{toBn(trust.disciplinePts)}/১৫</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-white/90 overflow-hidden">
                              <div className="h-full bg-[#0F2137] rounded-full transition-all duration-500" style={{ width: `${(trust.disciplinePts / 15) * 100}%` }} />
                            </div>
                          </div>
                        </div>
                      </HeritageCard>

                      {/* Grounded Next-Step Card */}
                      <HeritageCard
                        index={1}
                        className="rounded-2xl bg-[#FBF7F0] shadow-[0_6px_18px_-8px_rgba(15,33,55,0.09)] ring-1 ring-slate-900/[0.04] px-3.5 py-2.5 flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-[10.5px] font-bold text-[#B45309]">পরবর্তী করণীয়</p>
                          <p className="text-[12.5px] font-bold text-[#0F2137] truncate">
                            {!jamaPaid
                              ? 'আজকের গ্যারেজ জমা ৫০০৳ পরিশোধ করুন'
                              : !challanPaid
                              ? 'বকেয়া ই-চালান ২০০৳ পরিশোধ বা আপিল করুন'
                              : 'আজকের সব জরুরি কাজ সম্পন্ন ✓'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            haptic(14);
                            if (!jamaPaid) {
                              setKhataSubTab('agreement');
                              setActiveTab('khata');
                            } else {
                              setTasksSubTab('challan');
                              setActiveTab('tasks');
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white shadow-2xs ring-1 ring-slate-900/[0.05] text-[11px] font-bold text-[#00824B] active:scale-95 transition-transform shrink-0 cursor-pointer"
                        >
                          খুলুন
                        </button>
                      </HeritageCard>

                      {/* Single Primary Action CTA */}
                      <motion.button
                        type="button"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 370, damping: 29, delay: 0.11 }}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          haptic(16);
                          setKhataSubTab('agreement');
                          setActiveTab('khata');
                        }}
                        className="w-full min-h-[48px] rounded-2xl bg-[#009E5C] text-white text-[14.5px] font-bold shadow-[0_8px_18px_rgba(0,158,92,0.22)] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>বিস্তারিত ও জমা দেখুন</span>
                        <ArrowRight className="w-4 h-4" />
                      </motion.button>

                      {/* Expanded Extra Shortcuts */}
                      {sheetExpanded && (
                        <div className="anim-fade-up space-y-2.5 pt-1">
                          <div className="rounded-2xl bg-[#FBF7F0] shadow-2xs ring-1 ring-slate-900/[0.04] px-3.5 py-2.5 flex items-center justify-between">
                            <div>
                              <p className="text-[12.5px] font-bold text-[#0F2137]">লাইভ ডিউটি চালু</p>
                              <p className="text-[10.5px] text-[#475569]">আজকের নিট আয়: {toBn(khataTotals.net)} টাকা</p>
                            </div>
                            <Switch checked={dutyOn} onChange={setDutyOn} />
                          </div>

                          <button
                            type="button"
                            onClick={() => setFullscreenQr(true)}
                            className="w-full min-h-[48px] rounded-2xl bg-[#0F2137] text-white text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <QrCode className="w-4 h-4" />
                            <span>আমার QR প্লেট দেখান ({DRIVER.code})</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB 2: চালান ও কাজ (E-CHALLAN, APPEAL, #CHK-410, #LST-208, RENEWAL) */}
              {/* ========================================================= */}
              {activeTab === 'tasks' && (() => {
                const activeComplaintsList = complaints.filter((c) => c.status === 'active');
                const alertsBadge = activeComplaintsList.length + (lostFound ? 0 : 1);
                const currentComplaint = complaints[complaintIdx % complaints.length] || complaints[0];
                const isCurrentActive = currentComplaint?.status === 'active' && !challanPaid;

                const tasksSubtitle =
                  tasksSubTab === 'challan'
                    ? `ই-চালান • ${DRIVER.plate}`
                    : tasksSubTab === 'alerts'
                    ? `অভিযোগ ও হারানো • ${toBn(activeComplaintsList.length)}টি সক্রিয়`
                    : `নবায়ন • ${permitRenewed ? '১৫ জানু ২০২৮ পর্যন্ত বৈধ' : `${DRIVER.expiryDate} পর্যন্ত বৈধ`}`;

                return (
                <div className="flex-1 flex flex-col overflow-hidden bg-[#FBF7F0]">
                  <FloatingNavCard
                    title="চালান ও জরুরি কাজ"
                    subtitle={tasksSubtitle}
                    chipLabel="জোন"
                    onChipClick={() => setActiveTab('zone')}
                    onLogoTap={handleLogoTap}
                    speaking={isSpeaking}
                    onVoice={() => speakBn('সরকারি রসিদ ছাড়া ১ টাকাও দেবেন না। ই-চালান পরিশোধ, অভিযোগ আপিল বা পারমিট নবায়ন করতে পারবেন।')}
                  />

                  <div className="px-3 pt-1 pb-1.5 shrink-0">
                    {/* Floating Spring Segmented Bar */}
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white/95 shadow-[0_6px_18px_-6px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.04]">
                      {[
                        { id: 'challan', label: 'ই-চালান' },
                        { id: 'alerts', label: 'অভিযোগ ও হারানো', badge: alertsBadge },
                        { id: 'renewal', label: 'নবায়ন' },
                      ].map((st) => {
                        const active = tasksSubTab === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              haptic(12);
                              setTasksSubTab(st.id);
                            }}
                            className={`relative py-2 rounded-xl text-[11.5px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                              active ? 'text-[#00824B]' : 'text-[#64748B]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="tasks-subtab-pill"
                                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                                className="absolute inset-0 rounded-xl bg-[#E6F7EE]"
                              />
                            )}
                            <span className="relative z-10 truncate">{st.label}</span>
                            {st.badge > 0 && (
                              <span className="relative z-10 min-w-[17px] h-[17px] px-1 rounded-full bg-[#DC2626] text-white font-en text-[10px] font-extrabold flex items-center justify-center">
                                {toBn(st.badge)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Floating Slim Alert Pill (only when active complaints exist) */}
                  {activeComplaintsList.length > 0 && !challanPaid && (
                    <div className="px-3 pb-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          haptic(12);
                          setTasksSubTab('alerts');
                        }}
                        className="w-full px-3.5 py-2 rounded-2xl bg-[#FEF2F2] shadow-2xs ring-1 ring-[#DC2626]/15 flex items-center justify-between gap-2 text-[11.5px] font-bold text-[#DC2626] active:scale-[0.99] transition-transform cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">সক্রিয় অভিযোগ ({toBn(activeComplaintsList.length)}টি) • আপিল করার সুযোগ আছে</span>
                        </span>
                        <span className="text-[11px] underline shrink-0">দেখুন</span>
                      </button>
                    </div>
                  )}

                  <div className="px-3.5 pt-1.5 pb-24 flex-1 overflow-y-auto no-scrollbar space-y-2.5">
                    {/* Sub-tab 1: e-Challan & Voice Appeal */}
                    {tasksSubTab === 'challan' && (
                      <>
                        <HeritageCard index={0} className="rounded-2xl bg-[#E6F7EE] shadow-2xs px-3 py-2 flex items-center gap-2 text-[11.5px] font-bold text-[#00824B]">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          <span>সরকারি রসিদ ছাড়া ১ টাকাও দেবেন না • নগদ ক্যাশও অনুমোদিত</span>
                        </HeritageCard>

                        {!challanPaid ? (
                          <HeritageCard
                            index={1}
                            className="rounded-3xl bg-white border-l-4 border-[#DC2626] shadow-[0_10px_28px_-10px_rgba(220,38,38,0.14),0_2px_6px_rgba(15,33,55,0.04)] ring-1 ring-[#DC2626]/20 p-4 space-y-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] text-[11px] font-bold">ই-চালান নোটিশ</span>
                              <span className="text-[24px] font-bold text-[#E62E2D]">২০০ টাকা</span>
                            </div>

                            <div className="rounded-2xl bg-[#FBF7F0] p-3 text-[12px] space-y-1.5">
                              <div className="flex justify-between gap-2">
                                <span className="text-[#475569]">ধারা:</span>
                                <strong className="text-[#0F2137] text-right">অতিরিক্ত ভাড়া ({DRIVER.complaintId})</strong>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-[#475569]">ভাড়ার অমিল:</span>
                                <strong className="text-[#DC2626]">৪৭৳ → ৮০৳</strong>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-[#475569]">অফিসার:</span>
                                <strong className="text-[#0F2137] text-right">{DRIVER.challanOfficer}</strong>
                              </div>
                              <button
                                type="button"
                                onClick={() => setReceipt('challan')}
                                className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#00824B] pt-1 cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" /> চালান ও প্রমাণ বিস্তারিত দেখুন
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                haptic(18);
                                setPaymentRequest({
                                  type: 'challan',
                                  title: 'ই-চালান পরিশোধ',
                                  subtitle: `অভিযোগ ${DRIVER.complaintId} • ${DRIVER.plate}`,
                                  amount: DRIVER.challanFine,
                                });
                              }}
                              className="w-full min-h-[52px] rounded-2xl bg-[#009E5C] text-white text-[14.5px] font-bold shadow-[0_8px_18px_rgba(0,158,92,0.24)] active:scale-[0.98] transition-all cursor-pointer"
                            >
                              পিন ও চেপে ধরে ২০০৳ পরিশোধ করুন →
                            </button>

                            {!appealDone ? (
                              <button
                                type="button"
                                onClick={handleVoiceAppeal}
                                className={`w-full min-h-[48px] rounded-2xl text-[13px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer ${
                                  appealRecording
                                    ? 'bg-[#E62E2D] text-white shadow-sm'
                                    : 'bg-[#FFFBEB] ring-1 ring-[#F59E0B]/30 text-[#B45309]'
                                }`}
                              >
                                <Mic className="w-4 h-4" />
                                <span>{appealRecording ? 'ভয়েস আপিল রেকর্ড হচ্ছে...' : 'অন্যায্য জরিমানা? ভয়েস আপিল করুন'}</span>
                              </button>
                            ) : (
                              <div className="rounded-xl bg-[#FFFBEB] p-2.5 text-center text-[12px] font-bold text-[#B45309]">
                                ✓ ভয়েস আপিল জমা হয়েছে
                              </div>
                            )}
                          </HeritageCard>
                        ) : (
                          <HeritageCard folkTrim index={1} className="rounded-3xl bg-[#E6F7EE] shadow-[0_10px_24px_-8px_rgba(0,158,92,0.20)] ring-1 ring-[#009E5C]/30 p-5 text-center space-y-2">
                            <CheckCircle2 className="w-12 h-12 text-[#009E5C] mx-auto" />
                            <p className="text-[17px] font-bold text-[#00824B]">ই-চালান পরিশোধ সম্পন্ন ✓</p>
                            <p className="text-[12px] text-[#0F2137]">
                              ২০০৳ ({challanMethod}) • SMS রসিদ ১৬২৪৭-এ সংরক্ষিত
                            </p>
                            <button
                              type="button"
                              onClick={() => setReceipt('challan')}
                              className="mt-1 inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-white shadow-2xs text-[#00824B] text-[12.5px] font-bold cursor-pointer"
                            >
                              <FileText className="w-4 h-4" /> রসিদ দেখুন
                            </button>
                          </HeritageCard>
                        )}
                      </>
                    )}

                    {/* Sub-tab 2: Controlled Red-Zone Multi-Complaint Switcher + Calm Lost-Item #LST-208 */}
                    {tasksSubTab === 'alerts' && currentComplaint && (
                      <>
                        {/* Active Complaint Stage with Crimson Glow & Pulsing Accent */}
                        <HeritageCard
                          index={0}
                          onPointerDown={() => setComplaintPaused(true)}
                          onPointerUp={() => setComplaintPaused(false)}
                          onPointerCancel={() => setComplaintPaused(false)}
                          onPointerLeave={() => setComplaintPaused(false)}
                          className={`rounded-3xl overflow-hidden transition-all duration-300 ${
                            isCurrentActive
                              ? 'bg-gradient-to-b from-[#FEF2F2] via-white to-white ring-1 ring-[#DC2626]/35 anim-crimson-pulse'
                              : `bg-white ${borderCls}`
                          }`}
                        >
                          {/* 6s Timer Progress Bar */}
                          <div className="h-1 w-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full transition-[width] duration-75 ease-linear ${isCurrentActive ? 'bg-[#DC2626]' : 'bg-[#009E5C]'}`}
                              style={{ width: `${complaintProgress}%` }}
                            />
                          </div>

                          <AnimatePresence mode="wait">
                          <motion.div
                            key={currentComplaint.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.2 }}
                            className="p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] font-en text-[11px] font-bold">
                                  অভিযোগ {currentComplaint.id}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                                    challanPaid
                                      ? 'bg-[#E6F7EE] text-[#00824B]'
                                      : currentComplaint.status === 'appealed'
                                      ? 'bg-[#FFFBEB] text-[#B45309]'
                                      : 'bg-[#DC2626] text-white'
                                  }`}
                                >
                                  {challanPaid
                                    ? 'সমাধানকৃত ✓'
                                    : currentComplaint.status === 'appealed'
                                    ? 'আপিল পর্যালোচনাধীন'
                                    : `${toBn(activeComplaintsList.length)}টি সক্রিয়`}
                                </span>
                              </div>
                              <span className="text-[10.5px] font-semibold text-[#64748B]">{currentComplaint.time}</span>
                            </div>

                            <div>
                              <p className="text-[14.5px] font-bold text-[#0F2137] leading-snug">{currentComplaint.title}</p>
                              <p className="text-[11.5px] text-[#475569] mt-0.5">স্থান: {currentComplaint.area}</p>
                            </div>

                            <div className="rounded-xl bg-[#FBF7F0] px-3 py-2 flex items-center justify-between gap-2 text-[11.5px] text-[#475569]">
                              <span>🔒 গোপন পরিচয়</span>
                              <button
                                type="button"
                                onClick={() => {
                                  haptic(12);
                                  setComplaintDetail(currentComplaint);
                                }}
                                className="font-bold text-[#00824B] cursor-pointer shrink-0"
                              >
                                বিস্তারিত
                              </button>
                            </div>

                            {currentComplaint.status === 'active' && !challanPaid ? (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    haptic(16);
                                    setAppealReason('ভাড়া আগে ঠিক ছিল');
                                    setAppealVoiceNote(false);
                                    setAppealTarget(currentComplaint);
                                  }}
                                  className="min-h-[44px] rounded-2xl bg-[#FFFBEB] ring-1 ring-[#F59E0B]/35 text-[#B45309] text-[12.5px] font-bold active:scale-[0.98] transition-transform cursor-pointer"
                                >
                                  আপিল করুন
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    haptic(14);
                                    setTasksSubTab('challan');
                                  }}
                                  className="min-h-[44px] rounded-2xl bg-[#0F2137] text-white text-[12.5px] font-bold active:scale-[0.98] transition-transform cursor-pointer"
                                >
                                  চালান দেখুন →
                                </button>
                              </div>
                            ) : (
                              <div className="rounded-xl bg-[#FFFBEB] px-3 py-2 text-[11.5px] font-bold text-[#B45309] text-center">
                                {challanPaid
                                  ? '✓ চালান পরিশোধের মাধ্যমে সমাধান হয়েছে'
                                  : `✓ আপিল পর্যালোচনাধীন (${currentComplaint.appealReason})`}
                              </div>
                            )}

                            {/* Dot Indicators & Prev/Next Controls */}
                            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => {
                                  haptic(12);
                                  complaintElapsedRef.current = 0;
                                  setComplaintIdx((i) => (i - 1 + complaints.length) % complaints.length);
                                  setComplaintProgress(0);
                                }}
                                aria-label="আগের অভিযোগ"
                                className="w-8 h-8 rounded-full bg-[#F8FAFC] flex items-center justify-center text-[#0F2137] active:scale-95 cursor-pointer"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" />
                              </button>

                              <div className="flex items-center gap-1.5">
                                {complaints.map((c, idx) => (
                                  <button
                                    key={c.id}
                                    type="button"
                                    onClick={() => {
                                      haptic(10);
                                      complaintElapsedRef.current = 0;
                                      setComplaintIdx(idx);
                                      setComplaintProgress(0);
                                    }}
                                    aria-label={`অভিযোগ ${toBn(idx + 1)}`}
                                    className={`h-2 rounded-full transition-all cursor-pointer ${
                                      idx === complaintIdx ? 'w-5 bg-[#DC2626]' : 'w-2 bg-slate-300'
                                    }`}
                                  />
                                ))}
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  haptic(12);
                                  complaintElapsedRef.current = 0;
                                  setComplaintIdx((i) => (i + 1) % complaints.length);
                                  setComplaintProgress(0);
                                }}
                                aria-label="পরের অভিযোগ"
                                className="w-8 h-8 rounded-full bg-[#F8FAFC] flex items-center justify-center text-[#0F2137] active:scale-95 cursor-pointer"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </motion.div>
                          </AnimatePresence>
                        </HeritageCard>

                        {/* Calm Animated Lost-Item Section (#LST-208) */}
                        <HeritageCard
                          folkTrim
                          index={1}
                          className={`rounded-3xl p-4 pt-4.5 space-y-2.5 transition-all duration-300 ${
                            lostFound
                              ? 'bg-[#E6F7EE] shadow-[0_10px_24px_-10px_rgba(0,158,92,0.18)] ring-1 ring-[#009E5C]/25'
                              : 'anim-gentle-float bg-white shadow-[0_10px_26px_-10px_rgba(15,33,55,0.10)] ring-1 ring-[#F59E0B]/30'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F5A623] text-white font-en text-[11px] font-bold">
                              {!lostFound && (
                                <span className="relative flex h-2 w-2">
                                  <span className="anim-radar absolute inline-flex h-full w-full rounded-full bg-white/90" />
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                                </span>
                              )}
                              <span>হারানো {DRIVER.lostId}</span>
                            </span>
                            <span className="text-[11px] font-bold text-[#B45309]">{DRIVER.lostTime}</span>
                          </div>
                          <p className="text-[15px] font-bold text-[#0F2137]">{DRIVER.lostItem}</p>
                          <p className="text-[12px] text-[#475569]">স্থান: {DRIVER.lostPlace}</p>
                          <div className="rounded-xl bg-[#FBF7F0] px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-[#0F2137]">
                            <Lock className="w-4 h-4 text-[#00824B] shrink-0" />
                            <span>যাত্রীর নম্বর গোপন — ১৬২৪৭ মাধ্যমে সমন্বয়</span>
                          </div>
                          {!lostFound ? (
                            <button
                              type="button"
                              onClick={handleLostFound}
                              className="w-full min-h-[50px] rounded-2xl bg-[#009E5C] text-white text-[13.5px] font-bold shadow-[0_8px_18px_rgba(0,158,92,0.22)] active:scale-[0.96] transition-all duration-200 cursor-pointer"
                            >
                              ✓ রিকশায় পেয়েছি — গ্যারেজ ও ১৬২৪৭-এ জানান
                            </button>
                          ) : (
                            <div className="anim-fade-up rounded-2xl bg-white/85 py-2.5 px-3 flex items-center justify-center gap-1.5 text-[13px] font-bold text-[#00824B]">
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span>গ্যারেজ ও ১৬২৪৭-এ SMS পাঠানো হয়েছে</span>
                            </div>
                          )}
                        </HeritageCard>
                      </>
                    )}

                    {/* Sub-tab 3: Permit Renewal */}
                    {tasksSubTab === 'renewal' && (
                      <div className="space-y-3">
                        <HeritageCard folkTrim index={0} className={`rounded-3xl bg-white ${borderCls} p-4 pt-4.5 space-y-3.5`}>
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#E6F7EE] text-[#00824B] font-en text-[11px] font-bold">
                                {DRIVER.plate} • {DRIVER.zoneCode}
                              </span>
                              <h2 className="text-[17px] font-bold text-[#0F2137] mt-1">{DRIVER.zoneName} পারমিট নবায়ন</h2>
                            </div>
                            <div className="w-11 h-11 rounded-2xl bg-[#FFFBEB] flex items-center justify-center shrink-0">
                              <CalendarClock className="w-6 h-6 text-[#F5A623]" />
                            </div>
                          </div>

                          <div className="rounded-2xl bg-[#FBF7F0] p-3.5 text-[12.5px] space-y-2">
                            <div className="flex justify-between">
                              <span className="text-[#475569]">অনুমোদিত এলাকা:</span>
                              <strong className="text-[#0F2137]">{DRIVER.zoneArea}</strong>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#475569]">বর্তমান মেয়াদ:</span>
                              <strong className={permitRenewed ? 'text-[#00824B]' : 'text-[#B45309]'}>
                                {permitRenewed ? '১৫ জানু ২০২৮ ✓' : `${DRIVER.expiryDate} (২৭ দিন বাকি)`}
                              </strong>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#475569]">সরকারি নবায়ন ফি:</span>
                              <strong className="text-[#0F2137]">৫০০ টাকা</strong>
                            </div>
                            <div className="pt-1">
                              <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                <div className={`h-full rounded-full transition-all duration-500 ${permitRenewed ? 'w-full bg-[#009E5C]' : 'w-[82%] bg-[#F5A623]'}`} />
                              </div>
                            </div>
                          </div>

                          {!permitRenewed ? (
                            <div className="space-y-2">
                              <button
                                type="button"
                                onClick={() => {
                                  haptic(18);
                                  setPaymentRequest({
                                    type: 'renewal',
                                    title: `${DRIVER.zoneName} পারমিট নবায়ন`,
                                    subtitle: `${DRIVER.plate} • ${DRIVER.zoneCode}`,
                                    amount: DRIVER.renewalFee,
                                  });
                                }}
                                className="w-full min-h-[52px] rounded-2xl bg-[#009E5C] text-white text-[14.5px] font-bold shadow-[0_8px_18px_rgba(0,158,92,0.22)] active:scale-[0.98] transition-all cursor-pointer"
                              >
                                পিন ও চেপে ধরে ৫০০৳ নবায়ন করুন →
                              </button>
                              <a
                                href="sms:16247?body=RENEW%20DNCC-14820"
                                className="w-full min-h-[46px] rounded-2xl bg-[#FBF7F0] shadow-2xs ring-1 ring-slate-900/[0.04] text-[#0F2137] text-[13px] font-bold flex items-center justify-center gap-1.5"
                              >
                                <MessageSquare className="w-4 h-4 text-[#00824B]" /> সিটি কর্পোরেশন কাউন্টার সহায়তা (১৬২৪৭)
                              </a>
                            </div>
                          ) : (
                            <div className="anim-fade-up rounded-2xl bg-[#E6F7EE] p-3.5 text-center space-y-2">
                              <p className="font-bold text-[#00824B]">✓ পারমিট ১৫ জানু ২০২৮ পর্যন্ত নবায়ন সম্পন্ন!</p>
                              <button
                                type="button"
                                onClick={() => setReceipt('renewal')}
                                className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-xl bg-white shadow-2xs text-[#00824B] text-[12px] font-bold cursor-pointer"
                              >
                                <FileText className="w-4 h-4" /> নবায়ন রসিদ দেখুন
                              </button>
                            </div>
                          )}
                        </HeritageCard>
                      </div>
                    )}
                  </div>
                </div>
                );
              })()}

              {/* ========================================================= */}
              {/* TAB 3: চুক্তি ও খাতা (DIGITAL AGREEMENT + JAMA + VOICE KHATA) */}
              {/* ========================================================= */}
              {activeTab === 'khata' && (
                <div className="flex-1 flex flex-col overflow-hidden bg-[#FBF7F0]">
                  <FloatingNavCard
                    title="চুক্তি ও ভয়েস খাতা"
                    subtitle="জমা ও রসিদ • আজকের জমা ৫০০৳"
                    chipLabel="জোন"
                    onChipClick={() => setActiveTab('zone')}
                    onLogoTap={handleLogoTap}
                    speaking={isSpeaking}
                    voiceLabel="চুক্তি শুনুন"
                    onVoice={() => speakBn('মায়ের দোয়া গ্যারেজের সাথে আপনার স্থির দৈনিক জমা ৫০০ টাকা। বৃষ্টি বা ঈদে হঠাৎ জমা বাড়ানো যাবে না।')}
                  />
                  <div className="px-3 pt-1 pb-1.5 shrink-0">
                    <div className="grid grid-cols-2 gap-1 bg-white/95 shadow-[0_6px_18px_-6px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.04] p-1 rounded-2xl">
                      {[
                        { id: 'agreement', label: 'ডিজিটাল চুক্তি ও জমা' },
                        { id: 'khata', label: 'ভয়েস খাতা' },
                      ].map((kt) => {
                        const active = khataSubTab === kt.id;
                        return (
                          <button
                            key={kt.id}
                            type="button"
                            onClick={() => {
                              haptic(12);
                              setKhataSubTab(kt.id);
                            }}
                            className={`relative py-2 rounded-xl text-[12px] font-bold transition-colors cursor-pointer ${
                              active ? 'text-[#00824B]' : 'text-[#64748B]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="khata-subtab-pill"
                                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                                className="absolute inset-0 rounded-xl bg-[#E6F7EE]"
                              />
                            )}
                            <span className="relative z-10">{kt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="px-3.5 pt-2 pb-24 flex-1 overflow-y-auto no-scrollbar space-y-3.5">
                    {khataSubTab === 'agreement' ? (
                      <>
                        {/* Digital Rental Agreement (AGR-2026-142 tucked in modal) */}
                        <HeritageCard index={0} className={`rounded-3xl bg-white ${borderCls} overflow-hidden text-[12.5px]`}>

                          <div className="p-4 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100/80">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-10 h-10 rounded-full bg-[#FBF7F0] ring-1 ring-[#F59E0B]/40 text-[#0F2137] text-[13px] font-bold flex items-center justify-center shrink-0">
                                  নু
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-[#0F2137] truncate">{DRIVER.garageName}</p>
                                  <p className={`text-[11px] truncate ${mutedCls}`}>{DRIVER.ownerName}</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  haptic(14);
                                  setReceipt('agreement');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#E6F7EE] text-[11.5px] font-bold text-[#00824B] active:scale-95 transition-transform cursor-pointer shrink-0"
                              >
                                <FileText className="w-3.5 h-3.5" /> চুক্তি দেখুন
                              </button>
                            </div>

                            <div className="flex justify-between"><span className={mutedCls}>রিকশা প্লেট:</span><strong className="font-en">{DRIVER.plate}</strong></div>
                            <div className="flex justify-between"><span className={mutedCls}>শিফট সময়:</span><strong>{DRIVER.shiftTime}</strong></div>
                            <div className="rounded-xl bg-[#E6F7EE] px-2.5 py-1.5 text-[10.8px] leading-snug tracking-[-0.01em] font-bold text-[#00824B]">
                              ✓ স্থির দৈনিক জমা ৫০০ টাকা — বৃষ্টি বা ঈদে হঠাৎ জমা বাড়ানো যাবে না
                            </div>
                          </div>
                        </HeritageCard>

                        {/* Fixed Daily Jama Payment Box */}
                        {!jamaPaid ? (
                          <HeritageCard folkTrim index={1} className={`rounded-3xl bg-white ${borderCls} p-4 pt-4.5 space-y-3`}>
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <span className="text-[14px] font-bold text-[#0F2137] block">আজকের জমা পরিশোধ</span>
                                <span className="text-[11px] font-semibold text-[#B45309]">
                                  {jamaPaying ? 'পরিশোধ প্রক্রিয়াধীন...' : '৫০০৳ বাকি'}
                                </span>
                              </div>
                              <span className="text-[21px] font-bold text-[#B45309] transition-all duration-300">
                                {jamaPaying ? '০ টাকা' : '৫০০ টাকা'}
                              </span>
                            </div>

                            {/* Paid / Due Progress Strip */}
                            <div className="space-y-1">
                              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-400 ${
                                    jamaPaying ? 'w-full bg-[#009E5C]' : 'w-[6%] bg-[#F5A623]'
                                  }`}
                                />
                              </div>
                              <div className="flex justify-between text-[10.5px] font-semibold text-[#64748B]">
                                <span>{jamaPaying ? 'পরিশোধিত: ৫০০৳' : 'পরিশোধিত: ০৳'}</span>
                                <span className="text-[#B45309] font-bold">{jamaPaying ? 'বাকি: ০৳' : 'বাকি: ৫০০৳'}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              {['বিকাশ', 'নগদ', 'বাংলা কিউআর', 'নগদ ক্যাশ'].map((m) => (
                                <button
                                  key={m}
                                  type="button"
                                  onClick={() => {
                                    haptic(12);
                                    setJamaMethod(m);
                                  }}
                                  className={`py-2.5 px-3 rounded-xl text-[12px] font-bold flex items-center gap-2 active:scale-[0.97] transition-all cursor-pointer ${
                                    jamaMethod === m
                                      ? 'bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]/30'
                                      : 'bg-[#FBF7F0] text-[#475569]'
                                  }`}
                                >
                                  <PaymentBadge method={m} />
                                  <span className="truncate flex-1 text-left">{m}</span>
                                  {jamaMethod === m && <span className="shrink-0">✓</span>}
                                </button>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                haptic(18);
                                setPaymentRequest({
                                  type: 'jama',
                                  title: 'আজকের গ্যারেজ জমা',
                                  subtitle: `${DRIVER.garageName} • ${DRIVER.plate}`,
                                  amount: DRIVER.dailyJama,
                                });
                              }}
                              className="w-full min-h-[52px] rounded-2xl bg-[#009E5C] text-white text-[14.5px] font-bold shadow-[0_8px_18px_rgba(0,158,92,0.24)] active:scale-[0.98] transition-all cursor-pointer"
                            >
                              পিন ও চেপে ধরে {jamaMethod} দিয়ে ৫০০৳ জমা দিন →
                            </button>
                          </HeritageCard>
                        ) : (
                          <HeritageCard folkTrim index={1} className="rounded-3xl bg-[#E6F7EE] shadow-[0_10px_26px_-10px_rgba(0,158,92,0.22)] ring-1 ring-[#009E5C]/30 p-4 pt-4.5 space-y-2.5 text-center">
                            <div className="flex items-center justify-between text-[11px] font-bold text-[#00824B]">
                              <span className="px-2.5 py-0.5 rounded-full bg-white text-[#00824B] shadow-2xs">পরিশোধিত ✓</span>
                              <span>৫০০৳ / ৫০০৳</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-white/80 overflow-hidden">
                              <div className="h-full w-full rounded-full bg-[#009E5C] transition-all duration-500" />
                            </div>
                            <CheckCircle2 className="w-10 h-10 text-[#009E5C] mx-auto" />
                            <p className="text-[15.5px] font-bold text-[#00824B]">আজকের ৫০০ টাকা জমা সম্পন্ন ✓</p>
                            <p className="font-en text-[11.5px] font-bold text-[#0F2137]">
                              রসিদ: {jamaReceiptMeta?.id || DRIVER.jamaReceiptId} • {jamaReceiptMeta?.method || jamaMethod}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                haptic(14);
                                setReceipt('jama');
                              }}
                              className="mt-1 inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-white shadow-2xs text-[#00824B] text-[12.5px] font-bold active:scale-95 transition-transform cursor-pointer"
                            >
                              <FileText className="w-4 h-4" /> আজকের রসিদ দেখুন
                            </button>
                          </HeritageCard>
                        )}

                        {/* Compact Summary Strip + Quick Voice Khata Link */}
                        <HeritageCard index={2} className={`rounded-3xl bg-white ${borderCls} p-3.5 flex items-center justify-between gap-2.5`}>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-bold text-[#64748B]">আজকের রসিদ / সর্বশেষ লেনদেন</p>
                            <p className="text-[12.5px] font-bold text-[#0F2137] truncate">
                              {jamaPaid
                                ? `জমা ৫০০৳ পরিশোধিত (${jamaReceiptMeta?.method || jamaMethod}) ✓`
                                : khata[0]
                                ? `${khata[0].title} • ${toBn(khata[0].amount)}৳`
                                : 'আজকের জমা বাকি (৫০০৳)'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {jamaPaid && (
                              <button
                                type="button"
                                onClick={() => {
                                  haptic(12);
                                  setReceipt('jama');
                                }}
                                className="px-2.5 py-2 rounded-xl bg-[#FBF7F0] text-[#0F2137] text-[11px] font-bold ring-1 ring-slate-900/[0.06] active:scale-95 transition-transform cursor-pointer"
                              >
                                রসিদ
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                haptic(14);
                                setKhataSubTab('khata');
                              }}
                              className="px-3 py-2 rounded-xl bg-[#E6F7EE] text-[#00824B] text-[11.5px] font-bold inline-flex items-center gap-1 ring-1 ring-[#009E5C]/20 active:scale-95 transition-transform cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5" /> ভয়েস খাতা খুলুন
                            </button>
                          </div>
                        </HeritageCard>
                      </>
                    ) : (
                      /* Voice Khata */
                      <>
                        <HeritageCard index={0} className="grid grid-cols-3 gap-2 text-center">
                          <motion.div key={`inc-${khataTotals.income}`} initial={{ scale: 0.96 }} animate={{ scale: 1 }} className="rounded-2xl bg-white shadow-[0_6px_18px_-8px_rgba(0,158,92,0.16)] ring-1 ring-[#009E5C]/15 py-2">
                            <p className="text-[10.5px] font-bold text-[#00824B]">আজকের আয়</p>
                            <p className="text-[16.5px] font-bold text-[#00824B]">{toBn(khataTotals.income)}৳</p>
                          </motion.div>
                          <motion.div key={`exp-${khataTotals.expense}`} initial={{ scale: 0.96 }} animate={{ scale: 1 }} className="rounded-2xl bg-white shadow-[0_6px_18px_-8px_rgba(230,46,45,0.15)] ring-1 ring-[#E62E2D]/15 py-2">
                            <p className="text-[10.5px] font-bold text-[#E62E2D]">জমা ও খরচ</p>
                            <p className="text-[16.5px] font-bold text-[#E62E2D]">{toBn(khataTotals.expense)}৳</p>
                          </motion.div>
                          <motion.div key={`net-${khataTotals.net}`} initial={{ scale: 0.96 }} animate={{ scale: 1 }} className="rounded-2xl bg-[#E6F7EE] shadow-[0_6px_18px_-8px_rgba(0,158,92,0.20)] ring-1 ring-[#009E5C]/25 py-2 px-1.5 flex flex-col items-center justify-center">
                            <div className="flex items-center gap-1">
                              <CashTakaMark size={15} />
                              <p className="text-[10.5px] font-bold text-[#00824B]">নিট হাতে</p>
                            </div>
                            <p className="text-[16.5px] font-bold text-[#0F2137]">{toBn(khataTotals.net)}৳</p>
                          </motion.div>
                        </HeritageCard>

                        <HeritageCard folkTrim index={1} className="rounded-3xl bg-white shadow-[0_10px_28px_-10px_rgba(15,33,55,0.10)] ring-1 ring-[#F59E0B]/30 p-3.5 pt-4 flex flex-col items-center space-y-2.5">
                          <button
                            type="button"
                            onClick={triggerKhataMic}
                            className={`w-[60px] h-[60px] rounded-full flex items-center justify-center text-white shadow-lg active:scale-95 transition-transform cursor-pointer ${
                              micListening ? 'bg-[#E62E2D]' : 'bg-[#009E5C]'
                            }`}
                          >
                            <Mic className="w-6 h-6" />
                          </button>
                          <p className="text-[13px] font-bold text-[#0F2137]">
                            {micListening ? 'শুনছি... বলুন কত টাকা ভাড়া' : 'মুখে বলে আয়-খরচ লিখুন'}
                          </p>
                          <div className="grid grid-cols-2 gap-1.5 w-full">
                            <button type="button" onClick={() => addKhataItem('income', 'ট্রিপ ভাড়া', 40)} className="min-h-[40px] rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12px] font-bold active:scale-[0.97] transition-transform cursor-pointer">+৪০৳ ট্রিপ</button>
                            <button type="button" onClick={() => addKhataItem('income', 'ট্রিপ ভাড়া', 50)} className="min-h-[40px] rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12px] font-bold active:scale-[0.97] transition-transform cursor-pointer">+৫০৳ ট্রিপ</button>
                            <button type="button" onClick={() => addKhataItem('income', 'ট্রিপ ভাড়া', 60)} className="min-h-[40px] rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12px] font-bold active:scale-[0.97] transition-transform cursor-pointer">+৬০৳ ট্রিপ</button>
                            <button type="button" onClick={() => addKhataItem('expense', 'চা-নাস্তা', 30)} className="min-h-[40px] rounded-xl bg-[#FEF2F2] text-[#E62E2D] text-[12px] font-bold active:scale-[0.97] transition-transform cursor-pointer">−৩০৳ চা-নাস্তা</button>
                          </div>
                        </HeritageCard>

                        <div className="space-y-1.5">
                          <AnimatePresence initial={false}>
                          {khata.map((item) => (
                            <motion.div
                              key={item.id}
                              layout
                              initial={{ opacity: 0, y: -8, scale: 0.97 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, x: 24, scale: 0.95 }}
                              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                              className={`rounded-2xl bg-white ${borderCls} px-3.5 py-2 flex items-center justify-between`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <CashTakaMark size={22} />
                                <div className="min-w-0">
                                  <p className="text-[12.5px] font-bold text-[#0F2137] truncate">{item.title}</p>
                                  <p className="text-[10px] text-[#64748B]">{item.time}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className={`text-[13.5px] font-bold ${item.type === 'income' ? 'text-[#00824B]' : 'text-[#E62E2D]'}`}>
                                  {item.type === 'income' ? '+' : '−'}{toBn(item.amount)}৳
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setKhata((prev) => prev.filter((x) => x.id !== item.id))}
                                  className="p-1 text-slate-400 hover:text-[#E62E2D] cursor-pointer"
                                  aria-label="মুছুন"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </motion.div>
                          ))}
                          </AnimatePresence>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB 4: প্লেট ও আমি (EMBOSSED PLATE + TRUST + SMS ১৬২৪৭)    */}
              {/* ========================================================= */}
              {activeTab === 'profile' && (
                <div className="flex-1 flex flex-col overflow-hidden bg-[#FBF7F0]">
                  <FloatingNavCard
                    title="প্লেট, বিশ্বাস ও SMS"
                    subtitle={`${DRIVER.name} • NID যাচাইকৃত ✓`}
                    chipLabel="জোন"
                    onChipClick={() => setActiveTab('zone')}
                    onLogoTap={handleLogoTap}
                    speaking={isSpeaking}
                    onVoice={() =>
                      speakBn(
                        `আপনার প্লেট ${DRIVER.plate}, বিশ্বাস স্কোর ${toBn(trust.score)}। বাটন ফোন ১৬২৪৭-এ যেকোনো সময় SMS করতে পারবেন।`
                      )
                    }
                  />

                  <div className="px-3.5 pt-2 pb-24 flex-1 overflow-y-auto no-scrollbar space-y-4">
                    {/* Authentic Embossed Dhaka Tin Number Plate */}
                    <HeritageCard folkCorner={false} index={0} className="rounded-3xl bg-gradient-to-br from-[#00A368] via-[#008C58] to-[#006B42] border-[3px] border-[#004D2F] p-4 text-white relative overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_14px_28px_-10px_rgba(0,90,54,0.45)]">
                      <div
                        className="anim-tin-sheen pointer-events-none absolute inset-y-0 w-16"
                        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)' }}
                      />
                      <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-white via-slate-200 to-slate-500 shadow-[inset_0_1px_1px_rgba(0,0,0,0.35)] absolute top-2.5 left-2.5" />
                      <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-white via-slate-200 to-slate-500 shadow-[inset_0_1px_1px_rgba(0,0,0,0.35)] absolute top-2.5 right-2.5" />
                      <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-white via-slate-200 to-slate-500 shadow-[inset_0_1px_1px_rgba(0,0,0,0.35)] absolute bottom-2.5 left-2.5" />
                      <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-white via-slate-200 to-slate-500 shadow-[inset_0_1px_1px_rgba(0,0,0,0.35)] absolute bottom-2.5 right-2.5" />

                      <div className="border border-white/30 rounded-2xl p-3 flex flex-col items-center text-center relative z-10">
                        <span className="text-[10.5px] font-bold bg-white/15 backdrop-blur-[1px] px-2.5 py-0.5 rounded-full">
                          {DRIVER.zoneCode} • {DRIVER.zoneName}
                        </span>
                        <p className="font-en text-[26px] font-extrabold tracking-widest mt-1 drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]">
                          {DRIVER.plate}
                        </p>

                        <div className="bg-white rounded-2xl p-2.5 my-2 shadow-sm flex flex-col items-center">
                          <svg className="w-24 h-24 text-[#0F2137]" viewBox="0 0 64 64" fill="currentColor">
                            <rect x="4" y="4" width="18" height="18" rx="2" /><rect x="8" y="8" width="10" height="10" fill="white" /><rect x="10.5" y="10.5" width="5" height="5" />
                            <rect x="42" y="4" width="18" height="18" rx="2" /><rect x="46" y="8" width="10" height="10" fill="white" /><rect x="48.5" y="10.5" width="5" height="5" />
                            <rect x="4" y="42" width="18" height="18" rx="2" /><rect x="8" y="46" width="10" height="10" fill="white" /><rect x="10.5" y="48.5" width="5" height="5" />
                            <rect x="28" y="8" width="6" height="6" /><rect x="28" y="20" width="6" height="12" /><rect x="8" y="28" width="12" height="6" />
                            <rect x="28" y="38" width="10" height="6" /><rect x="44" y="28" width="14" height="6" /><rect x="44" y="42" width="6" height="16" /><rect x="54" y="48" width="6" height="10" />
                          </svg>
                          <div className="mt-1.5 px-3 py-0.5 rounded-lg bg-[#FBF7F0] border border-[#F5A623]/70">
                            <span className="font-en text-[15px] font-extrabold text-[#0F2137] tracking-widest">{DRIVER.code}</span>
                          </div>
                        </div>

                        <p className="text-[10.5px] font-bold text-white/90 mb-2">রিকশার পেছনে লাগানো • কাদা ও বৃষ্টি-নিরাপদ</p>

                        <button
                          type="button"
                          onClick={() => setFullscreenQr(true)}
                          className="w-full min-h-[42px] rounded-xl bg-white text-[#0F2137] text-[12.5px] font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform cursor-pointer"
                        >
                          <Maximize2 className="w-4 h-4 text-[#00824B]" /> বড় করে দেখান
                        </button>
                      </div>
                    </HeritageCard>

                    {/* Weighted Multi-Zone Feedback Card */}
                    <HeritageCard folkTrim index={1} className={`rounded-3xl bg-white ${borderCls} p-4 pt-4.5 space-y-3`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[14px] font-bold text-[#0F2137]">মাল্টি-জোন বিশ্বাস স্কোর</p>
                          <p className="text-[11px] text-[#475569]">৮০+ হলে লাল জোন আনলক হয়</p>
                        </div>
                        <span className={`font-en text-[20px] font-extrabold transition-colors duration-500 ${trust.unlocked ? 'text-[#00824B]' : 'text-[#E62E2D]'}`}>
                          {toBn(trust.score)}/১০০
                        </span>
                      </div>

                      <div className="space-y-2.5 text-[11.5px]">
                        <div>
                          <div className="flex justify-between font-bold mb-1">
                            <span>রেটিং ({toBn(trust.unlocked ? '4.9' : trust.rating)} ★)</span>
                            <span>{toBn(trust.ratingPts)} / ৫০</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(trust.ratingPts / 50) * 100}%` }}
                              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                              className="h-full bg-[#F5A623] rounded-full"
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between font-bold mb-1">
                            <span>অভিযোগমুক্ত রেকর্ড ({toBn(trust.activeComplaints)}টি সক্রিয়)</span>
                            <span>{toBn(trust.complaintPts)} / ৩৫</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(trust.complaintPts / 35) * 100}%` }}
                              transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.05 }}
                              className={`h-full rounded-full ${trust.activeComplaints === 0 ? 'bg-[#009E5C]' : 'bg-[#E62E2D]'}`}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between font-bold mb-1">
                            <span>জোন শৃঙ্খলা</span>
                            <span>{toBn(trust.disciplinePts)} / ১৫</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(trust.disciplinePts / 15) * 100}%` }}
                              transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.1 }}
                              className="h-full bg-[#0F2137] rounded-full"
                            />
                          </div>
                        </div>
                      </div>

                      {!trust.unlocked ? (
                        <button
                          type="button"
                          onClick={() => {
                            haptic(35);
                            setCleanTripsBonus(true);
                            setChallanPaid(true);
                            recordLog('৫টি ভালো ট্রিপ সম্পন্ন (+২২ পয়েন্ট → ৯৪/১০০)');
                            showToast('অভিনন্দন! স্কোর ৯৪/১০০ — লাল জোন আনলকড');
                            speakBn('অভিনন্দন কামাল ভাই! আপনার স্কোর ৯৪ হয়েছে। এখন লাল জোনও চালু হয়ে গেছে।');
                          }}
                          className="w-full min-h-[48px] rounded-2xl bg-[#009E5C] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-[0_6px_16px_-4px_rgba(0,158,92,0.35)] active:scale-[0.98] transition-all cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>৫টি ভালো ট্রিপ সম্পন্ন করুন (+২২ পয়েন্ট)</span>
                        </button>
                      ) : (
                        <div className="anim-fade-up rounded-2xl bg-[#E6F7EE]/90 ring-1 ring-[#009E5C]/20 p-2.5 flex items-center justify-center gap-1.5 text-[12px] font-bold text-[#00824B]">
                          <ShieldCheck className="w-4 h-4 text-[#009E5C] shrink-0" />
                          <span>মাল্টি-জোন পাস চালু (সবুজ + লাল জোন)</span>
                        </div>
                      )}
                    </HeritageCard>

                    {/* Button-Phone Offline SMS Hub (১৬২৪৭) */}
                    <HeritageCard folkTrim index={2} className={`rounded-3xl bg-white ${borderCls} p-4 pt-4.5 space-y-3`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Smartphone className="w-5 h-5 text-[#0F2137]" />
                          <div>
                            <p className="text-[13.5px] font-bold text-[#0F2137]">বাটন ফোন SMS হাব (১৬২৪৭)</p>
                            <p className="text-[10.5px] text-[#64748B]">ইন্টারনেট ছাড়াই অফলাইন SMS</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <a
                          href="sms:16247?body=CHAKA%20K74-39M"
                          className="min-h-[44px] rounded-xl bg-[#E6F7EE] text-[#00824B] text-[11.5px] font-bold flex items-center justify-center gap-1.5 shadow-[0_2px_8px_rgba(0,158,92,0.12)] ring-1 ring-[#009E5C]/15 hover:bg-[#DCFCE7] active:scale-[0.97] transition-all"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> প্লেট যাচাই SMS
                        </a>
                        <a
                          href="sms:16247?body=JAMA%20DNCC-14820"
                          className="min-h-[44px] rounded-xl bg-white text-[#0F2137] text-[11.5px] font-bold flex items-center justify-center gap-1.5 shadow-[0_2px_8px_rgba(15,33,55,0.06)] ring-1 ring-slate-900/[0.07] hover:bg-slate-50 active:scale-[0.97] transition-all"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#475569]" /> জমা রসিদ SMS
                        </a>
                      </div>

                      {/* Nokia-Style Button-Phone SMS Inbox (tap to view reference codes) */}
                      <div className="space-y-2 max-h-[200px] overflow-y-auto no-scrollbar">
                        {smsInbox.map((msg) => {
                          const cleanTitle = msg.title.replace(/\s*\((?:#LST-|RCP-|JMA-|ECH-|AGR-|APL-)[^)]*\)/g, '');
                          const cleanBody = msg.body.replace(/\s*\((?:#LST-|RCP-|JMA-|ECH-|AGR-|APL-|#CHK-)[^)]*\)/g, '');
                          const accentRail =
                            msg.tone === 'red'
                              ? 'border-l-[#DC2626]'
                              : msg.tone === 'amber'
                              ? 'border-l-[#F59E0B]'
                              : 'border-l-[#009E5C]';
                          return (
                            <button
                              key={msg.id}
                              type="button"
                              onClick={() => {
                                haptic(12);
                                setSelectedSms(msg);
                              }}
                              className={`w-full text-left rounded-2xl bg-[#F8FAFC]/85 hover:bg-white p-3 text-[11.5px] border-l-[3px] ${accentRail} ring-1 ring-slate-900/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] active:scale-[0.99] transition-all cursor-pointer`}
                            >
                              <div className="flex items-center justify-between text-[10px] font-bold text-[#64748B] mb-1">
                                <span className="font-en text-[#0F2137] tracking-tight">{msg.sender}</span>
                                <span className="text-[#64748B]">{msg.time}</span>
                              </div>
                              <p className="font-bold text-[#0F2137] leading-snug">{cleanTitle}</p>
                              <p className="text-[#475569] mt-0.5 leading-snug line-clamp-2">{cleanBody}</p>
                            </button>
                          );
                        })}
                      </div>
                    </HeritageCard>

                    {/* Understated Sign-Out Action */}
                    <button
                      type="button"
                      onClick={() => {
                        haptic(20);
                        recordLog('লগআউট সম্পন্ন');
                        setAuthScreen('login');
                      }}
                      className="w-full py-3 rounded-2xl text-[#64748B] hover:text-[#E62E2D] hover:bg-white/70 text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> লগআউট করুন
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ============================================================= */}
            {/* PERMANENT 4-TAB BOTTOM NAVIGATION BAR (ELEVATED SPRING NAV)   */}
            {/* ============================================================= */}
            <nav className="fixed bottom-0 inset-x-0 sm:max-w-[430px] sm:mx-auto w-full bg-white/95 backdrop-blur-md shadow-[0_-10px_28px_-10px_rgba(15,33,55,0.12)] ring-1 ring-slate-900/[0.04] pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-2.5 shrink-0 z-30">
              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: 'zone', label: 'জোন', icon: MapPin },
                  { id: 'tasks', label: 'চালান ও কাজ', icon: Receipt, badge: pendingTasksCount },
                  { id: 'khata', label: 'চুক্তি ও খাতা', icon: BookOpen },
                  { id: 'profile', label: 'প্লেট ও আমি', icon: User },
                ].map((tab) => {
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
                        setActiveTab(tab.id);
                        recordLog(`ট্যাব: ${tab.label}`);
                      }}
                      className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl transition-colors cursor-pointer ${
                        active ? 'text-[#00824B] font-bold' : 'text-[#64748B] font-medium'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                          className="absolute inset-x-1 inset-y-0.5 rounded-2xl bg-[#E6F7EE]/85 pointer-events-none"
                        />
                      )}
                      {active && (
                        <motion.span
                          layoutId="nav-active-bar"
                          transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                          className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-[#009E5C] pointer-events-none"
                        />
                      )}
                      <motion.span
                        animate={active ? { y: -2, scale: 1.09 } : { y: 0, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                        className="relative z-10 inline-flex"
                      >
                        <TIcon className="w-[20px] h-[20px]" strokeWidth={active ? 2.4 : 2} />
                      </motion.span>
                      <span className="relative z-10 text-[10.5px] whitespace-nowrap">{tab.label}</span>
                      {tab.badge > 0 && (
                        <span className="absolute top-0.5 right-2.5 z-20 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E62E2D] text-white font-en text-[10px] font-extrabold flex items-center justify-center shadow-2xs">
                          {toBn(tab.badge)}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </nav>
          </>
        )}

        {/* ================================================================= */}
        {/* FULLSCREEN QR MODAL                                               */}
        {/* ================================================================= */}
        {fullscreenQr && (
          <div className="fixed inset-0 sm:max-w-[430px] sm:mx-auto z-50 bg-white flex flex-col items-center justify-between p-6 text-center anim-fade-up">
            <div className="w-full flex justify-between items-center pt-[env(safe-area-inset-top)]">
              <span className="px-3 py-1 rounded-full bg-[#E6F7EE] text-[#00824B] text-[12px] font-bold">
                {DRIVER.zoneCode} • {DRIVER.zoneName}
              </span>
              <button type="button" onClick={() => setFullscreenQr(false)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <p className="font-en text-[32px] font-extrabold text-[#0F2137] tracking-widest">{DRIVER.plate}</p>
              <div className="p-5 rounded-3xl bg-[#F8FAFC] border-4 border-[#009E5C] inline-block">
                <svg className="w-56 h-56 text-[#0F2137]" viewBox="0 0 64 64" fill="currentColor">
                  <rect x="4" y="4" width="18" height="18" rx="2" /><rect x="8" y="8" width="10" height="10" fill="#F8FAFC" /><rect x="10.5" y="10.5" width="5" height="5" />
                  <rect x="42" y="4" width="18" height="18" rx="2" /><rect x="46" y="8" width="10" height="10" fill="#F8FAFC" /><rect x="48.5" y="10.5" width="5" height="5" />
                  <rect x="4" y="42" width="18" height="18" rx="2" /><rect x="8" y="46" width="10" height="10" fill="#F8FAFC" /><rect x="10.5" y="48.5" width="5" height="5" />
                  <rect x="28" y="8" width="6" height="6" /><rect x="28" y="20" width="6" height="12" /><rect x="8" y="28" width="12" height="6" />
                  <rect x="28" y="38" width="10" height="6" /><rect x="44" y="28" width="14" height="6" /><rect x="44" y="42" width="6" height="16" /><rect x="54" y="48" width="6" height="10" />
                </svg>
              </div>
              <div className="px-5 py-2 rounded-2xl bg-[#FFFBEB] border-2 border-[#F5A623] inline-block">
                <span className="font-en text-[24px] font-extrabold text-[#0F2137] tracking-[0.16em]">{DRIVER.code}</span>
              </div>
            </div>
            <button type="button" onClick={() => setFullscreenQr(false)} className="w-full min-h-[54px] rounded-2xl bg-[#0F2137] text-white text-[15px] font-bold cursor-pointer">
              বন্ধ করুন
            </button>
          </div>
        )}

        {receiptData && (
          <ReceiptModal
            key={receipt}
            data={receiptData}
            onClose={() => setReceipt(null)}
            onCopy={() => showToast('রসিদ কপি হয়েছে ✓')}
          />
        )}

        <AnimatePresence>
          {successModal && (
            <SuccessOverlay
              data={successModal}
              onClose={() => {
                const cb = successModal.onContinue;
                setSuccessModal(null);
                cb?.();
              }}
              onReceipt={(key) => {
                setSuccessModal(null);
                setReceipt(key);
              }}
              onCopy={() => showToast('তথ্য কপি হয়েছে ✓')}
            />
          )}
        </AnimatePresence>

        {/* ================================================================= */}
        {/* SHARED 4-DIGIT PIN + HOLD-TO-CONFIRM PAYMENT SHEET                */}
        {/* ================================================================= */}
        {paymentRequest && (
          <UnifiedPaymentSheet
            key={`${paymentRequest.type}-${jamaMethod}`}
            request={paymentRequest}
            initialMethod={paymentRequest.type === 'challan' ? challanMethod.replace(' (SMS রসিদ)', '') : jamaMethod}
            onClose={() => setPaymentRequest(null)}
            onConfirm={handleCompletePayment}
          />
        )}

        {/* ================================================================= */}
        {/* COMPACT TRUST SCORE BREAKDOWN MODAL                               */}
        {/* ================================================================= */}
        {trustModalOpen && (
          <div className="fixed inset-0 sm:max-w-[430px] sm:mx-auto z-50 bg-[#0F2137]/50 backdrop-blur-[2px] flex items-end p-3" onClick={() => setTrustModalOpen(false)}>
            <div
              className="anim-fade-up w-full bg-white rounded-3xl shadow-2xl p-4 space-y-3.5"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="বিশ্বাস স্কোর বিস্তারিত"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[15px] font-bold text-[#0F2137]">বিশ্বাস স্কোর বিস্তারিত</p>
                  <p className="text-[11px] text-[#475569]">
                    {trust.unlocked ? 'মাল্টি-জোন চালু (৮০+ পূর্ণ)' : `লাল জোন খুলতে আরও ${toBn(trust.needed)} পয়েন্ট লাগবে`}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <VoicePill
                    speaking={isSpeaking}
                    onClick={() =>
                      speakBn(
                        `আপনার স্কোর ${toBn(trust.score)}। রেটিং ${toBn(trust.rating)} থেকে ${toBn(trust.ratingPts)}, অভিযোগমুক্ত রেকর্ডে ${toBn(trust.complaintPts)} এবং জোন শৃঙ্খলায় ${toBn(trust.disciplinePts)} পয়েন্ট।`
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setTrustModalOpen(false)}
                    aria-label="বন্ধ করুন"
                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 text-[12px]">
                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span>রেটিং ({toBn(trust.rating)} ★)</span>
                    <span>{toBn(trust.ratingPts)} / ৫০</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-[#F5A623] rounded-full transition-all duration-500" style={{ width: `${(trust.ratingPts / 50) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span>অভিযোগমুক্ত ট্রিপ ({toBn(trust.activeComplaints)}টি সক্রিয়)</span>
                    <span>{toBn(trust.complaintPts)} / ৩৫</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${trust.activeComplaints === 0 ? 'bg-[#009E5C]' : 'bg-[#E62E2D]'}`}
                      style={{ width: `${(trust.complaintPts / 35) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span>জোন শৃঙ্খলা</span>
                    <span>{toBn(trust.disciplinePts)} / ১৫</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-[#0F2137] rounded-full transition-all duration-500" style={{ width: `${(trust.disciplinePts / 15) * 100}%` }} />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTrustModalOpen(false)}
                className="w-full min-h-[46px] rounded-2xl bg-[#0F2137] text-white text-[13.5px] font-bold cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* COMPLAINT APPEAL SHEET                                            */}
        {/* ================================================================= */}
        {appealTarget && (
          <div className="fixed inset-0 sm:max-w-[430px] sm:mx-auto z-50 bg-[#0F2137]/50 backdrop-blur-[2px] flex items-end p-3" onClick={() => setAppealTarget(null)}>
            <div
              className="anim-fade-up w-full bg-white rounded-3xl shadow-2xl p-4 space-y-3.5"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="অভিযোগ আপিল"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] font-en text-[10.5px] font-bold">
                    {appealTarget.id}
                  </span>
                  <p className="text-[15.5px] font-bold text-[#0F2137] mt-1">অভিযোগের বিরুদ্ধে আপিল</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAppealTarget(null)}
                  aria-label="বন্ধ করুন"
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="text-[12px] font-bold text-[#475569]">কারণ বেছে নিন</p>
                <div className="flex flex-wrap gap-2">
                  {['ভাড়া আগে ঠিক ছিল', 'বৃষ্টি/জ্যামে রুট বদল', 'ভুল প্লেট/তথ্য'].map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => {
                        haptic(12);
                        setAppealReason(reason);
                      }}
                      className={`px-3 py-2 rounded-xl text-[12px] font-bold transition cursor-pointer ${
                        appealReason === reason
                          ? 'bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]/30'
                          : 'bg-[#FBF7F0] text-[#475569]'
                      }`}
                    >
                      {appealReason === reason ? '✓ ' : ''}{reason}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  haptic(14);
                  setAppealVoiceNote((v) => !v);
                }}
                className={`w-full py-2.5 px-3 rounded-2xl border text-[12.5px] font-bold flex items-center justify-between cursor-pointer ${
                  appealVoiceNote
                    ? 'bg-[#FFFBEB] border-[#F5A623] text-[#B45309]'
                    : 'bg-[#F8FAFC] border-slate-200 text-[#475569]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Mic className="w-4 h-4" />
                  <span>{appealVoiceNote ? 'ভয়েস নোট সংযুক্ত ✓' : 'ভয়েস নোট যোগ করুন (ঐচ্ছিক)'}</span>
                </span>
                <span className="text-[11px]">{appealVoiceNote ? 'সরান' : 'যোগ করুন'}</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitComplaintAppeal}
                className="w-full min-h-[50px] rounded-2xl bg-[#009E5C] text-white text-[14.5px] font-bold shadow-sm active:scale-[0.98] cursor-pointer"
              >
                আপিল জমা দিন ✓
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* COMPLAINT DETAILS DRAWER (HIDES RAW TRX CODES FROM MAIN CARD)     */}
        {/* ================================================================= */}
        {complaintDetail && (
          <div className="fixed inset-0 sm:max-w-[430px] sm:mx-auto z-50 bg-[#0F2137]/50 backdrop-blur-[2px] flex items-end p-3" onClick={() => setComplaintDetail(null)}>
            <div
              className="anim-fade-up w-full bg-white rounded-3xl shadow-2xl p-4 space-y-3"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="অভিযোগ বিস্তারিত"
            >
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-bold text-[#0F2137]">অভিযোগ বিস্তারিত ({complaintDetail.id})</p>
                <button
                  type="button"
                  onClick={() => setComplaintDetail(null)}
                  aria-label="বন্ধ করুন"
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="rounded-2xl bg-[#FBF7F0] p-3 space-y-1.5 text-[12px]">
                <div className="flex justify-between"><span className="text-[#475569]">বিষয়:</span><strong>{complaintDetail.title}</strong></div>
                <div className="flex justify-between"><span className="text-[#475569]">স্থান:</span><strong>{complaintDetail.area}</strong></div>
                <div className="flex justify-between"><span className="text-[#475569]">সময়:</span><strong>{complaintDetail.time}</strong></div>
                <div className="flex justify-between"><span className="text-[#475569]">প্রমাণ নম্বর:</span><strong className="font-en">{complaintDetail.proof}</strong></div>
              </div>
              <button
                type="button"
                onClick={() => setComplaintDetail(null)}
                className="w-full min-h-[46px] rounded-2xl bg-[#0F2137] text-white text-[13.5px] font-bold cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SMS DETAIL SHEET (SHOWS REFERENCE CODES ON TAP)                   */}
        {/* ================================================================= */}
        {selectedSms && (
          <div className="fixed inset-0 sm:max-w-[430px] sm:mx-auto z-50 bg-[#0F2137]/50 backdrop-blur-[2px] flex items-end p-3" onClick={() => setSelectedSms(null)}>
            <div
              className="anim-fade-up w-full bg-white rounded-3xl shadow-2xl p-4 space-y-3"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label={selectedSms.title}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-en text-[11px] font-bold text-[#64748B]">
                    {selectedSms.sender} • {selectedSms.time}
                  </p>
                  <p className="text-[15px] font-bold text-[#0F2137] mt-0.5">{selectedSms.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSms(null)}
                  aria-label="বন্ধ করুন"
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="rounded-2xl bg-[#FBF7F0] p-3 text-[12.5px] text-[#0F2137] leading-relaxed">
                {selectedSms.body}
              </p>
              <button
                type="button"
                onClick={() => setSelectedSms(null)}
                className="w-full min-h-[46px] rounded-2xl bg-[#0F2137] text-white text-[13.5px] font-bold cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SECRET 5-TAP FIELD OBSERVATION MODAL                              */}
        {/* ================================================================= */}
        {secretModalOpen && (
          <div className="fixed inset-0 sm:max-w-[430px] sm:mx-auto z-50 bg-[#0F2137]/50 backdrop-blur-[2px] flex items-end p-3">
            <div className="anim-fade-up w-full max-h-[88%] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
              <div className="px-4 py-3 bg-[#0F2137] text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#F5A623]" />
                  <p className="text-[14px] font-bold">গোপন ফিল্ড অবজারভেশন প্যানেল</p>
                </div>
                <button type="button" onClick={() => setSecretModalOpen(false)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto space-y-3 flex-1">
                {/* Quick Story Scenario Switch */}
                <div className="space-y-1.5">
                  <p className="text-[12px] font-bold text-[#0F2137]">সিনারিও সুইচ (Weighted Multi-Zone)</p>
                  <button
                    type="button"
                    onClick={() => {
                      setChallanPaid(false);
                      setCleanTripsBonus(false);
                      recordLog('সিনারিও ১: অভিযোগ #CHK-410 সক্রিয় (৭২/১০০)');
                    }}
                    className={`w-full p-2.5 rounded-xl border-2 text-left text-[11.5px] font-bold cursor-pointer ${
                      !trust.unlocked ? 'bg-[#FEF2F2] border-[#E62E2D] text-[#E62E2D]' : 'bg-[#F8FAFC] border-slate-200 text-[#475569]'
                    }`}
                  >
                    🔒 সিনারিও ১: অভিযোগ #CHK-410 সক্রিয় (স্কোর ৭২ • লাল জোন বন্ধ)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChallanPaid(true);
                      setCleanTripsBonus(true);
                      recordLog('সিনারিও ২: পরিচ্ছন্ন রেকর্ড (৯৪/১০০ • মাল্টি-জোন চালু)');
                    }}
                    className={`w-full p-2.5 rounded-xl border-2 text-left text-[11.5px] font-bold cursor-pointer ${
                      trust.unlocked ? 'bg-[#E6F7EE] border-[#009E5C] text-[#00824B]' : 'bg-[#F8FAFC] border-slate-200 text-[#475569]'
                    }`}
                  >
                    🔓 সিনারিও ২: পরিচ্ছন্ন রেকর্ড (স্কোর ৯৪ • মাল্টি-জোন চালু)
                  </button>
                </div>

                {/* Accessibility Toggles */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2"><Sun className="w-4 h-4 text-[#F5A623]" /><span className="text-[12.5px] font-bold">রোদে পড়া হাই-কনট্রাস্ট</span></div>
                    <Switch checked={sunlightMode} onChange={setSunlightMode} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2"><Type className="w-4 h-4 text-[#0F2137]" /><span className="text-[12.5px] font-bold">বড় অক্ষর মোড</span></div>
                    <Switch checked={largeText} onChange={setLargeText} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2"><Volume2 className="w-4 h-4 text-[#009E5C]" /><span className="text-[12.5px] font-bold">অটো-ভয়েস গাইড</span></div>
                    <Switch checked={autoVoice} onChange={setAutoVoice} />
                  </div>
                </div>

                {/* Silent Timestamped Logs */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[12px] font-bold text-[#0F2137]">সাইলেন্ট ইউজেবিলিটি লগ ({toBn(silentLogs.length)})</span>
                    <button type="button" onClick={copyLogs} className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#00824B] cursor-pointer">
                      <Copy className="w-3.5 h-3.5" /> কপি লগ
                    </button>
                  </div>
                  <div className="space-y-1 max-h-[130px] overflow-y-auto no-scrollbar text-[11px]">
                    {silentLogs.map((l) => (
                      <div key={l.id} className="rounded-lg bg-[#F8FAFC] px-2.5 py-1.5 flex gap-2">
                        <span className="font-en text-[10px] font-bold text-[#64748B] shrink-0">{l.time}</span>
                        <span className="text-[#0F2137] font-medium">{l.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#F8FAFC] border-t border-slate-200 grid grid-cols-2 gap-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={resetDemo}
                  className="min-h-[44px] rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#E62E2D] text-[12.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> রিসেট ডেমো
                </button>
                <button
                  type="button"
                  onClick={() => setSecretModalOpen(false)}
                  className="min-h-[44px] rounded-xl bg-[#0F2137] text-white text-[12.5px] font-bold cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    </MotionConfig>
  );
}