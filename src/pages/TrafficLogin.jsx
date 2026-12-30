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
  KeyRound,
  Lock,
  MapPin,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { ChakaWheel, FolkMotif } from '../components/landing/primitives';
import {
  TRAFFIC_MAP_GEO,
  TRAFFIC_OFFICER,
  saveTrafficSession,
} from '../components/traffic/trafficData';

const EASE = [0.22, 1, 0.36, 1];

/**
 * Clean Pill-Style Top Navbar exclusively for `/traffic/login`
 * Matches the CHAKA pill navbar aesthetic — NO `পাইলট সক্রিয়` badge, NO 3-color top strip.
 */
function TrafficLoginNavbar() {
  const reduce = useReducedMotion();
  const [brandHovered, setBrandHovered] = useState(false);

  return (
    <motion.header
      initial={{ y: -32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: EASE }}
      className="fixed inset-x-0 top-3.5 z-50 px-3 sm:top-4 sm:px-6"
    >
      <nav
        aria-label="ট্রাফিক পুলিশ লগইন নেভিগেশন"
        className="relative mx-auto flex max-w-6xl items-center justify-between gap-2.5 overflow-hidden rounded-full border border-[#F3D299] py-2 pl-2.5 pr-3 shadow-[0_12px_34px_-16px_rgba(120,72,10,0.22)] backdrop-blur-md"
        style={{ backgroundColor: 'rgba(250, 245, 235, 0.92)' }}
      >
        {/* Clipped subtle Dhaka rickshaw-art floral motif */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            maskImage:
              'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
            WebkitMaskImage:
              'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
          }}
        >
          <FolkMotif opacity={0.28} />
        </div>

        {/* Left — Chaka Wheel + চাকা পুলিশ */}
        <a
          href="/landing"
          onMouseEnter={() => setBrandHovered(true)}
          onMouseLeave={() => setBrandHovered(false)}
          className="group relative z-10 flex shrink-0 items-center pl-1 pr-2 text-left"
        >
          <motion.span
            initial={reduce ? false : { rotate: -360 }}
            animate={{ rotate: 0 }}
            transition={{ duration: 1.4, ease: EASE }}
            className="relative z-20 inline-flex shrink-0 items-center justify-center"
          >
            <motion.span
              animate={{ rotate: brandHovered && !reduce ? 120 : 0 }}
              transition={{ duration: 1.1, ease: EASE }}
              className="inline-flex"
            >
              <ChakaWheel size={36} />
            </motion.span>
          </motion.span>

          <span className="relative z-10 overflow-hidden py-0.5">
            <motion.span
              initial={reduce ? false : { x: '-100%', opacity: 0 }}
              animate={{ x: '0%', opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.12, ease: EASE }}
              className="flex flex-col pl-2.5 leading-none"
            >
              <span className="flex items-center gap-1.5">
                <span className="text-[19px] font-bold tracking-tight text-[#0F2137]">
                  চাকা পুলিশ
                </span>
              </span>
              <span className="mt-0.5 hidden text-[10.5px] font-medium text-[#475569] sm:inline">
                ডিএমপি ট্রাফিক এনফোর্সমেন্ট ও চেকপোস্ট পোর্টাল
              </span>
            </motion.span>
          </span>
        </a>

        {/* Right — Clean status badge + Return to Public Landing */}
        <div className="relative z-10 flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] px-3 py-1 text-[11.5px] font-bold text-[#991B1B] md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#009E5C]" />
            <span>ডিএমপি এনফোর্সমেন্ট লগইন</span>
          </span>

          <a
            href="/landing"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DEC8] bg-[#FFFCF5] px-3.5 py-1.5 text-[12px] font-bold text-[#0F2137] shadow-2xs transition hover:border-[#F59E0B]/55 hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>ল্যান্ডিং পেজে ফিরুন</span>
          </a>
        </div>
      </nav>
    </motion.header>
  );
}

/**
 * Left Hero Preview — Assigned Zone Live Map (`ZONE-A • সাতমসজিদ রোড মোড়, ধানমন্ডি`)
 * Info banner sits strictly ABOVE the Positron-minimal light Leaflet map with zero overlap.
 */
