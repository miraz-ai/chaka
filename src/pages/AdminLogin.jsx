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
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  ChakaWheel,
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
    deptTag: 'কেন্দ্রীয় DTCA নিয়ন্ত্রণ কক্ষ',
    subtitle:
      'তাসমিন সানজিদা (DNCC + DSCC) — সমগ্র ঢাকা নেটওয়ার্কের কেন্দ্রীয় গভর্নেন্স পর্যবেক্ষণ (Read-Only) ও অপরিবর্তনীয় অডিট রিভিউ',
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
    deptTag: 'মোহাম্মদপুর নিবন্ধন বুথ-০২',
    subtitle:
      'কাউন্টার বুথে চালক ও রিকশা NID নিবন্ধন আবেদন এন্ট্রি, প্রাথমিক যাচাই এবং সিটি অ্যাডমিনে প্রেরণ',
    idLabel: 'বুথ অপারেটর ইমেইল অথবা ডেস্ক আইডি',
    placeholder: 'booth02@chaka.gov.bd / BOOTH-02',
    sampleId: 'booth02@chaka.gov.bd',
    scopeNote:
      'প্রবেশাধিকার: শুধুমাত্র নিবন্ধন ও QR বুথ কিউ (লাইভ ম্যাপ, জোন, SOS, ই-চালান ও অডিট ও ব্রডকাস্ট সংরক্ষিত)',
  },
];

// Real Dhaka road corridors per role
const SUPER_ADMIN_CORRIDOR = [
  [23.7465, 90.3802], // কলাবাগান
  [23.7509, 90.3752], // ধানমন্ডি ২৭
  [23.7576, 90.3728], // আসাদগেট
  [23.7596, 90.3638], // মোহাম্মদপুর
  [23.7672, 90.3651], // রিং রোড
  [23.7746, 90.3654], // শ্যামলী
  [23.7826, 90.3618], // কল্যাণপুর
  [23.7908, 90.3698], // শেওড়াপাড়া
  [23.7988, 90.3716], // কাজীপাড়া
  [23.8069, 90.3687], // মিরপুর ১০
];

const DNCC_CORRIDOR = [
  [23.7596, 90.3638], // মোহাম্মদপুর
  [23.7672, 90.3651], // আদাবর / রিং রোড
  [23.7746, 90.3654], // শ্যামলী
  [23.7826, 90.3618], // কল্যাণপুর
  [23.7908, 90.3698], // শেওড়াপাড়া
  [23.7988, 90.3716], // কাজীপাড়া
  [23.8069, 90.3687], // মিরপুর ১০
];

const DSCC_CORRIDOR = [
  [23.7509, 90.3752], // ধানমন্ডি ২৭
  [23.7495, 90.3768], // সোবহানবাগ / ধানমন্ডি
  [23.7478, 90.3788], // কলাবাগান বাসস্ট্যান্ড
  [23.7462, 90.3806], // কলাবাগান লেক রোড
];

const DNCC_ZONE_POLYGON = [
  [23.758, 90.3555],
  [23.812, 90.3565],
  [23.812, 90.377],
  [23.758, 90.376],
];

const DSCC_ZONE_POLYGON = [
  [23.7425, 90.369],
  [23.756, 90.369],
  [23.756, 90.3855],
  [23.7425, 90.3855],
];

const BOOTH_02_CENTER = [23.7596, 90.3638];

