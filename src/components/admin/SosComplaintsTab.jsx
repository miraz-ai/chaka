import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Siren,
  Shield,
  Check,
  Lock,
  MessageSquareText,
  Star,
  MapPin,
  Volume2,
  Ban,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { FolkCornerAccent, LivePulse } from '../landing/primitives';
import GovernanceReadOnlyBadge from './GovernanceReadOnlyBadge';
import { getScopedAlerts, isZoneInRoleScope, toBn } from './adminRbacData';

function formatSlaClock(secondsLeft) {
  const sec = Math.max(0, Number(secondsLeft ?? 30));
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const COMPLAINT_CATEGORIES = ['সব', 'অতিরিক্ত ভাড়া', 'জোন ভাঙা', 'দুর্ব্যবহার'];
const COMPLAINT_STATUSES = ['নতুন', 'তদন্তাধীন', 'সমাধান'];

/**
 * Tab 3: `SOS ও অভিযোগ` (#4 Emergency SOS, #5 Passenger Complaints, #7 Post-Ride Ratings & Appeals)
 */
export default function SosComplaintsTab({
  role,
  zones,
  alerts,
  sosHistory,
  complaints,
  ratingAppeals,
  onDispatchSos,
  onResolveSos,
  onUpdateComplaintStatus,
  onDecideRatingAppeal,
}) {
  const [catFilter, setCatFilter] = useState('সব');
  const p = role.permissions;
  const isGovernance = role.id === 'super_admin';

  const zoneMap = useMemo(() => {
    const m = {};
    zones.forEach((z) => {
      m[z.id] = z;
    });
    return m;
  }, [zones]);

  // Live SOS alerts filtered strictly by active role jurisdiction
  const liveSosAlerts = useMemo(
    () => getScopedAlerts(role, alerts, zones).filter((a) => a.kind === 'sos'),
    [role, alerts, zones]
  );

  // Scoped resolved SOS history filtered by role jurisdiction
  const visibleSosHistory = useMemo(
    () => sosHistory.filter((h) => isZoneInRoleScope(zoneMap[h.zoneId], role)),
    [sosHistory, zoneMap, role]
  );

  // Scoped passenger complaints filtered by role & selected category
  const visibleComplaints = useMemo(() => {
    return complaints.filter((c) => {
      if (!isZoneInRoleScope(zoneMap[c.zoneId], role)) return false;
      if (catFilter !== 'সব' && c.category !== catFilter) return false;
      return true;
    });
  }, [complaints, zoneMap, role, catFilter]);

  // Scoped rating appeals
  const visibleAppeals = useMemo(() => {
    return ratingAppeals.filter((ap) => isZoneInRoleScope(zoneMap[ap.zoneId], role));
  }, [ratingAppeals, zoneMap, role]);

  return (
    <div className="space-y-6">
      {/* ================================================================ */}
      {/* #4 Emergency SOS (999 + Family) Priority Strip                   */}
      {/* ================================================================ */}
      <section aria-labelledby="sos-priority-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FECDD3] bg-[#FFF1F2] px-3 py-0.5 text-[11px] font-bold text-[#DC2626]">
              <Siren className="h-3.5 w-3.5" /> ফিচার #০৪ • জরুরি SOS (৯৯৯ + পরিবার একসাথে)
            </span>
            <h2
              id="sos-priority-heading"
              className="mt-1 text-[20px] font-bold tracking-tight text-[#0F172A]"
            >
              হাই-প্রায়োরিটি ৯৯৯ ও পরিবার SOS ডিসপ্যাচ স্ট্রিপ
            </h2>
          </div>
          <span className="rounded-full bg-rose-50 px-3 py-1 text-[11.5px] font-bold text-[#DC2626] ring-1 ring-rose-200">
            সক্রিয় SOS: {toBn(liveSosAlerts.filter((s) => !s.resolved).length)}টি
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Active / Live SOS Cards */}
          {liveSosAlerts.map((sos) => {
            const z = zoneMap[sos.zoneId];
            const isDispatched = Boolean(sos.dispatchedBy || sos.claimedBy);
            const isWatching = Boolean(sos.watchingBy);
            const isResolved = Boolean(sos.resolved);
            const isSlaKept = Boolean(
              sos.slaKept || ((isDispatched || isWatching || isResolved) && !sos.slaEscalated)
            );
            const isEscalated = Boolean(sos.slaEscalated && !isSlaKept);

            return (
              <div
                key={sos.id}
                className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFF1F2] to-[#FFE4E6]/75 p-5 shadow-[0_8px_28px_-12px_rgba(220,38,38,0.18)] ${
                  isEscalated ? 'border-2 border-red-600' : 'border border-[#FECDD3]'
                }`}
              >
                <FolkCornerAccent className="absolute -right-2 -top-2 opacity-35" />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold text-white ${
                      isResolved ? 'bg-[#059669]' : 'bg-[#DC2626]'
                    }`}
                  >
                    <LivePulse color="#FFFFFF" size={5.5} />
                    {isResolved
                      ? `সমাধানকৃত (${sos.resolvedAt})`
                      : isDispatched
                      ? `ডিসপ্যাচড • ${sos.dispatchedBy || sos.claimedBy}`
                      : 'জরুরি SOS সক্রিয়'}
                  </span>
                  <span className="font-en rounded-lg bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#0F172A] ring-1 ring-rose-200">
                    {sos.coords || '23.7465° N, 90.3788° E'}
                  </span>
                </div>

                {/* Live SLA Status Pill */}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {isSlaKept ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#009E5C] ring-1 ring-emerald-300">
                      <Check className="h-3 w-3" strokeWidth={2.8} />
                      <span>SLA রক্ষিত • রেসপন্স সম্পন্ন</span>
                    </span>
                  ) : isEscalated ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      <AlertTriangle className="h-3 w-3" />
                      <span>এস্কেলেটেড • ৯৯৯ ফরওয়ার্ডেড (মিসড SLA)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#B91C1C] ring-1 ring-rose-300">
                      <Clock className="h-3 w-3" />
                      <span>SLA রেসপন্স:</span>
                      <span className="font-en font-extrabold tabular-nums">
                        {formatSlaClock(sos.slaSecondsLeft)}
                      </span>
                      <span className="font-normal text-[#64748B]">(প্রোডাকশন: ২ মি.)</span>
                    </span>
                  )}
                </div>

                <h3 className="mt-3 flex items-center gap-1.5 text-[16.5px] font-bold text-[#0F172A]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#DC2626]" />
                  <span>{sos.location}</span>
                </h3>
                <p className="mt-1 text-[12.5px] font-semibold text-[#475569]">
                  প্লেট: <b className="font-en text-[#0F172A]">{sos.plate}</b> ({z?.code}) • চালক:{' '}
                  <b className="text-[#0F172A]">{sos.puller}</b> • {sos.garage}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <span className="rounded-full bg-white/95 px-2.5 py-1 text-rose-900 ring-1 ring-rose-200">
                    ✓ ৯৯৯ পুলিশ ডেস্কে লাইভ পিন সংযুক্ত
                  </span>
                  <span className="rounded-full bg-white/95 px-2.5 py-1 text-emerald-900 ring-1 ring-emerald-200">
                    ✓ {sos.familyNotified || 'পরিবারের ৩ নম্বরে লাইভ লিংক প্রেরিত'}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-rose-200/70 pt-3.5">
                  {isGovernance ? (
                    <GovernanceReadOnlyBadge className="py-1.5" />
                  ) : p.respondSos ? (
                    <>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        disabled={isDispatched || isResolved}
                        onClick={() => onDispatchSos(sos.id)}
                        className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-bold transition ${
                          isDispatched || isResolved
                            ? 'cursor-default bg-white/80 text-[#059669] ring-1 ring-emerald-200'
                            : 'bg-[#DC2626] text-white shadow-xs hover:bg-red-700'
                        }`}
                      >
                        <Shield className="h-3.5 w-3.5" />
                        <span>
                          {isDispatched
                            ? `ডিসপ্যাচড (${sos.claimedBy})`
                            : 'অফিসার ডিসপ্যাচ'}
                        </span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        disabled={isResolved}
                        onClick={() => onResolveSos(sos.id)}
                        className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-bold transition ${
                          isResolved
                            ? 'cursor-default bg-emerald-600 text-white'
                            : 'bg-[#059669] text-white shadow-xs hover:bg-emerald-700'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                        <span>{isResolved ? 'সমাধান সম্পন্ন ✓' : 'সমাধান হয়েছে'}</span>
                      </motion.button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white/85 px-3 py-2 text-[11.5px] font-semibold text-[#475569]">
                      <Lock className="h-3.5 w-3.5 text-[#F59E0B]" />
                      বুথ অপারেটর রোলে শুধুমাত্র SOS পর্যবেক্ষণ অনুমোদিত (ডিসপ্যাচ লকড)
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {/* Recent Resolved SOS History Card */}
          {visibleSosHistory.map((hist) => (
            <div
              key={hist.id}
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#FECDD3]/80 bg-[#FFF1F2]/65 p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    ✓ সমাধানকৃত SOS • SLA {hist.resolvedAt}
                  </span>
                  <span className="font-en text-[11px] font-bold text-[#475569]">
                    {hist.coords}
                  </span>
                </div>
                <h3 className="mt-3 text-[16px] font-bold text-[#0F172A]">{hist.location}</h3>
                <p className="mt-1 text-[12.5px] text-[#475569]">
                  প্লেট: <b className="font-en text-[#0F172A]">{hist.plate}</b> • চালক:{' '}
                  <b className="text-[#0F172A]">{hist.puller}</b> ({hist.garage})
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-emerald-800 ring-1 ring-emerald-200">
                    ✓ {hist.familyNotified}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[#0F172A] ring-1 ring-[#E8DEC8]">
                    রেসপন্ডার: {hist.dispatchedOfficer}
                  </span>
                </div>
              </div>

              <p className="mt-4 border-t border-rose-200/60 pt-2.5 text-[11.5px] font-semibold text-[#059669]">
                অডিট রেকর্ড সংরক্ষিত • রিপোর্ট সময়: {hist.reportedAt} → নিষ্পত্তি: {hist.resolvedAt}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================ */}
      {/* #5 Passenger Complaints (OTP / Anonymous) Triage                 */}
      {/* ================================================================ */}
      <section aria-labelledby="complaints-heading" className={`${CARD_CLS} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#D97706]">
              <MessageSquareText className="h-3.5 w-3.5" /> ফিচার #০৫ • যাত্রী অভিযোগ ও স্বয়ংক্রিয় বাংলা SMS আপডেট
            </span>
            <h2
              id="complaints-heading"
              className="mt-0.5 text-[19px] font-bold tracking-tight text-[#0F172A]"
            >
              অভিযোগ ট্রায়াজ তালিকা ({toBn(visibleComplaints.length)}টি)
            </h2>
          </div>

          <div className="flex flex-wrap gap-1 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] p-1">
            {COMPLAINT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-bold transition ${
                  catFilter === cat
                    ? 'bg-[#059669] text-white'
                    : 'text-[#475569] hover:bg-[#F59E0B]/15 hover:text-[#0F172A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {visibleComplaints.map((cmp) => {
            const z = zoneMap[cmp.zoneId];
            const catTone =
              cmp.category === 'অতিরিক্ত ভাড়া'
                ? 'bg-amber-50 text-amber-950 ring-amber-300'
                : cmp.category === 'জোন ভাঙা'
                ? 'bg-rose-50 text-[#DC2626] ring-rose-200'
                : 'bg-slate-100 text-[#0F172A] ring-slate-300';

            return (
              <div
                key={cmp.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EFE6D2] bg-[#FBF7EE]/70 p-4 lg:flex-row lg:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-en rounded-lg bg-[#0F172A] px-2 py-0.5 text-[11.5px] font-extrabold text-amber-300">
                      {cmp.id}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${catTone}`}>
                      {cmp.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                        cmp.anonymous
                          ? 'bg-[#FAF5EB] text-amber-950 ring-[#E5C98B]'
                          : 'bg-emerald-50 text-[#059669] ring-emerald-200'
                      }`}
                    >
                      {cmp.anonymous ? 'গোপন পরিচয় (Anonymous)' : 'ফোন OTP যাচাইকৃত'}
                    </span>
                    <span className="text-[11px] font-semibold text-[#475569]">
                      • {cmp.time} • {z?.code}
                    </span>
                  </div>

                  <p className="text-[13.5px] font-bold text-[#0F172A]">
                    অভিযুক্ত প্লেট: <span className="font-en">{cmp.plate}</span> ({cmp.puller}) •{' '}
                    <span className="font-normal text-[#475569]">{cmp.reporterPhone}</span>
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-[#475569]">
                    <b className="text-[#0F172A]">প্রমাণ নোট:</b> {cmp.evidence}
                  </p>
                </div>

                {/* Status Dropdown -> triggers Bangla SMS & Audit Log */}
                <div className="flex shrink-0 items-center gap-2">
                  {isGovernance ? (
                    <div className="flex flex-col items-start gap-1 sm:items-end">
                      <span className="text-[11px] font-bold text-[#0F172A]">
                        বর্তমান স্ট্যাটাস: {cmp.status}
                      </span>
                      <GovernanceReadOnlyBadge />
                    </div>
                  ) : p.triageComplaints ? (
                    <div className="flex flex-col items-start sm:items-end">
                      <label
                        htmlFor={`cmp-status-${cmp.id}`}
                        className="mb-1 text-[10.5px] font-bold text-[#475569]"
                      >
                        স্ট্যাটাস বদলান (অটো SMS যাবে)
                      </label>
                      <select
                        id={`cmp-status-${cmp.id}`}
                        value={cmp.status}
                        onChange={(e) => onUpdateComplaintStatus(cmp.id, e.target.value)}
                        className={`cursor-pointer rounded-xl border px-3 py-2 text-[12.5px] font-bold outline-none transition ${
                          cmp.status === 'সমাধান'
                            ? 'border-emerald-300 bg-emerald-50 text-[#059669]'
                            : cmp.status === 'তদন্তাধীন'
                            ? 'border-amber-300 bg-amber-50 text-amber-950'
                            : 'border-rose-200 bg-rose-50 text-[#DC2626]'
                        }`}
                      >
                        {COMPLAINT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] px-3 py-2 text-[11.5px] font-semibold text-[#475569]/75">
                      <Lock className="h-3.5 w-3.5 text-[#F59E0B]" /> {cmp.status} (লকড)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================ */}
      {/* #7 Post-Ride Ratings & Puller Appeals                            */}
      {/* ================================================================ */}
      <section aria-labelledby="appeals-heading" className={`${CARD_CLS} p-5`}>
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30" />
        <div className="border-b border-[#EFE6D2] pb-3.5">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#059669]">
            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#D97706]" /> ফিচার #০৭ • যাত্রা-পরবর্তী রেটিং স্পাইক ও চালক আপিল
          </span>
          <h2
            id="appeals-heading"
            className="mt-0.5 text-[19px] font-bold tracking-tight text-[#0F172A]"
          >
            অস্বাভাবিক রেটিং ফ্ল্যাগ ও চালকের ভয়েস আপিল রিভিউ
          </h2>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {visibleAppeals.map((ap) => {
            const z = zoneMap[ap.zoneId];
            return (
              <div
                key={ap.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE]/75 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-en rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold text-amber-950">
                      {ap.id} • {z?.code}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-[#0F172A] ring-1 ring-[#E8DEC8]">
                      বর্তমান রেটিং: {ap.currentRating}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-[15px] font-bold text-[#0F172A]">
                    {ap.puller} • <span className="font-en">{ap.plate}</span>
                  </h3>
                  <p className="mt-1 rounded-xl bg-rose-50/90 px-2.5 py-1.5 text-[11.5px] font-semibold text-[#DC2626] ring-1 ring-rose-200/80">
                    ফ্ল্যাগ: {ap.spikeFlag}
                  </p>
                  <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-relaxed text-[#475569]">
                    <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                    <span>{ap.pullerNote}</span>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EFE6D2] pt-3">
                  {ap.status !== 'pending' ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[12px] font-bold ${
                        ap.status === 'approved'
                          ? 'bg-emerald-50 text-[#059669] ring-1 ring-emerald-200'
                          : 'bg-rose-50 text-[#DC2626] ring-1 ring-rose-200'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                      {ap.status === 'approved'
                        ? 'আপিল মঞ্জুর (স্পাইক বাতিল ও স্কোর সুরক্ষিত)'
                        : 'আপিল নামঞ্জুর'}
                    </span>
                  ) : isGovernance ? (
                    <GovernanceReadOnlyBadge />
                  ) : p.reviewAppeals ? (
                    <div className="flex w-full items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onDecideRatingAppeal(ap.id, 'approved')}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#059669] px-3 py-2 text-[12px] font-bold text-white transition hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                        <span>আপিল মঞ্জুর (স্কোর সুরক্ষা)</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onDecideRatingAppeal(ap.id, 'rejected')}
                        className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] font-bold text-[#DC2626] transition hover:bg-rose-100"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        <span>বজায় রাখুন</span>
                      </motion.button>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] px-3 py-1.5 text-[11.5px] font-semibold text-[#475569]/70">
                      <Lock className="h-3.5 w-3.5 text-[#F59E0B]" /> রোল লকড (সিটি অ্যাডমিন)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