function AssignedZoneHeroStage() {
  const mapHostRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    const el = mapHostRef.current;
    if (!el || mapInstanceRef.current) return undefined;

    const map = L.map(el, {
      center: [23.7472, 90.3738],
      zoom: 15,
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

    // Free zero-API-key OSM tiles styled to a clean Positron minimal light basemap
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    // ZONE-A (Green Assigned Zone)
    L.polygon(TRAFFIC_MAP_GEO.zoneACoords, {
      color: '#009E5C',
      weight: 2,
      opacity: 0.72,
      fillColor: '#009E5C',
      fillOpacity: 0.11,
      dashArray: '6 5',
      interactive: false,
    }).addTo(map);

    // 200m / 5-min Yellow Grace Corridor
    L.polygon(TRAFFIC_MAP_GEO.graceCorridorCoords, {
      color: '#D97706',
      weight: 1.5,
      opacity: 0.75,
      fillColor: '#F59E0B',
      fillOpacity: 0.18,
      dashArray: '4 4',
      interactive: false,
    }).addTo(map);

    // ZONE-B (Red Restricted Zone)
    L.polygon(TRAFFIC_MAP_GEO.zoneBCoords, {
      color: '#DC2626',
      weight: 1.8,
      opacity: 0.62,
      fillColor: '#DC2626',
      fillOpacity: 0.09,
      dashArray: '6 5',
      interactive: false,
    }).addTo(map);

    // Officer Checkpoint Pin with clear non-overlapping tooltip
    const checkpointIcon = L.divIcon({
      className: 'chaka-traffic-login-pin',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      html: `<div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;">
        <span class="chaka-traffic-aura"></span>
        <span style="position:relative;width:16px;height:16px;border-radius:9999px;background:#009E5C;border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(15,33,55,0.28);"></span>
      </div>`,
    });

    L.marker(TRAFFIC_MAP_GEO.checkpointCoords, {
      icon: checkpointIcon,
      interactive: false,
      zIndexOffset: 600,
    })
      .addTo(map)
      .bindTooltip('চেকপোস্ট • সাতমসজিদ রোড মোড়', {
        permanent: true,
        direction: 'bottom',
        offset: [0, 12],
        className: 'chaka-traffic-tip chaka-traffic-tip-emerald',
      });

    // Clean zone label markers spaced far apart so zero collision occurs
    const emptyIcon = L.divIcon({
      className: 'chaka-traffic-login-pin',
      iconSize: [2, 2],
      iconAnchor: [1, 1],
      html: '<span></span>',
    });

    L.marker([23.7508, 90.3688], { icon: emptyIcon, interactive: false })
      .addTo(map)
      .bindTooltip('ZONE-A (সবুজ জোন)', {
        permanent: true,
        direction: 'center',
        className: 'chaka-traffic-tip',
      });

    L.marker([23.7508, 90.3806], { icon: emptyIcon, interactive: false })
      .addTo(map)
      .bindTooltip('ZONE-B (লাল জোন)', {
        permanent: true,
        direction: 'center',
        className: 'chaka-traffic-tip chaka-traffic-tip-red',
      });

    mapInstanceRef.current = map;

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-3.5 shadow-[0_18px_40px_-26px_rgba(120,85,20,0.22)] sm:p-4">
      <style>{`
        .chaka-traffic-login-map .leaflet-tile-pane {
          filter: grayscale(72%) contrast(0.9) brightness(1.06) opacity(0.9);
        }
        .chaka-traffic-login-map .leaflet-control-attribution {
          background: rgba(255, 252, 245, 0.9) !important;
          color: #64748B !important;
          font-size: 9px !important;
          padding: 1px 6px !important;
          border-top-left-radius: 6px;
        }
        .chaka-traffic-login-pin {
          background: transparent !important;
          border: 0 !important;
        }
        .chaka-traffic-tip {
          background: rgba(255, 252, 245, 0.96);
          color: #0F2137;
          border: 1px solid #E8DEC8;
          border-radius: 9999px;
          padding: 2px 9px;
          font-family: 'Hind Siliguri', 'Plus Jakarta Sans', sans-serif;
          font-size: 11px;
          font-weight: 700;
          box-shadow: 0 2px 8px rgba(15, 33, 55, 0.12);
          white-space: nowrap;
        }
        .chaka-traffic-tip-emerald {
          border-color: rgba(0, 158, 92, 0.45);
          color: #007A47;
        }
        .chaka-traffic-tip-red {
          border-color: rgba(220, 38, 38, 0.35);
          color: #991B1B;
        }
        .chaka-traffic-tip::before {
          display: none !important;
        }
        .chaka-traffic-aura {
          position: absolute;
          inset: 3px;
          border-radius: 9999px;
          background: rgba(0, 158, 92, 0.32);
          animation: chakaTrafficPulse 2.3s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @keyframes chakaTrafficPulse {
          0% { transform: scale(0.65); opacity: 0.85; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .chaka-traffic-aura { animation: none !important; opacity: 0.24; }
        }
      `}</style>

      {/* Top Strip — Assigned Zone Identifier */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-2.5 text-[11.5px]">
        <div className="flex items-center gap-2 font-bold text-[#0F2137]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#009E5C]" />
          <span>নির্ধারিত ডিউটি জোন • সাতমসজিদ রোড মোড়, ধানমন্ডি</span>
        </div>
        <span className="font-en rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#007A47]">
          ZONE-A • সবুজ জোন
        </span>
      </div>

      {/* Officer Checkpoint Banner Card — Strictly ABOVE Map (z-10, Zero Tile Overlap) */}
      <div className="relative z-10 mb-3 flex w-full items-center gap-3 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2.5">
        <img
          src={TRAFFIC_OFFICER.avatarUrl}
          alt={TRAFFIC_OFFICER.name}
          className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#009E5C]/45"
        />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[13px] font-bold text-[#0F2137]">
              {TRAFFIC_OFFICER.name}
            </span>
            <span className="text-[#CBD5E1]">•</span>
            <span className="font-en text-[11.5px] font-bold text-[#007A47]">
              {TRAFFIC_OFFICER.badge}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11.5px] text-[#475569]">
            {TRAFFIC_OFFICER.unit} • শিফট: {TRAFFIC_OFFICER.shift}
          </p>
        </div>
      </div>

      {/* Positron-Minimal Light Map Preview — z-0, overflow-hidden */}
      <div className="chaka-traffic-login-map relative z-0 isolate h-[264px] w-full overflow-hidden rounded-xl border border-[#E8DEC8] bg-[#F4F2EC] sm:h-[286px]">
        <div
          ref={mapHostRef}
          className="absolute inset-0 z-0 h-full w-full"
          role="region"
          aria-label="সাতমসজিদ রোড ধানমন্ডি ডিউটি জোন মানচিত্র"
        />
      </div>

      {/* Legend Footer Strip */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-semibold text-[#475569]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#009E5C]" />
            <span>ZONE-A (সবুজ)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
            <span>৫ মি. / ২০০মি গ্রেস</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
            <span>ZONE-B (লাল)</span>
          </span>
        </div>
        <span className="font-bold text-[#007A47]">লাইভ চেকপোস্ট সক্রিয়</span>
      </div>
    </div>
  );
}

/**
 * `/traffic/login` — Dedicated CHAKA Traffic Police Login Page
 * Covers ALL 4 Auth Screens from the 24-Screen Master Pack:
 * 1) `login` — BP Badge ID (`BP-8842105921`) + Official Mobile (`+৮৮০ ১৭১৩-৯০৪৫১২`) + 6-Digit Service PIN
 * 2) `otp` — 6-Digit Official Mobile OTP Verify (`9 2 4 8 1 5`) + Shift & Checkpoint confirmation
 * 3) `reset` — Service PIN Reset via Official OTP (`3 7 1 9 0 4`) + New 6-Digit PIN
 * 4) `reset-success` — Animated Service PIN Reset Success State
 */
export default function TrafficLogin() {
  const [step, setStep] = useState('login'); // 'login' | 'otp' | 'reset' | 'reset-success'
  const [badgeId, setBadgeId] = useState(TRAFFIC_OFFICER.badge);
  const [mobile, setMobile] = useState(TRAFFIC_OFFICER.phone);
  const [servicePin, setServicePin] = useState('248610');
  const [showPin, setShowPin] = useState(false);

  const [otpCode, setOtpCode] = useState('924815');
  const [resetOtp, setResetOtp] = useState('371904');
  const [newPin, setNewPin] = useState('582914');
  const [confirmPin, setConfirmPin] = useState('582914');
  const [notice, setNotice] = useState(null); // { tone: 'error' | 'success' | 'info', text: string }
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleProceedToOtp = (e) => {
    e.preventDefault();
    setNotice(null);
    if (!badgeId.trim()) {
      setNotice({ tone: 'error', text: 'অফিসার BP / ব্যাজ নম্বর লিখুন।' });
      return;
    }
    if (!mobile.trim()) {
      setNotice({ tone: 'error', text: 'অফিসিয়াল মোবাইল নম্বর লিখুন।' });
      return;
    }
    if (servicePin.trim().length < 6) {
      setNotice({
        tone: 'error',
        text: '৬-সংখ্যার সার্ভিস পিন লিখুন অথবা পিন রিসেট করুন।',
      });
      return;
    }
    setStep('otp');
  };

  const handleCompleteOtpLogin = (e) => {
    if (e) e.preventDefault();
    setNotice(null);
    if (otpCode.trim().length < 4) {
      setNotice({ tone: 'error', text: 'অফিসিয়াল ৬-সংখ্যার OTP কোড লিখুন।' });
      return;
    }
    saveTrafficSession({ badge: badgeId.trim(), phone: mobile.trim() });
    window.location.assign('/traffic');
  };

  const handleResetPinSubmit = (e) => {
    e.preventDefault();
    setNotice(null);
    if (resetOtp.trim().length < 4) {
      setNotice({ tone: 'error', text: '৬-সংখ্যার OTP কোড লিখুন।' });
      return;
    }
    if (newPin.trim().length < 6) {
      setNotice({ tone: 'error', text: 'নতুন সার্ভিস পিন ৬-সংখ্যার হতে হবে।' });
      return;
    }
    if (newPin !== confirmPin) {
      setNotice({ tone: 'error', text: 'নতুন পিন ও নিশ্চিতকরণ পিন মিলেনি।' });
      return;
    }
    setServicePin(newPin);
    setStep('reset-success');
  };

  const otpDigits = otpCode.padEnd(6, ' ').slice(0, 6).split('');
  const resetOtpDigits = resetOtp.padEnd(6, ' ').slice(0, 6).split('');

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#0F2137] antialiased selection:bg-amber-200/70"
        style={{
          fontFamily: "'Hind Siliguri', 'Plus Jakarta Sans', system-ui, sans-serif",
        }}
      >
        <style>{`
          .font-en { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
          @keyframes tpPulseOuter { 0%, 100% { transform: scale(0.92); opacity: 0.72; } 50% { transform: scale(1.08); opacity: 0.24; } }
          @keyframes tpBadgePop { 0% { transform: scale(0.68); opacity: 0.4; } 65% { transform: scale(1.06); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
          .tp-pulse-outer { animation: tpPulseOuter 2.4s ease-in-out infinite; }
          .tp-badge-pop { animation: tpBadgePop 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        `}</style>

        <TrafficLoginNavbar />

        <main className="grid flex-1 lg:grid-cols-[1.05fr_0.95fr]">
          {/* LEFT PANEL — Assigned Zone Live Map Preview (`ZONE-A • সাতমসজিদ রোড মোড়, ধানমন্ডি`) */}
          <section className="relative flex flex-col justify-center overflow-hidden border-b border-[#E6DEC8] bg-[#F4EFE6] px-5 pb-10 pt-28 sm:px-10 sm:pt-32 lg:border-b-0 lg:border-r lg:px-14 lg:pb-12 lg:pt-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="relative mx-auto w-full max-w-[540px]"
            >
              <AssignedZoneHeroStage />

              <div className="mt-6">
                <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-[#007A47]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#009E5C]" />
                  <span>ডিএমপি ট্রাফিক বিভাগ ও ঢাকা সিটি কর্পোরেশন সমন্বিত নেটওয়ার্ক</span>
                </div>
                <h1 className="text-[22px] font-bold leading-[1.34] tracking-tight text-[#0F2137] sm:text-[26px]">
                  চেকপোস্ট QR যাচাই, ডিজিটাল ই-চালান ও জরুরি ৯৯৯ SOS ডিসপ্যাচ
                </h1>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#475569]">
                  মাঠ পর্যায়ের ট্রাফিক অফিসারদের জন্য নিবেদিত এনফোর্সমেন্ট পোর্টাল—জোন পারমিট ও ৫ মিনিট GPS গ্রেস চেক, যাত্রী অভিযোগ তদন্ত এবং বাটন ফোন SMS রসিদসহ স্বচ্ছ ই-চালান ব্যবস্থা।
                </p>
              </div>
            </motion.div>
          </section>

          {/* RIGHT PANEL — Multi-Step Traffic Officer Auth Card */}
          <section className="flex flex-col items-center justify-center bg-[#FAF9F6] px-4 pb-10 pt-10 sm:px-8 lg:px-12 lg:pb-12 lg:pt-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: EASE }}
              className="w-full max-w-[448px]"
            >
              <div className="overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-6 shadow-[0_16px_42px_-24px_rgba(120,85,20,0.18)] sm:p-7">
                <AnimatePresence mode="wait">
                  {/* ======================================================= */}
                  {/* STEP 1: OFFICER LOGIN (BP ID + MOBILE + 6-DIGIT PIN)    */}
                  {/* ======================================================= */}
                  {step === 'login' && (
                    <motion.form
                      key="step-login"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      transition={{ duration: 0.24, ease: EASE }}
                      onSubmit={handleProceedToOtp}
                      className="space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] px-2.5 py-0.5 text-[11px] font-bold text-[#991B1B]">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#009E5C]" />
                            <span>চাকা পুলিশ • চেকপোস্ট অথেনটিকেশন</span>
                          </span>
                          <h2 className="mt-2 text-[21px] font-bold tracking-tight text-[#0F2137]">
                            অফিসার লগইন পোর্টাল
                          </h2>
                          <p className="mt-0.5 text-[12.5px] text-[#475569]">
                            শুধুমাত্র অনুমোদিত ডিএমপি ও সিটি কর্পোরেশন ট্রাফিক অফিসার
                          </p>
                        </div>
                      </div>

                      {/* Role-Protected Security Notice */}
                      <div className="flex items-center gap-2.5 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] p-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] text-[#009E5C]">
                          <Lock className="h-4 w-4" />
                        </div>
                        <p className="text-[11.5px] leading-snug text-[#475569]">
                          <strong className="text-[#0F2137]">রোল-সুরক্ষিত প্রবেশ:</strong>{' '}
                          সরকারি BP নম্বর ও নিবন্ধিত মোবাইল OTP ছাড়া এনফোর্সমেন্ট মডিউলে প্রবেশ করা যাবে না।
                        </p>
                      </div>

                      {notice && (
                        <div
                          className={`rounded-xl border px-3.5 py-2.5 text-[12px] font-semibold ${
                            notice.tone === 'error'
                              ? 'border-rose-200 bg-rose-50 text-[#DC2626]'
                              : 'border-emerald-200 bg-emerald-50 text-[#007A47]'
                          }`}
                        >
                          {notice.text}
                        </div>
                      )}

                      <div className="space-y-3">
                        {/* BP / Badge Number */}
                        <div>
                          <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                            অফিসার BP / ব্যাজ নম্বর
                          </label>
                          <div className="flex h-[46px] items-center justify-between rounded-xl border border-[#E2D9C5] bg-white px-3.5 focus-within:border-[#009E5C] focus-within:ring-2 focus-within:ring-[#009E5C]/15">
                            <input
                              type="text"
                              value={badgeId}
                              onChange={(e) => setBadgeId(e.target.value)}
                              className="font-en w-full bg-transparent text-[13.5px] font-bold text-[#0F2137] outline-none"
                              placeholder="BP-8842105921"
                            />
                            <span className="ml-2 shrink-0 rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                              যাচাইকৃত ✓
                            </span>
                          </div>
                        </div>

                        {/* Official Mobile Number */}
                        <div>
                          <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                            অফিসিয়াল মোবাইল নম্বর
                          </label>
                          <div className="flex h-[46px] items-center gap-2 rounded-xl border border-[#E2D9C5] bg-white px-3.5 focus-within:border-[#009E5C] focus-within:ring-2 focus-within:ring-[#009E5C]/15">
                            <Smartphone className="h-4 w-4 shrink-0 text-[#64748B]" />
                            <input
                              type="text"
                              value={mobile}
                              onChange={(e) => setMobile(e.target.value)}
                              className="w-full bg-transparent text-[13.5px] font-semibold text-[#0F2137] outline-none"
                              placeholder="+৮৮০ ১৭১৩-৯০৪৫১২"
                            />
                          </div>
                        </div>

                        {/* 6-Digit Service PIN + Reset Trigger */}
                        <div>
                          <div className="mb-1 flex items-center justify-between">
                            <label className="text-[12px] font-bold text-[#0F2137]">
                              ৬-সংখ্যার সার্ভিস পিন
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setNotice(null);
                                setStep('reset');
                              }}
                              className="cursor-pointer text-[11.5px] font-bold text-[#DC2626] hover:underline"
                            >
                              সার্ভিস পিন রিসেট?
                            </button>
                          </div>
                          <div className="flex h-[46px] items-center justify-between rounded-xl border border-[#E2D9C5] bg-white px-3.5 focus-within:border-[#009E5C] focus-within:ring-2 focus-within:ring-[#009E5C]/15">
                            <input
                              type={showPin ? 'text' : 'password'}
                              inputMode="numeric"
                              maxLength={6}
                              value={servicePin}
                              onChange={(e) =>
                                setServicePin(e.target.value.replace(/\D/g, '').slice(0, 6))
                              }
                              className="font-en w-full bg-transparent text-[14px] font-bold tracking-[0.22em] text-[#0F2137] outline-none"
                              placeholder="••••••"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPin((v) => !v)}
                              aria-label="পিন দেখুন"
                              className="ml-2 cursor-pointer text-[#64748B] hover:text-[#0F2137]"
                            >
                              {showPin ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-1">
                        <button
                          type="submit"
                          className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[14.5px] font-bold text-white shadow-[0_10px_22px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E] active:scale-[0.99]"
                        >
                          <span>OTP যাচাই ও ডিউটি শুরু করুন</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>

                        <p className="text-center text-[11.5px] text-[#475569]">
                          ডিউটি জোন অটো-নির্ধারণ:{' '}
                          <strong className="text-[#00824B]">
                            ZONE-A (সবুজ জোন • ধানমন্ডি)
                          </strong>
                        </p>
                      </div>
                    </motion.form>
                  )}

                  {/* ======================================================= */}
                  {/* STEP 2: OFFICIAL MOBILE OTP VERIFY (`9 2 4 8 1 5`)      */}
                  {/* ======================================================= */}
                  {step === 'otp' && (
                    <motion.form
                      key="step-otp"
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.24, ease: EASE }}
                      onSubmit={handleCompleteOtpLogin}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setStep('login')}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-bold text-[#0F2137] hover:text-[#009E5C]"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>অফিসার OTP যাচাই</span>
                        </button>
                        <span className="rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                          ২-ধাপ নিরাপত্তা
                        </span>
                      </div>

                      {/* Officer Identity Card */}
                      <div className="flex items-center gap-3 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-3.5">
                        {!avatarFailed ? (
                          <img
                            src={TRAFFIC_OFFICER.avatarUrl}
                            alt={TRAFFIC_OFFICER.name}
                            onError={() => setAvatarFailed(true)}
                            className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#009E5C]/45"
                          />
                        ) : (
                          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#0F2137] text-[15px] font-bold text-white">
                            {TRAFFIC_OFFICER.initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[14.5px] font-bold text-[#0F2137]">
                            {TRAFFIC_OFFICER.name}
                          </p>
                          <p className="mt-0.5 truncate text-[11.5px] text-[#475569]">
                            <span className="font-en font-bold text-[#0F2137]">
                              {badgeId}
                            </span>{' '}
                            • {TRAFFIC_OFFICER.unit}
                          </p>
                        </div>
                      </div>

                      {notice && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[12px] font-semibold text-[#007A47]">
                          {notice.text}
                        </div>
                      )}

                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label className="text-[12px] font-bold text-[#0F2137]">
                            ৬-সংখ্যার অফিসিয়াল OTP কোড
                          </label>
                          <span className="text-[11px] font-bold text-[#009E5C]">
                            ০১:৩২ বাকি
                          </span>
                        </div>

                        {/* Visual 6-box amber-highlighted OTP strip synced with single input */}
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) =>
                              setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                            }
                            aria-label="৬ সংখ্যার OTP কোড"
                            className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
                          />
                          <div className="grid grid-cols-6 gap-1.5">
                            {otpDigits.map((d, idx) => (
                              <div
                                key={idx}
                                className="font-en flex h-[46px] items-center justify-center rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] text-[18px] font-extrabold text-[#0F2137]"
                              >
                                {d.trim() || '•'}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[11.5px]">
                          <span className="text-[#475569]">
                            SMS পাঠানো হয়েছে{' '}
                            <strong className="text-[#0F2137]">
                              {TRAFFIC_OFFICER.maskedPhone}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setOtpCode('924815');
                              setNotice({
                                tone: 'success',
                                text: 'নতুন অফিসিয়াল OTP কোড পাঠানো হয়েছে ✓',
                              });
                            }}
                            className="cursor-pointer font-bold text-[#DC2626] hover:underline"
                          >
                            পুনরায় পাঠান
                          </button>
                        </div>
                      </div>

                      {/* Shift & Checkpoint Box */}
                      <div className="space-y-1.5 rounded-2xl border border-[#CBEAD9] bg-[#F2FBF6] p-3.5 text-[12px]">
                        <div className="flex items-center justify-between">
                          <span className="text-[#475569]">ডিউটি শিফট:</span>
                          <strong className="text-[#0F2137]">
                            {TRAFFIC_OFFICER.shift}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#475569]">নির্ধারিত চেকপোস্ট:</span>
                          <strong className="text-[#00824B]">
                            {TRAFFIC_OFFICER.checkpoint}
                          </strong>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <button
                          type="submit"
                          className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[14.5px] font-bold text-white shadow-[0_10px_22px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
                        >
                          <span>যাচাই সম্পন্ন ও জোন ম্যাপে যান</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <p className="text-center text-[11px] text-[#64748B]">
                          সিটি কর্পোরেশন কন্ট্রোল রুমের সাথে লাইভ সিঙ্ক চালু হবে
                        </p>
                      </div>
                    </motion.form>
                  )}

                  {/* ======================================================= */}
                  {/* STEP 3: SERVICE PIN RESET (`3 7 1 9 0 4`)               */}
                  {/* ======================================================= */}
                  {step === 'reset' && (
                    <motion.form
                      key="step-reset"
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.24, ease: EASE }}
                      onSubmit={handleResetPinSubmit}
                      className="space-y-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setNotice(null);
                          setStep('login');
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[15px] font-bold text-[#0F2137] hover:text-[#009E5C]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>সার্ভিস পিন রিসেট</span>
                      </button>

                      <div className="flex items-center gap-3 rounded-2xl border border-[#F3D299] bg-[#FFFBEB] p-3.5">
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#F3D299] bg-[#FFFCF5] text-[#B45309]">
                          <KeyRound className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-[13px] font-bold text-[#0F2137]">
                            অফিসিয়াল OTP দিয়ে পিন পরিবর্তন
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#475569]">
                            BP নম্বর (<span className="font-en font-semibold">{badgeId}</span>) ও নিবন্ধিত মোবাইলে OTP যাচাই করুন।
                          </p>
                        </div>
                      </div>

                      {notice && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-[12px] font-semibold text-[#DC2626]">
                          {notice.text}
                        </div>
                      )}

                      <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                          অফিসিয়াল মোবাইল নম্বর
                        </label>
                        <div className="flex h-[44px] items-center justify-between rounded-xl border border-[#E2D9C5] bg-white px-3.5">
                          <span className="text-[13px] font-semibold text-[#0F2137]">
                            {mobile}
                          </span>
                          <span className="rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                            OTP পাঠানো ✓
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                          ৬-সংখ্যার OTP কোড
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={resetOtp}
                            onChange={(e) =>
                              setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                            }
                            aria-label="পিন রিসেট OTP কোড"
                            className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
                          />
                          <div className="grid grid-cols-6 gap-1.5">
                            {resetOtpDigits.map((d, idx) => (
                              <div
                                key={idx}
                                className="font-en flex h-[42px] items-center justify-center rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] text-[17px] font-extrabold text-[#0F2137]"
                              >
                                {d.trim() || '•'}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="mb-1 block text-[11.5px] font-bold text-[#0F2137]">
                            নতুন ৬-সংখ্যার পিন
                          </label>
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={6}
                            value={newPin}
                            onChange={(e) =>
                              setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                            }
                            className="font-en h-[44px] w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 text-[14px] font-bold tracking-[0.22em] text-[#0F2137] outline-none focus:border-[#009E5C]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11.5px] font-bold text-[#0F2137]">
                            পিন নিশ্চিত করুন
                          </label>
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={6}
                            value={confirmPin}
                            onChange={(e) =>
                              setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                            }
                            className="font-en h-[44px] w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 text-[14px] font-bold tracking-[0.22em] text-[#0F2137] outline-none focus:border-[#009E5C]"
                          />
                        </div>
                      </div>

                      <div className="space-y-2 pt-1">
                        <button
                          type="submit"
                          className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F2137] px-5 text-[14px] font-bold text-white shadow-sm transition hover:bg-[#193252]"
                        >
                          <span>নতুন সার্ভিস পিন সেট করুন</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <p className="text-center text-[12px] text-[#475569]">
                          লগইনে ফিরতে চান?{' '}
                          <button
                            type="button"
                            onClick={() => setStep('login')}
                            className="cursor-pointer font-bold text-[#009E5C] hover:underline"
                          >
                            অফিসার লগইন
                          </button>
                        </p>
                      </div>
                    </motion.form>
                  )}

                  {/* ======================================================= */}
                  {/* STEP 4: ANIMATED SERVICE PIN RESET SUCCESS              */}
                  {/* ======================================================= */}
                  {step === 'reset-success' && (
                    <motion.div
                      key="step-reset-success"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.28, ease: EASE }}
                      className="space-y-4 text-center"
                    >
                      <div className="relative mx-auto flex h-[96px] w-[96px] items-center justify-center">
                        <span className="tp-pulse-outer absolute inset-0 rounded-full bg-[#009E5C]/15" />
                        <div className="tp-badge-pop relative z-10 grid h-[68px] w-[68px] place-items-center rounded-full border-4 border-[#E6F7EE] bg-[#009E5C] text-white shadow-[0_12px_28px_rgba(0,158,92,0.28)]">
                          <Check className="h-8 w-8" strokeWidth={3} />
                        </div>
                      </div>

                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-3 py-0.5 text-[11px] font-bold text-[#00824B]">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          <span>অফিসার নিরাপত্তা • সম্পন্ন ✓</span>
                        </span>
                        <h2 className="mt-2 text-[21px] font-bold text-[#0F2137]">
                          সার্ভিস পিন আপডেট সফল!
                        </h2>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-[#475569]">
                          <strong className="text-[#0F2137]">
                            {TRAFFIC_OFFICER.name}
                          </strong>{' '}
                          (<span className="font-en font-semibold">{badgeId}</span>)-এর নতুন ৬-সংখ্যার সার্ভিস পিন সক্রিয় হয়েছে।
                        </p>
                      </div>

                      <div className="space-y-2 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4 text-left text-[12px]">
                        <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-2">
                          <span className="text-[#64748B]">অফিসার ব্যাজ:</span>
                          <strong className="font-en text-[#0F2137]">{badgeId}</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#64748B]">ইউনিট:</span>
                          <strong className="text-[#0F2137]">
                            {TRAFFIC_OFFICER.unit}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#64748B]">পিন স্ট্যাটাস:</span>
                          <strong className="text-[#00824B]">
                            নতুন ৬-সংখ্যার পিন সক্রিয় ✓
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setNotice({
                            tone: 'success',
                            text: 'নতুন ৬-সংখ্যার সার্ভিস পিন সেট হয়েছে। OTP দিয়ে ডিউটি শুরু করুন ✓',
                          });
                          setStep('login');
                        }}
                        className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[14.5px] font-bold text-white shadow-[0_10px_22px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
                      >
                        <span>অফিসার লগইনে ফিরে যান</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}
