import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  CheckCircle2,
  CreditCard,
  FileText,
  MapPin,
  Navigation,
  QrCode,
  Share2,
  ShieldCheck,
  Siren,
  Star,
} from 'lucide-react';
import { FolkCornerAccent } from '../landing/primitives';
import {
  NEARBY_RICKSHAWS,
  V4_DRIVER,
  V4_FEEDER_ROUTES,
  calcV4OfficialFare,
  toBn,
} from '../passenger/passengerData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const ZONE_A_COORDS = [
  [23.744, 90.3585],
  [23.764, 90.3585],
  [23.764, 90.3765],
  [23.744, 90.3765],
];

const ZONE_B_COORDS = [
  [23.741, 90.3765],
  [23.758, 90.3765],
  [23.758, 90.3865],
  [23.741, 90.3865],
];

function interpolatePath(coords, t) {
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
 * `হোম ও ম্যাপ` (`/passenger` Default View)
 * - Positron-minimal light Leaflet map showing active ride (`মোহাম্মদপুর → ধানমন্ডি ২৭`),
 *   assigned zones (`ZONE-A` green / `ZONE-B` red), and live driver pin (`DNCC-14820`).
 * - Right-side column with Verified Driver Info (`DNCC-14820 • মোঃ কামাল হোসেন • ৪.৪ ★`),
 *   Quick Fare Estimator (`৪৭৳`), and One-Click `৯৯৯ SOS` button.
 */
export default function PassengerHomeMapTab({
  selectedRoute,
  onSelectRoute,
  liveRideActive,
  driverRating,
  totalTripsCount,
  complaints,
  onOpenPaymentCheckout,
  onOpenQrScanner,
  onOpenComplaints,
  onTriggerSos,
  onShareLiveLocation,
}) {
  const [estimatorKm, setEstimatorKm] = useState(selectedRoute.km || 2.8);
  const mapHostRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlayGroupRef = useRef(null);
  const rafRef = useRef(null);

  const estimatedFare = calcV4OfficialFare(estimatorKm);
  const chk410 = complaints.find((c) => c.id === '#CHK-410');

  // 1) Initialize Leaflet map once
  useEffect(() => {
    const el = mapHostRef.current;
    if (!el || mapInstanceRef.current) return undefined;

    const map = L.map(el, {
      center: [23.754, 90.371],
      zoom: 14,
      zoomControl: true,
      attributionControl: true,
    });

    map.zoomControl.setPosition('bottomleft');
    map.attributionControl.setPosition('bottomright');

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    overlayGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  // 2) Redraw route, ZONE-A / ZONE-B polygons, and gliding driver pin on route change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group) return undefined;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    group.clearLayers();

    // ZONE-A (Green) & ZONE-B (Red) Polygons
    L.polygon(ZONE_A_COORDS, {
      color: '#009E5C',
      weight: 2,
      opacity: 0.72,
      fillColor: '#009E5C',
      fillOpacity: 0.1,
      dashArray: '7 5',
      interactive: false,
    }).addTo(group);

    L.polygon(ZONE_B_COORDS, {
      color: '#DC2626',
      weight: 2,
      opacity: 0.65,
      fillColor: '#DC2626',
      fillOpacity: 0.08,
      dashArray: '7 5',
      interactive: false,
    }).addTo(group);

    const emptyIcon = L.divIcon({
      className: 'psg-home-div',
      iconSize: [2, 2],
      iconAnchor: [1, 1],
      html: '<span></span>',
    });

    L.marker([23.7622, 90.3662], { icon: emptyIcon, interactive: false })
      .addTo(group)
      .bindTooltip('ZONE-A • সবুজ জোন (অনুমোদিত)', {
        permanent: true,
        direction: 'center',
        className: 'psg-map-tip psg-map-tip-green',
      });

    L.marker([23.7435, 90.3816], { icon: emptyIcon, interactive: false })
      .addTo(group)
      .bindTooltip('ZONE-B • লাল জোন', {
        permanent: true,
        direction: 'center',
        className: 'psg-map-tip psg-map-tip-red',
      });

    // Active Route Polyline
    L.polyline(selectedRoute.pathCoords, {
      color: '#FFFFFF',
      weight: 8,
      opacity: 0.94,
      interactive: false,
    }).addTo(group);

    const routeLine = L.polyline(selectedRoute.pathCoords, {
      color: '#009E5C',
      weight: 4.5,
      opacity: 0.96,
      interactive: false,
    }).addTo(group);

    // Start & Destination Pins
    const stopIcon = L.divIcon({
      className: 'psg-home-div',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
      html: `<span style="display:block;width:14px;height:14px;border-radius:9999px;background:#FFFFFF;border:3px solid #0F2137;box-shadow:0 2px 6px rgba(15,33,55,0.25);"></span>`,
    });

    L.marker(selectedRoute.startCoords, { icon: stopIcon, interactive: false })
      .addTo(group)
      .bindTooltip(selectedRoute.from, {
        permanent: true,
        direction: 'left',
        offset: [-10, 0],
        className: 'psg-map-tip',
      });

    L.marker(selectedRoute.endCoords, { icon: stopIcon, interactive: false })
      .addTo(group)
      .bindTooltip(`${selectedRoute.to} (সরকারি ${toBn(selectedRoute.officialFare)}৳)`, {
        permanent: true,
        direction: 'top',
        offset: [0, -12],
        className: 'psg-map-tip psg-map-tip-green',
      });

    // Nearby Verified Rickshaw Dots
    NEARBY_RICKSHAWS.slice(1).forEach((rk) => {
      const nearIcon = L.divIcon({
        className: 'psg-home-div',
        iconSize: [22, 22],
        iconAnchor: [11, 11],
        html: `<div style="width:22px;height:22px;display:flex;align-items:center;justify-content:center;">
          <span style="width:12px;height:12px;border-radius:9999px;background:#059669;border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(5,150,105,0.35);"></span>
        </div>`,
      });
      L.marker(rk.coords, { icon: nearIcon })
        .addTo(group)
        .bindTooltip(`${rk.plate} • ${rk.driver}`, {
          direction: 'top',
          offset: [0, -8],
          className: 'psg-map-tip',
        });
    });

    // Active Driver Live Pin (`DNCC-14820 • মোঃ কামাল হোসেন`)
    const driverIcon = L.divIcon({
      className: 'psg-home-div',
      iconSize: [38, 38],
      iconAnchor: [19, 19],
      html: `<div style="position:relative;width:38px;height:38px;display:flex;align-items:center;justify-content:center;">
        <span class="psg-driver-aura"></span>
        <span style="position:relative;width:18px;height:18px;border-radius:9999px;background:#009E5C;border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(0,158,92,0.45);"></span>
      </div>`,
    });

    const driverMarker = L.marker(
      interpolatePath(selectedRoute.pathCoords, 0.58),
      {
        icon: driverIcon,
        zIndexOffset: 850,
      }
    )
      .addTo(group)
      .bindTooltip(`${V4_DRIVER.plate} • ${V4_DRIVER.name}`, {
        permanent: true,
        direction: 'bottom',
        offset: [0, 14],
        className: 'psg-map-tip psg-map-tip-ink',
      });

    map.fitBounds(routeLine.getBounds(), {
      paddingTopLeft: [90, 56],
      paddingBottomRight: [90, 54],
    });

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (liveRideActive && !prefersReduced) {
      let phase = 0.45;
      let prev = performance.now();
      const tick = (now) => {
        const dt = now - prev;
        prev = now;
        phase = (phase + dt / 19000) % 1;
        driverMarker.setLatLng(interpolatePath(selectedRoute.pathCoords, phase));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [selectedRoute, liveRideActive]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-4"
    >
      <style>{`
        .chaka-psg-home-map .leaflet-tile-pane {
          filter: grayscale(75%) contrast(0.89) brightness(1.06) opacity(0.9);
        }
        .chaka-psg-home-map .leaflet-control-attribution {
          background: rgba(255, 252, 245, 0.9) !important;
          color: #64748B !important;
          font-size: 9.5px !important;
          padding: 1px 6px !important;
          border-top-left-radius: 6px;
        }
        .psg-home-div { background: transparent !important; border: 0 !important; }
        .psg-map-tip {
          background: rgba(255, 252, 245, 0.96);
          color: #0F2137;
          border: 1px solid #E8DEC8;
          border-radius: 9999px;
          padding: 2.5px 9px;
          font-family: 'Hind Siliguri', 'Plus Jakarta Sans', sans-serif;
          font-size: 11px;
          font-weight: 700;
          box-shadow: 0 3px 10px rgba(15, 33, 55, 0.12);
          white-space: nowrap;
        }
        .psg-map-tip::before { display: none !important; }
        .psg-map-tip-green { border-color: rgba(0, 158, 92, 0.45); color: #007A47; }
        .psg-map-tip-red { border-color: rgba(220, 38, 38, 0.4); background: #FFF5F5; color: #991B1B; }
        .psg-map-tip-ink { background: #0F2137; color: #FFFFFF; border-color: #0F2137; }
        .psg-driver-aura {
          position: absolute;
          inset: 3px;
          border-radius: 9999px;
          background: rgba(0, 158, 92, 0.32);
          animation: psgHomePulse 2.1s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @keyframes psgHomePulse {
          0% { transform: scale(0.65); opacity: 0.85; }
          100% { transform: scale(1.85); opacity: 0; }
        }
      `}</style>

      {/* Top 4 KPI Summary Cards (Cleanly Above Map, Zero Overlap) */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className={`${CARD_CLS} px-4 py-3.5`}>
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#475569]">
            <span>চলমান সেফ রাইড</span>
            <span className="rounded-lg bg-[#E6F7EE] p-1.5 text-[#009E5C]">
              <Navigation className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 truncate text-[16.5px] font-bold text-[#0F2137]">
            {selectedRoute.shortLabel}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-[#00824B]">
            {liveRideActive
              ? `লাইভ GPS সচল • বাকি ${toBn(selectedRoute.remainingMin)} মিনিট`
              : 'যাত্রা সম্পন্ন ও ভাড়া পরিশোধিত ✓'}
          </p>
        </div>

        <div className={`${CARD_CLS} px-4 py-3.5`}>
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#475569]">
            <span>নির্ধারিত সরকারি ভাড়া</span>
            <span className="rounded-lg bg-amber-50 p-1.5 text-[#D97706]">
              <Calculator className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[23px] font-bold tracking-tight text-[#00824B]">
              {toBn(selectedRoute.officialFare)}৳
            </span>
            <span className="text-[11.5px] font-semibold text-[#475569]">
              ({toBn(selectedRoute.km)} কিমি)
            </span>
          </div>
        </div>

        <div className={`${CARD_CLS} px-4 py-3.5`}>
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#475569]">
            <span>মোট নিরাপদ যাত্রা</span>
            <span className="rounded-lg bg-[#E6F7EE] p-1.5 text-[#009E5C]">
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[23px] font-bold tracking-tight text-[#0F2137]">
              {toBn(totalTripsCount)}টি
            </span>
            <span className="text-[11px] font-bold text-[#00824B]">
              ১০০% NID যাচাইকৃত
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenComplaints}
          className={`${CARD_CLS} cursor-pointer px-4 py-3.5 text-left transition hover:border-[#F59E0B]/60`}
        >
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#475569]">
            <span>অভিযোগ ও রসিদ ট্র্যাকার</span>
            <span className="rounded-lg bg-amber-50 p-1.5 text-[#D97706]">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-[16.5px] font-bold text-[#0F2137]">
            {chk410 ? `#CHK-410 • ${chk410.status === 'resolved' ? 'সমাধান ✓' : 'তদন্তাধীন'}` : 'গোপন সেল সচল'}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-[#B45309]">
            বিস্তারিত স্ট্যাটাস দেখুন →
          </p>
        </button>
      </div>

      {/* Main 2-Column Desktop Grid: 8 Cols Interactive Map + 4 Cols Driver, Fare & SOS */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left 8 Cols: Interactive Corridor Map + 3-Step Progress Strip */}
        <section className={`${CARD_CLS} flex flex-col lg:col-span-8`}>
          {/* Map Top Route Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DEC8] px-4 py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {V4_FEEDER_ROUTES.map((rt) => {
                const active = rt.id === selectedRoute.id;
                return (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => {
                      onSelectRoute?.(rt);
                      setEstimatorKm(rt.km);
                    }}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[12px] transition ${
                      active
                        ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                        : 'border border-[#E8DEC8] bg-[#FBF7EE] font-semibold text-[#475569] hover:text-[#0F2137]'
                    }`}
                  >
                    {rt.shortLabel} ({toBn(rt.officialFare)}৳)
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onShareLiveLocation}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-3 py-1 text-[11.5px] font-bold text-[#007A47] transition hover:bg-[#E6F7EE]"
            >
              <Share2 className="h-3.5 w-3.5 text-[#009E5C]" />
              <span>পরিবারের সাথে লাইভ লোকেশন শেয়ার</span>
            </button>
          </div>

          {/* Interactive Leaflet Map */}
          <div className="chaka-psg-home-map relative z-0 isolate h-[430px] w-full overflow-hidden bg-[#F4F2EC] sm:h-[465px]">
            <div
              ref={mapHostRef}
              className="absolute inset-0 z-0 h-full w-full"
              role="region"
              aria-label="যাত্রী লাইভ রিকশা ম্যাপ"
            />
          </div>

          {/* 3-Step Corridor Progress Strip Below Map */}
          <div className="grid grid-cols-1 gap-2.5 border-t border-[#E8DEC8] bg-[#FBF7EE]/75 p-3.5 sm:grid-cols-3">
            {selectedRoute.corridorSteps.map((st) => (
              <div
                key={st.id}
                className={`rounded-xl border px-3 py-2 text-[11.5px] ${
                  st.status === 'current'
                    ? 'border-[#009E5C]/50 bg-[#F2FBF6]'
                    : 'border-[#E8DEC8] bg-white'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold text-[#0F2137]">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      st.status === 'done' || st.status === 'current'
                        ? 'text-[#009E5C]'
                        : 'text-[#94A3B8]'
                    }`}
                  />
                  <span className="truncate">{st.title}</span>
                </div>
                <p className="mt-0.5 truncate text-[10.5px] text-[#64748B]">
                  {st.sub}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Right 4 Cols: Driver Card, Quick Fare Estimator & One-Click 999 SOS */}
        <aside className="flex flex-col gap-3.5 lg:col-span-4">
          {/* 1. Verified Driver Info Card (`DNCC-14820 • মোঃ কামাল হোসেন • ৪.৪ ★`) */}
          <div className={`${CARD_CLS} p-4`}>
            <FolkCornerAccent className="absolute -right-2 -top-2 opacity-25" />

            <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#009E5C] text-[15px] font-bold text-white shadow-2xs">
                  {V4_DRIVER.initials}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-[15.5px] font-bold text-[#0F2137]">
                      {V4_DRIVER.name}
                    </h2>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E6F7EE] px-2 py-0.5 text-[10px] font-bold text-[#00824B]">
                      <BadgeCheck className="h-3 w-3" /> NID ✓
                    </span>
                  </div>
                  <p className="font-en mt-0.5 text-[12px] font-extrabold text-[#475569]">
                    {V4_DRIVER.plate} • {V4_DRIVER.code}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full border border-[#F3D299] bg-[#FFFBEB] px-2.5 py-1 text-[11.5px] font-extrabold text-[#B45309]">
                <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#D97706]" />
                <span>{toBn(driverRating.toFixed(1))} ★</span>
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">অনুমোদিত জোন:</span>
                <strong className="text-[#00824B]">{V4_DRIVER.zoneLabel}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">গ্যারেজ:</span>
                <strong className="text-[#0F2137]">মায়ের দোয়া রিকশা গ্যারেজ</strong>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenPaymentCheckout}
                className="flex h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#009E5C] px-3 text-[12px] font-bold text-white shadow-2xs transition hover:bg-[#00874E]"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>ভাড়া ও রসিদ</span>
              </button>
              <button
                type="button"
                onClick={onOpenQrScanner}
                className="flex h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E8DEC8] bg-white px-3 text-[12px] font-bold text-[#0F2137] transition hover:border-[#F59E0B]"
              >
                <QrCode className="h-3.5 w-3.5 text-[#009E5C]" />
                <span>QR যাচাই</span>
              </button>
            </div>
          </div>

          {/* 2. Quick Fare Estimator Card */}
          <div className={`${CARD_CLS} space-y-3 p-4`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-[#D97706]" />
                <h3 className="text-[14.5px] font-bold text-[#0F2137]">
                  দ্রুত সরকারি ভাড়া হিসাব
                </h3>
              </div>
              <span className="rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                দরদামমুক্ত হার
              </span>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[12px]">
                <span className="font-semibold text-[#475569]">
                  যাত্রার দূরত্ব: <strong className="text-[#0F2137]">{toBn(estimatorKm.toFixed(1))} কিমি</strong>
                </span>
                <span className="text-[16px] font-extrabold text-[#00824B]">
                  সরকারি ভাড়া: {toBn(estimatedFare)}৳
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="8.0"
                step="0.1"
                value={estimatorKm}
                onChange={(e) => setEstimatorKm(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#009E5C]"
              />
              <div className="mt-1 flex justify-between text-[10.5px] text-[#64748B]">
                <span>০.৫ কিমি (২০৳)</span>
                <span>২.৮ কিমি (৪৭৳)</span>
                <span>৮.০ কিমি</span>
              </div>
            </div>
          </div>

          {/* 3. One-Click Emergency 999 SOS Trigger Card */}
          <div className="rounded-2xl border border-rose-200 border-l-4 border-l-[#DC2626] bg-[#FFF5F5] p-4 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[14px] font-bold text-[#DC2626]">
                  জরুরি নিরাপত্তা সহায়তা (৯৯৯ SOS)
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#475569]">
                  এক ক্লিকে আপনার লাইভ GPS অবস্থান পরিবার (আব্বু) ও নিকটস্থ ডিএমপি চেকপোস্টে পাঠান
                </p>
              </div>
              <MapPin className="h-4 w-4 shrink-0 text-[#DC2626]" />
            </div>

            <button
              type="button"
              onClick={onTriggerSos}
              className="mt-3 flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#DC2626] px-4 text-[13.5px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(220,38,38,0.4)] transition hover:bg-[#B91C1C]"
            >
              <Siren className="h-4 w-4" />
              <span>৯৯৯ জরুরি SOS প্যানেল খুলুন</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
