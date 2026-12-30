import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  MapPin,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Radio,
  RotateCcw,
  Siren,
  Volume2,
} from 'lucide-react';
import {
  INITIAL_SOS_DISPATCH,
  TRAFFIC_MAP_GEO,
  TRAFFIC_OFFICER,
} from './trafficData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

function SosRouteLeafletMap() {
  const mapHostRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    const el = mapHostRef.current;
    if (!el || mapInstanceRef.current) return undefined;

    const map = L.map(el, {
      center: [23.7478, 90.3715],
      zoom: 16,
      zoomControl: false,
      attributionControl: true,
    });

    map.attributionControl.setPosition('bottomright');

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    // White halo + dashed crimson 350m dispatch route
    L.polyline(TRAFFIC_MAP_GEO.sosRouteCoords, {
      color: '#FFFFFF',
      weight: 8,
      opacity: 0.92,
      interactive: false,
    }).addTo(map);

    const routeLine = L.polyline(TRAFFIC_MAP_GEO.sosRouteCoords, {
      color: '#DC2626',
      weight: 4,
      opacity: 0.95,
      dashArray: '8 6',
      interactive: false,
    }).addTo(map);

    // Officer Pin
    const officerIcon = L.divIcon({
      className: 'tp-sos-pin',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      html: `<div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
        <span style="width:16px;height:16px;border-radius:9999px;background:#0F2137;border:3px solid #FFFFFF;box-shadow:0 3px 8px rgba(15,33,55,0.35);"></span>
      </div>`,
    });

    L.marker(TRAFFIC_MAP_GEO.checkpointCoords, { icon: officerIcon })
      .addTo(map)
      .bindTooltip('আপনার চেকপোস্ট', {
        permanent: true,
        direction: 'bottom',
        offset: [0, 10],
        className: 'tp-sos-tip',
      });

    // Passenger SOS Pin
    const passengerSosIcon = L.divIcon({
      className: 'tp-sos-pin',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      html: `<div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
        <span class="tp-sos-pulse"></span>
        <span style="position:relative;width:20px;height:20px;border-radius:9999px;background:#DC2626;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(220,38,38,0.4);"></span>
      </div>`,
    });

    L.marker(TRAFFIC_MAP_GEO.sosCoords, { icon: passengerSosIcon })
      .addTo(map)
      .bindTooltip('তানজিলা আক্তার • DNCC-14820 (৩৫০মি)', {
        permanent: true,
        direction: 'top',
        offset: [0, -12],
        className: 'tp-sos-tip tp-sos-tip-red',
      });

    map.fitBounds(routeLine.getBounds(), {
      paddingTopLeft: [60, 56],
      paddingBottomRight: [60, 48],
    });

    mapInstanceRef.current = map;
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return (
    <div className="chaka-sos-route-map relative z-0 isolate h-[290px] w-full overflow-hidden rounded-2xl border border-rose-200 bg-[#F4F2EC]">
      <div ref={mapHostRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

/**
 * `৯৯৯ SOS ডিসপ্যাচ` Tab — Covers Master Pack Screens 18, 19 & 20:
 * - Screen 18 (`dispatch`): Live 350m route map, `SOS-999-204`, `তানজিলা আক্তার`, `DNCC-14820`, `৯৯৯ কন্ট্রোল ও আব্বু সংযুক্ত ✓`
 * - Screen 19 (`calling`): Active Conference Call UI (`তানজিলা আক্তার + ৯৯৯`, live timer, Mute / Speaker / Map controls)
 * - Screen 20 (`resolved`): Animated SOS Resolved Safe confirmation (`২ মিনিট ৪০ সেকেন্ড ✓`)
 */
export default function TrafficSosTab({
  sosView,
  onChangeSosView,
  sosActive,
  onMarkSosResolved,
  onReopenDemoSos,
  onReturnHomeMap,
}) {
  const [callSeconds, setCallSeconds] = useState(24);
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);

  useEffect(() => {
    if (sosView !== 'calling') return undefined;
    const id = setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [sosView]);

  const mm = String(Math.floor(callSeconds / 60)).padStart(2, '0');
  const ss = String(callSeconds % 60).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-4"
    >
      <style>{`
        .chaka-sos-route-map .leaflet-tile-pane {
          filter: grayscale(74%) contrast(0.9) brightness(1.05) opacity(0.9);
        }
        .chaka-sos-route-map .leaflet-control-attribution {
          background: rgba(255, 252, 245, 0.9) !important;
          font-size: 9px !important;
        }
        .tp-sos-pin { background: transparent !important; border: 0 !important; }
        .tp-sos-tip {
          background: #0F2137;
          color: #FFFFFF;
          border-radius: 9999px;
          border: 0;
          padding: 3px 10px;
          font-family: 'Hind Siliguri', 'Plus Jakarta Sans', sans-serif;
          font-size: 11px;
          font-weight: 700;
          box-shadow: 0 3px 10px rgba(15, 33, 55, 0.2);
        }
        .tp-sos-tip::before { display: none !important; }
        .tp-sos-tip-red { background: #DC2626; }
        .tp-sos-pulse {
          position: absolute;
          inset: 2px;
          border-radius: 9999px;
          background: rgba(220, 38, 38, 0.36);
          animation: tpSosBeacon 1.9s ease-out infinite;
        }
        @keyframes tpSosBeacon {
          0% { transform: scale(0.65); opacity: 0.9; }
          100% { transform: scale(1.9); opacity: 0; }
        }
      `}</style>

      <AnimatePresence mode="wait">
        {/* ================================================================= */}
        {/* SCREEN 18: LIVE 999 SOS DISPATCH                                  */}
        {/* ================================================================= */}
        {sosView === 'dispatch' && sosActive && (
          <motion.section
            key="sos-dispatch"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className={`${CARD_CLS} p-5 sm:p-6`}
          >
            {/* Top Dispatch Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-200/80 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-100 text-[#DC2626]">
                  <Siren className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[19px] font-bold text-[#DC2626]">
                      জরুরি ৯৯৯ SOS ডিসপ্যাচ
                    </h2>
                    <span className="font-en rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                      {INITIAL_SOS_DISPATCH.id}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#475569]">
                    সাতমসজিদ রোড, ধানমন্ডি • দূরত্ব:{' '}
                    <strong className="text-[#0F2137]">
                      {INITIAL_SOS_DISPATCH.distanceLabel} ({INITIAL_SOS_DISPATCH.etaLabel})
                    </strong>
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-[#FFF5F5] px-3 py-1 text-[11.5px] font-bold text-[#DC2626]">
                <Radio className="h-3.5 w-3.5" />
                <span>লাইভ অডিও ও GPS পিন সক্রিয়</span>
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left 7 Cols: Live 350m Route Map */}
              <div className="space-y-3 lg:col-span-7">
                <SosRouteLeafletMap />

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3.5 py-2.5 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0F2137]">
                    <MapPin className="h-4 w-4 text-[#DC2626]" />
                    <span>{INITIAL_SOS_DISPATCH.location}</span>
                  </span>
                  <span className="font-en font-extrabold text-[#DC2626]">
                    {INITIAL_SOS_DISPATCH.plate} • {INITIAL_SOS_DISPATCH.code}
                  </span>
                </div>
              </div>

              {/* Right 5 Cols: Incident Details & Emergency Actions */}
              <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                <div className="space-y-3 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4 text-[12.5px]">
                  <div className="border-b border-[#E8DEC8] pb-2.5">
                    <p className="text-[11px] font-semibold text-[#64748B]">
                      যাত্রী (SOS প্রেরক)
                    </p>
                    <p className="mt-0.5 text-[15px] font-bold text-[#0F2137]">
                      {INITIAL_SOS_DISPATCH.passengerName}
                    </p>
                    <p className="text-[12px] font-semibold text-[#475569]">
                      {INITIAL_SOS_DISPATCH.passengerPhone}
                    </p>
                  </div>

                  <div className="border-b border-[#E8DEC8] pb-2.5">
                    <p className="text-[11px] font-semibold text-[#64748B]">
                      রিকশা ও নিবন্ধিত চালক
                    </p>
                    <p className="mt-0.5 font-bold text-[#0F2137]">
                      <span className="font-en">{INITIAL_SOS_DISPATCH.plate}</span>{' '}
                      • {INITIAL_SOS_DISPATCH.driverName}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-[#64748B]">
                      পরিবার ও জাতীয় জরুরি সেবা
                    </p>
                    <p className="mt-0.5 font-bold text-[#00824B]">
                      {INITIAL_SOS_DISPATCH.familyStatus}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={onMarkSosResolved}
                    className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[14px] font-bold text-white shadow-[0_10px_22px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
                  >
                    <Check className="h-4 w-4" strokeWidth={2.8} />
                    <span>ঘটনাস্থলে পৌঁছেছি • যাত্রী নিরাপদ</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onChangeSosView?.('calling')}
                      className="flex h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0F2137] px-3 text-[12.5px] font-bold text-white transition hover:bg-[#193252]"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>যাত্রীকে কল করুন</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onChangeSosView?.('calling')}
                      className="flex h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-[#FFF5F5] px-3 text-[12.5px] font-bold text-[#DC2626] transition hover:bg-rose-100"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>৯৯৯ কন্ট্রোল কল</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* ================================================================= */}
        {/* SCREEN 19: ACTIVE CONFERENCE CALL UI (`তানজিলা আক্তার + ৯৯৯`)      */}
        {/* ================================================================= */}
        {sosView === 'calling' && (
          <motion.section
            key="sos-calling"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE }}
            className={`${CARD_CLS} mx-auto max-w-[560px] space-y-5 p-6 text-center`}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-[#FFF5F5] px-3.5 py-1 text-[11.5px] font-bold text-[#DC2626]">
              <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
              <span>জরুরি পুলিশ কনফারেন্স কল • {INITIAL_SOS_DISPATCH.id}</span>
            </div>

            <div className="flex flex-col items-center">
              <div className="flex h-[104px] w-[104px] flex-col items-center justify-center rounded-full border-2 border-[#009E5C] bg-[#E6F7EE] shadow-[0_0_26px_rgba(0,158,92,0.16)]">
                <span className="text-[28px] font-extrabold leading-none text-[#00824B]">
                  {INITIAL_SOS_DISPATCH.passengerInitials}
                </span>
                <span className="mt-1 text-[10.5px] font-bold text-[#00824B]">
                  যাত্রী + ৯৯৯
                </span>
              </div>
              <h2 className="mt-3 text-[21px] font-bold text-[#0F2137]">
                {INITIAL_SOS_DISPATCH.passengerName}
              </h2>
              <p className="font-en mt-0.5 text-[13.5px] font-bold text-[#009E5C]">
                Connected • {mm}:{ss}
              </p>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4 text-left text-[12.5px]">
              <div className="flex items-center justify-between pb-1">
                <span className="font-bold text-[#0F2137]">
                  লাইভ লোকেশন ও কনফারেন্স ব্রিজ
                </span>
                <span className="rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                  ৯৯৯ সংযুক্ত ✓
                </span>
              </div>
              <p className="text-[#475569]">
                অবস্থান:{' '}
                <strong className="text-[#0F2137]">
                  {INITIAL_SOS_DISPATCH.location} (৩৫০মি)
                </strong>
              </p>
              <p className="text-[#475569]">
                রিকশা:{' '}
                <strong className="font-en text-[#0F2137]">
                  {INITIAL_SOS_DISPATCH.plate}
                </strong>{' '}
                • <strong>{INITIAL_SOS_DISPATCH.driverName}</strong>
              </p>
              <p className="text-[#475569]">
                যাত্রীর নম্বর:{' '}
                <strong className="text-[#0F2137]">
                  {INITIAL_SOS_DISPATCH.passengerPhone}
                </strong>
              </p>
            </div>

            {/* Call Controls */}
            <div className="grid grid-cols-3 gap-4 px-4">
              <button
                type="button"
                onClick={() => setMuted((v) => !v)}
                className="flex cursor-pointer flex-col items-center gap-1.5"
              >
                <span
                  className={`grid h-13 w-13 place-items-center rounded-full border transition ${
                    muted
                      ? 'border-[#DC2626] bg-rose-50 text-[#DC2626]'
                      : 'border-[#E8DEC8] bg-[#FBF7EE] text-[#0F2137]'
                  }`}
                >
                  {muted ? (
                    <MicOff className="h-5 w-5" />
                  ) : (
                    <Mic className="h-5 w-5" />
                  )}
                </span>
                <span className="text-[11.5px] font-semibold text-[#475569]">
                  {muted ? 'আনমিউট' : 'মিউট'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSpeakerOn((v) => !v)}
                className="flex cursor-pointer flex-col items-center gap-1.5"
              >
                <span
                  className={`grid h-13 w-13 place-items-center rounded-full border transition ${
                    speakerOn
                      ? 'border-[#0F2137] bg-[#0F2137] text-white'
                      : 'border-[#E8DEC8] bg-[#FBF7EE] text-[#0F2137]'
                  }`}
                >
                  <Volume2 className="h-5 w-5" />
                </span>
                <span className="text-[11.5px] font-bold text-[#0F2137]">
                  স্পিকার
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSosView?.('dispatch')}
                className="flex cursor-pointer flex-col items-center gap-1.5"
              >
                <span className="grid h-13 w-13 place-items-center rounded-full border border-[#E8DEC8] bg-[#FBF7EE] text-[#0F2137] transition hover:border-[#F59E0B]">
                  <MapPin className="h-5 w-5 text-[#009E5C]" />
                </span>
                <span className="text-[11.5px] font-semibold text-[#475569]">
                  ম্যাপ দেখুন
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 border-t border-[#EFE6D2] pt-4">
              <button
                type="button"
                onClick={() => onChangeSosView?.('dispatch')}
                className="inline-flex h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#DC2626] px-5 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#B91C1C]"
              >
                <PhoneOff className="h-4 w-4" />
                <span>কল কাটুন (ডিসপ্যাচে ফিরুন)</span>
              </button>

              <button
                type="button"
                onClick={onMarkSosResolved}
                className="inline-flex h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#009E5C] px-5 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#00874E]"
              >
                <Check className="h-4 w-4" strokeWidth={2.8} />
                <span>যাত্রী নিরাপদ নিশ্চিত করুন</span>
              </button>
            </div>
          </motion.section>
        )}

        {/* ================================================================= */}
        {/* SCREEN 20: SOS RESOLVED SAFE CONFIRMATION                         */}
        {/* ================================================================= */}
        {(sosView === 'resolved' || !sosActive) && sosView !== 'calling' && (
          <motion.section
            key="sos-resolved"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: EASE }}
            className={`${CARD_CLS} mx-auto max-w-[640px] space-y-5 p-6 text-center`}
          >
            <div className="mx-auto grid h-[82px] w-[82px] place-items-center rounded-full border-4 border-[#E6F7EE] bg-[#009E5C] text-white shadow-[0_12px_28px_rgba(0,158,92,0.28)]">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-3 py-1 text-[11px] font-bold text-[#00824B]">
                <BadgeCheck className="h-3.5 w-3.5" />
                <span>{INITIAL_SOS_DISPATCH.id} • রেসপন্স সম্পন্ন ✓</span>
              </span>
              <h2 className="mt-2 text-[22px] font-bold text-[#0F2137]">
                যাত্রী নিরাপদ • SOS ক্লোজড!
              </h2>
              <p className="mx-auto mt-1 max-w-[460px] text-[12.5px] leading-relaxed text-[#475569]">
                ঘটনাস্থলে উপস্থিত হয়ে যাত্রী{' '}
                <strong className="text-[#0F2137]">
                  {INITIAL_SOS_DISPATCH.passengerName}
                </strong>
                -এর নিরাপত্তা নিশ্চিত করা হয়েছে এবং ৯৯৯ কন্ট্রোল রুম ও পরিবারকে আপডেট দেওয়া হয়েছে।
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] p-4 text-left text-[12.5px]">
              <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-2">
                <span className="text-[#64748B]">ডিসপ্যাচ আইডি:</span>
                <strong className="font-en text-[#0F2137]">
                  {INITIAL_SOS_DISPATCH.id}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">রেসপন্স সময়:</span>
                <strong className="text-[#00824B]">
                  {INITIAL_SOS_DISPATCH.responseTimeLabel} ✓
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">অবস্থান:</span>
                <strong className="text-[#0F2137]">
                  {INITIAL_SOS_DISPATCH.location}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">দায়িত্বপ্রাপ্ত অফিসার:</span>
                <strong className="text-[#0F2137]">
                  {TRAFFIC_OFFICER.name}
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onReturnHomeMap}
                className="inline-flex h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#009E5C] px-6 text-[14px] font-bold text-white shadow-sm transition hover:bg-[#00874E]"
              >
                <span>আপডেটেড জোন ম্যাপে যান</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onReopenDemoSos}
                className="inline-flex h-[46px] cursor-pointer items-center gap-1.5 rounded-full border border-[#E8DEC8] bg-white px-4 text-[12.5px] font-bold text-[#475569] transition hover:border-[#F59E0B]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>পুনরায় SOS সিমুলেট করুন</span>
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
