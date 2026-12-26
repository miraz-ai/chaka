import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  IdCard,
  ScanQrCode,
  Check,
  Ban,
  Lock,
  RefreshCw,
  BadgeCheck,
  Clock,
  Plus,
  X,
} from 'lucide-react';
import { FolkCornerAccent, RealisticQrSvg } from '../landing/primitives';
import GovernanceReadOnlyBadge from './GovernanceReadOnlyBadge';
import { isZoneInRoleScope, toBn } from './adminRbacData';

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const PLATE_BADGE_STYLE = {
  'সবুজ প্লেট': 'bg-emerald-50 text-[#059669] ring-emerald-200',
  'হলুদ প্লেট': 'bg-amber-50 text-amber-950 ring-amber-300',
  'টিল প্লেট': 'bg-teal-50 text-teal-900 ring-teal-300',
};

const STAGE_STATUS_META = {
  pending_booth: {
    label: 'বুথ যাচাই বাকি',
    cls: 'bg-amber-50 text-amber-900 ring-amber-300',
  },
  booth_verified: {
    label: 'বুথ যাচাই সম্পন্ন',
    cls: 'bg-sky-50 text-sky-900 ring-sky-200',
  },
  approved: {
    label: 'চূড়ান্ত অনুমোদিত',
    cls: 'bg-emerald-50 text-[#059669] ring-emerald-200',
  },
  rejected: {
    label: 'বাতিলকৃত',
    cls: 'bg-rose-50 text-[#DC2626] ring-rose-200',
  },
};

const ZONE_ORDER = ['DNCC-ZA', 'DSCC-ZA', 'DNCC-ZB'];

/**
 * Tab 4: `নিবন্ধন ও QR` (#1 Assisted Booth Registration + NID, #2 Tamper-Proof QR & Clone Detection)
 */
