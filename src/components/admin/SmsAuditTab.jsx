import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Volume2,
  ShieldCheck,
  Lock,
  Search,
  Download,
  Radio,
  Check,
} from 'lucide-react';
import { FolkCornerAccent, LivePulse } from '../landing/primitives';
import GovernanceReadOnlyBadge from './GovernanceReadOnlyBadge';
import { toBn } from './adminRbacData';

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const AUDIT_ROLE_FILTERS = [
  { id: 'all', label: 'সব' },
  { id: 'super_admin', label: 'সুপার অ্যাডমিন' },
  { id: 'dncc_admin', label: 'DNCC' },
  { id: 'dscc_admin', label: 'DSCC' },
  { id: 'booth_operator', label: 'বুথ অপারেটর' },
];

const VOICE_PACK_CLIPS = [
  {
    id: 'vp-zone',
    title: 'জোন সীমানা ও ৫-মিনিট গ্রেস সতর্কতা',
    desc: 'অনুমোদিত জোন অতিক্রম করলে চালকের অ্যাপে স্পষ্ট বাংলা ভয়েস দিকনির্দেশনা',
    clips: '১৪টি ক্লিপ',
  },
  {
    id: 'vp-fare',
    title: 'সরকারি ভাড়া ও মিটার ঘোষণা',
    desc: 'যাত্রা শুরু ও শেষে সরকারি নির্ধারিত ভাড়ার অডিও পাঠ',
    clips: '১২টি ক্লিপ',
  },
  {
    id: 'vp-jama',
    title: 'স্থির দৈনিক জমা ও রসিদ ভয়েস খাতা',
    desc: 'কম সাক্ষরতা সম্পন্ন চালকদের জন্য দৈনিক ৫০০৳ জমা ও ডিজিটাল রসিদ নিশ্চিতকরণ অডিও',
    clips: '১৪টি ক্লিপ',
  },
  {
    id: 'vp-sos',
    title: 'জরুরি নিরাপত্তা ও ট্রাস্ট স্কোর গাইড',
    desc: 'দুর্যোগ বা জরুরি পরিস্থিতিতে করণীয় ও মাল্টি-জোন গোল্ড পাসের নিয়মাবলি',
    clips: '৮টি ক্লিপ',
  },
];

function inferLogActorRole(log) {
  if (log.actorRole) return log.actorRole;
  const actor = String(log.actor || '');
  if (actor.includes('সুপার অ্যাডমিন') || actor.includes('তাসমিন সানজিদা') || actor.includes('Tasmin Sanjida')) {
    return 'super_admin';
  }
  if (actor.includes('DNCC')) return 'dncc_admin';
  if (actor.includes('DSCC')) return 'dscc_admin';
  if (actor.includes('বুথ')) return 'booth_operator';
  return 'other';
}

