import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  NEARBY_RICKSHAWS,
  PASSENGER_ORIGIN,
  V4_PRIMARY_ROUTE,
  toBn,
} from './passengerData';

const ZONE_A_BOUNDS = [
  [23.7485, 90.3588],
  [23.7642, 90.3592],
  [23.7648, 90.3788],
  [23.7488, 90.3792],
];

/**
 * Real Interactive Leaflet GPS Map for `/passenger` using STRICTLY FREE
 * OpenStreetMap Standard tiles (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`,
 * NO CartoDB / NO API key), warm cream tinting, Dhaka ZONE-A green polygon,
 * nearby verified rickshaws, and live route polyline with gliding GPS marker.
 *
 * Modes:
 * - `'home'` : Mohammadpur–Dhanmondi ZONE-A overview + blue passenger dot + 3 verified rickshaws
 * - `'live-ride'` : Active Safe Ride polyline + start/end pins + animated live GPS rickshaw puck
 * - `'path-finder'` : Corridor route polyline + Asad Ave / Satmasjid Rd checkpoint pins
 */
export default function PassengerLiveMap({
  mode = 'home',
  route = V4_PRIMARY_ROUTE,
  selectedPlate = 'DNCC-14820',
  onSelectRickshaw,
  className = 'h-[195px] w-full rounded-2xl',
}) {
  const hostRef = useRef(null);
  const mapRef = useRef(null);
  const dynamicLayerRef = useRef(null);
  const onSelectRef = useRef(onSelectRickshaw);

  useEffect(() => {
    onSelectRef.current = onSelectRickshaw;
  }, [onSelectRickshaw]);

  // 1. Mount base OpenStreetMap Standard Leaflet map
  useEffect(() => {
    const el = hostRef.current;
    if (!el || mapRef.current) return undefined;

    const map = L.map(el, {
      center: [23.7552, 90.3688],
      zoom: 14,
      zoomControl: false,
      attributionControl: true,
      minZoom: 12,
      maxZoom: 18,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    // Approved Green Zone (ZONE-A: Dhanmondi–Mohammadpur) polygon
    L.polygon(ZONE_A_BOUNDS, {
      color: '#009E5C',
      weight: 1.8,
      opacity: 0.55,
      fillColor: '#009E5C',
      fillOpacity: 0.06,
      dashArray: '6 5',
      interactive: false,
    }).addTo(map);

    dynamicLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      dynamicLayerRef.current = null;
    };
  }, []);

  // 2. Render markers & route polyline according to mode
  useEffect(() => {
    const map = mapRef.current;
    const layer = dynamicLayerRef.current;
    if (!map || !layer) return undefined;

    layer.clearLayers();
    const activeRoute = route || V4_PRIMARY_ROUTE;

    if (mode === 'home') {
      // Passenger pulsing blue GPS dot
      const userIcon = L.divIcon({
        className: 'chaka-pmap-div',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        html: `<div style="position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
          <span class="chaka-pmap-blue-pulse"></span>
          <span style="position:relative;width:13px;height:13px;border-radius:9999px;background:#2563EB;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(37,99,235,0.45);"></span>
        </div>`,
      });

      L.marker(PASSENGER_ORIGIN.coords, {
        icon: userIcon,
        zIndexOffset: 700,
      })
        .addTo(layer)
        .bindTooltip('আপনি • মোহাম্মদপুর (ZONE-A)', {
          direction: 'top',
          offset: [0, -10],
          className: 'chaka-pmap-rk-tip',
        });

      // Subtle preview dashed route line
      L.polyline(activeRoute.pathCoords, {
        color: '#009E5C',
        weight: 3,
        opacity: 0.5,
        dashArray: '5 6',
      }).addTo(layer);

      // 3 nearby verified rickshaws
      NEARBY_RICKSHAWS.forEach((rk) => {
        const isSelected = selectedPlate === rk.plate;
        const bg = isSelected ? '#009E5C' : '#FFFFFF';
        const ring = isSelected ? '#0F2137' : '#009E5C';
        const stroke = isSelected ? '#FFFFFF' : '#00824B';

        const icon = L.divIcon({
          className: 'chaka-pmap-div',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          html: `<div style="width:30px;height:30px;border-radius:9999px;background:${bg};border:2px solid ${ring};box-shadow:0 4px 10px rgba(15,33,55,0.18);display:flex;align-items:center;justify-content:center;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="6.5" cy="17.5" r="3"/>
              <circle cx="17.5" cy="17.5" r="3"/>
              <path d="M9.5 17.5h5"/>
              <path d="M6.5 14.5V9a3 3 0 0 1 3-3h2.5l3 5.5h2.5"/>
            </svg>
          </div>`,
        });

        const marker = L.marker(rk.coords, {
          icon,
          zIndexOffset: isSelected ? 850 : 450,
        }).addTo(layer);

        marker.bindTooltip(
          `${rk.plate} • ${rk.driver} (${toBn(rk.etaMin)} মি.)`,
          { direction: 'top', offset: [0, -12], className: 'chaka-pmap-rk-tip' }
        );

        marker.on('click', () => {
          onSelectRef.current?.(rk);
        });
      });

      map.setView([23.7555, 90.3688], 14, { animate: false });
      return undefined;
    }

    // `'live-ride'` or `'path-finder'` mode: draw glowing emerald route corridor
    const routeLine = L.polyline(activeRoute.pathCoords, {
      color: '#009E5C',
      weight: 5,
      opacity: 0.92,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(layer);

    const startIcon = L.divIcon({
      className: 'chaka-pmap-div',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      html: `<span style="display:block;width:14px;height:14px;border-radius:9999px;background:#009E5C;border:2.5px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,158,92,0.35);"></span>`,
    });

    const destIcon = L.divIcon({
      className: 'chaka-pmap-div',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:#E62E2D;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(230,46,45,0.4);"></span>`,
    });

    L.marker(activeRoute.startCoords, { icon: startIcon, zIndexOffset: 650 })
      .addTo(layer)
      .bindTooltip(activeRoute.from, {
        direction: 'top',
        offset: [0, -8],
        className: 'chaka-pmap-rk-tip',
      });

    L.marker(activeRoute.endCoords, { icon: destIcon, zIndexOffset: 750 })
      .addTo(layer)
      .bindTooltip(activeRoute.to, {
        permanent: mode === 'path-finder',
        direction: 'top',
        offset: [0, -10],
        className: 'chaka-pmap-dest-tip',
      });

    if (mode === 'path-finder' && activeRoute.pathCoords.length >= 4) {
      const midPt = activeRoute.pathCoords[3];
      const midIcon = L.divIcon({
        className: 'chaka-pmap-div',
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        html: `<div style="position:relative;width:26px;height:26px;display:flex;align-items:center;justify-content:center;">
          <span class="chaka-pmap-blue-pulse"></span>
          <span style="position:relative;width:13px;height:13px;border-radius:9999px;background:#2563EB;border:2.5px solid #FFFFFF;"></span>
        </div>`,
      });
      L.marker(midPt, { icon: midIcon, zIndexOffset: 880 })
        .addTo(layer)
        .bindTooltip('সাতমসজিদ রোড • এখন এখানে', {
          direction: 'bottom',
          offset: [0, 8],
          className: 'chaka-pmap-rk-tip',
        });
    }

    map.fitBounds(routeLine.getBounds(), {
      paddingTopLeft: [32, 34],
      paddingBottomRight: [32, 34],
      maxZoom: 15,
    });

    // Animated live GPS rickshaw puck gliding along the corridor
    const livePuckIcon = L.divIcon({
      className: 'chaka-pmap-div',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      html: `<div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;">
        <span class="chaka-pmap-green-pulse"></span>
        <span style="position:relative;width:16px;height:16px;border-radius:9999px;background:#009E5C;border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(15,33,55,0.3);"></span>
      </div>`,
    });

    const puck = L.marker(activeRoute.pathCoords[2] || activeRoute.startCoords, {
      icon: livePuckIcon,
      zIndexOffset: 950,
    }).addTo(layer);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let animId = null;
    if (!prefersReduced && activeRoute.pathCoords.length > 1) {
      let progress = 0.35;
      let last = performance.now();
      const step = (now) => {
        const dt = now - last;
        last = now;
        progress = (progress + dt / 15000) % 1;
        const pts = activeRoute.pathCoords;
        const scaled = progress * (pts.length - 1);
        const idx = Math.min(pts.length - 2, Math.floor(scaled));
        const frac = scaled - idx;
        const lat = pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * frac;
        const lng = pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * frac;
        puck.setLatLng([lat, lng]);
        animId = requestAnimationFrame(step);
      };
      animId = requestAnimationFrame(step);
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [mode, route, selectedPlate]);

  return (
    <div className={`chaka-pmap-root relative isolate z-0 overflow-hidden bg-[#EDE6D6] ${className}`}>
      <style>{`
        .chaka-pmap-root .leaflet-tile-pane {
          filter: sepia(0.12) saturate(0.88) contrast(0.96);
        }
        .chaka-pmap-root .leaflet-control-attribution {
          background: rgba(251, 247, 238, 0.88);
          color: #64748B;
          font-size: 9.5px;
          padding: 1px 5px;
          border-top-left-radius: 6px;
        }
        .chaka-pmap-div {
          background: transparent !important;
          border: 0 !important;
        }
        .chaka-pmap-dest-tip {
          background: #0F2137;
          color: #FFFFFF;
          border: 0;
          border-radius: 8px;
          padding: 2.5px 8px;
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 11.5px;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(15, 33, 55, 0.2);
        }
        .chaka-pmap-rk-tip {
          background: #FFFFFF;
          color: #0F2137;
          border: 1px solid #E8DEC8;
          border-radius: 8px;
          padding: 2.5px 8px;
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 11.5px;
          font-weight: 700;
        }
        .chaka-pmap-dest-tip::before,
        .chaka-pmap-rk-tip::before {
          display: none;
        }
        .chaka-pmap-blue-pulse {
          position: absolute;
          inset: 2px;
          border-radius: 9999px;
          background: rgba(37, 99, 235, 0.34);
          animation: chakaPmapPulse 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .chaka-pmap-green-pulse {
          position: absolute;
          inset: 2px;
          border-radius: 9999px;
          background: rgba(0, 158, 92, 0.36);
          animation: chakaPmapPulse 2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @keyframes chakaPmapPulse {
          0% { transform: scale(0.75); opacity: 0.78; }
          100% { transform: scale(1.9); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .chaka-pmap-blue-pulse,
          .chaka-pmap-green-pulse {
            animation: none;
            opacity: 0.25;
          }
        }
      `}</style>
      <div
        ref={hostRef}
        className="absolute inset-0 h-full w-full"
        role="region"
        aria-label="ঢাকা লাইভ রিকশা ও জোন ম্যাপ"
      />
    </div>
  );
}