const ROLE_MAP_CONFIG = {
  super_admin: {
    headerTitle: 'কেন্দ্রীয় মনিটরিং • DNCC ও DSCC যৌথ করিডোর',
    headerCode: 'ALL ZONES',
    cardTitle: 'DTCA কন্ট্রোল',
    cardBadge: 'অডিট সক্রিয়',
    cardSubtitle: 'কেন্দ্রীয় গভর্নেন্স ও অডিট (Read-Only)',
    deskLabel: 'নির্বাচিত ডেস্ক: কেন্দ্রীয় DTCA নিয়ন্ত্রণ কক্ষ',
    cardBadgeTone: 'text-[#007A47]',
    accentColor: '#009E5C',
    route: SUPER_ADMIN_CORRIDOR,
    polygons: [
      { coords: DNCC_ZONE_POLYGON, color: '#009E5C', fillOpacity: 0.05 },
      { coords: DSCC_ZONE_POLYGON, color: '#DC2626', fillOpacity: 0.05 },
    ],
    markers: [
      { name: 'ধানমন্ডি ২৭', coords: [23.7509, 90.3752], direction: 'right', offset: [10, 0] },
      { name: 'মোহাম্মদপুর', coords: [23.7596, 90.3638], direction: 'left', offset: [-10, 0] },
      { name: 'মিরপুর ১০', coords: [23.8069, 90.3687], direction: 'top', offset: [0, -10] },
    ],
    paddingTopLeft: [64, 52],
    paddingBottomRight: [64, 40],
  },
  dncc_admin: {
    headerTitle: 'লাইভ করিডোর • মোহাম্মদপুর – মিরপুর ১০',
    headerCode: 'DNCC • ZONE-A',
    cardTitle: 'DNCC-14820',
    cardBadge: 'NID যাচাইকৃত',
    cardSubtitle: 'মোঃ কামাল হোসেন • সবুজ জোন (ZONE-A)',
    deskLabel: 'নির্বাচিত ডেস্ক: ঢাকা উত্তর সিটি কর্পোরেশন (DNCC)',
    cardBadgeTone: 'text-[#007A47]',
    accentColor: '#009E5C',
    route: DNCC_CORRIDOR,
    polygons: [{ coords: DNCC_ZONE_POLYGON, color: '#009E5C', fillOpacity: 0.06 }],
    markers: [
      { name: 'মোহাম্মদপুর', coords: [23.7596, 90.3638], direction: 'left', offset: [-10, 0] },
      { name: 'আদাবর', coords: [23.7672, 90.3651], direction: 'right', offset: [10, 0] },
      { name: 'মিরপুর ১০', coords: [23.8069, 90.3687], direction: 'top', offset: [0, -10] },
    ],
    paddingTopLeft: [76, 52],
    paddingBottomRight: [64, 38],
  },
  dscc_admin: {
    headerTitle: 'লাইভ করিডোর • ধানমন্ডি ২৭ – কলাবাগান',
    headerCode: 'DSCC • ZONE-B',
    cardTitle: 'DSCC-16209',
    cardBadge: 'NID যাচাইকৃত',
    cardSubtitle: 'মোঃ রাহুল আক্তার • লাল জোন (ZONE-B)',
    deskLabel: 'নির্বাচিত ডেস্ক: ঢাকা দক্ষিণ সিটি কর্পোরেশন (DSCC)',
    cardBadgeTone: 'text-[#DC2626]',
    accentColor: '#DC2626',
    route: DSCC_CORRIDOR,
    polygons: [{ coords: DSCC_ZONE_POLYGON, color: '#DC2626', fillOpacity: 0.07 }],
    markers: [
      { name: 'ধানমন্ডি ২৭', coords: [23.7509, 90.3752], direction: 'right', offset: [10, 0] },
      { name: 'কলাবাগান', coords: [23.7462, 90.3806], direction: 'bottom', offset: [0, 10] },
    ],
    paddingTopLeft: [56, 48],
    paddingBottomRight: [82, 48],
  },
  booth_operator: {
    headerTitle: 'নিবন্ধন বুথ • মোহাম্মদপুর বুথ-০২',
    headerCode: 'BOOTH-02',
    cardTitle: 'BOOTH-02',
    cardBadge: 'বুথ সচল',
    cardSubtitle: 'নিবন্ধন ও NID যাচাই ডেস্ক',
    deskLabel: 'নির্বাচিত ডেস্ক: মোহাম্মদপুর নিবন্ধন বুথ-০২',
    cardBadgeTone: 'text-[#007A47]',
    accentColor: '#009E5C',
    route: [],
    center: BOOTH_02_CENTER,
    zoom: 15,
    polygons: [
      {
        coords: [
          [23.7575, 90.3608],
          [23.7618, 90.3608],
          [23.7618, 90.3668],
          [23.7575, 90.3668],
        ],
        color: '#009E5C',
        fillOpacity: 0.08,
      },
    ],
    markers: [
      { name: 'মোহাম্মদপুর বুথ-০২', coords: BOOTH_02_CENTER, direction: 'bottom', offset: [0, 12] },
    ],
  },
};

