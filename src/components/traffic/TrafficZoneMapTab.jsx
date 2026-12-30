import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  MapPin,
  QrCode,
  Receipt,
  Search,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { FolkCornerAccent } from '../landing/primitives';
import {
  RICKSHAW_RECORDS,
  TRAFFIC_MAP_GEO,
  formatBdtBn,
  toBn,
} from './trafficData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const MAP_FILTERS = [
  { id: 'all', label: 'সব লেয়ার' },
  { id: 'zones', label: 'জোন ও গ্রেস সীমানা' },
  { id: 'breach', label: 'জোন লঙ্ঘন ও গ্রেস চেক' },
  { id: 'sos', label: '৯৯৯ SOS অ্যালার্ট' },
];

/**
 * `/traffic` Home Starting View — Assigned Zone Live Map (`ZONE-A • সাতমসজিদ রোড মোড়, ধানমন্ডি`)
 * - Active SOS alert strip (`SOS-999-204 • সাতমসজিদ রোড`) or resolved emerald confirmation
 * - KPI Summary Cards (`আজকের যাচাই: ১৮টি` -> `১৯টি`, `ই-চালান: ৬টি` -> `৭টি`, `সক্রিয় অভিযোগ: ২টি` -> `১টি`, `SOS রেসপন্স: ০টি` -> `১টি`) placed cleanly ABOVE map with zero overlap
 * - Positron-minimal light Leaflet map (`ZONE-A` green, `ZONE-B` red, 5-min / 200m yellow grace margin, checkpoint pin, live rickshaw & SOS pins)
 * - Right-side Checkpoint Quick Lookup (`K74-39M`) & Live Zone Grace Monitor (`DNCC-08719` & `DNCC-11204`)
 */
