import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Bell,
  CheckCircle2,
  LogOut,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Volume2,
} from 'lucide-react';
import { FolkCornerAccent } from '../landing/primitives';
import { TRAFFIC_OFFICER, formatBdtBn, toBn } from './trafficData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

/**
 * `অফিসার প্রোফাইল ও সেটিংস` View — Covers Master Pack Screens 08 (Initial 18/6/0) & 24 (Updated 19/7/1):
 * - Official Bangladeshi Traffic Sergeant portrait + `BP-8842105921`
 * - Live shift metrics (`18/6/0` -> `19/7/1`)
 * - 3 Working Field Alert Toggles (999 SOS sound, 5-min grace margin filter, Bangla voice assistant)
 * - Clean `শিফট শেষ ও লগআউট করুন` routing to `/traffic/login`
 */
export default function TrafficOfficerProfileTab({
  verificationsCount,
  challansCount,
  totalChallanAmount,
  sosResolvedCount,
  settings,
  onToggleSetting,
  onResetDemoState,
  onLogout,
}) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-4"
    >
      {/* Top Officer Identity Hero Card */}
      <section className={`${CARD_CLS} p-5 sm:p-6`}>
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-28" />

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE6D2] pb-5">
          <div className="flex items-center gap-4">
            {!avatarFailed ? (
              <img
                src={TRAFFIC_OFFICER.avatarUrl}
                alt={TRAFFIC_OFFICER.name}
                onError={() => setAvatarFailed(true)}
                className="h-16 w-16 shrink-0 rounded-full object-cover ring-[3px] ring-[#009E5C]/40 ring-offset-2 ring-offset-[#FFFCF5]"
              />
            ) : (
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#0F2137] text-[20px] font-bold text-white ring-[3px] ring-[#009E5C]/40">
                {TRAFFIC_OFFICER.initials}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[21px] font-bold tracking-tight text-[#0F2137]">
                  {TRAFFIC_OFFICER.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[11px] font-bold text-[#00824B]">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  <span>ডিউটি সক্রিয় ●</span>
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[#475569]">
                <span className="font-en font-bold text-[#0F2137]">
                  {TRAFFIC_OFFICER.badge}
                </span>
                <span>•</span>
                <span>{TRAFFIC_OFFICER.unit}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Smartphone className="h-3.5 w-3.5 text-[#009E5C]" />
                  {TRAFFIC_OFFICER.phone}
                </span>
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-3.5 py-1.5 text-[12px] font-bold text-[#0F2137]">
            <MapPin className="h-3.5 w-3.5 text-[#009E5C]" />
            <span>{TRAFFIC_OFFICER.checkpoint}</span>
          </span>
        </div>

        {/* Live Shift Counters (18 / 6 / 0 -> 19 / 7 / 1) */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div
            className={`rounded-2xl border p-4 text-center ${
              verificationsCount > 18
                ? 'border-[#CBEAD9] bg-[#E6F7EE]'
                : 'border-[#E8DEC8] bg-[#FBF7EE]'
            }`}
          >
            <p className="text-[24px] font-bold text-[#0F2137]">
              {toBn(verificationsCount)}টি
            </p>
            <p className="text-[11.5px] font-semibold text-[#475569]">
              মোট চেকপোস্ট যাচাই
            </p>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-[#FFF5F5] p-4 text-center">
            <p className="text-[24px] font-bold text-[#DC2626]">
              {toBn(challansCount)}টি
            </p>
            <p className="text-[11.5px] font-semibold text-[#991B1B]">
              ই-চালান ({formatBdtBn(totalChallanAmount)}৳ আদায়)
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 text-center ${
              sosResolvedCount > 0
                ? 'border-[#CBEAD9] bg-[#E6F7EE]'
                : 'border-[#E8DEC8] bg-[#FBF7EE]'
            }`}
          >
            <p
              className={`text-[24px] font-bold ${
                sosResolvedCount > 0 ? 'text-[#00824B]' : 'text-[#0F2137]'
              }`}
            >
              {toBn(sosResolvedCount)}টি
            </p>
            <p className="text-[11.5px] font-semibold text-[#475569]">
              ৯৯৯ SOS সফল রেসপন্স
            </p>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Layout: Field Alert Toggles + Shift Sync & Logout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left 7 Cols: 3 Interactive Field Alert Toggles */}
        <section className={`${CARD_CLS} space-y-3.5 p-5 lg:col-span-7`}>
          <h2 className="text-[16px] font-bold text-[#0F2137]">
            ফিল্ড অ্যালার্ট ও এনফোর্সমেন্ট সেটিংস
          </h2>

          {/* Toggle 1: 999 Live SOS Sound Alert */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE] px-4 py-3">
            <div className="flex items-start gap-3">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <div>
                <p className="text-[13.5px] font-bold text-[#0F2137]">
                  ৯৯৯ লাইভ SOS সাউন্ড অ্যালার্ট
                </p>
                <p className="text-[11.5px] text-[#64748B]">
                  চেকপোস্টের ৫০০ মিটারের মধ্যে জরুরি যাত্রী অ্যালার্ট বাজবে
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.sosSound}
              onClick={() => onToggleSetting?.('sosSound')}
              className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition ${
                settings.sosSound
                  ? 'justify-end bg-[#009E5C]'
                  : 'justify-start bg-slate-300'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Toggle 2: Grace Margin Auto-Filter */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE] px-4 py-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <div>
                <p className="text-[13.5px] font-bold text-[#0F2137]">
                  গ্রেস মার্জিন অটো-ফিল্টার (৫ মি. / ২০০মি)
                </p>
                <p className="text-[11.5px] text-[#64748B]">
                  ইউ-টার্ন বা গলিতে ৫ মিনিট পার হলেই কেবল জোন লঙ্ঘন ফ্ল্যাগ দেখাবে
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.graceFilter}
              onClick={() => onToggleSetting?.('graceFilter')}
              className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition ${
                settings.graceFilter
                  ? 'justify-end bg-[#009E5C]'
                  : 'justify-start bg-slate-300'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Toggle 3: Bangla Voice Assistant */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE] px-4 py-3">
            <div className="flex items-start gap-3">
              <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[#009E5C]" />
              <div>
                <p className="text-[13.5px] font-bold text-[#0F2137]">
                  বাংলা ভয়েস অ্যাসিস্ট্যান্ট
                </p>
                <p className="text-[11.5px] text-[#64748B]">
                  রাস্তায় হাতে-কলমে প্লেট স্ট্যাটাস ও শিফট রিপোর্ট ভয়েস রিডআউট
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.voiceAssistant}
              onClick={() => onToggleSetting?.('voiceAssistant')}
              className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition ${
                settings.voiceAssistant
                  ? 'justify-end bg-[#009E5C]'
                  : 'justify-start bg-slate-300'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>
        </section>

        {/* Right 5 Cols: Shift Report Sync + Demo Reset + Logout */}
        <section className={`${CARD_CLS} flex flex-col justify-between p-5 lg:col-span-5`}>
          <div className="space-y-3">
            <h2 className="text-[16px] font-bold text-[#0F2137]">
              ডিউটি শিফট ও কমান্ড সিঙ্ক
            </h2>

            <div className="flex items-center justify-between rounded-xl border border-[#CBEAD9] bg-[#F2FBF6] px-4 py-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#009E5C]" />
                <span className="text-[13px] font-bold text-[#00824B]">
                  আজকের শিফট রিপোর্ট সিঙ্ক (ডিএমপি ওয়েব)
                </span>
              </div>
              <span className="text-[11.5px] font-bold text-[#00824B]">
                সম্পন্ন ✓
              </span>
            </div>

            <div className="space-y-1.5 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] p-3.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">নির্ধারিত জোন:</span>
                <strong className="text-[#00824B]">
                  {TRAFFIC_OFFICER.zoneCode} ({TRAFFIC_OFFICER.zoneName})
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">ডিউটি শিফট:</span>
                <strong className="text-[#0F2137]">{TRAFFIC_OFFICER.shift}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">অফলাইন SMS শর্টকোড:</span>
                <strong className="font-en text-[#0F2137]">
                  POL &lt;CODE&gt; → 16247
                </strong>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2.5 border-t border-[#EFE6D2] pt-4">
            <button
              type="button"
              onClick={onResetDemoState}
              className="flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#E8DEC8] bg-white px-4 text-[12.5px] font-bold text-[#475569] transition hover:border-[#F59E0B] hover:text-[#0F2137]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>প্রাথমিক শিফট স্টেটে রিসেট করুন (১৮ / ৬ / ২)</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-rose-200 bg-[#FFF5F5] px-5 text-[13.5px] font-bold text-[#DC2626] transition hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              <span>শিফট শেষ ও লগআউট করুন</span>
            </button>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
