import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Headphones,
  Volume2,
  ShieldCheck,
  Send,
  Check,
  Lock,
  Search,
  Smartphone,
} from 'lucide-react';
import { FolkCornerAccent, LivePulse, RealisticQrSvg } from '../landing/primitives';
import { isZoneInRoleScope, toBn } from './adminRbacData';

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const QUICK_REPLIES = [
  {
    id: 'fare',
    label: 'ভাড়া জানান',
    template: 'চাকা ১৬২৪৭: ধানমন্ডি ২৭ → আসাদগেট সরকারি নির্ধারিত ভাড়া ৩০ টাকা (বেস ২০৳ + প্রতি কিমি ১০৳)।',
  },
  {
    id: 'jama',
    label: 'জমা রসিদ',
    template: 'চাকা ১৬২৪৭: আপনার আজকের স্থির দৈনিক জমা ৫০০৳ পরিশোধিত এবং ডিজিটাল রসিদ সংরক্ষিত আছে।',
  },
  {
    id: 'complaint',
    label: 'অভিযোগ স্ট্যাটাস',
    template: 'চাকা ১৬২৪৭: আপনার অভিযোগটি তদন্তাধীন রয়েছে; নিষ্পত্তি হলেই SMS-এ ফলাফল জানানো হবে।',
  },
];

const BOLD_PLATE_STANDARDS = [
  {
    corp: 'DSCC Zone-A',
    colorName: 'সবুজ প্লেট',
    plate: 'DSCC-12408',
    bnPlate: 'ঢাকা দ-১২৪০৮',
    bg: 'bg-emerald-50 border-emerald-500 text-emerald-950',
    strip: 'bg-[#059669] text-white',
  },
  {
    corp: 'DNCC Zone-A',
    colorName: 'হলুদ প্লেট',
    plate: 'DNCC-14820',
    bnPlate: 'ঢাকা উ-১৪৮২০',
    bg: 'bg-amber-50 border-amber-500 text-amber-950',
    strip: 'bg-[#D97706] text-white',
  },
  {
    corp: 'DNCC Zone-B',
    colorName: 'টিল প্লেট',
    plate: 'DNCC-30912',
    bnPlate: 'ঢাকা উ-৩০৯১২',
    bg: 'bg-teal-50 border-teal-600 text-teal-950',
    strip: 'bg-[#0D9488] text-white',
  },
];

/**
 * Tab 6: `SMS ও অডিট` (#12 Inclusive Access 16247 SMS / Bold Plates / Bangla Voice + Immutable Audit Log)
 */
