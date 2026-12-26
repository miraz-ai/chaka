import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  Plus,
  Siren,
  Shield,
  Star,
  Check,
  Send,
  Receipt,
  Phone,
  Eye,
  Lock,
  ChevronDown,
  ChevronUp,
  Radio,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { FolkCornerAccent, LivePulse } from "../landing/primitives";
import GovernanceReadOnlyBadge from "./GovernanceReadOnlyBadge";
import { isZoneInRoleScope, toBn } from "./adminRbacData";

const EASE = [0.22, 1, 0.36, 1];

function formatSlaClock(secondsLeft) {
  const sec = Math.max(0, Number(secondsLeft ?? 30));
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

const CARD_CLS =
  "relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]";

const FILTER_CHIPS = [
  { id: "all", label: "সব" },
  { id: "rickshaw", label: "রিকশা" },
  { id: "trip", label: "যাত্রী ট্রিপ" },
  { id: "multizone", label: "মাল্টি-জোন" },
  { id: "officer", label: "ডিউটি অফিসার" },
  { id: "breach", label: "জোন অ্যালার্ট" },
];

const ZONE_POLYGONS = [
  {
    id: "DNCC-ZA",
    label: "DNCC Zone-A",
    sub: "মোহাম্মদপুর–আদাবর",
    labelPos: [23.7675, 90.3618],
    stroke: "#D97706",
    fill: "#F59E0B",
    coords: [
      [23.7582, 90.3515],
      [23.7765, 90.3522],
      [23.7790, 90.3665],
      [23.7685, 90.3735],
      [23.7580, 90.3730],
      [23.7568, 90.3610],
    ],
  },
  {
    id: "DNCC-ZB",
    label: "DNCC Zone-B",
    sub: "মিরপুর ১০–১১",
    labelPos: [23.8068, 90.3705],
    stroke: "#0D9488",
    fill: "#14B8A6",
    coords: [
      [23.7935, 90.3620],
      [23.8185, 90.3615],
      [23.8200, 90.3785],
      [23.7960, 90.3810],
      [23.7915, 90.3710],
    ],
  },
  {
    id: "DSCC-ZA",
    label: "DSCC Zone-A",
    sub: "ধানমন্ডি–কলাবাগান",
    labelPos: [23.7475, 90.3735],
    stroke: "#059669",
    fill: "#10B981",
    coords: [
      [23.7558, 90.3620],
      [23.7566, 90.3795],
      [23.7435, 90.3865],
      [23.7380, 90.3735],
      [23.7440, 90.3605],
    ],
  },
];

const CORP_BORDER_COORDS = [
  [23.7568, 90.3490],
  [23.7574, 90.3620],
  [23.7576, 90.3732],
  [23.7570, 90.3890],
];

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function createPinDivIcon(pin) {
  if (pin.pinType === "rickshaw") {
    return L.divIcon({
      className: "chaka-admin-pin-wrap",
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -12],
      html: `<div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:1px;border-radius:9999px;background:rgba(5,150,105,0.22);"></span>
        <span style="width:14px;height:14px;border-radius:9999px;background:#059669;border:2.5px solid #FFFCF5;box-shadow:0 2px 6px rgba(5,150,105,0.45);"></span>
      </div>`,
    });
  }
  if (pin.pinType === "trip") {
    return L.divIcon({
      className: "chaka-admin-pin-wrap",
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -13],
      html: `<div style="position:relative;width:26px;height:26px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:1px;border-radius:9999px;background:rgba(2,132,199,0.24);"></span>
        <span style="width:15px;height:15px;border-radius:9999px;background:#0284C7;border:2.5px solid #FFFCF5;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(2,132,199,0.45);">
          <span style="width:4.5px;height:4.5px;border-radius:9999px;background:#FFFCF5;"></span>
        </span>
      </div>`,
    });
  }
  if (pin.pinType === "multizone") {
    return L.divIcon({
      className: "chaka-admin-pin-wrap",
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
      html: `<div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(245,158,11,0.24);"></span>
        <span style="width:20px;height:20px;border-radius:9999px;background:#FFFCF5;border:2.5px solid #D97706;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(217,119,6,0.4);">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="#F59E0B" aria-hidden="true">
            <path d="M6 .8L7.5 4.4L11.3 4.8L8.4 7.3L9.3 11L6 9L2.7 11L3.6 7.3L.7 4.8L4.5 4.4Z"/>
          </svg>
        </span>
      </div>`,
    });
  }
  if (pin.pinType === "officer") {
    return L.divIcon({
      className: "chaka-admin-pin-wrap",
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
      html: `<div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:1px;border-radius:9999px;background:rgba(15,23,42,0.16);"></span>
        <svg width="21" height="23" viewBox="0 0 22 24" fill="none" aria-hidden="true" style="filter:drop-shadow(0 2px 5px rgba(15,23,42,0.35));">
          <path d="M11 1.5L19.5 5V12.5C19.5 17.4 15.8 20.8 11 22.5C6.2 20.8 2.5 17.4 2.5 12.5V5L11 1.5Z" fill="#0F172A" stroke="#FFFCF5" stroke-width="2"/>
          <circle cx="11" cy="11" r="2.8" fill="#F59E0B"/>
        </svg>
      </div>`,
    });
  }
  // Pulsing signal-red zone-break / SOS alert pin
  return L.divIcon({
    className: "chaka-admin-pin-wrap",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
    html: `<div style="position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
      <span class="chaka-breach-ring"></span>
      <span style="position:relative;width:20px;height:20px;border-radius:9999px;background:#DC2626;border:2.5px solid #FFFCF5;color:#FFFFFF;font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(220,38,38,0.5);">!</span>
    </div>`,
  });
}

