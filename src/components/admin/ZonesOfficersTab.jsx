import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Shield,
  Award,
  Phone,
  RefreshCw,
  Check,
  Ban,
  Lock,
  X,
  Clock,
  Star,
  UserCog,
  UserPlus,
  RotateCcw,
} from 'lucide-react';
import { FolkCornerAccent, LivePulse } from '../landing/primitives';
import GovernanceReadOnlyBadge from './GovernanceReadOnlyBadge';
import { SHIFTS, isZoneInRoleScope, toBn } from './adminRbacData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const STAFF_ROLE_OPTIONS = ['DNCC অ্যাডমিন', 'DSCC অ্যাডমিন', 'বুথ অপারেটর'];

function getStaffRoleBadgeStyle(roleLabel) {
  if (roleLabel === 'DNCC অ্যাডমিন') {
    return 'bg-amber-50 text-amber-950 ring-1 ring-amber-300/80';
  }
  if (roleLabel === 'DSCC অ্যাডমিন') {
    return 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-300/80';
  }
  return 'bg-[#FBF7EE] text-[#0F2137] ring-1 ring-[#DFD3BA]';
}

export default function ZonesOfficersTab({
  role,
  zones,
  scopedZones,
  officers,
  alerts,
  goldPullers,
  staffAccounts = [],
  onReassignOfficer,
  onToggleGoldPass,
  onToggleStaffStatus,
  onCreateStaffAccount,
}) {
  const [shiftFilter, setShiftFilter] = useState('all');
  const [editingOfficer, setEditingOfficer] = useState(null);
  const [draftZoneId, setDraftZoneId] = useState('');
  const [draftShift, setDraftShift] = useState('');
  const [draftPost, setDraftPost] = useState('');

  // Exclusive Super Admin Account Creation Modal State
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState(STAFF_ROLE_OPTIONS[0]);
  const [newStaffArea, setNewStaffArea] = useState('');

  const p = role.permissions;
  const isGovernance = role.id === 'super_admin';

  const zoneMap = useMemo(() => {
    const m = {};
    zones.forEach((z) => {
      m[z.id] = z;
    });
    return m;
  }, [zones]);

  // Active breach count per permanent zone
  const breachCountByZone = useMemo(() => {
    const counts = {};
    alerts.forEach((alt) => {
      if (alt.kind === 'zone_break') {
        counts[alt.zoneId] = (counts[alt.zoneId] || 0) + 1;
      }
    });
    return counts;
  }, [alerts]);

  // Scoped officers filtered by role jurisdiction & selected shift
  const visibleOfficers = useMemo(() => {
    return officers.filter((off) => {
      const z = zoneMap[off.zoneId];
      if (!isZoneInRoleScope(z, role)) return false;
      if (shiftFilter !== 'all' && off.shift !== shiftFilter) return false;
      return true;
    });
  }, [officers, zoneMap, role, shiftFilter]);

  // Scoped Gold Multi-Zone Pass pullers
  const visibleGoldPullers = useMemo(() => {
    return goldPullers.filter((gp) => isZoneInRoleScope(zoneMap[gp.zoneId], role));
  }, [goldPullers, zoneMap, role]);

  const openReassignModal = (officer) => {
    setEditingOfficer(officer);
    setDraftZoneId(officer.zoneId);
    setDraftShift(officer.shift);
    setDraftPost(officer.post);
  };

  const submitReassign = (e) => {
    e.preventDefault();
    if (!editingOfficer) return;
    onReassignOfficer(editingOfficer.id, {
      zoneId: draftZoneId,
      shift: draftShift,
      post: draftPost.trim() || editingOfficer.post,
    });
    setEditingOfficer(null);
  };

  const submitNewStaffAccount = (e) => {
    e.preventDefault();
    if (!isGovernance || !newStaffName.trim() || !newStaffArea.trim()) return;
    onCreateStaffAccount?.({
      name: newStaffName.trim(),
      roleLabel: newStaffRole,
      area: newStaffArea.trim(),
    });
    setNewStaffName('');
    setNewStaffRole(STAFF_ROLE_OPTIONS[0]);
    setNewStaffArea('');
    setIsAccountModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* ================================================================ */}
      {/* EXCLUSIVE SUPER ADMIN GOVERNANCE — Central Account Control       */}
      {/* ================================================================ */}
      {isGovernance && (
        <section
          aria-labelledby="central-staff-control-heading"
          className={`${CARD_CLS} p-5`}
        >
          <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30" />

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#009E5C] ring-1 ring-emerald-200">
                  <UserCog className="h-3.5 w-3.5" /> DTCA কেন্দ্রীয় গভর্নেন্স কর্তৃত্ব
                </span>
                <span className="rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#475569]">
                  শুধুমাত্র সুপার অ্যাডমিন দৃশ্যমান
                </span>
              </div>
              <h2
                id="central-staff-control-heading"
                className="mt-1 text-[19.5px] font-bold tracking-tight text-[#0F2137]"
              >
                কেন্দ্রীয় অ্যাডমিন ও অপারেটর নিয়ন্ত্রণ
              </h2>
              <p className="mt-0.5 text-[12px] text-[#475569]">
                উত্তর ও দক্ষিণ সিটি কর্পোরেশন অ্যাডমিন এবং বুথ অপারেটর অ্যাকাউন্ট অনুমোদন, স্থগিত ও নিয়োগ নিয়ন্ত্রণ
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setIsAccountModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#009E5C] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(0,158,92,0.55)] transition hover:bg-[#00874E]"
            >
              <UserPlus className="h-4 w-4" />
              <span>+ নতুন অ্যাকাউন্ট তৈরি</span>
            </motion.button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-[13px]">
              <thead className="border-b border-[#EFE6D2] text-[11.5px] font-bold text-[#475569]">
                <tr>
                  <th className="pb-3 pr-3">কর্মকর্তা ও আইডি</th>
                  <th className="px-3 pb-3">রোল</th>
                  <th className="px-3 pb-3">নির্ধারিত সিটি / বুথ পরিধি</th>
                  <th className="px-3 pb-3">স্ট্যাটাস</th>
                  <th className="pb-3 pl-3 text-right">গভর্নেন্স অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE6D2]/75">
                {staffAccounts.map((acc) => {
                  const isActive = acc.status === 'active';
                  return (
                    <tr key={acc.id} className="transition-colors hover:bg-[#FBF7EE]/65">
                      <td className="py-3.5 pr-3">
                        <p className="font-bold text-[#0F2137]">{acc.name}</p>
                        <p className="font-en text-[11px] font-semibold text-[#475569]">
                          {acc.code}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${getStaffRoleBadgeStyle(
                            acc.roleLabel
                          )}`}
                        >
                          {acc.roleLabel}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-[12.5px] font-medium text-[#0F2137]">
                        {acc.area}
                      </td>
                      <td className="px-3 py-3.5">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-bold text-[#009E5C] ring-1 ring-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#009E5C]" />
                            সক্রিয়
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11.5px] font-bold text-[#DC2626] ring-1 ring-rose-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                            সাসপেন্ডেড
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => onToggleStaffStatus?.(acc.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-bold transition ${
                            isActive
                              ? 'border border-rose-200 bg-rose-50 text-[#DC2626] hover:bg-rose-100'
                              : 'bg-[#009E5C] text-white shadow-2xs hover:bg-[#00874E]'
                          }`}
                        >
                          {isActive ? (
                            <>
                              <Ban className="h-3.5 w-3.5" />
                              <span>সাসপেন্ড করুন</span>
                            </>
                          ) : (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>পুনরায় সক্রিয় করুন</span>
                            </>
                          )}
                        </motion.button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {/* ================================================================ */}
      {/* SECTION A — Permanent Zones (Area Rules)                         */}
      {/* ================================================================ */}
      <section aria-labelledby="perm-zones-heading" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DEC8] bg-[#FFFCF5] px-3 py-0.5 text-[11px] font-bold text-[#059669]">
              <MapPin className="h-3.5 w-3.5" /> স্থায়ী জোন সীমানা ও ক্যাপাসিটি নীতিমালা
            </span>
            <h2
              id="perm-zones-heading"
              className="mt-1.5 text-[20px] font-bold tracking-tight text-[#0F172A]"
            >
              স্থায়ী সিটি কর্পোরেশন জোনসমূহ ({toBn(scopedZones.length)}টি দৃশ্যমান)
            </h2>
          </div>
          <p className="text-[12px] font-medium text-[#475569]">
            ডিউটি অফিসার পরিবর্তন হলেও জোনের স্থায়ী নিয়ম, ক্যাপাসিটি ও ৫-মিনিট গ্রেস অপরিবর্তিত থাকে
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {scopedZones.map((z) => {
            const pct = Math.min(100, Math.round((z.activeRickshaws / z.capacity) * 100));
            const breaches = breachCountByZone[z.id] || 0;

            return (
              <div key={z.id} className={`${CARD_CLS} flex flex-col justify-between p-5`}>
                <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30" />

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-en text-[11.5px] font-extrabold ${z.badgeCls}`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: z.colorHex }}
                      />
                      {z.code}
                    </span>
                    <span className="rounded-full bg-[#FBF7EE] px-2.5 py-0.5 text-[11px] font-bold text-[#0F172A] ring-1 ring-[#E8DEC8]">
                      {z.plateColor}
                    </span>
                  </div>

                  <h3 className="mt-3 text-[18px] font-bold tracking-tight text-[#0F172A]">
                    {z.name}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#475569]">{z.corridor}</p>
                </div>

                {/* Capacity Bar */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold text-[#475569]">সচল রিকশা / অনুমোদিত সীমা</span>
                    <span className="font-bold text-[#0F172A]">
                      {toBn(z.activeRickshaws)} / {toBn(z.capacity)} ({toBn(pct)}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE6D2]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: z.colorHex,
                      }}
                    />
                  </div>
                </div>

                {/* Grace Time & Active Breaches */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EFE6D2] pt-3 text-[12px]">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 font-bold text-amber-950 ring-1 ring-amber-200/80">
                    <Clock className="h-3.5 w-3.5 text-[#D97706]" />
                    {toBn(z.graceMin)} মিনিট গ্রেস টাইম
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-bold ring-1 ${
                      breaches > 0
                        ? 'bg-rose-50 text-[#DC2626] ring-rose-200'
                        : 'bg-emerald-50 text-[#059669] ring-emerald-200'
                    }`}
                  >
                    <LivePulse color={breaches > 0 ? '#DC2626' : '#059669'} size={5.5} />
                    ব্রেক: {toBn(breaches)}টি
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION B — On-Duty Officer Roster (Shift People)                */}
      {/* ================================================================ */}
      <section aria-labelledby="roster-heading" className={`${CARD_CLS} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#059669]">
              <Shield className="h-3.5 w-3.5" /> শিফটভিত্তিক ট্রাফিক ও জোন ডিউটি রোস্টার
            </span>
            <h2
              id="roster-heading"
              className="mt-0.5 text-[19px] font-bold tracking-tight text-[#0F172A]"
            >
              অন-ডিউটি অফিসার তালিকা ও দায়িত্ব রদবদল
            </h2>
          </div>

          {/* Shift Filter Tabs */}
          <div className="flex flex-wrap gap-1 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] p-1">
            {['all', ...SHIFTS].map((sh) => {
              const active = shiftFilter === sh;
              return (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setShiftFilter(sh)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-bold transition ${
                    active
                      ? 'bg-[#059669] text-white shadow-2xs'
                      : 'text-[#475569] hover:bg-[#F59E0B]/15 hover:text-[#0F172A]'
                  }`}
                >
                  {sh === 'all' ? 'সব শিফট' : sh}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[690px] text-left text-[13px]">
            <thead className="border-b border-[#EFE6D2] text-[11.5px] font-bold text-[#475569]">
              <tr>
                <th className="pb-3 pr-3">অফিসার ও র‍্যাঙ্ক</th>
                <th className="px-3 pb-3">শিফট</th>
                <th className="px-3 pb-3">দায়িত্বপ্রাপ্ত জোন ও চেকপোস্ট</th>
                <th className="px-3 pb-3">কল-সাইন ও ফোন</th>
                <th className="px-3 pb-3 text-center">লাইভ অ্যালার্ট</th>
                <th className="pb-3 pl-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE6D2]/70">
              {visibleOfficers.map((off) => {
                const z = zoneMap[off.zoneId];
                const zoneAlerts = breachCountByZone[off.zoneId] || 0;

                return (
                  <tr key={off.id} className="transition-colors hover:bg-[#FBF7EE]/65">
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0F172A] text-[#F59E0B]">
                          <Shield className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-bold text-[#0F172A]">{off.name}</p>
                          <span className="inline-block rounded-md bg-[#F59E0B]/15 px-1.5 py-0.2 text-[10.5px] font-bold text-amber-950">
                            {off.rank}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-[#0F172A]">{off.shift}</td>
                    <td className="px-3 py-3.5">
                      <span className="font-en text-[11.5px] font-extrabold text-[#059669]">
                        {z?.code || off.zoneId}
                      </span>
                      <span className="ml-1.5 font-bold text-[#0F172A]">({z?.name})</span>
                      <p className="text-[11.5px] text-[#475569]">{off.post}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="font-en rounded-md bg-[#FBF7EE] px-2 py-0.5 text-[11px] font-bold text-[#0F172A] ring-1 ring-[#E8DEC8]">
                        {off.callSign}
                      </span>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] text-[#475569]">
                        <Phone className="h-3 w-3 text-[#059669]" /> {off.phone}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                          zoneAlerts > 0
                            ? 'bg-rose-50 text-[#DC2626] ring-1 ring-rose-200'
                            : 'bg-emerald-50 text-[#059669] ring-1 ring-emerald-200'
                        }`}
                      >
                        {toBn(zoneAlerts)}টি
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      {isGovernance ? (
                        <GovernanceReadOnlyBadge />
                      ) : p.appointOfficers ? (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => openReassignModal(off)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1.5 text-[12px] font-bold text-[#0F172A] transition hover:border-[#F59E0B] hover:bg-[#F59E0B]/15"
                        >
                          <RefreshCw className="h-3.5 w-3.5 text-[#059669]" />
                          <span>অফিসার পরিবর্তন</span>
                        </motion.button>
                      ) : (
                        <span
                          title="অফিসার রদবদলের অনুমতি শুধুমাত্র সিটি অ্যাডমিনের"
                          className="inline-flex cursor-not-allowed items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-1.5 text-[11px] font-semibold text-[#475569]/65"
                        >
                          <Lock className="h-3 w-3 text-[#F59E0B]" /> রোল লকড
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION C — Multi-Zone Access (Gold Pass) Panel                  */}
      {/* ================================================================ */}
      <section aria-labelledby="gold-pass-heading" className={`${CARD_CLS} p-5`}>
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-35" />
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-950 ring-1 ring-amber-300/80">
              <Award className="h-3.5 w-3.5 text-[#D97706]" /> মাল্টি-জোন অ্যাক্সেস (Gold Badge)
            </span>
            <h2
              id="gold-pass-heading"
              className="mt-1 text-[19px] font-bold tracking-tight text-[#0F172A]"
            >
              উচ্চ-বিশ্বাসযোগ্য চালকদের গোল্ড মাল্টি-জোন পাস অনুমোদন ও রিভোক
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-bold">
            <span className="rounded-full bg-[#FBF7EE] px-2.5 py-1 text-[#0F172A] ring-1 ring-[#E8DEC8]">
              যোগ্যতা: Trust Score ≥ ৮৫
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[#059669] ring-1 ring-emerald-200">
              ০ ভায়োলেশন / ৩০ দিন • ০ বকেয়া ফাইন
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3.5 md:grid-cols-2">
          {visibleGoldPullers.map((gp) => {
            const z = zoneMap[gp.zoneId];
            const isApproved = gp.status === 'approved';

            return (
              <div
                key={gp.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isApproved
                    ? 'border-[#F59E0B]/55 bg-gradient-to-br from-[#FFFDF7] to-[#FEF3C7]/45'
                    : 'border-[#E8DEC8] bg-[#FBF7EE]/65'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-100 text-[12px] font-extrabold text-amber-950 ring-2 ring-[#F59E0B]/60">
                      {gp.initials}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-[14.5px] font-bold text-[#0F172A]">{gp.puller}</h3>
                        {isApproved && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2 py-0.2 text-[10px] font-extrabold text-white">
                            <Star className="h-2.5 w-2.5 fill-white" /> গোল্ড পাস সক্রিয়
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#475569]">
                        <b className="font-en text-[#0F172A]">{gp.plate}</b> • {z?.code} •{' '}
                        {gp.garage}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-xl bg-emerald-50 px-2.5 py-1 text-[12px] font-extrabold text-[#059669] ring-1 ring-emerald-200">
                    ট্রাস্ট {toBn(gp.trustScore)}/১০০
                  </span>
                </div>

                {/* Eligibility Verification Chips */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                  <span className="rounded-lg bg-white px-2 py-0.5 text-[#059669] ring-1 ring-[#E8DEC8]">
                    ✓ {toBn(gp.violations30d)} ভায়োলেশন / ৩০ দিন
                  </span>
                  <span className="rounded-lg bg-white px-2 py-0.5 text-[#059669] ring-1 ring-[#E8DEC8]">
                    ✓ {toBn(gp.unpaidFines)}৳ বকেয়া ফাইন
                  </span>
                  <span className="rounded-lg bg-white px-2 py-0.5 text-[#475569] ring-1 ring-[#E8DEC8]">
                    {toBn(gp.trips30d)}টি সফল ট্রিপ
                  </span>
                </div>

                {/* Approve / Revoke Action Row */}
                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#EFE6D2] pt-3">
                  <span className="text-[11.5px] font-semibold text-[#475569]">
                    {isApproved
                      ? 'DNCC ও DSCC সংযোগ জোনে চলাচল বৈধ'
                      : gp.status === 'revoked'
                      ? 'গোল্ড পাস সাময়িক স্থগিত (একক জোনে সীমাবদ্ধ)'
                      : 'মাল্টি-জোন পাসের সব শর্ত পূরণ করেছে'}
                  </span>

                  {isGovernance ? (
                    <GovernanceReadOnlyBadge className="shrink-0" />
                  ) : p.manageGoldPass ? (
                    isApproved ? (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onToggleGoldPass(gp.id, 'revoked')}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[12px] font-bold text-[#DC2626] transition hover:bg-rose-100"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        <span>রিভোক করুন</span>
                      </motion.button>
                    ) : (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onToggleGoldPass(gp.id, 'approved')}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#059669] px-3.5 py-1.5 text-[12px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                        <span>অনুমোদন দিন</span>
                      </motion.button>
                    )
                  ) : (
                    <span
                      title="গোল্ড পাস অনুমোদন/রিভোক শুধুমাত্র সিটি অ্যাডমিনের এখতিয়ার"
                      className="inline-flex shrink-0 cursor-not-allowed items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-1.5 text-[11px] font-semibold text-[#475569]/65"
                    >
                      <Lock className="h-3 w-3 text-[#F59E0B]" /> রোল লকড
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================ */}
      {/* OFFICER REASSIGN MODAL (Updates roster cleanly without data loss)*/}
      {/* ================================================================ */}
      <AnimatePresence>
        {editingOfficer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/35 p-4 backdrop-blur-xs"
            onClick={() => setEditingOfficer(null)}
          >
            <motion.form
              onSubmit={submitReassign}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-5 shadow-[0_24px_54px_-16px_rgba(15,23,42,0.35)]"
            >
              <FolkCornerAccent className="absolute -right-2 -top-2 opacity-40" />

              <div className="flex items-start justify-between gap-2 border-b border-[#EFE6D2] pb-3">
                <div>
                  <span className="text-[11px] font-bold text-[#059669]">
                    ডিউটি অফিসার দায়িত্ব রদবদল
                  </span>
                  <h3 className="text-[17.5px] font-bold text-[#0F172A]">
                    {editingOfficer.name} ({editingOfficer.rank})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingOfficer(null)}
                  className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-[#FBF7EE] text-[#475569] hover:text-[#0F172A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3.5 text-[13px]">
                <div>
                  <label
                    htmlFor="reassign-zone"
                    className="block text-[12px] font-bold text-[#0F172A]"
                  >
                    দায়িত্বপ্রাপ্ত জোন নির্বাচন করুন
                  </label>
                  <select
                    id="reassign-zone"
                    value={draftZoneId}
                    onChange={(e) => setDraftZoneId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2.5 font-semibold text-[#0F172A] outline-none focus:border-[#059669]"
                  >
                    {scopedZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.code} — {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reassign-shift"
                    className="block text-[12px] font-bold text-[#0F172A]"
                  >
                    ডিউটি শিফট
                  </label>
                  <select
                    id="reassign-shift"
                    value={draftShift}
                    onChange={(e) => setDraftShift(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2.5 font-semibold text-[#0F172A] outline-none focus:border-[#059669]"
                  >
                    {SHIFTS.map((sh) => (
                      <option key={sh} value={sh}>
                        {sh}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reassign-post"
                    className="block text-[12px] font-bold text-[#0F172A]"
                  >
                    চেকপোস্ট / মোড়ের অবস্থান
                  </label>
                  <input
                    id="reassign-post"
                    type="text"
                    value={draftPost}
                    onChange={(e) => setDraftPost(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2.5 font-semibold text-[#0F172A] outline-none focus:border-[#059669]"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#EFE6D2] pt-3.5">
                <button
                  type="button"
                  onClick={() => setEditingOfficer(null)}
                  className="cursor-pointer rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-4 py-2 text-[12.5px] font-bold text-[#475569]"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-[#059669] px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
                >
                  রদবদল সংরক্ষণ করুন
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================ */}
      {/* SUPER ADMIN MODAL — Create New Staff Account                     */}
      {/* ================================================================ */}
      <AnimatePresence>
        {isGovernance && isAccountModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2137]/35 p-4 backdrop-blur-xs"
            onClick={() => setIsAccountModalOpen(false)}
          >
            <motion.form
              onSubmit={submitNewStaffAccount}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-5 text-[#0F2137] shadow-[0_24px_54px_-16px_rgba(15,33,55,0.3)]"
            >
              <div aria-hidden="true" className="absolute inset-x-0 top-0 flex h-[3px]">
                <span className="flex-1 bg-[#0F2137]" />
                <span className="flex-1 bg-[#009E5C]" />
                <span className="flex-1 bg-[#F59E0B]" />
              </div>

              <div className="flex items-start justify-between gap-2 border-b border-[#EFE6D2] pb-3 pt-1">
                <div>
                  <span className="text-[11px] font-bold text-[#009E5C]">
                    DTCA কেন্দ্রীয় গভর্নেন্স • নতুন স্টাফ নিয়োগ
                  </span>
                  <h3 className="mt-0.5 text-[18px] font-bold text-[#0F2137]">
                    নতুন অ্যাডমিন / অপারেটর অ্যাকাউন্ট তৈরি
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAccountModalOpen(false)}
                  className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-[#FBF7EE] text-[#475569] hover:text-[#0F2137]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3.5 text-[13px]">
                <div>
                  <label
                    htmlFor="new-staff-name"
                    className="block text-[12px] font-bold text-[#0F2137]"
                  >
                    পূর্ণ নাম (নাম)
                  </label>
                  <input
                    id="new-staff-name"
                    type="text"
                    required
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    placeholder="যেমন: রাশেদুল করিম"
                    className="mt-1 w-full rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2.5 font-semibold text-[#0F2137] outline-none transition focus:border-[#009E5C] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-staff-role"
                    className="block text-[12px] font-bold text-[#0F2137]"
                  >
                    দায়িত্বের রোল
                  </label>
                  <select
                    id="new-staff-role"
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2.5 font-semibold text-[#0F2137] outline-none transition focus:border-[#009E5C] focus:bg-white"
                  >
                    {STAFF_ROLE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="new-staff-area"
                    className="block text-[12px] font-bold text-[#0F2137]"
                  >
                    নির্ধারিত এরিয়া / সিটি জোন বা বুথ
                  </label>
                  <input
                    id="new-staff-area"
                    type="text"
                    required
                    value={newStaffArea}
                    onChange={(e) => setNewStaffArea(e.target.value)}
                    placeholder="যেমন: মিরপুর ১০ সিটি বুথ-০৩ কাউন্টার"
                    className="mt-1 w-full rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2.5 font-semibold text-[#0F2137] outline-none transition focus:border-[#009E5C] focus:bg-white"
                  />
                </div>
              </div>

              <p className="mt-3.5 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE] px-3 py-2 text-[11.5px] font-medium text-[#475569]">
                অ্যাকাউন্ট তৈরি হলে তাৎক্ষণিকভাবে সক্রিয় হবে এবং অপরিবর্তনীয় অ্যাডমিন অডিট লগে রেকর্ড যুক্ত হবে।
              </p>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#EFE6D2] pt-3.5">
                <button
                  type="button"
                  onClick={() => setIsAccountModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-4 py-2 text-[12.5px] font-bold text-[#475569]"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-[#009E5C] px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-[#00874E]"
                >
                  অ্যাকাউন্ট তৈরি করুন
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