/**
 * Simplified pill-style navbar exclusively for `/admin/login`.
 * Matches the `/landing` floating pill aesthetic without public section clutter.
 */
function AdminLoginNavbar() {
  const reduce = useReducedMotion();
  const [brandHovered, setBrandHovered] = useState(false);

  return (
    <motion.header
      initial={{ y: -36, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.75, ease: EASE }}
      className="fixed inset-x-0 top-3.5 z-50 px-3 sm:top-4 sm:px-6"
    >
      <nav
        aria-label="প্রশাসনিক লগইন নেভিগেশন"
        className="relative mx-auto flex max-w-6xl items-center justify-between gap-2.5 overflow-hidden rounded-full border border-[#F3D299] py-2 pl-2 pr-2.5 shadow-[0_12px_34px_-16px_rgba(120,72,10,0.24)] backdrop-blur-md"
        style={{ backgroundColor: 'rgba(250, 245, 235, 0.90)' }}
      >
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

        {/* Left — Bare Chaka wheel emblem (z-20) + চাকা & subtitle revealing smoothly like /landing */}
        <a
          href="/landing"
          onMouseEnter={() => setBrandHovered(true)}
          onMouseLeave={() => setBrandHovered(false)}
          className="group relative z-10 flex items-center pl-1.5 pr-2 transition-transform active:scale-[0.98]"
        >
          <motion.span
            initial={reduce ? false : { rotate: -360 }}
            animate={{ rotate: 0 }}
            transition={{ duration: 1.5, ease: EASE }}
            className="relative z-20 inline-flex shrink-0 items-center justify-center"
          >
            <motion.span
              animate={{ rotate: brandHovered && !reduce ? 120 : 0 }}
              transition={{ duration: 1.15, ease: EASE }}
              className="inline-flex"
            >
              <ChakaWheel size={38} />
            </motion.span>
          </motion.span>

          <span className="relative z-10 overflow-hidden py-0.5">
            <motion.span
              initial={reduce ? false : { x: '-100%', opacity: 0 }}
              animate={{ x: '0%', opacity: 1 }}
              transition={{ duration: 1.3, delay: 0.15, ease: EASE }}
              className="flex flex-col pl-2.5 leading-none"
            >
              <span className="text-[20px] font-bold tracking-tight text-[#0F172A] sm:text-[21px]">
                চাকা
              </span>
              <span className="mt-1 hidden text-[10.5px] font-medium text-slate-600 sm:inline">
                ডিজিটাল রিকশা নিবন্ধন ও নিরাপত্তা প্ল্যাটফর্ম
              </span>
            </motion.span>
          </span>
        </a>

        {/* Right — Compact প্রশাসনিক পোর্টাল pill + ← ল্যান্ডিং পেজে ফিরুন */}
        <div className="relative z-10 flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-3 py-1.5 text-[12px] font-semibold text-[#007A47] sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>প্রশাসনিক পোর্টাল</span>
          </span>

          <motion.a
            href="/landing"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DEC8] bg-[#FFFDF8] px-3.5 py-2 text-[12.5px] font-bold text-[#0F2137] shadow-[0_3px_10px_-4px_rgba(120,72,10,0.2)] transition-colors hover:border-[#F59E0B]/55 hover:bg-white hover:text-[#991B1B]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
            <span className="whitespace-nowrap">ল্যান্ডিং পেজে ফিরুন</span>
          </motion.a>
        </div>
      </nav>
    </motion.header>
  );
}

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
 * Dynamic Role-Synced Dhaka Monitoring Stage powered by real Leaflet + OpenStreetMap tiles.
 * Updates corridor header, zone polygons, route polyline, markers, floating card, and desk label
 * cleanly when the user selects any of the 4 RBAC profiles.
 */