function buildPopupHtml(pin) {
  const pillBg =
    pin.pinType === "breach"
      ? "#FFE4E6;color:#9F1239"
      : pin.pinType === "multizone"
        ? "#FEF3C7;color:#92400E"
        : pin.pinType === "trip"
          ? "#E0F2FE;color:#075985"
          : "#ECFDF5;color:#065F46";
  return `<div style="min-width:215px;font-family:'Hind Siliguri',sans-serif;line-height:1.35;">
    <div style="display:inline-block;padding:2px 8px;border-radius:9999px;background:${pillBg};font-size:10px;font-weight:700;">
      ${escapeHtml(pin.zoneCode)} • ${escapeHtml(pin.badge)}
    </div>
    <div style="margin-top:5px;font-size:14px;font-weight:800;color:#0F172A;">
      ${escapeHtml(pin.title)}
    </div>
    <div style="margin-top:2px;font-size:12px;font-weight:600;color:#0F172A;">
      ${escapeHtml(pin.subtitle)}
    </div>
    <div style="margin-top:3px;font-size:11.5px;color:#475569;">
      ${escapeHtml(pin.location)}
    </div>
    <div style="margin-top:6px;padding:4px 8px;border-radius:8px;background:#FBF7EE;border:1px solid #EFE6D2;font-size:11px;font-weight:700;color:#059669;">
      ${escapeHtml(pin.meta)}
    </div>
  </div>`;
}