function escapeCsvCell(value) {
  const str = String(value ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

/**
 * Tab 6: `অডিট ও ব্রডকাস্ট`
 * - `super_admin`: Immutable Timestamped Admin Audit Log (with role filter pills & UTF-8 BOM CSV export).
 * - `dncc_admin` & `dscc_admin`: Bangla Voice Prompt Pack Broadcast panel + locked Audit Log notice.
 * - `booth_operator`: Completely locked (`অ্যাক্সেস সীমাবদ্ধ` handled at AdminTabPanels).
 */
export default function SmsAuditTab({
  role,
  auditLogs,
  onSyncVoicePack,
  onShowFeedback,
}) {
  const [auditQuery, setAuditQuery] = useState('');
  const [auditRoleFilter, setAuditRoleFilter] = useState('all');
  const [voiceSynced, setVoiceSynced] = useState(false);

  const p = role.permissions;
  const isGovernance = role.id === 'super_admin';
  const canViewAudit = isGovernance && Boolean(p.viewFullAudit);
  const isCityAdmin = role.id === 'dncc_admin' || role.id === 'dscc_admin';

  const filteredLogs = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (auditRoleFilter !== 'all' && inferLogActorRole(l) !== auditRoleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        l.detail.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, auditQuery, auditRoleFilter]);

  const handleDownloadAuditCsv = () => {
    if (!canViewAudit) return;
    const headers = [
      'লগ ক্রম',
      'সময়',
      'কর্মকর্তা ও রোল',
      'ক্যাটাগরি',
      'বিবরণ',
      'রেকর্ড স্ট্যাটাস',
    ];
    const rows = filteredLogs.map((log, index) => {
      const seq = `LOG-${String(filteredLogs.length - index).padStart(3, '0')}`;
      return [
        seq,
        log.time,
        log.actor,
        log.category,
        log.detail,
        'IMMUTABLE (SHA-256)',
      ]
        .map(escapeCsvCell)
        .join(',');
    });

    // UTF-8 BOM (\uFEFF) ensures Bangla characters render cleanly in Microsoft Excel
    const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute(
      'download',
      `chaka-dtca-audit-report-${auditRoleFilter}-${dateStamp}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowFeedback?.(
      `অডিট রিপোর্ট CSV ডাউনলোড সম্পন্ন (${toBn(filteredLogs.length)}টি এন্ট্রি) ✓`
    );
  };

  return (
    <div className="space-y-6">
      {/* ================================================================ */}
      {/* CITY ADMIN PANEL — Bangla Voice Prompt Pack Broadcast            */}
      {/* ================================================================ */}
      {isCityAdmin && (
        <section aria-labelledby="voice-broadcast-heading" className={`${CARD_CLS} p-5`}>
          <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30" />

          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE6D2] pb-4">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-[#D97706] ring-1 ring-amber-200">
                <Volume2 className="h-5 w-5" />
              </span>
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#009E5C]">
                  <Radio className="h-3.5 w-3.5" /> অন্তর্ভুক্তিমূলক চালক ভয়েস গাইডেন্স •{' '}
                  {role.corpFilter} জোন ব্রডকাস্ট
                </span>
                <h2
                  id="voice-broadcast-heading"
                  className="mt-0.5 text-[19px] font-bold tracking-tight text-[#0F2137]"
                >
                  বাংলা ভয়েস প্রম্পট প্যাক ব্রডকাস্ট (v2.4)
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#475569]">
                  কম সাক্ষরতা সম্পন্ন চালকদের ভয়েস খাতা, জোন সীমানা সতর্কতা ও সরকারি ভাড়ার অডিও নির্দেশনা সিঙ্ক
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-[#009E5C] ring-1 ring-emerald-200">
              <LivePulse size={5.5} /> ৪৮টি বাংলা অডিও ক্লিপ প্রস্তুত
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {VOICE_PACK_CLIPS.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/80 p-3.5"
              >
                <div>
                  <p className="text-[13.5px] font-bold text-[#0F2137]">{item.title}</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-[#475569]">
                    {item.desc}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#009E5C] ring-1 ring-[#E8DEC8]">
                  {item.clips}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE6D2] pt-3.5">
            <span className="text-[12px] font-semibold text-[#475569]">
              ব্রডকাস্ট পরিধি: <b className="text-[#0F2137]">{role.scopeLabel}</b>
            </span>

            {p.broadcastVoicePack ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setVoiceSynced(true);
                  onSyncVoicePack();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#009E5C] px-4 py-2 text-[12.5px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(0,158,92,0.55)] transition hover:bg-[#00874E]"
              >
                {voiceSynced ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2.8} />
                    <span>ভয়েস প্যাক ব্রডকাস্ট সম্পন্ন ✓</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    <span>ভয়েস প্যাক ব্রডকাস্ট করুন</span>
                  </>
                )}
              </motion.button>
            ) : (
              <GovernanceReadOnlyBadge />
            )}
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* IMMUTABLE TIMESTAMPED AUDIT LOG (Strictly super_admin only)      */}
      {/* ================================================================ */}
      <section aria-labelledby="audit-log-heading" className={`${CARD_CLS} p-5`}>
        {canViewAudit ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#009E5C]">
                    <ShieldCheck className="h-3.5 w-3.5" /> অপরিবর্তনীয় গভর্ন্যান্স রেকর্ড (SHA-256 চেইন)
                  </span>
                  <span className="rounded-full border border-[#DDD3BE] bg-[#FBF7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#475569]">
                    Immutable • Read-Only
                  </span>
                </div>
                <h2
                  id="audit-log-heading"
                  className="mt-0.5 text-[19px] font-bold tracking-tight text-[#0F2137]"
                >
                  টাইমস্ট্যাম্পড অ্যাডমিন অডিট লগ ({toBn(filteredLogs.length)}টি এন্ট্রি)
                </h2>
              </div>

              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                <div className="relative flex-1 sm:w-[250px] sm:flex-none">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#475569]" />
                  <input
                    type="search"
                    value={auditQuery}
                    onChange={(e) => setAuditQuery(e.target.value)}
                    placeholder="প্লেট, অফিসার বা অ্যাকশন খুঁজুন..."
                    className="w-full rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] py-2 pl-8 pr-3 text-[12.5px] font-medium text-[#0F2137] outline-none focus:border-[#009E5C]"
                  />
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleDownloadAuditCsv}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#009E5C] px-3.5 py-2 text-[12px] font-bold text-white shadow-[0_8px_18px_-10px_rgba(0,158,92,0.55)] transition hover:bg-[#00874E]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>অডিট রিপোর্ট ডাউনলোড (CSV)</span>
                </motion.button>
              </div>
            </div>

            {/* Quick Role Filter Pills */}
            <div
              role="tablist"
              aria-label="অডিট লগ রোল ফিল্টার"
              className="mt-3.5 flex flex-wrap items-center gap-1.5"
            >
              {AUDIT_ROLE_FILTERS.map((pill) => {
                const active = auditRoleFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setAuditRoleFilter(pill.id)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-bold transition ${
                      active
                        ? 'bg-[#009E5C] text-white shadow-2xs'
                        : 'border border-[#E8DEC8] bg-[#FBF7EE] text-[#475569] hover:border-[#F59E0B] hover:bg-[#F59E0B]/12 hover:text-[#0F2137]'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 max-h-[440px] space-y-2 overflow-y-auto pr-1">
              {filteredLogs.length === 0 ? (
                <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 px-4 py-8 text-center text-[12.5px] font-medium text-[#475569]">
                  নির্বাচিত ফিল্টারে কোনো অডিট লগ এন্ট্রি পাওয়া যায়নি।
                </div>
              ) : (
                filteredLogs.map((log, index) => (
                  <div
                    key={log.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/80 px-3.5 py-2.5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#009E5C]/12 px-2 py-0.5 text-[10.5px] font-extrabold text-[#009E5C]">
                          {log.category}
                        </span>
                        <span className="text-[12px] font-bold text-[#0F2137]">{log.actor}</span>
                      </div>
                      <p className="text-[12.5px] text-[#475569]">{log.detail}</p>
                    </div>

                    <div className="shrink-0 text-left sm:text-right">
                      <span className="inline-block rounded-lg bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0F2137] ring-1 ring-[#E8DEC8]">
                        সময়: {log.time}
                      </span>
                      <p className="mt-0.5 font-en text-[9.5px] font-semibold text-[#475569]/75">
                        LOG #{String(filteredLogs.length - index).padStart(3, '0')} • IMMUTABLE
                      </p>
                    </div>
                  </div>
                ))
              )}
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
              নিরাপত্তা ও স্বচ্ছতার স্বার্থে টাইমস্ট্যাম্পড অ্যাডমিন অডিট লগ শুধুমাত্র সুপার অ্যাডমিনের (তাসমিন সানজিদা) জন্য সংরক্ষিত।
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
