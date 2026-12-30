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
  MapPin,
  ShieldCheck,
  Smartphone,
  UserPlus,
} from 'lucide-react';
import {
  ChakaWheel,
  FolkMotif,
  RealisticQrSvg,
} from '../components/landing/primitives';
import {
  V4_DEFAULT_USER,
  V4_DRIVER,
  V4_PRIMARY_ROUTE,
  savePassengerUser,
} from '../components/passenger/passengerData';

const EASE = [0.22, 1, 0.36, 1];

const DHAKA_AREAS = [
  'মোহাম্মদপুর - ধানমন্ডি (ZONE-A)',
  'কলাবাগান - নিউমার্কেট (ZONE-B)',
  'মিরপুর ১০ - কাজীপাড়া (DNCC)',
  'উত্তরা - গুলশান করিডোর',
];

const ZONE_A_POLY = [
  [23.746, 90.3585],
  [23.763, 90.3585],
  [23.763, 90.3765],
  [23.746, 90.3765],
];

const ZONE_B_POLY = [
  [23.741, 90.3765],
  [23.756, 90.3765],
  [23.756, 90.386],
  [23.741, 90.386],
];

function interpolateRoute(coords, t) {
  if (!coords || coords.length === 0) return [23.754, 90.368];
  if (coords.length === 1) return coords[0];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (coords.length - 1);
  const idx = Math.min(Math.floor(scaled), coords.length - 2);
  const frac = scaled - idx;
  const [lat1, lng1] = coords[idx];
  const [lat2, lng2] = coords[idx + 1];
  return [lat1 + (lat2 - lat1) * frac, lng1 + (lng2 - lng1) * frac];
}

/**
 * Clean Pill Navbar exclusively for `/passenger/login`
 * Matches `/admin/login` — NO `পাইলট সক্রিয়` badge, NO 3-color top strip.
 */