/** Compact RBAC-aware button for Zone-Break Alert Cards */
function ZoneBreakActionBtn({
  allowed,
  done,
  doneLabel,
  label,
  icon: Icon,
  tone = "amber",
  lockedReason,
  onClick,
}) {
  if (!allowed) {
    return (
      <button
        type="button"
        disabled
        title={lockedReason}
        className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-1 rounded-lg border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-1.5 text-[11px] font-semibold text-[#475569]/65"
      >
        <Lock aria-hidden="true" className="h-3 w-3 shrink-0 text-[#F59E0B]" />
        <span className="whitespace-nowrap">{label}</span>
      </button>
    );
  }

  if (done) {
    return (
      <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#059669]/10 px-2.5 py-1.5 text-[11px] font-bold text-[#059669]">
        <Check
          aria-hidden="true"
          className="h-3 w-3 shrink-0"
          strokeWidth={2.8}
        />
        <span className="whitespace-nowrap">{doneLabel}</span>
      </span>
    );
  }

  const toneStyle =
    tone === "red"
      ? "border border-rose-200 bg-rose-50/90 text-[#DC2626] hover:bg-rose-100/80"
      : tone === "emerald"
        ? "border border-emerald-200 bg-emerald-50/90 text-[#059669] hover:bg-emerald-100/80"
        : "border border-[#E8DEC8] bg-[#FBF7EE] text-[#0F172A] hover:border-[#D97706]/50 hover:bg-[#F59E0B]/15";

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition-colors ${toneStyle}`}
    >
      <Icon aria-hidden="true" className="h-3 w-3 shrink-0" />
      <span className="whitespace-nowrap">{label}</span>
    </motion.button>
  );
}

export default function LiveMapTab({
  role,
  zones,
  mapPins,
  goldPullers,
  officers,
  alerts,
  scopedAlerts,
  hotspots,
  onClaimAlert,
  onDispatchSosAlert,
  onCallSosAlert,
  onToggleWatchSosAlert,
  onWarnSmsAlert,
  onIssueChallanAlert,
  onSimulateAlert,
}) {
  const [pinFilter, setPinFilter] = useState("all");
  const [showHotspots, setShowHotspots] = useState(true);
  const [railOpenMobile, setRailOpenMobile] = useState(true);

  const mapHostRef = useRef(null);
  const mapRef = useRef(null);
  const zoneLayerRef = useRef(null);
  const hotspotLayerRef = useRef(null);
  const markerLayerRef = useRef(null);
  const markersByIdRef = useRef({});
  const roleRef = useRef(role.id);

  const p = role.permissions;

  const zoneMap = useMemo(() => {
    const m = {};
    zones.forEach((z) => {
      m[z.id] = z;
    });
    return m;
  }, [zones]);

  // Build unified RBAC-scoped pins across all 5 pin types
  const allScopedPins = useMemo(() => {
    const list = [];

    // 1 & 2: Regular rickshaws + Active Passenger Safe Ride trips
    mapPins.forEach((pin) => {
      const z = zoneMap[pin.zoneId];
      if (!isZoneInRoleScope(z, role)) return;
      list.push({
        id: pin.id,
        pinType: pin.type, // 'rickshaw' | 'trip'
        title: pin.plate,
        badge: pin.plateColor,
        subtitle: `${pin.puller} • ${pin.garage}`,
        location: pin.location,
        meta: `${pin.statusText} • ট্রাস্ট ${toBn(pin.trustScore)}/১০০`,
        zoneCode: z?.code || pin.zoneId,
        lat: pin.lat,
        lng: pin.lng,
      });
    });

    // 3: Gold Multi-Zone Pass pullers (approved)
    goldPullers
      .filter((gp) => gp.status === "approved")
      .forEach((gp) => {
        const z = zoneMap[gp.zoneId];
        if (!isZoneInRoleScope(z, role)) return;
        list.push({
          id: `gp-pin-${gp.id}`,
          pinType: "multizone",
          title: `${gp.plate} • গোল্ড পাস`,
          badge: "মাল্টি-জোন অনুমোদিত",
          subtitle: `${gp.puller} • ${gp.garage}`,
          location: gp.location,
          meta: `ট্রাস্ট স্কোর ${toBn(gp.trustScore)}/১০০ • DNCC + DSCC চলাচল বৈধ`,
          zoneCode: z?.code || gp.zoneId,
          lat: gp.lat,
          lng: gp.lng,
        });
      });

    // 4: On-road Duty Officers (morning/active road officers)
    officers
      .filter((off) => off.onRoad)
      .forEach((off) => {
        const z = zoneMap[off.zoneId];
        if (!isZoneInRoleScope(z, role)) return;
        list.push({
          id: `off-pin-${off.id}`,
          pinType: "officer",
          title: `${off.name} (${off.rank})`,
          badge: off.callSign,
          subtitle: `${off.shift} • ${off.phone}`,
          location: off.post,
          meta: `দায়িত্বপ্রাপ্ত জোন: ${z?.code || off.zoneId} (${z?.name || ""})`,
          zoneCode: z?.code || off.zoneId,
          lat: off.lat,
          lng: off.lng,
        });
      });

    // 5: Unauthorized Zone-Break & 999 SOS Pins (synced with scopedAlerts)
    scopedAlerts.forEach((alt) => {
      const z = zoneMap[alt.zoneId];
      list.push({
        id: `alt-pin-${alt.id}`,
        alertId: alt.id,
        pinType: "breach",
        isSos: alt.kind === "sos",
        crossCorp: alt.crossCorp,
        title:
          alt.kind === "sos"
            ? `৯৯৯ SOS • ${alt.plate}`
            : `${alt.plate} • গ্রেস টাইম শেষ`,
        badge: alt.crossCorp ? "ক্রস-কর্পোরেশন ব্রেক" : alt.plateColor,
        subtitle: `${alt.puller} • ${alt.garage}`,
        location: alt.location,
        meta: `${alt.overGraceText} • ${alt.historyTag}`,
        zoneCode: z?.code || alt.zoneId,
        lat: alt.lat,
        lng: alt.lng,
      });
    });

    return list;
  }, [mapPins, goldPullers, officers, scopedAlerts, zoneMap, role]);

  const visiblePins = useMemo(() => {
    if (pinFilter === "all") return allScopedPins;
    return allScopedPins.filter((pin) => pin.pinType === pinFilter);
  }, [allScopedPins, pinFilter]);

  const counts = useMemo(
    () => ({
      rickshaw: allScopedPins.filter((x) => x.pinType === "rickshaw").length,
      trip: allScopedPins.filter((x) => x.pinType === "trip").length,
      multizone: allScopedPins.filter((x) => x.pinType === "multizone").length,
      officer: allScopedPins.filter((x) => x.pinType === "officer").length,
      breach: allScopedPins.filter((x) => x.pinType === "breach").length,
    }),
    [allScopedPins],
  );

  // Initialize free OpenStreetMap Leaflet instance once
  useEffect(() => {
    const el = mapHostRef.current;
    if (!el || mapRef.current) return undefined;

    const map = L.map(el, {
      center: [23.765, 90.368],
      zoom: 13,
      zoomControl: false,
      scrollWheelZoom: true,
      minZoom: 12,
      maxZoom: 18,
    });

    L.control.zoom({ position: "topright" }).addTo(map);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    zoneLayerRef.current = L.layerGroup().addTo(map);
    hotspotLayerRef.current = L.layerGroup().addTo(map);
    markerLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      zoneLayerRef.current = null;
      hotspotLayerRef.current = null;
      markerLayerRef.current = null;
      markersByIdRef.current = {};
    };
  }, []);

  // Draw real Dhaka Zone polygons + DNCC↔DSCC border & adjust viewport on RBAC change
  useEffect(() => {
    const map = mapRef.current;
    const layer = zoneLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    ZONE_POLYGONS.forEach((poly) => {
      const zObj = zoneMap[poly.id];
      const inScope = isZoneInRoleScope(zObj, role);

      L.polygon(poly.coords, {
        color: poly.stroke,
        weight: inScope ? 2.5 : 1.5,
        opacity: inScope ? 0.9 : 0.35,
        fillColor: poly.fill,
        fillOpacity: inScope ? 0.13 : 0.04,
        dashArray: "8 6",
        interactive: false,
      }).addTo(layer);

      L.tooltip({
        permanent: true,
        direction: "center",
        className: "chaka-admin-zone-tip",
        opacity: inScope ? 0.96 : 0.45,
        interactive: false,
      })
        .setLatLng(poly.labelPos)
        .setContent(
          `<div style="font-size:10px;font-weight:800;color:${poly.stroke};font-family:'Plus Jakarta Sans',sans-serif;">${poly.label}</div><div style="font-size:10px;font-weight:700;color:#0F172A;">${poly.sub}</div>`,
        )
        .addTo(layer);
    });

    // Dashed red DNCC ↔ DSCC inter-corporation border line
    L.polyline(CORP_BORDER_COORDS, {
      color: "#DC2626",
      weight: 2.5,
      opacity: 0.78,
      dashArray: "8 6",
      interactive: false,
    }).addTo(layer);

    L.tooltip({
      permanent: true,
      direction: "center",
      className: "chaka-admin-zone-tip",
      opacity: 0.96,
      interactive: false,
    })
      .setLatLng([23.7574, 90.3825])
      .setContent(
        `<span style="color:#BE123C;font-size:9.5px;font-weight:700;">DNCC ↔ DSCC সীমানা রেখা</span>`,
      )
      .addTo(layer);

    if (roleRef.current !== role.id) {
      roleRef.current = role.id;
      if (role.id === "dncc_admin") {
        map.flyTo([23.784, 90.366], 13, { duration: 0.7 });
      } else if (role.id === "dscc_admin") {
        map.flyTo([23.749, 90.373], 14, { duration: 0.7 });
      } else {
        map.flyTo([23.765, 90.368], 13, { duration: 0.7 });
      }
    }
  }, [role, zoneMap]);

  // Toggleable hotspot heatmap circles (L.circle)
  useEffect(() => {
    const layer = hotspotLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showHotspots) return;

    hotspots.forEach((hs) => {
      if (typeof hs.lat !== "number" || typeof hs.lng !== "number") return;
      const outer = L.circle([hs.lat, hs.lng], {
        radius: hs.radiusM || 360,
        color: "#F59E0B",
        weight: 1.4,
        opacity: 0.55,
        fillColor: "#F59E0B",
        fillOpacity: 0.16,
      }).addTo(layer);
      outer.bindTooltip(
        `<div style="font-family:'Hind Siliguri',sans-serif;font-size:11px;font-weight:700;color:#0F172A;">${escapeHtml(hs.name)}<div style="font-size:10px;color:#B45309;">${escapeHtml(hs.intensity)}</div></div>`,
        { direction: "top" },
      );

      L.circle([hs.lat, hs.lng], {
        radius: (hs.radiusM || 360) * 0.48,
        color: "#DC2626",
        weight: 1,
        opacity: 0.45,
        fillColor: "#DC2626",
        fillOpacity: 0.22,
        interactive: false,
      }).addTo(layer);
    });
  }, [showHotspots, hotspots]);

  // Sync filtered GPS markers & warm-cream popups
  useEffect(() => {
    const layer = markerLayerRef.current;
    if (!layer) return;

    layer.clearLayers();
    const nextMap = {};

    visiblePins.forEach((pin) => {
      if (typeof pin.lat !== "number" || typeof pin.lng !== "number") return;
      const marker = L.marker([pin.lat, pin.lng], {
        icon: createPinDivIcon(pin),
        zIndexOffset: pin.pinType === "breach" ? 1000 : pin.pinType === "officer" ? 500 : 100,
      }).addTo(layer);

      marker.bindPopup(buildPopupHtml(pin), {
        className: "chaka-admin-popup",
        maxWidth: 270,
      });

      nextMap[pin.id] = marker;
    });

    markersByIdRef.current = nextMap;
  }, [visiblePins]);

  const focusAlertOnMap = useCallback((alt) => {
    const map = mapRef.current;
    if (!map || typeof alt.lat !== "number" || typeof alt.lng !== "number") return;
    const marker = markersByIdRef.current[`alt-pin-${alt.id}`];
    map.flyTo([alt.lat, alt.lng], 15, { duration: 0.65 });
    if (marker) {
      setTimeout(() => marker.openPopup(), 260);
    }
  }, []);

  return (
    <div className="space-y-3.5">
      <style>{`
        .chaka-admin-osm .leaflet-tile-pane {
          filter: sepia(0.15) saturate(0.85) contrast(0.96) brightness(1.02);
        }
        .chaka-admin-osm .leaflet-control-attribution {
          background: rgba(255, 252, 245, 0.88);
          color: #475569;
          font-size: 10px;
          border-top-left-radius: 8px;
        }
        .chaka-admin-osm .leaflet-control-zoom a {
          background: #FFFCF5;
          color: #0F172A;
          border-color: #E8DEC8;
        }
        .chaka-admin-osm .leaflet-control-zoom a:hover {
          background: #FEF3C7;
          color: #92400E;
        }
        .chaka-admin-popup .leaflet-popup-content-wrapper {
          background: #FFFCF5;
          color: #0F172A;
          border: 1px solid #E8DEC8;
          border-radius: 16px;
          box-shadow: 0 14px 34px -12px rgba(15, 23, 42, 0.25);
          font-family: 'Hind Siliguri', sans-serif;
          padding: 2px;
        }
        .chaka-admin-popup .leaflet-popup-tip {
          background: #FFFCF5;
          border: 1px solid #E8DEC8;
        }
        .chaka-admin-zone-tip {
          background: rgba(255, 252, 245, 0.93);
          border: 1px solid #E8DEC8;
          border-radius: 10px;
          padding: 3px 8px;
          box-shadow: 0 2px 8px rgba(120, 85, 20, 0.12);
          font-family: 'Hind Siliguri', sans-serif;
          text-align: center;
          line-height: 1.2;
        }
        .chaka-admin-zone-tip::before {
          display: none;
        }
        .chaka-admin-pin-wrap {
          background: transparent !important;
          border: 0 !important;
        }
        .chaka-breach-ring {
          position: absolute;
          inset: 2px;
          border-radius: 9999px;
          background: rgba(220, 38, 38, 0.45);
          animation: chakaBreachPulse 1.6s ease-out infinite;
        }
        @keyframes chakaBreachPulse {
          0% { transform: scale(0.75); opacity: 0.78; }
          100% { transform: scale(1.95); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .chaka-breach-ring { animation: none; opacity: 0.35; }
        }
      `}</style>
      {/* Top Filter Bar + Scoped Live KPI Pills */}
      <div
        className={`${CARD_CLS} flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5`}
      >
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="toolbar"
          aria-label="ম্যাপ ফিল্টার"
        >
          {FILTER_CHIPS.map((chip) => {
            const active = pinFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setPinFilter(chip.id)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-bold transition ${
                  active
                    ? "bg-[#059669] text-white shadow-2xs"
                    : "bg-[#FBF7EE] text-[#475569] ring-1 ring-[#E8DEC8] hover:bg-[#F59E0B]/15 hover:text-[#0F172A]"
                }`}
              >
                {chip.label}
              </button>
            );
          })}

          {/* Independent Hotspot Heatmap Toggle Chip */}
          <button
            type="button"
            aria-pressed={showHotspots}
            onClick={() => setShowHotspots((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-bold transition ${
              showHotspots
                ? "bg-[#F59E0B]/22 text-amber-950 ring-1 ring-[#F59E0B]/55"
                : "bg-[#FBF7EE] text-[#475569] ring-1 ring-[#E8DEC8] hover:bg-[#F59E0B]/15"
            }`}
          >
            <Flame className="h-3.5 w-3.5 text-[#D97706]" />
            <span>হটস্পট {showHotspots ? "চালু" : "বন্ধ"}</span>
          </button>
        </div>

        {/* Scoped Live KPI Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-bold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[#059669] ring-1 ring-emerald-200/80">
            <span className="h-2 w-2 rounded-full bg-[#059669]" />
            রিকশা: {toBn(counts.rickshaw)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-sky-800 ring-1 ring-sky-200/80">
            <span className="h-2 w-2 rounded-full bg-sky-600" />
            সেফ রাইড: {toBn(counts.trip)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-amber-900 ring-1 ring-amber-300/80">
            <Star className="h-3 w-3 fill-[#F59E0B] text-[#D97706]" />
            গোল্ড পাস: {toBn(counts.multizone)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[#DC2626] ring-1 ring-rose-200">
            <LivePulse color="#DC2626" size={5.5} />
            ব্রেক/SOS: {toBn(counts.breach)}
          </span>
        </div>
      </div>

      {/* Main Map-First Split Workspace (~69% Map / ~31% Broadcast Alert Rail) */}
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_416px]">
        {/* LEFT — Real Interactive Leaflet OpenStreetMap Dhaka Zone Map */}
        <div className={`${CARD_CLS} p-2`}>
          <div className="chaka-admin-osm relative isolate z-0 aspect-[16/10.2] min-h-[420px] w-full overflow-hidden rounded-xl border border-[#E5DAC1] bg-[#F3EEE0]">
            <div
              ref={mapHostRef}
              className="absolute inset-0 z-0 h-full w-full"
              role="region"
              aria-label="ঢাকা সিটি কর্পোরেশন লাইভ ওপেনস্ট্রিটম্যাপ জোন টেলিমেট্রি"
            />

            {/* Bottom-Left Compact Map Legend */}
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-[400] flex flex-wrap items-center gap-2 rounded-xl border border-[#E8DEC8] bg-[#FFFCF5]/94 px-3 py-1.5 text-[11px] font-semibold text-[#0F172A] shadow-xs backdrop-blur-xs">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" /> রিকশা
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-600" /> যাত্রী
                ট্রিপ
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-[#D97706] bg-[#FFFCF5]" />{" "}
                গোল্ড পাস
              </span>
              <span className="inline-flex items-center gap-1">
                <Shield className="h-3 w-3 fill-[#0F172A] text-[#0F172A]" />{" "}
                অফিসার
              </span>
              <span className="inline-flex items-center gap-1 text-[#DC2626]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" /> ব্রেক
                / SOS
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT — High-Craft Live Broadcast Rail (Strict SOS vs Zone-Break Hierarchy) */}
        <aside className={`${CARD_CLS} flex flex-col`}>
          <FolkCornerAccent className="absolute -right-2 -top-2 opacity-25" />

          {/* Rail Header + Demo Alert Simulator + Mobile Collapse Toggle */}
          <div className="border-b border-[#EFE6D2] px-4 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-rose-50 text-[#DC2626] ring-1 ring-rose-200/80">
                  <Radio aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[14.5px] font-bold tracking-tight text-[#0F172A]">
                      লাইভ বর্ডার ও SOS অ্যালার্ট
                    </h2>
                    <span
                      role="status"
                      aria-atomic="true"
                      className="inline-flex items-center justify-center rounded-full bg-[#DC2626] px-2 py-0.5 text-[10.5px] font-bold leading-none text-white"
                    >
                      {toBn(scopedAlerts.length)}
                      <span className="sr-only">টি সক্রিয় অ্যালার্ট</span>
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#475569]">
                    ৯৯৯ জীবন-নিরাপত্তা ও ৫-মি. গ্রেস বর্ডার ফিড
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-expanded={railOpenMobile}
                onClick={() => setRailOpenMobile((v) => !v)}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] text-[#0F172A] lg:hidden"
                aria-label="অ্যালার্ট তালিকা সংকুচিত বা প্রসারিত করুন"
              >
                {railOpenMobile ? (
                  <ChevronUp aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <ChevronDown aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>

            {role.id === "super_admin" ? (
              <div className="mt-2.5 flex justify-center">
                <GovernanceReadOnlyBadge className="w-full py-1.5" />
              </div>
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={onSimulateAlert}
                className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1.5 text-[11.5px] font-bold text-amber-950 transition-colors hover:border-[#D97706]/45 hover:bg-[#F59E0B]/15"
              >
                <Plus aria-hidden="true" className="h-3.5 w-3.5 text-[#D97706]" />
                <span>নতুন অ্যালার্ট সিমুলেট করুন</span>
              </motion.button>
            )}
          </div>

          {/* Scrollable Operational Feed — Zero Nested Boxes, Max 1–2 Tags */}
          <div
            className={`${
              railOpenMobile ? "block" : "hidden lg:block"
            } max-h-[552px] space-y-2.5 overflow-y-auto p-3`}
          >
            <AnimatePresence initial={false}>
              {scopedAlerts.map((alt) => {
                const isSos = alt.kind === "sos";

                if (isSos) {
                  const isDispatched = Boolean(
                    alt.dispatchedBy || alt.claimedBy,
                  );
                  const isWatching = Boolean(alt.watchingBy);
                  const isSlaKept = Boolean(
                    alt.slaKept ||
                      ((isDispatched || isWatching || alt.resolved) &&
                        !alt.slaEscalated),
                  );
                  const isEscalated = Boolean(alt.slaEscalated && !isSlaKept);
                  const handlerName =
                    alt.dispatchedBy || alt.claimedBy || alt.watchingBy;
                  const handlerTime =
                    alt.dispatchedAt || alt.claimedAt || alt.watchingAt;

                  return (
                    <motion.article
                      layout
                      key={alt.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: EASE }}
                      onClick={() => focusAlertOnMap(alt)}
                      className={`cursor-pointer rounded-xl p-3.5 transition-shadow ${
                        isEscalated
                          ? "border-2 border-red-600 bg-[#FFF1F2] shadow-[0_10px_26px_-12px_rgba(220,38,38,0.38)]"
                          : "border border-[#F5D0D0] border-l-4 border-l-[#DC2626] bg-[#FFF5F5] hover:shadow-[0_8px_22px_-12px_rgba(220,38,38,0.28)]"
                      }`}
                    >
                      {/* Single Emergency Tag + Timestamp */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[10.5px] font-bold text-white">
                          <Siren aria-hidden="true" className="h-3 w-3" />
                          <span>৯৯৯ জরুরি SOS</span>
                        </span>
                        <span className="whitespace-nowrap text-[11px] font-semibold text-[#991B1B]">
                          {alt.timeAgo || "৪৫ সে. আগে"}
                        </span>
                      </div>

                      {/* Live SLA Countdown / Kept / Auto-Escalated Status Strip */}
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                        {isSlaKept ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#009E5C] ring-1 ring-emerald-300">
                            <Check
                              aria-hidden="true"
                              className="h-3 w-3"
                              strokeWidth={2.8}
                            />
                            <span>SLA রক্ষিত • রেসপন্স সম্পন্ন</span>
                          </span>
                        ) : isEscalated ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs">
                            <AlertTriangle
                              aria-hidden="true"
                              className="h-3 w-3"
                            />
                            <span>এস্কেলেটেড • ৯৯৯ ফরওয়ার্ডেড (মিসড SLA)</span>
                          </span>
                        ) : (
                          <>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-[#B91C1C] ring-1 ring-rose-300">
                              <Clock aria-hidden="true" className="h-3 w-3" />
                              <span>SLA রেসপন্স:</span>
                              <span className="font-en font-extrabold tabular-nums">
                                {formatSlaClock(alt.slaSecondsLeft)}
                              </span>
                            </span>
                            <span className="text-[10.5px] font-medium text-[#64748B]">
                              প্রোডাকশন SLA: ২ মি.
                            </span>
                          </>
                        )}
                      </div>

                      {/* Exact Live Location & Passenger Safety Context */}
                      <p className="mt-2 text-[13.5px] font-bold leading-snug text-[#0F172A]">
                        {alt.location}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold text-[#B91C1C]">
                        <LivePulse color="#DC2626" size={5.5} />
                        <span>
                          {alt.tripContext || "যাত্রী বিপদে • লাইভ পিন সক্রিয়"}
                        </span>
                      </p>

                      {/* Clean Inline Plate & Puller Metadata (No Nested Box) */}
                      <p className="mt-1.5 text-[12px] text-[#475569]">
                        <b className="font-en font-extrabold text-[#0F172A]">
                          {alt.plate}
                        </b>
                        <span className="mx-1.5 text-[#D6C7B2]">•</span>
                        <span className="font-semibold text-[#0F172A]">
                          {alt.puller}
                        </span>
                      </p>

                      {/* Compact Handled Status Line */}
                      {(handlerName || alt.callLoggedAt) && (
                        <p className="mt-1.5 text-[11px] font-semibold text-[#059669]">
                          {isDispatched
                            ? `পুলিশ ডিসপ্যাচড: ${alt.dispatchedBy || alt.claimedBy} • ${handlerTime}`
                            : handlerName
                              ? `দায়িত্বে: ${handlerName} • ${handlerTime}`
                              : ""}
                          {alt.callLoggedAt
                            ? ` ${handlerName ? "• " : ""}কল সংযুক্ত (${alt.callLoggedAt})`
                            : ""}
                        </p>
                      )}

                      {/* Emergency-ONLY Actions (Zero Fine / Warning SMS Buttons!) */}
                      <div
                        className="mt-2.5 flex items-center gap-1.5 border-t border-[#F2D6D6] pt-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {role.id === "super_admin" ? (
                          <GovernanceReadOnlyBadge className="w-full py-1.5" />
                        ) : p.respondSos ? (
                          <>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              disabled={isDispatched}
                              onClick={() => onDispatchSosAlert(alt.id)}
                              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition-colors ${
                                isDispatched
                                  ? "cursor-default bg-[#059669]/12 text-[#059669]"
                                  : "bg-[#DC2626] text-white shadow-2xs hover:bg-red-700"
                              }`}
                            >
                              {isDispatched ? (
                                <>
                                  <Check
                                    aria-hidden="true"
                                    className="h-3 w-3"
                                    strokeWidth={2.8}
                                  />
                                  <span className="whitespace-nowrap">
                                    ডিসপ্যাচড
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Shield
                                    aria-hidden="true"
                                    className="h-3 w-3"
                                  />
                                  <span className="whitespace-nowrap">
                                    ৯৯৯ / পুলিশ ডিসপ্যাচ
                                  </span>
                                </>
                              )}
                            </motion.button>

                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() => onCallSosAlert(alt.id)}
                              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#E6C5C5] bg-white px-2.5 py-1.5 text-[11.5px] font-bold text-[#0F172A] transition-colors hover:bg-rose-50"
                            >
                              <Phone
                                aria-hidden="true"
                                className="h-3 w-3 text-[#DC2626]"
                              />
                              <span className="whitespace-nowrap">কল করুন</span>
                            </motion.button>

                            <button
                              type="button"
                              aria-pressed={isWatching}
                              onClick={() => onToggleWatchSosAlert(alt.id)}
                              className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors ${
                                isWatching
                                  ? "bg-[#059669]/12 text-[#059669]"
                                  : "text-[#475569] hover:bg-rose-100/60 hover:text-[#0F172A]"
                              }`}
                            >
                              <Eye aria-hidden="true" className="h-3 w-3" />
                              <span className="whitespace-nowrap">
                                {isWatching ? "দেখছি ✓" : "আমি দেখছি"}
                              </span>
                            </button>
                          </>
                        ) : (
                          <span className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-[#E8DEC8] bg-white/80 py-1.5 text-[11px] font-semibold text-[#475569]">
                            <Lock
                              aria-hidden="true"
                              className="h-3 w-3 text-[#F59E0B]"
                            />
                            <span>
                              জরুরি ডিসপ্যাচ লকড (ডিউটি/অ্যাডমিন রোল প্রয়োজন)
                            </span>
                          </span>
                        )}
                      </div>
                    </motion.article>
                  );
                }

                /* Zone-Break Alert Card — 4px Marigold Left Bar on Clean #FFFCF5 */
                const challanDone = Boolean(alt.challanId);

                return (
                  <motion.article
                    layout
                    key={alt.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    onClick={() => focusAlertOnMap(alt)}
                    className="cursor-pointer rounded-xl border border-[#E8DEC8] border-l-4 border-l-[#D97706] bg-[#FFFCF5] p-3.5 transition-shadow hover:shadow-[0_8px_22px_-12px_rgba(120,85,20,0.22)]"
                  >
                    {/* Top Row: Max 1–2 Essential Tags + Plain Violation Count */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="whitespace-nowrap rounded-full bg-[#F59E0B]/16 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-950">
                          {alt.overstayTag || "+৩ মি. বাইরে"}
                        </span>
                        {alt.crossCorp && (
                          <span className="whitespace-nowrap rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#BE123C]">
                            ক্রস-কর্পোরেশন
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold text-[#475569]">
                        {alt.historyTag}
                      </span>
                    </div>

                    {/* Road Location */}
                    <p className="mt-2 text-[13.5px] font-bold leading-snug text-[#0F172A]">
                      {alt.location}
                    </p>

                    {/* Clean Typography Metadata (Zero Inner Bordered Boxes) */}
                    <p className="mt-1 text-[12px] font-semibold text-[#0F172A]">
                      <span className="font-en font-extrabold">
                        {alt.plate}
                      </span>
                      <span className="mx-1.5 text-[#D6C7B2]">•</span>
                      <span className="text-amber-900">{alt.plateColor}</span>
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#475569]">
                      {alt.puller}
                      <span className="mx-1.5 text-[#D6C7B2]">•</span>
                      {alt.garage}
                    </p>

                    {/* Compact Single-Line Claimed / Challan Status */}
                    {(alt.claimedBy || challanDone) && (
                      <p className="mt-1.5 text-[11px] font-semibold text-[#059669]">
                        {alt.claimedBy
                          ? `দায়িত্বে: ${alt.claimedBy} • ${alt.claimedAt}`
                          : ""}
                        {alt.claimedBy && challanDone ? " • " : ""}
                        {challanDone ? `চালান: ${alt.challanId}` : ""}
                      </p>
                    )}

                    {/* Zone-Break Actions: সতর্ক SMS | ই-চালান | দায়িত্ব নিন */}
                    <div
                      className="mt-2.5 flex items-center gap-1.5 border-t border-[#EFE6D2] pt-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {role.id === "super_admin" ? (
                        <GovernanceReadOnlyBadge className="w-full py-1.5" />
                      ) : (
                        <>
                          <ZoneBreakActionBtn
                            allowed={p.sendWarningSms}
                            done={alt.smsSent}
                            doneLabel="SMS প্রেরিত"
                            label="সতর্ক SMS"
                            icon={Send}
                            tone="amber"
                            lockedReason="বুথ অপারেটর রোলে সতর্কবার্তা প্রেরণ বন্ধ"
                            onClick={() => onWarnSmsAlert(alt.id)}
                          />
                          <ZoneBreakActionBtn
                            allowed={p.issueSpotChallan}
                            done={challanDone}
                            doneLabel="চালান ইস্যু"
                            label="ই-চালান"
                            icon={Receipt}
                            tone="red"
                            lockedReason="বুথ অপারেটর রোলে জরিমানা/ই-চালান ইস্যু নিষিদ্ধ"
                            onClick={() => onIssueChallanAlert(alt.id)}
                          />
                          <ZoneBreakActionBtn
                            allowed={p.claimAlerts}
                            done={Boolean(alt.claimedBy)}
                            doneLabel="দায়িত্বে"
                            label="দায়িত্ব নিন"
                            icon={Check}
                            tone="emerald"
                            lockedReason="বুথ অপারেটর রোলে ফিল্ড অ্যালার্ট ক্লেইম বন্ধ"
                            onClick={() => onClaimAlert(alt.id)}
                          />
                        </>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>

            {alerts.length > 0 && scopedAlerts.length === 0 && (
              <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE] p-4 text-center text-[12.5px] text-[#475569]">
                আপনার বর্তমান রোল ও জোনে কোনো অমীমাংসিত জোন-ব্রেক নেই।
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