export default function TrafficZoneMapTab({
  verificationsCount,
  challansCount,
  totalChallanAmount,
  pendingComplaintsCount,
  sosResolvedCount,
  sosActive,
  chk410Resolved,
  graceFilterEnabled,
  onOpenSosDispatch,
  onOpenQrScanner,
  onInspectPlate,
  onStartChallanForPlate,
  onNavigateTab,
}) {
  const [mapFilter, setMapFilter] = useState('all');
  const [quickCode, setQuickCode] = useState('');
  const mapHostRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  const onInspectRef = useRef(onInspectPlate);
  const onOpenSosRef = useRef(onOpenSosDispatch);

  useEffect(() => {
    onInspectRef.current = onInspectPlate;
    onOpenSosRef.current = onOpenSosDispatch;
  }, [onInspectPlate, onOpenSosDispatch]);

  // 1) Initialize Leaflet map once
  useEffect(() => {
    const el = mapHostRef.current;
    if (!el || mapInstanceRef.current) return undefined;

    const map = L.map(el, {
      center: TRAFFIC_MAP_GEO.center,
      zoom: TRAFFIC_MAP_GEO.zoom,
      zoomControl: true,
      attributionControl: true,
    });

    map.zoomControl.setPosition('bottomleft');
    map.attributionControl.setPosition('bottomright');

    // Free zero-API-key tiles styled to Positron minimal light basemap so street labels never collide with pins
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // 2) Draw polygons & interactive pins cleanly whenever filter or live state changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const showZones = mapFilter === 'all' || mapFilter === 'zones' || mapFilter === 'breach';
    const showBreachPins = mapFilter === 'all' || mapFilter === 'breach';
    const showSosPin = (mapFilter === 'all' || mapFilter === 'sos') && sosActive;

    if (showZones) {
      // ZONE-A (Green Assigned Zone)
      L.polygon(TRAFFIC_MAP_GEO.zoneACoords, {
        color: '#009E5C',
        weight: 2.2,
        opacity: 0.8,
        fillColor: '#009E5C',
        fillOpacity: 0.11,
        dashArray: '7 5',
        interactive: false,
      }).addTo(group);

      // 5-min / 200m Yellow Grace Corridor
      L.polygon(TRAFFIC_MAP_GEO.graceCorridorCoords, {
        color: '#D97706',
        weight: 1.8,
        opacity: 0.85,
        fillColor: '#F59E0B',
        fillOpacity: 0.2,
        dashArray: '5 4',
        interactive: false,
      }).addTo(group);

      // ZONE-B (Red Restricted Zone)
      L.polygon(TRAFFIC_MAP_GEO.zoneBCoords, {
        color: '#DC2626',
        weight: 2.2,
        opacity: 0.72,
        fillColor: '#DC2626',
        fillOpacity: 0.1,
        dashArray: '7 5',
        interactive: false,
      }).addTo(group);

      // Spaced Zone Header Pills (top of polygons, away from pins)
      const labelIcon = L.divIcon({
        className: 'tp-div-pin',
        iconSize: [2, 2],
        iconAnchor: [1, 1],
        html: '<span></span>',
      });

      L.marker([23.7521, 90.3692], { icon: labelIcon, interactive: false })
        .addTo(group)
        .bindTooltip('ZONE-A • সবুজ জোন (অনুমোদিত)', {
          permanent: true,
          direction: 'center',
          className: 'tp-map-pill tp-map-pill-green',
        });

      L.marker([23.7521, 90.3755], { icon: labelIcon, interactive: false })
        .addTo(group)
        .bindTooltip('গ্রেস মার্জিন (৫ মি / ২০০মি)', {
          permanent: true,
          direction: 'center',
          className: 'tp-map-pill tp-map-pill-amber',
        });

      L.marker([23.7521, 90.3812], { icon: labelIcon, interactive: false })
        .addTo(group)
        .bindTooltip('ZONE-B • লাল জোন', {
          permanent: true,
          direction: 'center',
          className: 'tp-map-pill tp-map-pill-red',
        });
    }

    // Officer Live Checkpoint Pin (Always visible)
    const checkpointIcon = L.divIcon({
      className: 'tp-div-pin',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      html: `<div style="position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;">
        <span class="tp-aura-green"></span>
        <span style="position:relative;width:18px;height:18px;border-radius:9999px;background:#0F2137;border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(15,33,55,0.35);display:flex;align-items:center;justify-content:center;">
          <span style="width:6px;height:6px;border-radius:9999px;background:#F59E0B;"></span>
        </span>
      </div>`,
    });

    L.marker(TRAFFIC_MAP_GEO.checkpointCoords, {
      icon: checkpointIcon,
      zIndexOffset: 700,
    })
      .addTo(group)
      .bindTooltip('চেকপোস্ট • সাতমসজিদ রোড মোড়', {
        permanent: true,
        direction: 'left',
        offset: [-12, 0],
        className: 'tp-map-pill tp-map-pill-ink',
      });

    // Active SOS Pin (`SOS-999-204 • DNCC-14820`)
    if (showSosPin) {
      L.polyline(TRAFFIC_MAP_GEO.sosRouteCoords, {
        color: '#DC2626',
        weight: 3.5,
        opacity: 0.85,
        dashArray: '7 6',
        interactive: false,
      }).addTo(group);

      const sosIcon = L.divIcon({
        className: 'tp-div-pin',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        html: `<div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
          <span class="tp-aura-red"></span>
          <span style="position:relative;width:22px;height:22px;border-radius:9999px;background:#DC2626;border:3px solid #FFFFFF;color:#FFFFFF;font-family:'Plus Jakarta Sans',sans-serif;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(220,38,38,0.4);">!</span>
        </div>`,
      });

      const sosMarker = L.marker(TRAFFIC_MAP_GEO.sosCoords, {
        icon: sosIcon,
        zIndexOffset: 900,
      })
        .addTo(group)
        .bindTooltip('SOS-999-204 • DNCC-14820 (৩৫০মি)', {
          permanent: true,
          direction: 'top',
          offset: [0, -14],
          className: 'tp-map-pill tp-map-pill-sos',
        });

      sosMarker.on('click', () => onOpenSosRef.current?.());
    } else if (mapFilter === 'all') {
      // Show DNCC-14820 rickshaw pin once SOS is resolved
      const kamalIcon = L.divIcon({
        className: 'tp-div-pin',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        html: `<div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
          <span style="width:15px;height:15px;border-radius:9999px;background:${
            chk410Resolved ? '#009E5C' : '#F59E0B'
          };border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(15,33,55,0.28);"></span>
        </div>`,
      });

      const m = L.marker(TRAFFIC_MAP_GEO.sosCoords, {
        icon: kamalIcon,
        zIndexOffset: 650,
      })
        .addTo(group)
        .bindTooltip(
          chk410Resolved ? 'DNCC-14820 • নিষ্পত্তি ✓' : 'DNCC-14820 • #CHK-410',
          {
            permanent: true,
            direction: 'top',
            offset: [0, -10],
            className: 'tp-map-pill',
          }
        );
      m.on('click', () => onInspectRef.current?.('DNCC-14820'));
    }

    // Breach & Grace & Clean Rickshaw Pins
    if (showBreachPins) {
      // 1) DNCC-08719 — Breach beyond 5-min grace
      const breachIcon = L.divIcon({
        className: 'tp-div-pin',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        html: `<div style="position:relative;width:30px;height:30px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
          <span class="tp-aura-red"></span>
          <span style="position:relative;width:15px;height:15px;border-radius:9999px;background:#DC2626;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(220,38,38,0.38);"></span>
        </div>`,
      });

      const breachMarker = L.marker(RICKSHAW_RECORDS['DNCC-08719'].coords, {
        icon: breachIcon,
        zIndexOffset: 760,
      })
        .addTo(group)
        .bindTooltip('DNCC-08719 • গ্রেস অতিক্রান্ত (৭মি ২৪সে)', {
          permanent: true,
          direction: 'right',
          offset: [10, 0],
          className: 'tp-map-pill tp-map-pill-red',
        });
      breachMarker.on('click', () => onInspectRef.current?.('DNCC-08719'));

      // 2) DNCC-11204 — Inside 5-min U-turn grace margin (hidden only if auto-filter hides non-violations? No, show clearly as safe grace or muted!)
      if (!graceFilterEnabled || mapFilter === 'breach' || mapFilter === 'all') {
        const graceIcon = L.divIcon({
          className: 'tp-div-pin',
          iconSize: [26, 26],
          iconAnchor: [13, 13],
          html: `<div style="width:26px;height:26px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
            <span style="width:14px;height:14px;border-radius:9999px;background:#F59E0B;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(217,119,6,0.35);"></span>
          </div>`,
        });

        const graceMarker = L.marker(RICKSHAW_RECORDS['DNCC-11204'].coords, {
          icon: graceIcon,
          zIndexOffset: 640,
        })
          .addTo(group)
          .bindTooltip('DNCC-11204 • গ্রেস মার্জিনে (১মি ৪০সে ✓)', {
            permanent: true,
            direction: 'bottom',
            offset: [0, 10],
            className: 'tp-map-pill tp-map-pill-amber',
          });
        graceMarker.on('click', () => onInspectRef.current?.('DNCC-11204'));
      }

      // 3) DSCC-09341 — Clean Verified Rickshaw (5 days renewal left)
      if (mapFilter === 'all') {
        const cleanIcon = L.divIcon({
          className: 'tp-div-pin',
          iconSize: [26, 26],
          iconAnchor: [13, 13],
          html: `<div style="width:26px;height:26px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
            <span style="width:14px;height:14px;border-radius:9999px;background:#009E5C;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,158,92,0.35);"></span>
          </div>`,
        });

        const cleanMarker = L.marker(RICKSHAW_RECORDS['DSCC-09341'].coords, {
          icon: cleanIcon,
          zIndexOffset: 630,
        })
          .addTo(group)
          .bindTooltip('DSCC-09341 • ক্লিন রেকর্ড ✓', {
            permanent: true,
            direction: 'bottom',
            offset: [0, 10],
            className: 'tp-map-pill tp-map-pill-green',
          });
        cleanMarker.on('click', () => onInspectRef.current?.('DSCC-09341'));
      }
    }
  }, [mapFilter, sosActive, chk410Resolved, graceFilterEnabled]);

  const handleQuickLookupSubmit = (e) => {
    e.preventDefault();
    onInspectPlate?.(quickCode.trim() || 'K74-39M');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-4"
    >
      <style>{`
        /* Positron-minimal light basemap tuning: crisp streets, quiet labels that never compete with pins */
        .chaka-traffic-home-map .leaflet-tile-pane {
          filter: grayscale(75%) contrast(0.89) brightness(1.06) opacity(0.9);
        }
        .chaka-traffic-home-map .leaflet-control-attribution {
          background: rgba(255, 252, 245, 0.9) !important;
          color: #64748B !important;
          font-size: 9.5px !important;
          padding: 1px 6px !important;
          border-top-left-radius: 6px;
        }
        .tp-div-pin {
          background: transparent !important;
          border: 0 !important;
        }
        .tp-map-pill {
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
        .tp-map-pill::before { display: none !important; }
        .tp-map-pill-green { border-color: rgba(0, 158, 92, 0.45); color: #007A47; }
        .tp-map-pill-amber { border-color: rgba(217, 119, 6, 0.45); background: #FFFBEB; color: #92400E; }
        .tp-map-pill-red { border-color: rgba(220, 38, 38, 0.42); background: #FFF5F5; color: #991B1B; }
        .tp-map-pill-ink { background: #0F2137; color: #FFFFFF; border-color: #0F2137; }
        .tp-map-pill-sos { background: #DC2626; color: #FFFFFF; border-color: #FFFFFF; font-weight: 800; }

        .tp-aura-green, .tp-aura-red {
          position: absolute;
          inset: 3px;
          border-radius: 9999px;
          animation: tpPinPulse 2.1s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .tp-aura-green { background: rgba(0, 158, 92, 0.3); }
        .tp-aura-red { background: rgba(220, 38, 38, 0.34); }
        @keyframes tpPinPulse {
          0% { transform: scale(0.65); opacity: 0.85; }
          100% { transform: scale(1.85); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .tp-aura-green, .tp-aura-red { animation: none !important; opacity: 0.24; }
        }
      `}</style>

      {/* =================================================================== */}
      {/* 1. LIVE SOS ALERT STRIP OR RESOLVED SAFE STRIP (Zero Overlap)       */}
      {/* =================================================================== */}
      {sosActive ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-300 border-l-4 border-l-[#DC2626] bg-[#FFF5F5] px-4 py-3 shadow-[0_6px_22px_-12px_rgba(220,38,38,0.22)]">
          <div className="flex items-center gap-3">
            <span className="font-en grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#DC2626] text-[11px] font-extrabold text-white shadow-sm">
              SOS
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13.5px] font-bold text-[#DC2626]">
                  ● জরুরি ৯৯৯ অ্যালার্ট (<span className="font-en">SOS-999-204</span>)
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-bold text-[#991B1B] ring-1 ring-rose-200">
                  দূরত্ব: ৩৫০ মিটার (২ মিনিট)
                </span>
              </div>
              <p className="mt-0.5 text-[12px] font-medium text-[#0F2137]">
                সাতমসজিদ রোড, ধানমন্ডি • রিকশা:{' '}
                <strong className="font-en">DNCC-14820</strong> • যাত্রী:{' '}
                <strong>তানজিলা আক্তার</strong> (+৮৮০ ১৭১২-৮৪৯২০৬)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSosDispatch}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#DC2626] px-4 py-2 text-[12.5px] font-bold text-white shadow-sm transition hover:bg-[#B91C1C]"
          >
            <Siren className="h-3.5 w-3.5" />
            <span>জরুরি ডিসপ্যাচ দেখুন</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CBEAD9] border-l-4 border-l-[#009E5C] bg-[#F2FBF6] px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#009E5C] text-white">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[13.5px] font-bold text-[#00824B]">
                কোনো সক্রিয় SOS নেই • চেকপোস্ট এলাকা নিরাপদ
              </p>
              <p className="text-[11.5px] text-[#475569]">
                <span className="font-en font-semibold text-[#0F2137]">SOS-999-204</span> ক্লোজড (২ মিনিট ৪০ সেকেন্ড)
                {chk410Resolved && (
                  <>
                    {' '}
                    • <span className="font-en font-semibold text-[#00824B]">ECH-2026-9042</span> নিষ্পন্ন ✓
                  </>
                )}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#CBEAD9] bg-white px-3 py-1 text-[11px] font-bold text-[#00824B]">
            ডিএমপি কন্ট্রোল সিঙ্কড ✓
          </span>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. KPI SUMMARY CARDS CLEANLY ABOVE THE MAP (18/6/2 -> 19/7/1)       */}
      {/* =================================================================== */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className={`${CARD_CLS} px-4 py-3.5`}>
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#475569]">
            <span>আজকের যাচাই</span>
            <span className="rounded-lg bg-[#E6F7EE] p-1.5 text-[#009E5C]">
              <BadgeCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[24px] font-bold tracking-tight text-[#0F2137]">
              {toBn(verificationsCount)}টি
            </span>
            <span className="text-[11px] font-bold text-[#00824B]">
              {verificationsCount > 18 ? '+১ নতুন যাচাই ✓' : 'সকাল ০৮:০০ থেকে'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab?.('challan')}
          className={`${CARD_CLS} cursor-pointer px-4 py-3.5 text-left transition hover:border-[#F59E0B]/55`}
        >
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#475569]">
            <span>ই-চালান ইস্যু</span>
            <span className="rounded-lg bg-rose-50 p-1.5 text-[#DC2626]">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[24px] font-bold tracking-tight text-[#DC2626]">
              {toBn(challansCount)}টি
            </span>
            <span className="text-[11.5px] font-bold text-[#0F2137]">
              মোট {formatBdtBn(totalChallanAmount)}৳
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab?.('complaints')}
          className={`${CARD_CLS} cursor-pointer px-4 py-3.5 text-left transition hover:border-[#F59E0B]/55`}
        >
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#475569]">
            <span>সক্রিয় অভিযোগ</span>
            <span className="rounded-lg bg-amber-50 p-1.5 text-[#D97706]">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[24px] font-bold tracking-tight text-[#B45309]">
              {toBn(pendingComplaintsCount)}টি
            </span>
            <span className="text-[11px] font-bold text-[#475569]">
              {chk410Resolved ? '#CHK-410 সমাধান ✓' : '#CHK-410 তদন্তাধীন'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenSosDispatch}
          className={`${CARD_CLS} cursor-pointer px-4 py-3.5 text-left transition hover:border-[#F59E0B]/55`}
        >
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#475569]">
            <span>SOS রেসপন্স</span>
            <span
              className={`rounded-lg p-1.5 ${
                sosActive
                  ? 'bg-rose-50 text-[#DC2626]'
                  : 'bg-[#E6F7EE] text-[#009E5C]'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`text-[24px] font-bold tracking-tight ${
                sosResolvedCount > 0 ? 'text-[#00824B]' : 'text-[#0F2137]'
              }`}
            >
              {toBn(sosResolvedCount)}টি
            </span>
            <span
              className={`text-[11px] font-bold ${
                sosActive ? 'text-[#DC2626]' : 'text-[#00824B]'
              }`}
            >
              {sosActive ? '১টি লাইভ অ্যালার্ট' : '২ মি. ৪০ সে. রেসপন্স ✓'}
            </span>
          </div>
        </button>
      </div>

      {/* =================================================================== */}
      {/* 3. MAIN WORKSPACE: ASSIGNED ZONE LIVE MAP + CHECKPOINT GRACE RAIL   */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Assigned Zone Live Map (~68%) */}
        <section className={`${CARD_CLS} flex flex-col lg:col-span-8`}>
          {/* Map Header & Layer Chips */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DEC8] px-4 py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {MAP_FILTERS.map((f) => {
                const active = mapFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMapFilter(f.id)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[12px] transition ${
                      active
                        ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                        : 'border border-[#E8DEC8] bg-[#FBF7EE] font-semibold text-[#475569] hover:text-[#0F2137]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-3 py-1 text-[11px] font-bold text-[#007A47]">
              <MapPin className="h-3.5 w-3.5 text-[#009E5C]" />
              <span>গ্রেস মার্জিন: ৫ মিনিট / ২০০ মিটার</span>
            </span>
          </div>

          {/* Map Canvas */}
          <div className="chaka-traffic-home-map relative z-0 isolate h-[440px] w-full overflow-hidden bg-[#F4F2EC] sm:h-[490px]">
            <div
              ref={mapHostRef}
              className="absolute inset-0 z-0 h-full w-full"
              role="region"
              aria-label="নির্ধারিত ডিউটি জোন লাইভ ম্যাপ"
            />
          </div>

          {/* Clean Legend Strip Below Map */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E8DEC8] bg-[#FBF7EE]/70 px-4 py-2.5 text-[11.5px] font-semibold text-[#475569]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#009E5C]" />
                <span>ZONE-A (সবুজ জোন)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                <span>ইউ-টার্ন গ্রেস (৫ মি. / ২০০মি)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
                <span>ZONE-B (লাল জোন)</span>
              </span>
            </div>
            <span className="text-[11px] text-[#64748B]">
              যেকোনো পিনে ক্লিক করে চালকের রেকর্ড যাচাই করুন
            </span>
          </div>
        </section>

        {/* Right: Checkpoint Quick Lookup & Live GPS Grace Monitor (~32%) */}
        <aside className="flex flex-col gap-3.5 lg:col-span-4">
          {/* Primary Checkpoint QR & Bold Code Action Card */}
          <div className={`${CARD_CLS} p-4`}>
            <FolkCornerAccent className="absolute -right-2 -top-2 opacity-25" />

            <div className="flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] text-[#991B1B]">
                <QrCode className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-[16px] font-bold text-[#0F2137]">
                  চেকপোস্ট QR ও প্লেট যাচাই
                </h2>
                <p className="mt-0.5 text-[11.5px] text-[#475569]">
                  জোন পারমিট, অভিযোগ ও লাইসেন্স তাৎক্ষণিক চেক
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenQrScanner}
              className="mt-3.5 flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-4 text-[13.5px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
            >
              <QrCode className="h-4 w-4" />
              <span>স্ক্যানার ক্যামেরা খুলুন</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <form onSubmit={handleQuickLookupSubmit} className="mt-3">
              <div className="flex h-[42px] items-center gap-2 rounded-full border border-[#E2D9C5] bg-white pl-3.5 pr-1.5 focus-within:border-[#009E5C]">
                <Search className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                <input
                  type="text"
                  value={quickCode}
                  onChange={(e) => setQuickCode(e.target.value)}
                  placeholder="কোড বা প্লেট (যেমন: K74-39M)"
                  className="w-full bg-transparent text-[12.5px] font-semibold text-[#0F2137] outline-none placeholder:text-[#94A3B8]"
                />
                <button
                  type="submit"
                  className="shrink-0 cursor-pointer rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/[0.16] px-3.5 py-1.5 text-[11.5px] font-bold text-[#991B1B] transition hover:bg-[#F59E0B]/25"
                >
                  যাচাই
                </button>
              </div>
            </form>

            {/* Quick 1-Tap Plate Chips */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-[#64748B]">দ্রুত চেক:</span>
              <button
                type="button"
                onClick={() => onInspectPlate?.('K74-39M')}
                className="font-en cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-bold text-[#DC2626] hover:bg-rose-100"
              >
                K74-39M (#CHK-410)
              </button>
              <button
                type="button"
                onClick={() => onInspectPlate?.('DSCC-09341')}
                className="font-en cursor-pointer rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-2.5 py-0.5 font-bold text-[#00824B] hover:bg-[#E6F7EE]"
              >
                DSCC-09341 (ক্লিন)
              </button>
            </div>
          </div>

          {/* Live Zone Permit & GPS Grace Monitor (Screen 17 Integrated) */}
          <div className={`${CARD_CLS} flex-1 space-y-3 p-4`}>
            <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-2.5">
              <div>
                <h3 className="text-[14.5px] font-bold text-[#0F2137]">
                  চেকপোস্ট এলাকার লাইভ জোন স্ট্যাটাস
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  ইউ-টার্ন বা গলির জন্য ৫ মিনিট / ২০০মি নমনীয়তা
                </p>
              </div>
              <span className="rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                অটো-GPS
              </span>
            </div>

            {/* 1. Zone Violation Beyond Grace (`DNCC-08719`) */}
            <div className="rounded-xl border border-rose-200 border-l-4 border-l-[#DC2626] bg-[#FFF5F5] p-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onInspectPlate?.('DNCC-08719')}
                  className="cursor-pointer text-left text-[13px] font-bold text-[#0F2137] hover:underline"
                >
                  জাহাঙ্গীর আলম (<span className="font-en">DNCC-08719</span>)
                </button>
                <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold text-white">
                  জরিমানা যোগ্য
                </span>
              </div>
              <p className="mt-1 text-[11.5px] font-semibold text-[#991B1B]">
                লাল জোন (ZONE-B) পারমিট • ৭ মি ২৪ সে বাইরে (গ্রেস অতিক্রান্ত)
              </p>
              <button
                type="button"
                onClick={() =>
                  onStartChallanForPlate?.('DNCC-08719', 'zone_breach')
                }
                className="mt-2.5 flex h-[34px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#DC2626] text-[12px] font-bold text-white transition hover:bg-[#B91C1C]"
              >
                <span>জোন লঙ্ঘন ই-চালান কাটুন (৩০০৳)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 2. Inside 5-Min Grace Margin (`DNCC-11204`) */}
            <div className="rounded-xl border border-[#CBEAD9] border-l-4 border-l-[#009E5C] bg-[#F2FBF6] p-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onInspectPlate?.('DNCC-11204')}
                  className="cursor-pointer text-left text-[13px] font-bold text-[#0F2137] hover:underline"
                >
                  সোহেল রানা (<span className="font-en">DNCC-11204</span>)
                </button>
                <span className="rounded-full border border-[#CBEAD9] bg-white px-2 py-0.5 text-[10px] font-bold text-[#00824B]">
                  গ্রেস মার্জিনে ✓
                </span>
              </div>
              <p className="mt-1 text-[11.5px] font-medium text-[#007A47]">
                ইউ-টার্নের জন্য ১ মি ৪০ সে বাইরে (বাকি ৩ মি ২০ সে) • জরিমানা নয়
              </p>
            </div>

            {/* 3. Renewal Reminder Shortcut */}
            <button
              type="button"
              onClick={() => onNavigateTab?.('challan')}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#F3D299] bg-[#FFFBEB] px-3 py-2.5 text-left transition hover:bg-amber-50"
            >
              <div className="flex items-center gap-2.5">
                <CalendarClock className="h-4 w-4 shrink-0 text-[#D97706]" />
                <div>
                  <p className="text-[12px] font-bold text-[#0F2137]">
                    পারমিট নবায়ন রিমাইন্ডার (২টি আসন্ন)
                  </p>
                  <p className="text-[10.5px] text-[#92400E]">
                    রফিকুল ইসলাম (DSCC-09341) • আর ৫ দিন বাকি
                  </p>
                </div>
              </div>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#92400E]" />
            </button>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