function PassengerLoginNavbar() {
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
        aria-label="যাত্রী লগইন নেভিগেশন"
        className="relative mx-auto flex max-w-6xl items-center justify-between gap-2.5 overflow-hidden rounded-full border border-[#F3D299] py-2 pl-2.5 pr-3 shadow-[0_12px_34px_-16px_rgba(120,72,10,0.22)] backdrop-blur-md"
        style={{ backgroundColor: 'rgba(250, 245, 235, 0.92)' }}
      >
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

        {/* Left — Chaka Wheel + চাকা */}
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
              <span className="text-[19px] font-bold tracking-tight text-[#0F2137]">
                চাকা
              </span>
              <span className="mt-0.5 hidden text-[10.5px] font-medium text-[#475569] sm:inline">
                ডিজিটাল রিকশা যাচাই ও নিরাপদ যাত্রী ওয়েব পোর্টাল
              </span>
            </motion.span>
          </span>
        </a>

        {/* Right — Portal Badge + Return to Public Landing */}
        <div className="relative z-10 flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] px-3 py-1 text-[11.5px] font-bold text-[#991B1B] md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#009E5C]" />
            <span>যাত্রী ওয়েব পোর্টাল</span>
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
 * Left Column — Live Positron-Minimal Corridor Preview (`মোহাম্মদপুর → ধানমন্ডি ২৭`)
 * Info card sits strictly ABOVE the map container (`z-10`) so zero elements overlap map tiles.
 */
function PassengerCorridorHeroStage() {
  const mapHostRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const el = mapHostRef.current;
    if (!el || mapInstanceRef.current) return undefined;

    const map = L.map(el, {
      center: [23.754, 90.369],
      zoom: 14,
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

    // Free zero-API-key tiles styled to Positron minimal light basemap
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    // ZONE-A Green & ZONE-B Red polygons
    L.polygon(ZONE_A_POLY, {
      color: '#009E5C',
      weight: 1.6,
      opacity: 0.65,
      fillColor: '#009E5C',
      fillOpacity: 0.08,
      dashArray: '6 5',
      interactive: false,
    }).addTo(map);

    L.polygon(ZONE_B_POLY, {
      color: '#DC2626',
      weight: 1.5,
      opacity: 0.55,
      fillColor: '#DC2626',
      fillOpacity: 0.06,
      dashArray: '6 5',
      interactive: false,
    }).addTo(map);

    // Route corridor polyline (Mohammadpur -> Satmasjid Road -> Dhanmondi 27)
    L.polyline(V4_PRIMARY_ROUTE.pathCoords, {
      color: '#FFFFFF',
      weight: 7.5,
      opacity: 0.94,
      interactive: false,
    }).addTo(map);

    const routeLine = L.polyline(V4_PRIMARY_ROUTE.pathCoords, {
      color: '#009E5C',
      weight: 4,
      opacity: 0.96,
      interactive: false,
    }).addTo(map);

    const endpointIcon = L.divIcon({
      className: 'psg-login-pin',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      html: `<span style="display:block;width:12px;height:12px;border-radius:9999px;background:#FFFFFF;border:2.5px solid #0F2137;box-shadow:0 2px 6px rgba(15,33,55,0.2);"></span>`,
    });

    L.marker(V4_PRIMARY_ROUTE.startCoords, {
      icon: endpointIcon,
      interactive: false,
    })
      .addTo(map)
      .bindTooltip('মোহাম্মদপুর', {
        permanent: true,
        direction: 'left',
        offset: [-10, 0],
        className: 'psg-login-tip',
      });

    L.marker(V4_PRIMARY_ROUTE.endCoords, {
      icon: endpointIcon,
      interactive: false,
    })
      .addTo(map)
      .bindTooltip('ধানমন্ডি ২৭ (৪৭৳)', {
        permanent: true,
        direction: 'right',
        offset: [10, 0],
        className: 'psg-login-tip psg-login-tip-emerald',
      });

    map.fitBounds(routeLine.getBounds(), {
      paddingTopLeft: [76, 48],
      paddingBottomRight: [92, 46],
    });

    // Live gliding verified rickshaw dot
    const rickshawIcon = L.divIcon({
      className: 'psg-login-pin',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      html: `<div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
        <span class="psg-login-aura"></span>
        <span style="position:relative;width:12px;height:12px;border-radius:9999px;background:#009E5C;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(15,33,55,0.28);"></span>
      </div>`,
    });

    const mover = L.marker(interpolateRoute(V4_PRIMARY_ROUTE.pathCoords, 0.35), {
      icon: rickshawIcon,
      interactive: false,
      zIndexOffset: 750,
    }).addTo(map);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced) {
      let phase = 0.35;
      let prev = performance.now();
      const tick = (now) => {
        const dt = now - prev;
        prev = now;
        phase = (phase + dt / 15000) % 1;
        mover.setLatLng(interpolateRoute(V4_PRIMARY_ROUTE.pathCoords, phase));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }

    mapInstanceRef.current = map;
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-3.5 shadow-[0_18px_40px_-26px_rgba(120,85,20,0.2)] sm:p-4">
      <style>{`
        .chaka-psg-login-map .leaflet-tile-pane {
          filter: grayscale(74%) contrast(0.9) brightness(1.06) opacity(0.9);
        }
        .chaka-psg-login-map .leaflet-control-attribution {
          background: rgba(255, 252, 245, 0.9) !important;
          color: #64748B !important;
          font-size: 9px !important;
          padding: 1px 6px !important;
          border-top-left-radius: 6px;
        }
        .psg-login-pin { background: transparent !important; border: 0 !important; }
        .psg-login-tip {
          background: rgba(255, 252, 245, 0.96);
          color: #0F2137;
          border: 1px solid #E8DEC8;
          border-radius: 9999px;
          padding: 2px 9px;
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 11px;
          font-weight: 700;
          box-shadow: 0 2px 8px rgba(15, 33, 55, 0.12);
          white-space: nowrap;
        }
        .psg-login-tip-emerald {
          border-color: rgba(0, 158, 92, 0.45);
          color: #007A47;
        }
        .psg-login-tip::before { display: none !important; }
        .psg-login-aura {
          position: absolute;
          inset: 3px;
          border-radius: 9999px;
          background: rgba(0, 158, 92, 0.32);
          animation: psgLoginPulse 2.3s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @keyframes psgLoginPulse {
          0% { transform: scale(0.65); opacity: 0.82; }
          100% { transform: scale(1.8); opacity: 0; }
        }
      `}</style>

      {/* Top Instrument Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-2.5 text-[11.5px]">
        <div className="flex items-center gap-2 font-bold text-[#0F2137]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#009E5C]" />
          <span>লাইভ সেফ রাইড করিডোর • মোহাম্মদপুর → ধানমন্ডি ২৭</span>
        </div>
        <span className="font-en rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-2.5 py-0.5 text-[10.5px] font-bold text-[#007A47]">
          ZONE-A • ২.৮ কিমি
        </span>
      </div>

      {/* Verified Rickshaw Info Strip — Strictly ABOVE Map (`z-10`, Zero Overlap) */}
      <div className="relative z-10 mb-3 flex w-full items-center gap-3 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2.5">
        <div className="h-9 w-9 shrink-0 rounded-lg border border-[#E8DEC8] bg-white p-1">
          <RealisticQrSvg className="h-full w-full" />
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-en text-[12.5px] font-bold text-[#0F2137]">
              {V4_DRIVER.plate} • {V4_DRIVER.code}
            </span>
            <span className="text-[#CBD5E1]">•</span>
            <span className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#007A47]">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
              <span>NID যাচাইকৃত</span>
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11.5px] text-[#475569]">
            {V4_DRIVER.name} • সরকারি ভাড়া: ৪৭ টাকা • ২৪/৭ ৯৯৯ SOS সুরক্ষা
          </p>
        </div>
      </div>

      {/* Pure Leaflet Map Stage */}
      <div className="chaka-psg-login-map relative z-0 isolate h-[268px] w-full overflow-hidden rounded-xl border border-[#E8DEC8] bg-[#F4F2EC] sm:h-[288px]">
        <div
          ref={mapHostRef}
          className="absolute inset-0 z-0 h-full w-full"
          role="region"
          aria-label="মোহাম্মদপুর ধানমন্ডি ২৭ নিরাপদ রিকশা রুট মানচিত্র"
        />
      </div>

      {/* Stage Footer */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-semibold text-[#475569]">
        <span>উঠার আগে QR যাচাই ও নির্ধারিত ভাড়া লক</span>
        <span className="font-bold text-[#007A47]">গোপন অভিযোগ ও ৯৯৯ SOS সচল</span>
      </div>
    </div>
  );
}

/**
 * `/passenger/login` — Dedicated 2-Column Passenger Web Login & Registration Page
 * Matches `/admin/login` pixel-for-pixel in style and warm cream CHAKA palette.
 */
export default function PassengerLogin() {
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [step, setStep] = useState('form'); // 'form' | 'otp'

  const [fullName, setFullName] = useState(V4_DEFAULT_USER.name);
  const [phone, setPhone] = useState('01712849206');
  const [area, setArea] = useState(DHAKA_AREAS[0]);
  const [otpCode, setOtpCode] = useState('482915');
  const [notice, setNotice] = useState(null);

  const handleRequestOtp = (e) => {
    e.preventDefault();
    setNotice(null);
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setNotice({
        tone: 'error',
        text: 'সঠিক ১১-সংখ্যার মোবাইল নম্বর লিখুন (যেমন: 01712849206)।',
      });
      return;
    }
    if (authTab === 'register' && !fullName.trim()) {
      setNotice({ tone: 'error', text: 'আপনার পূর্ণ নাম লিখুন।' });
      return;
    }
    setStep('otp');
  };

  const completeLogin = (customName) => {
    const cleanName = (customName || fullName || V4_DEFAULT_USER.name).trim();
    const parts = cleanName.split(/\s+/).filter(Boolean);
    const initials =
      parts
        .slice(0, 2)
        .map((w) => Array.from(w)[0] || '')
        .join('') || 'তা';

    const userPayload = {
      ...V4_DEFAULT_USER,
      name: cleanName,
      initials,
      phone: phone.startsWith('+৮৮০')
        ? phone
        : V4_DEFAULT_USER.phone,
      area,
      avatarUrl: '/avatars/passenger-tanzila.jpg',
    };
    savePassengerUser(userPayload);
    window.location.assign('/passenger');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpCode.trim().length < 4) {
      setNotice({ tone: 'error', text: '৬-সংখ্যার OTP কোড লিখুন।' });
      return;
    }
    completeLogin(authTab === 'register' ? fullName : V4_DEFAULT_USER.name);
  };

  const otpDigits = otpCode.padEnd(6, ' ').slice(0, 6).split('');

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
        `}</style>

        <PassengerLoginNavbar />

        <main className="grid flex-1 lg:grid-cols-[1.05fr_0.95fr]">
          {/* LEFT PANEL — Live Corridor Map Preview & Editorial Copy */}
          <section className="relative flex flex-col justify-center overflow-hidden border-b border-[#E6DEC8] bg-[#F4EFE6] px-5 pb-10 pt-28 sm:px-10 sm:pt-32 lg:border-b-0 lg:border-r lg:px-14 lg:pb-12 lg:pt-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="relative mx-auto w-full max-w-[540px]"
            >
              <PassengerCorridorHeroStage />

              <div className="mt-6">
                <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-[#007A47]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#009E5C]" />
                  <span>ঢাকা উত্তর ও দক্ষিণ সিটি কর্পোরেশন অনুমোদিত যাত্রী সেবা</span>
                </div>
                <h1 className="text-[23px] font-bold leading-[1.34] tracking-tight text-[#0F2137] sm:text-[26px]">
                  নিবন্ধিত রিকশা যাচাই, স্বচ্ছ সরকারি ভাড়া ও তাৎক্ষণিক ৯৯৯ SOS সুরক্ষা
                </h1>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#475569]">
                  যাত্রা শুরুর আগেই চালকের NID ও জোন পারমিট যাচাই করুন, দূরত্ব অনুযায়ী সরকারি ভাড়া হিসাব করুন এবং পরিবারের সাথে লাইভ লোকেশন শেয়ার ও গোপন অভিযোগ সেলের সুবিধা নিন।
                </p>
              </div>
            </motion.div>
          </section>

          {/* RIGHT PANEL — Mobile Number + OTP Verification Card */}
          <section className="flex flex-col items-center justify-center bg-[#FAF9F6] px-4 pb-10 pt-10 sm:px-8 lg:px-12 lg:pb-12 lg:pt-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: EASE }}
              className="w-full max-w-[448px]"
            >
              <div className="overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-6 shadow-[0_16px_42px_-24px_rgba(120,85,20,0.18)] sm:p-7">
                {/* Mode Switcher: Login vs New Account */}
                {step === 'form' && (
                  <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('login');
                        setNotice(null);
                      }}
                      className={`cursor-pointer rounded-full py-2 text-[13px] transition ${
                        authTab === 'login'
                          ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.15] font-bold text-[#991B1B]'
                          : 'font-semibold text-[#475569]'
                      }`}
                    >
                      যাত্রী লগইন
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('register');
                        setNotice(null);
                      }}
                      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[13px] transition ${
                        authTab === 'register'
                          ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.15] font-bold text-[#991B1B]'
                          : 'font-semibold text-[#475569]'
                      }`}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>নতুন অ্যাকাউন্ট</span>
                    </button>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {step === 'form' ? (
                    <motion.form
                      key={`psg-${authTab}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      onSubmit={handleRequestOtp}
                      className="space-y-4"
                    >
                      <div>
                        <h2 className="text-[21px] font-bold tracking-tight text-[#0F2137]">
                          {authTab === 'login'
                            ? 'যাত্রী পোর্টালে প্রবেশ করুন'
                            : 'নতুন যাত্রী অ্যাকাউন্ট খুলুন'}
                        </h2>
                        <p className="mt-0.5 text-[12.5px] text-[#475569]">
                          মোবাইল নম্বরে প্রেরিত ওয়ান-টাইম পাসওয়ার্ড (OTP) দিয়ে নিরাপদ লগইন
                        </p>
                      </div>

                      {notice && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] font-semibold text-[#DC2626]">
                          {notice.text}
                        </div>
                      )}

                      {authTab === 'register' && (
                        <div>
                          <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                            পূর্ণ নাম
                          </label>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="যেমন: তানজিলা আক্তার"
                            className="h-[46px] w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 text-[13.5px] font-semibold text-[#0F2137] outline-none focus:border-[#009E5C] focus:ring-2 focus:ring-[#009E5C]/15"
                          />
                        </div>
                      )}

                      <div>
                        <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                          মোবাইল নম্বর
                        </label>
                        <div className="flex h-[46px] items-center gap-2 rounded-xl border border-[#E2D9C5] bg-white px-3 focus-within:border-[#009E5C] focus-within:ring-2 focus-within:ring-[#009E5C]/15">
                          <span className="font-en shrink-0 rounded-lg border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-1 text-[12px] font-bold text-[#0F2137]">
                            +88
                          </span>
                          <Smartphone className="h-4 w-4 shrink-0 text-[#64748B]" />
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="01XXXXXXXXX"
                            className="font-en w-full bg-transparent text-[14px] font-bold text-[#0F2137] outline-none"
                          />
                        </div>
                      </div>

                      {authTab === 'register' && (
                        <div>
                          <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                            আপনার নিয়মিত যাতায়াত এলাকা
                          </label>
                          <select
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                            className="h-[46px] w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 text-[13px] font-semibold text-[#0F2137] outline-none focus:border-[#009E5C]"
                          >
                            {DHAKA_AREAS.map((a) => (
                              <option key={a} value={a}>
                                {a}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Demo Passenger Preview Pill */}
                      <div className="flex items-center gap-3 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] p-3">
                        <img
                          src="/avatars/passenger-tanzila.jpg"
                          alt="তানজিলা আক্তার"
                          className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#009E5C]/45"
                        />
                        <div className="min-w-0 flex-1 text-[12px]">
                          <p className="truncate font-bold text-[#0F2137]">
                            তানজিলা আক্তার • <span className="font-en">PSG-DHK-1094</span>
                          </p>
                          <p className="truncate text-[#475569]">
                            মোহাম্মদপুর - ধানমন্ডি (ZONE-A) • ১৪টি নিরাপদ ট্রিপ
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-1">
                        <button
                          type="submit"
                          className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[14.5px] font-bold text-white shadow-[0_10px_22px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
                        >
                          <span>OTP কোড পাঠান</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => completeLogin(V4_DEFAULT_USER.name)}
                          className="flex h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E8DEC8] bg-white px-4 text-[12.5px] font-bold text-[#0F2137] transition hover:border-[#F59E0B]"
                        >
                          <span>ডেমো যাত্রী পোর্টালে সরাসরি প্রবেশ করুন →</span>
                        </button>
                      </div>

                      <div className="border-t border-[#EFE6D2] pt-3 text-center text-[11.5px] text-[#64748B]">
                        আপনি কি রিকশা চালক?{' '}
                        <a
                          href="/"
                          className="font-bold text-[#00824B] hover:underline"
                        >
                          চালক পোর্টালে যান →
                        </a>
                      </div>
                    </motion.form>
                  ) : (
                    <motion.form
                      key="psg-otp"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      onSubmit={handleVerifyOtp}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setStep('form');
                            setNotice(null);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-[15px] font-bold text-[#0F2137] hover:text-[#009E5C]"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>মোবাইল OTP যাচাই</span>
                        </button>
                        <span className="rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                          ডেমো OTP প্রস্তুত
                        </span>
                      </div>

                      <p className="text-[12.5px] text-[#475569]">
                        <strong className="font-en text-[#0F2137]">+88 {phone}</strong>{' '}
                        নম্বরে প্রেরিত ৬-সংখ্যার যাচাইকরণ কোডটি নিশ্চিত করুন।
                      </p>

                      {notice && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[12px] font-semibold text-[#007A47]">
                          {notice.text}
                        </div>
                      )}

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

                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="text-[#64748B]">ডেমো কোড: ৪৮২৯১৫</span>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpCode('482915');
                            setNotice({
                              tone: 'info',
                              text: 'নতুন OTP কোড পাঠানো হয়েছে ✓',
                            });
                          }}
                          className="cursor-pointer font-bold text-[#DC2626] hover:underline"
                        >
                          পুনরায় পাঠান
                        </button>
                      </div>

                      <button
                        type="submit"
                        className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[14.5px] font-bold text-white shadow-[0_10px_22px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
                      >
                        <Check className="h-4 w-4" strokeWidth={2.6} />
                        <span>যাচাই সম্পন্ন ও পোর্টালে প্রবেশ করুন</span>
                      </button>
                    </motion.form>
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