export default function RegistrationQrTab({
  role,
  zones,
  boothQueue,
  qrRegistry,
  onCreateRegistration,
  onBoothVerify,
  onFinalDecision,
  onRevokeQr,
  onReissueQr,
}) {
  const p = role.permissions;
  const isGovernance = role.id === 'super_admin';

  // Exclusively accessible to booth_operator and city_admin (dncc_admin / dscc_admin) — locked in Read-Only mode for super_admin
  const canCreateApplication =
    !isGovernance &&
    Boolean(p.boothVerifyRegistration) &&
    ['booth_operator', 'dncc_admin', 'dscc_admin', 'city_admin'].includes(role.id);

  const zoneMap = useMemo(() => {
    const m = {};
    zones.forEach((z) => {
      m[z.id] = z;
    });
    return m;
  }, [zones]);

  // Ordered zones (`DNCC Zone-A`, `DSCC Zone-A`, `DNCC Zone-B`) scoped to role jurisdiction
  const selectableZones = useMemo(() => {
    const ordered = ZONE_ORDER.map((id) => zoneMap[id]).filter(Boolean);
    const scoped = ordered.filter((z) => isZoneInRoleScope(z, role));
    return scoped.length > 0 ? scoped : ordered;
  }, [zoneMap, role]);

  const [modalOpen, setModalOpen] = useState(false);
  const [driverName, setDriverName] = useState('');
  const [nidNumber, setNidNumber] = useState('');
  const [garageName, setGarageName] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState('');
  const [formError, setFormError] = useState('');

  const activeFormZone =
    selectableZones.find((z) => z.id === selectedZoneId) || selectableZones[0] || zones[0];
  const autoPlateColor = activeFormZone?.plateColor || 'হলুদ প্লেট';
  const autoPlateTone =
    PLATE_BADGE_STYLE[autoPlateColor] || 'bg-amber-50 text-amber-950 ring-amber-300';

  const openNewApplicationModal = () => {
    if (!canCreateApplication) return;
    setDriverName('');
    setNidNumber('');
    setGarageName('');
    setSelectedZoneId((selectableZones[0] || zones[0])?.id || 'DNCC-ZA');
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmitApplication = (e) => {
    e.preventDefault();
    if (!canCreateApplication) return;

    const cleanDriver = driverName.trim();
    const cleanNid = nidNumber.trim();
    const cleanGarage = garageName.trim();

    if (!cleanDriver) {
      setFormError('চালকের পূর্ণ নাম লিখুন।');
      return;
    }
    if (!cleanNid || cleanNid.length < 8) {
      setFormError('বৈধ NID নম্বর লিখুন (কমপক্ষে ৮–১০ সংখ্যা)।');
      return;
    }
    if (!cleanGarage) {
      setFormError('সংযুক্ত গ্যারেজের নাম লিখুন।');
      return;
    }

    onCreateRegistration?.({
      puller: cleanDriver,
      nid: cleanNid,
      garage: cleanGarage,
      zoneId: activeFormZone.id,
    });
    setModalOpen(false);
  };

  const visibleBoothQueue = useMemo(
    () => boothQueue.filter((item) => isZoneInRoleScope(zoneMap[item.zoneId], role)),
    [boothQueue, zoneMap, role]
  );

  const visibleQrRegistry = useMemo(
    () => qrRegistry.filter((item) => isZoneInRoleScope(zoneMap[item.zoneId], role)),
    [qrRegistry, zoneMap, role]
  );

  return (
    <div className="space-y-6">
      {/* ================================================================ */}
      {/* #1 Registration & NID Assisted Booth Queue                       */}
      {/* ================================================================ */}
      <section aria-labelledby="booth-reg-heading" className={`${CARD_CLS} p-5`}>
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30" />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-bold text-[#059669] ring-1 ring-emerald-200">
              <IdCard className="h-3.5 w-3.5" /> ফিচার #০১ • সিটি কর্পোরেশন সহায়তা বুথ ও NID অনবোর্ডিং
            </span>
            <h2
              id="booth-reg-heading"
              className="mt-1 text-[19px] font-bold tracking-tight text-[#0F172A]"
            >
              বুথ নিবন্ধন কিউ ({toBn(visibleBoothQueue.length)}টি আবেদন)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1.5 text-[11.5px] font-semibold text-[#475569]">
              RBAC নিয়ম: <b className="text-[#0F172A]">বুথ অপারেটর</b> আবেদন এন্ট্রি ও যাচাই করেন →{' '}
              <b className="text-[#059669]">সিটি অ্যাডমিন (DNCC/DSCC)</b> চূড়ান্ত অনুমোদন দেন
            </div>

            {isGovernance ? (
              <GovernanceReadOnlyBadge className="py-2" />
            ) : canCreateApplication ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={openNewApplicationModal}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                <span>+ নতুন নিবন্ধন আবেদন</span>
              </motion.button>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2 text-[11.5px] font-semibold text-[#475569]/70">
                <Lock className="h-3.5 w-3.5 text-[#F59E0B]" /> নতুন নিবন্ধন লকড
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {visibleBoothQueue.map((app) => {
            const z = zoneMap[app.zoneId];
            const plateTone =
              PLATE_BADGE_STYLE[app.plateColor] || 'bg-amber-50 text-amber-950 ring-amber-300';
            const stageMeta = STAGE_STATUS_META[app.stage] || STAGE_STATUS_META.pending_booth;

            return (
              <div
                key={app.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE]/75 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-en rounded-md bg-[#0F172A] px-2 py-0.5 text-[10.5px] font-extrabold text-amber-300">
                      {app.id}
                    </span>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${stageMeta.cls}`}
                      >
                        {stageMeta.label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ring-1 ${plateTone}`}
                      >
                        {app.plateColor}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-100 text-[12px] font-extrabold text-emerald-900 ring-1 ring-emerald-300">
                      {app.initials}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-[15px] font-bold text-[#0F172A]">{app.puller}</h3>
                      <p className="truncate text-[11.5px] text-[#475569]">{app.booth}</p>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1 rounded-xl border border-[#EFE6D2] bg-[#FFFCF5] p-2.5 text-[11.5px]">
                    <p className="flex items-center justify-between">
                      <span className="text-[#475569]">NID নম্বর:</span>
                      <span className="font-bold text-[#0F172A]">{app.nid}</span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="text-[#475569]">প্রস্তাবিত প্লেট:</span>
                      <span className="font-en font-extrabold text-[#059669]">
                        {app.proposedPlate} ({z?.code})
                      </span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="text-[#475569]">সংযুক্ত গ্যারেজ:</span>
                      <span className="font-bold text-[#0F172A]">{app.garage}</span>
                    </p>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10.5px] font-bold">
                    {app.nidVerified === false && app.stage === 'pending_booth' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-amber-900 ring-1 ring-amber-300">
                        <Clock className="h-3 w-3" /> বুথ যাচাই বাকি
                      </span>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[#059669] ring-1 ring-emerald-200">
                          <BadgeCheck className="h-3 w-3" /> NID যাচাইকৃত
                        </span>
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-950 ring-1 ring-amber-200">
                          ✓ {app.photoMatch}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* RBAC-Gated Workflow Actions (Final approval strictly City Admin DNCC/DSCC; Read-Only for Super Admin) */}
                <div className="mt-4 border-t border-[#EFE6D2] pt-3">
                  {app.stage === 'approved' ? (
                    <span className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-50 py-2 text-[12px] font-bold text-[#059669] ring-1 ring-emerald-200">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                      চূড়ান্ত অনুমোদিত ও QR ইস্যুকৃত
                    </span>
                  ) : app.stage === 'rejected' ? (
                    <span className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-50 py-2 text-[12px] font-bold text-[#DC2626] ring-1 ring-rose-200">
                      <Ban className="h-3.5 w-3.5" /> আবেদন বাতিলকৃত
                    </span>
                  ) : isGovernance ? (
                    <GovernanceReadOnlyBadge className="w-full py-2" />
                  ) : app.stage === 'pending_booth' && !p.finalApproveRegistration ? (
                    p.boothVerifyRegistration ? (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onBoothVerify(app.id)}
                        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] py-2 text-[12px] font-bold text-white shadow-xs transition hover:bg-amber-600"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                        <span>বুথ যাচাই ও অ্যাডমিনে প্রেরণ</span>
                      </motion.button>
                    ) : (
                      <span className="flex w-full items-center justify-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] py-2 text-[11.5px] font-semibold text-[#475569]/70">
                        <Lock className="h-3.5 w-3.5 text-[#F59E0B]" /> রোল লকড
                      </span>
                    )
                  ) : p.finalApproveRegistration ? (
                    <div className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onFinalDecision(app.id, 'approved')}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#059669] py-2 text-[12px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                        <span>অনুমোদন</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onFinalDecision(app.id, 'rejected')}
                        className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] font-bold text-[#DC2626] transition hover:bg-rose-100"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        <span>বাতিল</span>
                      </motion.button>
                    </div>
                  ) : (
                    <span
                      title="চূড়ান্ত অনুমোদনের ক্ষমতা শুধুমাত্র সিটি অ্যাডমিনের (DNCC/DSCC)"
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] py-2 text-[11.5px] font-semibold text-amber-950"
                    >
                      <Lock className="h-3.5 w-3.5 text-[#F59E0B]" />
                      বুথ যাচাই সম্পন্ন • সিটি অ্যাডমিন অনুমোদনের অপেক্ষায়
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================ */}
      {/* #2 Tamper-Proof QR Plates & Clone Detection                      */}
      {/* ================================================================ */}
      <section aria-labelledby="qr-registry-heading" className={`${CARD_CLS} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-0.5 text-[11px] font-bold text-amber-950 ring-1 ring-amber-300/80">
              <ScanQrCode className="h-3.5 w-3.5 text-[#D97706]" /> ফিচার #০২ • টেম্পার-প্রুফ QR প্লেট ও ক্লোন ডিটেকশন
            </span>
            <h2
              id="qr-registry-heading"
              className="mt-1 text-[19px] font-bold tracking-tight text-[#0F172A]"
            >
              সক্রিয় QR প্লেট রেজিস্ট্রি ({toBn(visibleQrRegistry.length)}টি প্লেট)
            </h2>
          </div>

          {isGovernance ? (
            <GovernanceReadOnlyBadge className="py-2" />
          ) : p.issueRevokeQr ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onReissueQr(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              <span>নতুন প্লেট ইস্যু</span>
            </motion.button>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-2 text-[11.5px] font-semibold text-[#475569]/70">
              <Lock className="h-3.5 w-3.5 text-[#F59E0B]" /> প্লেট ইস্যু লকড (সিটি অ্যাডমিন)
            </span>
          )}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-[13px]">
            <thead className="border-b border-[#EFE6D2] text-[11.5px] font-bold text-[#475569]">
              <tr>
                <th className="pb-3 pr-3">QR ও প্লেট আইডি</th>
                <th className="px-3 pb-3">চালক ও গ্যারেজ</th>
                <th className="px-3 pb-3">স্ট্যাটাস ও বকেয়া</th>
                <th className="px-3 pb-3 text-center">৩০ দিনে স্ক্যান</th>
                <th className="px-3 pb-3">নিরাপত্তা পর্যবেক্ষণ</th>
                <th className="pb-3 pl-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE6D2]/75">
              {visibleQrRegistry.map((qr) => {
                const z = zoneMap[qr.zoneId];
                const unpaidCount = Number(qr.unpaidChallans ?? 0);
                const isAutoSuspended =
                  qr.status !== 'রিভোকড' && unpaidCount >= 3;
                const derivedStatus = isAutoSuspended
                  ? 'স্থগিত (বকেয়া চালান)'
                  : qr.status;
                const derivedNote = isAutoSuspended
                  ? '৩+ বকেয়া ই-চালান — স্বয়ংক্রিয়ভাবে স্থগিত'
                  : qr.note;

                const plateTone =
                  PLATE_BADGE_STYLE[qr.plateColor] || 'bg-amber-50 text-amber-950 ring-amber-300';
                const statusTone =
                  derivedStatus === 'স্থগিত (বকেয়া চালান)'
                    ? 'bg-red-100 text-[#DC2626] ring-red-300'
                    : derivedStatus === 'সক্রিয়'
                    ? 'bg-emerald-50 text-[#059669] ring-emerald-200'
                    : derivedStatus === 'ক্লোন-ফ্ল্যাগড'
                    ? 'bg-rose-100 text-[#DC2626] ring-rose-300'
                    : 'bg-slate-100 text-[#475569] ring-slate-300';

                return (
                  <tr
                    key={qr.id}
                    className={`transition-colors ${
                      isAutoSuspended
                        ? 'bg-rose-50/45 hover:bg-rose-50/75'
                        : 'hover:bg-[#FBF7EE]/65'
                    }`}
                  >
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-lg border border-[#E8DEC8] bg-white p-1">
                          <RealisticQrSvg size={32} />
                        </span>
                        <div>
                          <p className="font-en text-[13.5px] font-extrabold text-[#0F172A]">
                            {qr.plate}
                          </p>
                          <span
                            className={`mt-0.5 inline-block rounded-full px-2 py-0.2 text-[10px] font-bold ring-1 ${plateTone}`}
                          >
                            {qr.plateColor} • {z?.code}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-bold text-[#0F172A]">{qr.puller}</p>
                      <p className="text-[11.5px] text-[#475569]">{qr.garage}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${statusTone}`}
                        >
                          {derivedStatus}
                        </span>
                        <span
                          className={`text-[11px] font-semibold ${
                            unpaidCount >= 3 ? 'text-[#DC2626]' : 'text-[#475569]'
                          }`}
                        >
                          বকেয়া চালান: {toBn(unpaidCount)}টি
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-center font-bold text-[#0F172A]">
                      {toBn(qr.scans30d)} বার
                    </td>
                    <td className="max-w-[260px] px-3 py-3.5 text-[12px] text-[#475569]">
                      <span
                        className={
                          isAutoSuspended || derivedStatus === 'ক্লোন-ফ্ল্যাগড'
                            ? 'font-bold text-[#DC2626]'
                            : ''
                        }
                      >
                        {derivedNote}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      {isGovernance ? (
                        <GovernanceReadOnlyBadge />
                      ) : !p.issueRevokeQr ? (
                        <span className="inline-flex items-center gap-1 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-2.5 py-1.5 text-[11px] font-semibold text-[#475569]/70">
                          <Lock className="h-3 w-3 text-[#F59E0B]" /> রোল লকড
                        </span>
                      ) : qr.status === 'রিভোকড' ? (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => onReissueQr(qr.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#059669] px-3 py-1.5 text-[11.5px] font-bold text-white transition hover:bg-emerald-700"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>নতুন প্লেট ইস্যু</span>
                        </motion.button>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => onRevokeQr(qr.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11.5px] font-bold text-[#DC2626] transition hover:bg-rose-100"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          <span>QR রিভোক করুন</span>
                        </motion.button>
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
      {/* MODAL: `+ নতুন নিবন্ধন আবেদন` (Booth Operator / City & Super Admin) */}
      {/* ================================================================ */}
      <AnimatePresence>
        {modalOpen && canCreateApplication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-reg-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[460px] overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.3)]"
            >
              {/* Top Rickshaw-Heritage Accent Line */}
              <div aria-hidden="true" className="flex h-[3px] w-full">
                <span className="flex-1 bg-[#059669]" />
                <span className="flex-1 bg-[#F59E0B]" />
                <span className="flex-1 bg-[#DC2626]" />
              </div>

              <div className="flex items-start justify-between gap-3 border-b border-[#EFE6D2] px-5 py-4">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#059669] ring-1 ring-emerald-200">
                    <IdCard className="h-3 w-3" /> সিটি কর্পোরেশন বুথ অনবোর্ডিং
                  </span>
                  <h3
                    id="new-reg-modal-title"
                    className="mt-1 text-[18px] font-bold text-[#0F172A]"
                  >
                    নতুন রিকশা ও চালক নিবন্ধন আবেদন
                  </h3>
                  <p className="text-[12px] text-[#475569]">
                    আবেদনকারীর তথ্য জমা দিলে কিউয়ের শুরুতে “বুথ যাচাই বাকি” হিসেবে যুক্ত হবে।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="বন্ধ করুন"
                  className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-[#E8DEC8] bg-[#FBF7EE] text-[#475569] transition hover:text-[#0F172A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitApplication} className="space-y-3.5 px-5 py-4">
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-[12px] font-semibold text-[#DC2626]">
                    {formError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="reg-driver-name"
                    className="mb-1 block text-[12.5px] font-bold text-[#0F172A]"
                  >
                    চালকের পূর্ণ নাম (Driver Name)
                  </label>
                  <input
                    id="reg-driver-name"
                    type="text"
                    value={driverName}
                    onChange={(e) => {
                      setDriverName(e.target.value);
                      setFormError('');
                    }}
                    placeholder="যেমন: মোঃ আলমগীর হোসেন"
                    required
                    className="h-10 w-full rounded-xl border border-[#E8DEC8] bg-white px-3.5 text-[13.5px] font-medium text-[#0F172A] outline-none transition focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-nid-number"
                    className="mb-1 block text-[12.5px] font-bold text-[#0F172A]"
                  >
                    জাতীয় পরিচয়পত্র নম্বর (NID Number)
                  </label>
                  <input
                    id="reg-nid-number"
                    type="text"
                    value={nidNumber}
                    onChange={(e) => {
                      setNidNumber(e.target.value);
                      setFormError('');
                    }}
                    placeholder="যেমন: ১৯৯৪২৬১৮৪৫০১২"
                    required
                    className="h-10 w-full rounded-xl border border-[#E8DEC8] bg-white px-3.5 text-[13.5px] font-medium text-[#0F172A] outline-none transition focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-garage-name"
                    className="mb-1 block text-[12.5px] font-bold text-[#0F172A]"
                  >
                    সংযুক্ত গ্যারেজের নাম (Garage Name)
                  </label>
                  <input
                    id="reg-garage-name"
                    type="text"
                    list="chaka-known-garages"
                    value={garageName}
                    onChange={(e) => {
                      setGarageName(e.target.value);
                      setFormError('');
                    }}
                    placeholder="যেমন: মায়ের দোয়া গ্যারেজ"
                    required
                    className="h-10 w-full rounded-xl border border-[#E8DEC8] bg-white px-3.5 text-[13.5px] font-medium text-[#0F172A] outline-none transition focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/15"
                  />
                  <datalist id="chaka-known-garages">
                    <option value="মায়ের দোয়া গ্যারেজ" />
                    <option value="শাপলা রিকশা ডিপো" />
                    <option value="মিরপুর একতা গ্যারেজ" />
                    <option value="বিসমিল্লাহ রিকশা ডিপো" />
                  </datalist>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-zone-select"
                      className="mb-1 block text-[12.5px] font-bold text-[#0F172A]"
                    >
                      অনুমোদিত জোন নির্বাচন
                    </label>
                    <select
                      id="reg-zone-select"
                      value={activeFormZone?.id || ''}
                      onChange={(e) => setSelectedZoneId(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#E8DEC8] bg-white px-3 text-[13px] font-bold text-[#0F172A] outline-none transition focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/15"
                    >
                      {selectableZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.code} ({z.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="mb-1 block text-[12.5px] font-bold text-[#0F172A]">
                      প্লেট রঙ (জোন অনুযায়ী অটো)
                    </span>
                    <div className="flex h-10 items-center justify-between rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ring-1 ${autoPlateTone}`}
                      >
                        {autoPlateColor}
                      </span>
                      <span className="text-[11px] font-semibold text-[#475569]">স্বয়ংক্রিয় ✓</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE] px-3.5 py-2.5 text-[11.5px] text-[#475569]">
                  প্রাথমিক স্ট্যাটাস:{' '}
                  <b className="text-amber-900">বুথ যাচাই বাকি</b> • চূড়ান্ত QR প্লেট অনুমোদন শুধুমাত্র{' '}
                  <b className="text-[#059669]">সিটি অ্যাডমিন (DNCC/DSCC)</b> প্রদান করবেন।
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-[#EFE6D2] pt-3.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="h-10 cursor-pointer rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-4 text-[13px] font-bold text-[#475569] transition hover:text-[#0F172A]"
                  >
                    বাতিল
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#059669] px-4 text-[13px] font-bold text-white shadow-xs transition hover:bg-emerald-700"
                  >
                    <Plus className="h-4 w-4" />
                    <span>কিউতে আবেদন যুক্ত করুন</span>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
