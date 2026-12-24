import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  IdCard,
  ScanQrCode,
  Check,
  Ban,
  Lock,
  RefreshCw,
  BadgeCheck,
  Plus,
} from 'lucide-react';
import { FolkCornerAccent, RealisticQrSvg } from '../landing/primitives';
import { isZoneInRoleScope, toBn } from './adminRbacData';

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const PLATE_BADGE_STYLE = {
  'সবুজ প্লেট': 'bg-emerald-50 text-[#059669] ring-emerald-200',
  'হলুদ প্লেট': 'bg-amber-50 text-amber-950 ring-amber-300',
  'টিল প্লেট': 'bg-teal-50 text-teal-900 ring-teal-300',
};

/**
 * Tab 4: `নিবন্ধন ও QR` (#1 Assisted Booth Registration + NID, #2 Tamper-Proof QR & Clone Detection)
 */
export default function RegistrationQrTab({
  role,
  zones,
  boothQueue,
  qrRegistry,
  onBoothVerify,
  onFinalDecision,
  onRevokeQr,
  onReissueQr,
}) {
  const p = role.permissions;

  const zoneMap = useMemo(() => {
    const m = {};
    zones.forEach((z) => {
      m[z.id] = z;
    });
    return m;
  }, [zones]);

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

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-4">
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

          <div className="rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1.5 text-[11.5px] font-semibold text-[#475569]">
            RBAC নিয়ম: <b className="text-[#0F172A]">বুথ অপারেটর</b> কাগজপত্র যাচাই ও ফরোয়ার্ড করেন →{' '}
            <b className="text-[#059669]">সিটি/সুপার অ্যাডমিন</b> চূড়ান্ত অনুমোদন দেন
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {visibleBoothQueue.map((app) => {
            const z = zoneMap[app.zoneId];
            const plateTone =
              PLATE_BADGE_STYLE[app.plateColor] || 'bg-amber-50 text-amber-950 ring-amber-300';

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
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ring-1 ${plateTone}`}>
                      {app.plateColor}
                    </span>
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
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[#059669] ring-1 ring-emerald-200">
                      <BadgeCheck className="h-3 w-3" /> NID যাচাইকৃত
                    </span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-950 ring-1 ring-amber-200">
                      ✓ {app.photoMatch}
                    </span>
                  </div>
                </div>

                {/* RBAC-Gated Workflow Actions */}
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
                        <Lock className="h-3.5 w-3.5 text-[#F59E0B]" /> রোল লকড (বুথ/অ্যাডমিন প্রয়োজন)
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
                      title="চূড়ান্ত অনুমোদনের ক্ষমতা শুধুমাত্র সিটি/সুপার অ্যাডমিনের"
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E8DEC8] bg-[#FFFCF5] py-2 text-[11.5px] font-semibold text-amber-950"
                    >
                      <Lock className="h-3.5 w-3.5 text-[#F59E0B]" />
                      বুথ যাচাই সম্পন্ন • অ্যাডমিন অনুমোদনের অপেক্ষায়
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

          {p.issueRevokeQr ? (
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
              <Lock className="h-3.5 w-3.5 text-[#F59E0B]" /> প্লেট ইস্যু লকড (সিটি/সুপার অ্যাডমিন)
            </span>
          )}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-[13px]">
            <thead className="border-b border-[#EFE6D2] text-[11.5px] font-bold text-[#475569]">
              <tr>
                <th className="pb-3 pr-3">QR ও প্লেট আইডি</th>
                <th className="px-3 pb-3">চালক ও গ্যারেজ</th>
                <th className="px-3 pb-3">স্ট্যাটাস</th>
                <th className="px-3 pb-3 text-center">৩০ দিনে স্ক্যান</th>
                <th className="px-3 pb-3">নিরাপত্তা পর্যবেক্ষণ</th>
                <th className="pb-3 pl-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE6D2]/75">
              {visibleQrRegistry.map((qr) => {
                const z = zoneMap[qr.zoneId];
                const plateTone =
                  PLATE_BADGE_STYLE[qr.plateColor] || 'bg-amber-50 text-amber-950 ring-amber-300';
                const statusTone =
                  qr.status === 'সক্রিয়'
                    ? 'bg-emerald-50 text-[#059669] ring-emerald-200'
                    : qr.status === 'ক্লোন-ফ্ল্যাগড'
                    ? 'bg-rose-100 text-[#DC2626] ring-rose-300'
                    : 'bg-slate-100 text-[#475569] ring-slate-300';

                return (
                  <tr key={qr.id} className="transition-colors hover:bg-[#FBF7EE]/65">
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
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${statusTone}`}
                      >
                        {qr.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-center font-bold text-[#0F172A]">
                      {toBn(qr.scans30d)} বার
                    </td>
                    <td className="max-w-[240px] px-3 py-3.5 text-[12px] text-[#475569]">
                      <span className={qr.status === 'ক্লোন-ফ্ল্যাগড' ? 'font-bold text-[#DC2626]' : ''}>
                        {qr.note}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      {!p.issueRevokeQr ? (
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
    </div>
  );
}