function DhakaCorridorStage({ activeRole }) {
  const reduce = useReducedMotion();
  const mapHostRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlayLayerRef = useRef(null);
  const rafRef = useRef(null);

  const cfg = ROLE_MAP_CONFIG[activeRole.id] || ROLE_MAP_CONFIG.super_admin;

  // 1) Initialize base Leaflet map once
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

    map.attributionControl.setPosition('bottomright');

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    overlayLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(el);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      overlayLayerRef.current = null;
    };
  }, []);

  // 2) Dynamically redraw polygons, corridor route, markers, and animated rickshaws on role change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = overlayLayerRef.current;
    if (!map || !layer) return undefined;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    layer.clearLayers();

    // Zone polygons
    (cfg.polygons || []).forEach((poly) => {
      L.polygon(poly.coords, {
        color: poly.color,
        weight: 1.4,
        opacity: 0.48,
        fillColor: poly.color,
        fillOpacity: poly.fillOpacity,
        dashArray: '5 5',
        interactive: false,
      }).addTo(layer);
    });

    // Corridor route polyline (when applicable)
    let routeLine = null;
    if (cfg.route && cfg.route.length > 1) {
      L.polyline(cfg.route, {
        color: '#FFFFFF',
        weight: 7.5,
        opacity: 0.94,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(layer);

      routeLine = L.polyline(cfg.route, {
        color: cfg.accentColor,
        weight: 3.8,
        opacity: 0.96,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(layer);
    }

    // Station / Booth markers with clean non-overlapping tooltips
    const stationIcon = L.divIcon({
      className: 'chaka-admin-map-div',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      html: `<span style="display:block;width:12px;height:12px;border-radius:9999px;background:#FFFFFF;border:2.5px solid #0F2137;box-shadow:0 2px 6px rgba(15,33,55,0.2);"></span>`,
    });

    const boothIcon = L.divIcon({
      className: 'chaka-admin-map-div',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      html: `<div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;">
        <span class="chaka-admin-rk-aura" style="background:rgba(0,158,92,0.34);"></span>
        <span style="position:relative;width:16px;height:16px;border-radius:9999px;background:#009E5C;border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(15,33,55,0.32);"></span>
      </div>`,
    });

    (cfg.markers || []).forEach((m) => {
      L.marker(m.coords, {
        icon: activeRole.id === 'booth_operator' ? boothIcon : stationIcon,
        interactive: false,
        zIndexOffset: 500,
      })
        .addTo(layer)
        .bindTooltip(m.name, {
          permanent: true,
          direction: m.direction,
          offset: m.offset,
          className: 'chaka-admin-zone-tip',
        });
    });

    // Camera fit/zoom per role
    if (routeLine) {
      map.fitBounds(routeLine.getBounds(), {
        paddingTopLeft: cfg.paddingTopLeft || [54, 84],
        paddingBottomRight: cfg.paddingBottomRight || [56, 62],
        animate: true,
        duration: 0.55,
      });
    } else if (cfg.center) {
      map.setView(cfg.center, cfg.zoom || 15, {
        animate: true,
        duration: 0.55,
      });
    }

    // Animated verified rickshaw markers along active corridor
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (cfg.route && cfg.route.length > 1) {
      const auraColor =
        cfg.accentColor === '#DC2626'
          ? 'rgba(220, 38, 38, 0.34)'
          : 'rgba(0, 158, 92, 0.32)';

      const createRickshawIcon = () =>
        L.divIcon({
          className: 'chaka-admin-map-div',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          html: `<div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
            <span class="chaka-admin-rk-aura" style="background:${auraColor};"></span>
            <span style="position:relative;width:11px;height:11px;border-radius:9999px;background:${cfg.accentColor};border:2.2px solid #FFFFFF;box-shadow:0 2px 6px rgba(15,33,55,0.28);"></span>
          </div>`,
        });

      const movers = [
        {
          marker: L.marker(interpolateAlongCoords(cfg.route, 0.2), {
            icon: createRickshawIcon(),
            interactive: false,
            zIndexOffset: 800,
          }).addTo(layer),
          phase: 0.2,
          speed: 1 / 17000,
          reverse: false,
        },
        {
          marker: L.marker(interpolateAlongCoords(cfg.route, 0.72), {
            icon: createRickshawIcon(),
            interactive: false,
            zIndexOffset: 810,
          }).addTo(layer),
          phase: 0.28,
          speed: 1 / 20000,
          reverse: true,
        },
      ];

      if (!prefersReduced) {
        let prevTime = performance.now();
        const tick = (now) => {
          const dt = now - prevTime;
          prevTime = now;
          movers.forEach((m) => {
            m.phase = (m.phase + dt * m.speed) % 1;
            const t = m.reverse ? 1 - m.phase : m.phase;
            m.marker.setLatLng(interpolateAlongCoords(cfg.route, t));
          });
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      }
    }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeRole.id, cfg]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E2D9C5] bg-[#FAF8F3] p-3.5 shadow-[0_18px_40px_-26px_rgba(15,33,55,0.2)] sm:p-4">
      <style>{`
        .chaka-admin-login-map .leaflet-tile-pane {
          filter: grayscale(35%) contrast(0.95) brightness(1.03);
        }
        .chaka-admin-login-map .leaflet-control-attribution {
          background: rgba(250, 248, 243, 0.88) !important;
          color: #64748B !important;
          font-size: 9px !important;
          padding: 1px 6px !important;
          border-top-left-radius: 6px;
        }
        .chaka-admin-map-div {
          background: transparent !important;
          border: 0 !important;
        }
        .chaka-admin-zone-tip {
          background: rgba(255, 255, 255, 0.96);
          color: #0F2137;
          border: 1px solid #DFD5BF;
          border-radius: 9999px;
          padding: 2px 8px;
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 11px;
          font-weight: 700;
          box-shadow: 0 2px 8px rgba(15, 33, 55, 0.14);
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

      {/* Top Instrument Strip — Dynamic per Role with Smooth Transition */}
      <div className="mb-3 min-h-[26px] border-b border-[#ECE5D5] pb-2.5 text-[11.5px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`hdr-${activeRole.id}`}
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 font-semibold text-[#0F2137]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: cfg.accentColor }}
              />
              <span>{cfg.headerTitle}</span>
            </div>
            <span className="font-en rounded-full border border-[#E2D9C5] bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-[#475569] tabular-nums">
              {cfg.headerCode}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Role Info Banner Strip — Normal Block Flow ABOVE the Leaflet Map (z-10, No Overlay) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`bnr-${activeRole.id}`}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -5 }}
          transition={{ duration: 0.28, ease: EASE }}
          className="relative z-10 mb-3 flex w-full items-center gap-3 rounded-xl border border-[#E6DEC8] bg-white px-3 py-2.5 shadow-[0_6px_16px_-12px_rgba(15,33,55,0.18)] transition-shadow hover:shadow-[0_10px_22px_-12px_rgba(15,33,55,0.24)]"
        >
          <div className="h-9 w-9 shrink-0 rounded-lg border border-[#ECE5D5] bg-[#FAF8F3] p-1">
            <RealisticQrSvg className="h-full w-full" />
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-en text-[12.5px] font-bold text-[#0F2137] tabular-nums">
                {cfg.cardTitle}
              </span>
              <span className="text-[#CBD5E1]">•</span>
              <span
                className={`inline-flex items-center gap-0.5 text-[11.5px] font-semibold ${cfg.cardBadgeTone}`}
              >
                <BadgeCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
                <span>{cfg.cardBadge}</span>
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11.5px] text-[#526071]">
              {cfg.cardSubtitle}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Pure Leaflet OpenStreetMap Stage — z-0, overflow-hidden, Zero Floating Overlays */}
      <div className="chaka-admin-login-map relative z-0 isolate h-[272px] w-full overflow-hidden rounded-xl border border-[#E8E0CE] bg-[#F2EFE9] sm:h-[296px]">
        <div
          ref={mapHostRef}
          className="absolute inset-0 z-0 h-full w-full"
          role="region"
          aria-label="ঢাকা রিকশা জোন করিডোর লাইভ মানচিত্র"
        />
      </div>

      {/* Active Role Context Strip inside Stage Footer */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#526071]">
        <AnimatePresence mode="wait">
          <motion.span
            key={`dsk-${activeRole.id}`}
            initial={reduce ? false : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -3 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="font-medium text-[#0F2137]"
          >
            {cfg.deskLabel}
          </motion.span>
        </AnimatePresence>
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
        {/* SIMPLIFIED PILL NAVBAR — Exact `/landing` Theme for Admin Login   */}
        {/* ================================================================= */}
        <AdminLoginNavbar />

        {/* ================================================================= */}
        {/* SPLIT-SCREEN MAIN WORKSPACE (Light Warm Left + Crisp White Right) */}
        {/* ================================================================= */}
        <main className="grid flex-1 lg:grid-cols-[1.06fr_0.94fr]">
          {/* LEFT PANEL — Bespoke Warm Cream CHAKA Visual & Editorial Copy */}
          <section className="relative flex flex-col justify-center overflow-hidden border-b border-[#E6DEC8] bg-[#F4EFE6] px-5 pb-10 pt-28 sm:px-10 sm:pt-32 lg:border-b-0 lg:border-r lg:px-14 lg:pb-12 lg:pt-32">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE }}
              className="relative mx-auto w-full max-w-[540px]"
            >
              {/* Animated Dhaka Corridor Stage */}
              <DhakaCorridorStage activeRole={activeRole} />

              {/* Editorial Bangla Headline & Context */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.28, ease: EASE }}
                className="mt-7"
              >
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="flex h-[3px] w-9 overflow-hidden rounded-full">
                    <span className="flex-1 bg-[#059669]" />
                    <span className="flex-1 bg-[#F59E0B]" />
                    <span className="flex-1 bg-[#DC2626]" />
                  </span>
                  <span className="text-[12px] font-medium text-[#526071]">
                    ঢাকা উত্তর ও দক্ষিণ সিটি কর্পোরেশন সমন্বিত অবকাঠামো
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
              </motion.div>
            </motion.div>
          </section>

          {/* RIGHT PANEL — Clean, Authoritative Official Admin Login Form */}
          <section className="flex flex-col items-center justify-center bg-[#FAF9F6] px-4 pb-10 pt-10 sm:px-8 lg:px-12 lg:pb-12 lg:pt-32">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: EASE }}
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
                              transition={{ type: 'spring', stiffness: 400, damping: 34 }}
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
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.22, ease: EASE }}
                    className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#009E5C] text-[14.5px] font-semibold text-white transition-colors hover:bg-[#00874E] disabled:opacity-70"
                  >
                    <span>{submitting ? 'নিয়ন্ত্রণ কক্ষে প্রবেশ হচ্ছে...' : 'প্রবেশ করুন'}</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.85} />
                  </motion.button>
                </form>

                {/* Single Subtle Outline/Text Link for Presentation Demo Login */}
                <div className="mt-3">
                  <motion.button
                    type="button"
                    disabled={submitting}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.22, ease: EASE }}
                    onClick={() => completeNavigation('demo')}
                    className="flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-[#E6DEC8] bg-[#FAF8F3] px-4 text-[13px] font-medium text-[#0F2137] transition-colors hover:border-[#009E5C]/45 hover:bg-[#F2FBF6] hover:text-[#007A47] disabled:opacity-60"
                  >
                    ডেমো প্যানেলে সরাসরি প্রবেশ করুন →
                  </motion.button>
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