export default function SmsAuditTab({
  role,
  zones,
  smsTickets,
  auditLogs,
  onReplySmsTicket,
  onSyncVoicePack,
}) {
  const [auditQuery, setAuditQuery] = useState('');
  const [voiceSynced, setVoiceSynced] = useState(false);
  const p = role.permissions;
  const canViewAudit = role.id === 'super_admin' && Boolean(p.viewFullAudit);

  const zoneMap = useMemo(() => {
    const m = {};
    zones.forEach((z) => {
      m[z.id] = z;
    });
    return m;
  }, [zones]);

  const visibleTickets = useMemo(
    () => smsTickets.filter((t) => isZoneInRoleScope(zoneMap[t.zoneId], role)),
    [smsTickets, zoneMap, role]
  );

  const filteredLogs = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (l) =>
        l.detail.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q)
    );
  }, [auditLogs, auditQuery]);

  return (
    <div className="space-y-6">
      {/* ================================================================ */}
      {/* #12 Inclusive Access (16247 SMS Queue + Bold Plates + Voice)     */}
      {/* ================================================================ */}
      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left — 16247 Button-Phone SMS Ticket Queue */}
        <section aria-labelledby="sms-queue-heading" className={`${CARD_CLS} p-5`}>
          <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30" />
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-3.5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#059669]">
                <Headphones className="h-3.5 w-3.5" /> ফিচার #১২ • অন্তর্ভুক্তিমূলক বাটন ফোন সেবা (১৬২৪৭)
              </span>
              <h2
                id="sms-queue-heading"
                className="mt-0.5 text-[19px] font-bold tracking-tight text-[#0F172A]"
              >
                ১৬২৪৭ অফলাইন SMS হেল্পলাইন কিউ ({toBn(visibleTickets.length)}টি টিকেট)
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#059669] ring-1 ring-emerald-200">
              <LivePulse size={5.5} /> গেটওয়ে সচল (০.৮ সে.)
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {visibleTickets.map((tkt) => (
              <div
                key={tkt.id}
                className="rounded-2xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                    <Smartphone className="h-3.5 w-3.5 text-[#059669]" />
                    {tkt.phone} • <span className="text-[#475569]">{tkt.senderName}</span>
                  </span>
                  <span className="font-en text-[11px] font-bold text-[#475569]">
                    {tkt.id} • {tkt.time}
                  </span>
                </div>

                <p className="mt-2 rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] px-3 py-2 text-[12.5px] font-medium text-[#0F172A]">
                  “{tkt.query}”
                </p>

                {tkt.replied ? (
                  <div className="mt-2.5 rounded-xl bg-emerald-50/90 px-3 py-2 text-[11.5px] font-semibold text-[#059669] ring-1 ring-emerald-200">
                    <span className="flex items-center gap-1 font-bold">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.8} /> ১৬২৪৭ উত্তর প্রেরিত:
                    </span>
                    <p className="mt-0.5 text-[#0F172A]">{tkt.replyText}</p>
                  </div>
                ) : p.manageSms16247 ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-bold text-[#475569]">কুইক-রিপ্লাই:</span>
                    {QUICK_REPLIES.map((tpl) => (
                      <motion.button
                        key={tpl.id}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onReplySmsTicket(tkt.id, tpl.label, tpl.template)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] px-2.5 py-1.5 text-[11.5px] font-bold text-[#0F172A] transition hover:border-[#059669] hover:bg-emerald-50"
                      >
                        <Send className="h-3 w-3 text-[#059669]" />
                        <span>{tpl.label}</span>
                      </motion.button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2.5 inline-flex items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] px-3 py-1.5 text-[11px] font-semibold text-[#475569]/70">
                    <Lock className="h-3 w-3 text-[#F59E0B]" /> ১৬২৪৭ উত্তর লকড (বুথ ও সিটি অ্যাডমিন ডেস্ক)
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Right — Large Bold Color-Coded Plate Standards & Bangla Voice Pack Status */}
        <section className="space-y-4">
          {/* Bold Color-Coded Plate Visual Standard */}
          <div className={`${CARD_CLS} p-5`}>
            <span className="text-[11.5px] font-bold text-[#D97706]">
              স্মার্টফোনবিহীন প্রবীণ ও শিশুদের জন্য দৃশ্যমান মানদণ্ড
            </span>
            <h3 className="mt-0.5 text-[17.5px] font-bold tracking-tight text-[#0F172A]">
              বড় হরফের রঙিন নম্বর প্লেট রেফারেন্স
            </h3>
            <p className="mt-1 text-[12px] text-[#475569]">
              দূর থেকে খালি চোখে পড়ার উপযোগী বাংলা ও ইংরেজি বোল্ড প্লেট + পেছনের রিফ্লেক্টিভ QR।
            </p>

            <div className="mt-3.5 space-y-2.5">
              {BOLD_PLATE_STANDARDS.map((std) => (
                <div
                  key={std.plate}
                  className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-2.5 ${std.bg}`}
                >
                  <div className="min-w-0">
                    <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold ${std.strip}`}>
                      {std.corp} • {std.colorName}
                    </span>
                    <p className="mt-1 text-[16px] font-extrabold leading-tight">{std.bnPlate}</p>
                    <p className="font-en text-[12px] font-extrabold tracking-wide opacity-85">
                      {std.plate} • SMS: ১৬২৪৭
                    </p>
                  </div>
                  <div className="shrink-0 rounded-xl bg-white p-1.5 shadow-2xs">
                    <RealisticQrSvg size={42} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bangla Voice Prompt Pack Status */}
          <div className={`${CARD_CLS} p-5`}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-[#D97706] ring-1 ring-amber-200">
                  <Volume2 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-[16px] font-bold text-[#0F172A]">
                    বাংলা ভয়েস প্রম্পট প্যাক (v2.4)
                  </h3>
                  <p className="text-[12px] text-[#475569]">
                    কম সাক্ষরতা সম্পন্ন চালকদের ভয়েস খাতা, জোন সতর্কতা ও ১৬২৪৭ IVR অডিও
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-[#059669] ring-1 ring-emerald-200">
                ১০০% সচল
              </span>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#EFE6D2] pt-3">
              <span className="text-[11.5px] font-semibold text-[#475569]">
                ৪৮টি সহজ বাংলা ভয়েস ক্লিপ সিঙ্কড
              </span>
              {p.manageSms16247 ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setVoiceSynced(true);
                    onSyncVoicePack();
                  }}
                  className="cursor-pointer rounded-xl bg-[#059669] px-3 py-1.5 text-[12px] font-bold text-white transition hover:bg-emerald-700"
                >
                  {voiceSynced ? 'ভয়েস সিঙ্ক সম্পন্ন ✓' : 'ভয়েস প্যাক ব্রডকাস্ট'}
                </motion.button>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569]/70">
                  <Lock className="h-3 w-3 text-[#F59E0B]" /> রোল লকড
                </span>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* ================================================================ */}
      {/* IMMUTABLE TIMESTAMPED AUDIT LOG (Strictly super_admin only)      */}
      {/* ================================================================ */}
      <section aria-labelledby="audit-log-heading" className={`${CARD_CLS} p-5`}>
        {canViewAudit ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#059669]">
                  <ShieldCheck className="h-3.5 w-3.5" /> অপরিবর্তনীয় গভর্ন্যান্স রেকর্ড (SHA-256 চেইন)
                </span>
                <h2
                  id="audit-log-heading"
                  className="mt-0.5 text-[19px] font-bold tracking-tight text-[#0F172A]"
                >
                  টাইমস্ট্যাম্পড অ্যাডমিন অডিট লগ ({toBn(filteredLogs.length)}টি এন্ট্রি)
                </h2>
              </div>

              <div className="relative w-full sm:w-[270px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#475569]" />
                <input
                  type="search"
                  value={auditQuery}
                  onChange={(e) => setAuditQuery(e.target.value)}
                  placeholder="প্লেট, অফিসার বা অ্যাকশন খুঁজুন..."
                  className="w-full rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] py-2 pl-8 pr-3 text-[12.5px] font-medium text-[#0F172A] outline-none focus:border-[#059669]"
                />
              </div>
            </div>

            <div className="mt-4 max-h-[390px] space-y-2 overflow-y-auto pr-1">
              {filteredLogs.map((log, index) => (
                <div
                  key={log.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/80 px-3.5 py-2.5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#059669]/12 px-2 py-0.5 text-[10.5px] font-extrabold text-[#059669]">
                        {log.category}
                      </span>
                      <span className="text-[12px] font-bold text-[#0F172A]">{log.actor}</span>
                    </div>
                    <p className="text-[12.5px] text-[#475569]">{log.detail}</p>
                  </div>

                  <div className="shrink-0 text-left sm:text-right">
                    <span className="inline-block rounded-lg bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0F172A] ring-1 ring-[#E8DEC8]">
                      সময়: {log.time}
                    </span>
                    <p className="mt-0.5 font-en text-[9.5px] font-semibold text-[#475569]/75">
                      LOG #{String(filteredLogs.length - index).padStart(3, '0')} • IMMUTABLE
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 px-5 py-9 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] text-[#0F2137] shadow-2xs">
              <Lock className="h-5 w-5 text-[#F59E0B]" />
            </div>
            <h2
              id="audit-log-heading"
              className="text-[17px] font-bold tracking-tight text-[#0F2137]"
            >
              অডিট লগ সংরক্ষিত
            </h2>
            <p className="mt-1.5 max-w-[460px] text-[13px] leading-relaxed text-[#475569]">
              নিরাপত্তা ও স্বচ্ছতার স্বার্থে টাইমস্ট্যাম্পড অ্যাডমিন অডিট লগ শুধুমাত্র সুপার অ্যাডমিনের (Tasmin Sanjida) জন্য সংরক্ষিত।
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
