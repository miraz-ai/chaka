import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  PhoneCall,
  Radio,
  ShieldCheck,
  Siren,
  Users,
} from 'lucide-react';
import { V4_DRIVER } from '../passenger/passengerData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const PASSENGER_SOS_COORDS = [23.7493, 90.3721];
const POLICE_CHECKPOINT_COORDS = [23.7463, 90.3709];

function SosLiveWebMap({ sosActive }) {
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

    const route = [PASSENGER_SOS_COORDS, [23.7478, 90.3715], POLICE_CHECKPOINT_COORDS];

    L.polyline(route, {
      color: '#FFFFFF',
      weight: 8,
      opacity: 0.92,
      interactive: false,
    }).addTo(map);

    const routeLine = L.polyline(route, {
      color: '#DC2626',
      weight: 4,
      opacity: 0.92,
      dashArray: '8 6',
      interactive: false,
    }).addTo(map);

    const psgIcon = L.divIcon({
      className: 'psg-sos-div',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      html: `<div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
        <span class="psg-sos-aura"></span>
        <span style="position:relative;width:20px;height:20px;border-radius:9999px;background:#DC2626;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(220,38,38,0.45);"></span>
      </div>`,
    });

    L.marker(PASSENGER_SOS_COORDS, { icon: psgIcon })
      .addTo(map)
      .bindTooltip('আপনার লাইভ অবস্থান • সাতমসজিদ রোড', {
        permanent: true,
        direction: 'top',
        offset: [0, -14],
        className: 'psg-sos-tip psg-sos-tip-red',
      });

    const policeIcon = L.divIcon({
      className: 'psg-sos-div',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      html: `<div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
        <span style="width:16px;height:16px;border-radius:9999px;background:#0F2137;border:3px solid #FFFFFF;box-shadow:0 3px 8px rgba(15,33,55,0.35);"></span>
      </div>`,
    });

    L.marker(POLICE_CHECKPOINT_COORDS, { icon: policeIcon })
      .addTo(map)
      .bindTooltip('ডিএমপি চেকপোস্ট • সার্জেন্ট রাকিবুল (৩৫০মি)', {
        permanent: true,
        direction: 'bottom',
        offset: [0, 10],
        className: 'psg-sos-tip',
      });

    map.fitBounds(routeLine.getBounds(), {
      paddingTopLeft: [64, 56],
      paddingBottomRight: [64, 48],
    });

    mapInstanceRef.current = map;
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [sosActive]);

  return (
    <div className="chaka-psg-sos-map relative z-0 isolate h-[310px] w-full overflow-hidden rounded-2xl border border-rose-200 bg-[#F4F2EC]">
      <div ref={mapHostRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

/**
 * `জরুরি SOS` Tab — High-Clarity Desktop Emergency View
 * - Live location share status (`সাতমসজিদ রোড`)
 * - Family contact alert (`আব্বু সংযুক্ত ✓`)
 * - `৯৯৯` direct dispatch card (`SOS-999-204`) & live incident status timeline
 */
export default function PassengerSosTab({
  sosActive,
  onToggleSosActive,
  contacts,
  onToggleContact,
  onCopyShareLink,
}) {
  const [calling999, setCalling999] = useState(false);

  const shareUrl = 'https://chaka.gov.bd/live/SOS-999-204';

  const timelineSteps = [
    {
      id: 'tl-1',
      time: '১১:২৬:০৪',
      title: 'যাত্রী জরুরি SOS সংকেত ও লাইভ GPS পিন প্রেরণ',
      desc: `অবস্থান: সাতমসজিদ রোড, ধানমন্ডি • রিকশা ${V4_DRIVER.plate} (${V4_DRIVER.name})`,
      done: true,
    },
    {
      id: 'tl-2',
      time: '১১:২৬:০৭',
      title: 'পরিবারের জরুরি অভিভাবকদের ফোনে SMS ও লাইভ লিংক প্রেরণ',
      desc: 'আব্বু (+৮৮০ ১৭১১-৪৮২৯১০ • সংযুক্ত ✓) ও আম্মু (+৮৮০ ১৮১৯-৭৩৪০২১)',
      done: true,
    },
    {
      id: 'tl-3',
      time: '১১:২৬:১২',
      title: '৯৯৯ কন্ট্রোল রুম ও নিকটস্থ ডিএমপি চেকপোস্ট ডিসপ্যাচ',
      desc: 'সার্জেন্ট মোঃ রাকিবুল ইসলাম (BP-8842105921) • দূরত্ব ৩৫০ মিটার (২ মিনিট)',
      done: true,
    },
    {
      id: 'tl-4',
      time: sosActive ? 'চলমান...' : '১১:২৮:৪৪',
      title: sosActive
        ? 'টহল অফিসার ঘটনাস্থলে পৌঁছাচ্ছেন (লাইভ ট্র্যাকিং সচল)'
        : 'যাত্রী নিরাপদ নিশ্চিত • SOS-999-204 সফলভাবে সমাপ্ত ✓',
      desc: sosActive
        ? 'নিরাপদে পৌঁছালে নিচের সবুজ বাটনে চাপ দিয়ে SOS বন্ধ করুন'
        : '৯৯৯ ও পরিবারের সদস্যদের কাছে নিরাপদ বার্তা পাঠানো হয়েছে',
      done: !sosActive,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-4"
    >
      <style>{`
        .chaka-psg-sos-map .leaflet-tile-pane {
          filter: grayscale(74%) contrast(0.9) brightness(1.05) opacity(0.9);
        }
        .chaka-psg-sos-map .leaflet-control-attribution {
          background: rgba(255, 252, 245, 0.9) !important;
          font-size: 9px !important;
        }
        .psg-sos-div { background: transparent !important; border: 0 !important; }
        .psg-sos-tip {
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
        .psg-sos-tip::before { display: none !important; }
        .psg-sos-tip-red { background: #DC2626; }
        .psg-sos-aura {
          position: absolute;
          inset: 2px;
          border-radius: 9999px;
          background: rgba(220, 38, 38, 0.36);
          animation: psgSosBeacon 1.9s ease-out infinite;
        }
        @keyframes psgSosBeacon {
          0% { transform: scale(0.65); opacity: 0.9; }
          100% { transform: scale(1.9); opacity: 0; }
        }
      `}</style>

      {/* Top High-Contrast SOS Command Strip */}
      <section
        className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 ${
          sosActive
            ? 'border-2 border-[#DC2626] bg-[#FFF5F5]'
            : 'border-[#CBEAD9] bg-[#F2FBF6]'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-sm ${
              sosActive ? 'bg-[#DC2626]' : 'bg-[#009E5C]'
            }`}
          >
            {sosActive ? (
              <Siren className="h-6 w-6" />
            ) : (
              <ShieldCheck className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className={`text-[19px] font-bold ${
                  sosActive ? 'text-[#DC2626]' : 'text-[#00824B]'
                }`}
              >
                {sosActive
                  ? 'জরুরি ৯৯৯ SOS ডিসপ্যাচ সক্রিয়'
                  : '৯৯৯ জরুরি SOS প্যানেল (প্রস্তুত ও নিরাপদ)'}
              </h2>
              <span className="font-en rounded-full bg-[#0F2137] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                SOS-999-204
              </span>
            </div>
            <p className="mt-0.5 text-[12.5px] text-[#475569]">
              লাইভ অবস্থান: <strong className="text-[#0F2137]">সাতমসজিদ রোড, ধানমন্ডি</strong> • রিকশা:{' '}
              <strong className="font-en text-[#0F2137]">{V4_DRIVER.plate}</strong> ({V4_DRIVER.name})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCalling999((v) => !v)}
            className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#0F2137] px-4 text-[13px] font-bold text-white transition hover:bg-[#193252]"
          >
            <PhoneCall className="h-4 w-4 text-[#F59E0B]" />
            <span>{calling999 ? '৯৯৯ সংযুক্ত (00:19)' : '৯৯৯ সরাসরি কল'}</span>
          </button>

          {sosActive ? (
            <button
              type="button"
              onClick={() => onToggleSosActive?.(false)}
              className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#009E5C] px-5 text-[13.5px] font-bold text-white shadow-sm transition hover:bg-[#00874E]"
            >
              <Check className="h-4 w-4" strokeWidth={2.6} />
              <span>আমি নিরাপদ • SOS বন্ধ করুন</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleSosActive?.(true)}
              className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#DC2626] px-5 text-[13.5px] font-bold text-white shadow-sm transition hover:bg-[#B91C1C]"
            >
              <Siren className="h-4 w-4" />
              <span>৯৯৯ জরুরি SOS সক্রিয় করুন</span>
            </button>
          )}
        </div>
      </section>

      {/* Main 12-Col Grid: 7 Cols Live Location Map + 5 Cols Family Alert & Timeline */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left 7 Cols: Live Location Map & Tracking Link */}
        <section className={`${CARD_CLS} space-y-4 p-5 lg:col-span-7`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#DC2626]" />
              <div>
                <h3 className="text-[16.5px] font-bold text-[#0F2137]">
                  লাইভ লোকেশন শেয়ার ও পুলিশ রেসপন্স ম্যাপ
                </h3>
                <p className="text-[11.5px] text-[#64748B]">
                  সাতমসজিদ রোড, ধানমন্ডি • নিকটস্থ চেকপোস্ট দূরত্ব: ৩৫০ মিটার (২ মিনিট)
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-bold text-[#DC2626]">
              <Radio className="h-3.5 w-3.5" />
              <span>GPS পিন লাইভ</span>
            </span>
          </div>

          <SosLiveWebMap sosActive={sosActive} />

          {/* Live Share URL Copy Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-4 py-3 text-[12px]">
            <div>
              <p className="text-[11px] font-semibold text-[#64748B]">
                পরিবারের লাইভ ট্র্যাকিং লিংক (WhatsApp / SMS)
              </p>
              <p className="font-en font-bold text-[#0F2137]">{shareUrl}</p>
            </div>
            <button
              type="button"
              onClick={() => onCopyShareLink?.(shareUrl)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E8DEC8] bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-[#0F2137] transition hover:border-[#F59E0B]"
            >
              <Copy className="h-3.5 w-3.5 text-[#009E5C]" />
              <span>লিংক কপি করুন</span>
            </button>
          </div>
        </section>

        {/* Right 5 Cols: Family Contact Alert + Incident Timeline */}
        <div className="space-y-4 lg:col-span-5">
          {/* 1. Family Contact Alert Card (`আব্বু সংযুক্ত ✓`) */}
          <section className={`${CARD_CLS} space-y-3 p-5`}>
            <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#009E5C]" />
                <h3 className="text-[16px] font-bold text-[#0F2137]">
                  জরুরি পারিবারিক কন্টাক্ট অ্যালার্ট
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
                <BadgeCheck className="h-3 w-3" /> আব্বু সংযুক্ত ✓
              </span>
            </div>

            <div className="space-y-2">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${
                    c.selected
                      ? 'border-[#CBEAD9] bg-[#F2FBF6]'
                      : 'border-[#EFE6D2] bg-[#FBF7EE]'
                  }`}
                >
                  <div>
                    <p className="text-[13px] font-bold text-[#0F2137]">
                      {c.name}{' '}
                      <span className="text-[11px] font-medium text-[#64748B]">
                        ({c.relation})
                      </span>
                    </p>
                    <p className="text-[11.5px] text-[#475569]">
                      {c.phone} • <span className="text-[#007A47]">{c.mode}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleContact?.(c.id)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-bold transition ${
                      c.selected
                        ? 'bg-[#009E5C] text-white'
                        : 'border border-[#E8DEC8] bg-white text-[#64748B]'
                    }`}
                  >
                    {c.selected ? 'সংযুক্ত ✓' : 'যুক্ত করুন'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 2. 999 Direct Dispatch & Live Incident Status Timeline (`SOS-999-204`) */}
          <section className={`${CARD_CLS} space-y-3 p-5`}>
            <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3">
              <h3 className="text-[16px] font-bold text-[#0F2137]">
                ৯৯৯ ডিসপ্যাচ ও লাইভ স্ট্যাটাস টাইমলাইন
              </h3>
              <span className="font-en text-[11px] font-bold text-[#DC2626]">
                SOS-999-204
              </span>
            </div>

            <div className="space-y-3 border-l-2 border-[#E8DEC8] pl-4">
              {timelineSteps.map((step) => (
                <div key={step.id} className="relative text-[12px]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        step.done ? 'text-[#009E5C]' : 'text-[#DC2626]'
                      }`}
                    />
                    <span className="font-bold text-[#0F2137]">
                      {step.time} — {step.title}
                    </span>
                  </div>
                  <p className="mt-0.5 pl-5 text-[11.5px] text-[#64748B]">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
