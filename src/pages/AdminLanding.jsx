import { createContext, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import AdminTopBar from '../components/admin/AdminTopBar';
import AdminTabPanels from '../components/admin/AdminTabPanels';
import {
  INITIAL_ALERTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BOOTH_QUEUE,
  INITIAL_CHALLANS,
  INITIAL_COMPLAINTS,
  INITIAL_FARE_RULES,
  INITIAL_GARAGES,
  INITIAL_GOLD_PULLERS,
  INITIAL_MAP_PINS,
  INITIAL_OFFICERS,
  INITIAL_PAYMENT_RECEIPTS,
  INITIAL_QR_REGISTRY,
  INITIAL_RATING_APPEALS,
  INITIAL_SOS_HISTORY,
  INITIAL_STAFF_ACCOUNTS,
  INITIAL_ZONES,
  SIMULATED_ALERT_POOL,
  TRAFFIC_HOTSPOTS,
  getRoleById,
  getScopedAlerts,
  getScopedSummary,
  getScopedZones,
  loadStoredAdminRoleId,
  nowBnTime,
  saveStoredAdminRoleId,
  toBn,
} from '../components/admin/adminRbacData';

const AdminRbacContext = createContext(null);

/** Ultra-subtle 3.6% Dhaka rickshaw-art floral/alpona tiling background on #FBF7EE */
function AlponaCanvasPattern() {
  const pid = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.036]"
    >
      <defs>
        <pattern id={`alpona-${pid}`} width="120" height="120" patternUnits="userSpaceOnUse">
          <circle cx="60" cy="60" r="24" fill="none" stroke="#B45309" strokeWidth="1.2" />
          <circle cx="60" cy="60" r="8" fill="none" stroke="#059669" strokeWidth="1.2" />
          <path d="M60 22 C66 34 66 42 60 52 C54 42 54 34 60 22 Z" fill="#DC2626" />
          <path d="M60 98 C66 86 66 78 60 68 C54 78 54 86 60 98 Z" fill="#DC2626" />
          <path d="M22 60 C34 54 42 54 52 60 C42 66 34 66 22 60 Z" fill="#F59E0B" />
          <path d="M98 60 C86 54 78 54 68 60 C78 66 86 66 98 60 Z" fill="#F59E0B" />
          <path
            d="M0 60 Q30 30 60 0 M60 120 Q90 90 120 60"
            fill="none"
            stroke="#059669"
            strokeWidth="0.9"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#alpona-${pid})`} />
    </svg>
  );
}

/**
 * `/admin` — Complete 6-Tab, 12-Feature City Corporation Command Center App Shell.
 * Designed & developed by Afzal Hossain Miraz.
 */
export default function AdminLanding() {
  const [roleId, setRoleId] = useState(loadStoredAdminRoleId);
  const [activeTab, setActiveTab] = useState(() =>
    loadStoredAdminRoleId() === 'booth_operator' ? 'registration' : 'map'
  );

  // Shared Operational State across all 6 Tabs & 12 Features
  const [zones] = useState(INITIAL_ZONES);
  const [officers, setOfficers] = useState(INITIAL_OFFICERS);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [goldPullers, setGoldPullers] = useState(INITIAL_GOLD_PULLERS);
  const [sosHistory] = useState(INITIAL_SOS_HISTORY);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [ratingAppeals, setRatingAppeals] = useState(INITIAL_RATING_APPEALS);
  const [boothQueue, setBoothQueue] = useState(INITIAL_BOOTH_QUEUE);
  const [qrRegistry, setQrRegistry] = useState(INITIAL_QR_REGISTRY);
  const [fareRules, setFareRules] = useState(INITIAL_FARE_RULES);
  const [challans, setChallans] = useState(INITIAL_CHALLANS);
  const [paymentReceipts, setPaymentReceipts] = useState(INITIAL_PAYMENT_RECEIPTS);
  const [garages, setGarages] = useState(INITIAL_GARAGES);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [staffAccounts, setStaffAccounts] = useState(INITIAL_STAFF_ACCOUNTS);

  const simIndexRef = useRef(0);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const role = useMemo(() => getRoleById(roleId), [roleId]);
  const scopedZones = useMemo(() => getScopedZones(role, zones), [role, zones]);
  const scopedAlerts = useMemo(
    () => getScopedAlerts(role, alerts, zones),
    [role, alerts, zones]
  );
  const summary = useMemo(
    () =>
      getScopedSummary(
        role,
        zones,
        alerts,
        complaints,
        boothQueue,
        challans
      ),
    [role, zones, alerts, complaints, boothQueue, challans]
  );

  const showFeedback = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2700);
  }, []);

  const appendAudit = useCallback(
    (category, detail, customActor, customActorRole) => {
      setAuditLogs((prev) => [
        {
          id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time: nowBnTime(),
          actor: customActor || `${role.officer} (${role.shortBadge})`,
          actorRole: customActorRole || role.id,
          category,
          detail,
        },
        ...prev,
      ]);
    },
    [role]
  );

  // Live 30s SOS Auto-Escalation SLA Countdown Engine (ticks only unacknowledged SOS in active scope)
  const scopedAlertsRef = useRef(scopedAlerts);
  const roleRef = useRef(role);
  const appendAuditRef = useRef(appendAudit);
  const showFeedbackRef = useRef(showFeedback);
  const escalatedSosIdsRef = useRef(new Set());

  useEffect(() => {
    scopedAlertsRef.current = scopedAlerts;
  }, [scopedAlerts]);

  useEffect(() => {
    roleRef.current = role;
  }, [role]);

  useEffect(() => {
    appendAuditRef.current = appendAudit;
  }, [appendAudit]);

  useEffect(() => {
    showFeedbackRef.current = showFeedback;
  }, [showFeedback]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (roleRef.current?.id === 'booth_operator') return;

      const unackedSos = scopedAlertsRef.current.filter(
        (a) =>
          a.kind === 'sos' &&
          !a.resolved &&
          !a.slaKept &&
          !a.slaEscalated &&
          !a.dispatchedBy &&
          !a.claimedBy &&
          !a.watchingBy
      );
      if (unackedSos.length === 0) return;

      const tickingIds = new Set(unackedSos.map((a) => a.id));
      const newlyEscalated = unackedSos.filter(
        (a) => (a.slaSecondsLeft ?? 30) <= 1 && !escalatedSosIdsRef.current.has(a.id)
      );
      const ts = nowBnTime();

      setAlerts((prev) =>
        prev.map((a) => {
          if (!tickingIds.has(a.id)) return a;
          if (
            a.resolved ||
            a.slaKept ||
            a.slaEscalated ||
            a.dispatchedBy ||
            a.claimedBy ||
            a.watchingBy
          ) {
            return a;
          }
          const nextSec = Math.max(0, (a.slaSecondsLeft ?? 30) - 1);
          if (nextSec === 0) {
            return {
              ...a,
              slaSecondsLeft: 0,
              slaEscalated: true,
              slaEscalatedAt: ts,
            };
          }
          return {
            ...a,
            slaSecondsLeft: nextSec,
          };
        })
      );

      newlyEscalated.forEach((esc) => {
        escalatedSosIdsRef.current.add(esc.id);
        const escActorRole = esc.zoneId?.startsWith('DNCC')
          ? 'dncc_admin'
          : esc.zoneId?.startsWith('DSCC')
          ? 'dscc_admin'
          : 'super_admin';

        appendAuditRef.current(
          'SOS অটো-এস্কেলেশন (SLA মিসড)',
          `${esc.plate} (${esc.location}) — SLA মিসড — স্বয়ংক্রিয়ভাবে ৯৯৯ কন্ট্রোল রুমে ফরওয়ার্ড (${ts})।`,
          'চাকা SLA ইঞ্জিন (৯৯৯ অটো-ফরওয়ার্ড)',
          escActorRole
        );
        showFeedbackRef.current(
          `SLA মিসড (${esc.plate}) — স্বয়ংক্রিয়ভাবে ৯৯৯ কন্ট্রোল রুমে ফরওয়ার্ডেড!`
        );
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  // RBAC Role Switch (persisted to chaka_admin_role & logged to Audit Trail)
  const handleRoleSwitch = useCallback(
    (nextRoleId) => {
      const nextRole = getRoleById(nextRoleId);
      setRoleId(nextRoleId);
      saveStoredAdminRoleId(nextRoleId);
      if (nextRoleId === 'booth_operator') {
        setActiveTab('registration');
      }
      appendAudit(
        'রোল পরিবর্তন',
        `কমান্ড কনসোল ভিউ পরিবর্তন: ${nextRole.name} (${nextRole.scopeLabel})।`,
        `${nextRole.officer} (${nextRole.shortBadge})`,
        nextRole.id
      );
      showFeedback(`সক্রিয় রোল: ${nextRole.name}`);
    },
    [appendAudit, showFeedback]
  );

  /* ---------------------------------------------------------------- */
  /*  Tab 1 & 3 Shared Alert / SOS Actions                            */
  /* ---------------------------------------------------------------- */
  const handleClaimAlert = useCallback(
    (alertId) => {
      if (role.id === 'super_admin' || role.id === 'booth_operator') return;
      const ts = nowBnTime();
      const target = alerts.find((a) => a.id === alertId);
      if (!target || target.claimedBy) return;

      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                claimedBy: role.officer,
                claimedAt: ts,
                slaKept: a.kind === 'sos' && !a.slaEscalated ? true : a.slaKept,
              }
            : a
        )
      );
      appendAudit(
        target.kind === 'sos' ? 'SOS ডিসপ্যাচ' : 'জোন অ্যালার্ট ক্লেইম',
        `${target.plate} (${target.location}) অ্যালার্টটি দায়িত্বে নিয়েছেন।`
      );
      showFeedback(`${target.plate} অ্যালার্ট দায়িত্বে নেওয়া হয়েছে`);
    },
    [alerts, role.id, role.officer, appendAudit, showFeedback]
  );

  const handleDispatchSosAlert = useCallback(
    (alertId) => {
      if (role.id === 'super_admin' || role.id === 'booth_operator') return;
      const ts = nowBnTime();
      const target = alerts.find((a) => a.id === alertId);
      if (!target || target.dispatchedBy || target.claimedBy) return;

      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                dispatchedBy: role.officer,
                dispatchedAt: ts,
                claimedBy: a.claimedBy || role.officer,
                claimedAt: a.claimedAt || ts,
                slaKept: !a.slaEscalated ? true : a.slaKept,
              }
            : a
        )
      );
      appendAudit(
        '৯৯৯ পুলিশ ডিসপ্যাচ',
        `${target.plate} (${target.location}) জরুরি SOS-এ ৯৯৯ ও নিকটস্থ টহল পুলিশ ডিসপ্যাচ করা হয়েছে${
          !target.slaEscalated ? ' (SLA রক্ষিত)' : ''
        }।`
      );
      showFeedback(`${target.plate} SOS-এ ৯৯৯ ও পুলিশ ডিসপ্যাচ করা হয়েছে ✓`);
    },
    [alerts, role.id, role.officer, appendAudit, showFeedback]
  );

  const handleCallSosAlert = useCallback(
    (alertId) => {
      const ts = nowBnTime();
      const target = alerts.find((a) => a.id === alertId);
      if (!target) return;

      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, callLoggedAt: ts } : a))
      );
      appendAudit(
        '৯৯৯ জরুরি কল',
        `${target.plate} (${target.location}) SOS ঘটনায় জরুরি নম্বর (${target.emergencyPhone || '৯৯৯'})-এ কল সংযোগ করা হয়েছে।`
      );
      showFeedback(`জরুরি কল সংযুক্ত হচ্ছে (${target.emergencyPhone || '৯৯৯'})`);
    },
    [alerts, appendAudit, showFeedback]
  );

  const handleToggleWatchSosAlert = useCallback(
    (alertId) => {
      if (role.id === 'super_admin' || role.id === 'booth_operator') return;
      const ts = nowBnTime();
      const target = alerts.find((a) => a.id === alertId);
      if (!target) return;
      const nextWatching = !target.watchingBy;

      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                watchingBy: nextWatching ? role.officer : null,
                watchingAt: nextWatching ? ts : null,
                slaKept: nextWatching && !a.slaEscalated ? true : a.slaKept,
              }
            : a
        )
      );
      if (nextWatching) {
        appendAudit(
          'SOS লাইভ পর্যবেক্ষণ',
          `${target.plate} (${target.location}) জরুরি SOS লাইভ পিন পর্যবেক্ষণে নিয়েছেন${
            !target.slaEscalated ? ' (SLA রক্ষিত)' : ''
          }।`
        );
      }
      showFeedback(
        nextWatching
          ? `${target.plate} SOS লাইভ পর্যবেক্ষণে নেওয়া হয়েছে (SLA রক্ষিত ✓)`
          : `${target.plate} SOS পর্যবেক্ষণ টগল বন্ধ করা হয়েছে`
      );
    },
    [alerts, role.id, role.officer, appendAudit, showFeedback]
  );

  const handleResolveSos = useCallback(
    (alertId) => {
      if (role.id === 'super_admin' || role.id === 'booth_operator') return;
      const ts = nowBnTime();
      const target = alerts.find((a) => a.id === alertId);
      if (!target || target.resolved) return;

      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                claimedBy: a.claimedBy || role.officer,
                claimedAt: a.claimedAt || ts,
                resolved: true,
                resolvedAt: ts,
                slaKept: !a.slaEscalated ? true : a.slaKept,
              }
            : a
        )
      );
      appendAudit(
        'SOS নিষ্পত্তি',
        `${target.plate} (${target.location}) জরুরি SOS নিরাপদে সমাধান ও ক্লোজ করা হয়েছে।`
      );
      showFeedback(`${target.plate} SOS সফলভাবে সমাধান হয়েছে ✓`);
    },
    [alerts, role.id, role.officer, appendAudit, showFeedback]
  );

  const handleWarnSmsAlert = useCallback(
    (alertId) => {
      const target = alerts.find((a) => a.id === alertId);
      if (!target || target.smsSent) return;

      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, smsSent: true } : a))
      );
      appendAudit(
        'সতর্কবার্তা SMS',
        `চালক ${target.puller} (${target.plate})-কে জোন সীমা লঙ্ঘনের সতর্কবার্তা SMS পাঠানো হয়েছে।`
      );
      showFeedback(`${target.plate}-কে সতর্ক SMS পাঠানো হয়েছে`);
    },
    [alerts, appendAudit, showFeedback]
  );

  const handleIssueChallanAlert = useCallback(
    (alertId) => {
      const target = alerts.find((a) => a.id === alertId);
      if (!target || target.challanId) return;

      const echId = `ECH-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const isFirstTime = target.historyTag?.includes('১ম বার');
      const fineAmount = isFirstTime ? 0 : (fareRules.zoneViolationFine ?? 200);
      const ruleLabel = isFirstTime ? '১ম বার: শুধু সতর্ক SMS' : '২য়+ বার: অটো জরিমানা';

      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? {
                ...a,
                challanId: echId,
                claimedBy: a.claimedBy || role.officer,
                claimedAt: a.claimedAt || nowBnTime(),
              }
            : a
        )
      );
      setChallans((prev) => [
        {
          id: echId,
          plate: target.plate,
          puller: target.puller,
          garage: target.garage,
          zoneId: target.zoneId,
          trustScore: isFirstTime ? 82 : 64,
          offenseCount: isFirstTime ? 1 : 2,
          ruleLabel,
          reason: `ম্যাপ ব্রেক: ${target.location}`,
          amount: fineAmount,
          paid: isFirstTime,
          method: isFirstTime ? 'সতর্ক SMS (৳০)' : null,
          time: nowBnTime(),
        },
        ...prev,
      ]);

      // Increment garage repeat-violation counter & QR plate unpaid challan counter
      if (!isFirstTime) {
        setGarages((prev) =>
          prev.map((g) => {
            if (g.name !== target.garage) return g;
            const nextCount = g.repeatViolations30d + 1;
            return {
              ...g,
              repeatViolations30d: nextCount,
              permitSuspended: g.permitSuspended || nextCount >= 5,
            };
          })
        );
        setQrRegistry((prev) =>
          prev.map((q) =>
            q.plate === target.plate
              ? { ...q, unpaidChallans: (q.unpaidChallans ?? 0) + 1 }
              : q
          )
        );
      }

      appendAudit(
        'ই-চালান ইস্যু',
        `${target.plate} (${target.puller}) — ${ruleLabel} অনুযায়ী ${echId} (৳${toBn(fineAmount)}) ইস্যু হয়েছে।`
      );
      showFeedback(`ই-চালান ${echId} (৳${toBn(fineAmount)}) ইস্যু ও লেজারে যুক্ত হয়েছে`);
    },
    [alerts, role.officer, fareRules.zoneViolationFine, appendAudit, showFeedback]
  );

  const handleSimulateAlert = useCallback(() => {
    const template =
      SIMULATED_ALERT_POOL[simIndexRef.current % SIMULATED_ALERT_POOL.length];
    simIndexRef.current += 1;

    const newAlert = {
      ...template,
      id: `alt-sim-${Date.now()}`,
      claimedBy: null,
      claimedAt: null,
      smsSent: false,
      challanId: null,
    };

    setAlerts((prev) => [newAlert, ...prev]);
    appendAudit(
      'লাইভ জোন অ্যালার্ট',
      `নতুন গ্রেস-পরবর্তী জোন ব্রেক সনাক্ত: ${newAlert.plate} (${newAlert.location})।`
    );
    showFeedback(`নতুন জোন-ব্রেক সনাক্ত: ${newAlert.plate}`);
  }, [appendAudit, showFeedback]);

  /* ---------------------------------------------------------------- */
  /*  Tab 2 Actions — Officer Reassign & Gold Multi-Zone Pass         */
  /* ---------------------------------------------------------------- */
  const handleReassignOfficer = useCallback(
    (officerId, updates) => {
      const target = officers.find((o) => o.id === officerId);
      const nextZone = zones.find((z) => z.id === updates.zoneId);
      if (!target) return;

      const zoneCoords = {
        'DNCC-ZA': [206, 224],
        'DNCC-ZB': [606, 128],
        'DSCC-ZA': [442, 334],
      };
      const zoneGeo = {
        'DNCC-ZA': [23.7625, 90.3605],
        'DNCC-ZB': [23.8072, 90.3685],
        'DSCC-ZA': [23.7515, 90.3735],
      };
      const coords = zoneCoords[updates.zoneId] || [target.mapX, target.mapY];
      const geo = zoneGeo[updates.zoneId] || [target.lat, target.lng];

      setOfficers((prev) =>
        prev.map((o) =>
          o.id === officerId
            ? {
                ...o,
                zoneId: updates.zoneId,
                shift: updates.shift,
                post: updates.post,
                mapX: coords[0],
                mapY: coords[1],
                lat: geo[0],
                lng: geo[1],
                onRoad: updates.shift === 'সকাল ৮টা–৪টা',
              }
            : o
        )
      );
      appendAudit(
        'অফিসার রদবদল',
        `${target.name} (${target.rank})-কে ${nextZone?.code || updates.zoneId} (${updates.shift}, ${updates.post})-এ পদায়ন করা হয়েছে।`
      );
      showFeedback(`${target.name}-এর ডিউটি রদবদল সংরক্ষিত হয়েছে`);
    },
    [officers, zones, appendAudit, showFeedback]
  );

  const handleToggleGoldPass = useCallback(
    (pullerId, nextStatus) => {
      const target = goldPullers.find((gp) => gp.id === pullerId);
      if (!target) return;

      setGoldPullers((prev) =>
        prev.map((gp) => (gp.id === pullerId ? { ...gp, status: nextStatus } : gp))
      );
      appendAudit(
        'মাল্টি-জোন গোল্ড পাস',
        nextStatus === 'approved'
          ? `চালক ${target.puller} (${target.plate})-এর গোল্ড মাল্টি-জোন পাস অনুমোদন করা হয়েছে।`
          : `চালক ${target.puller} (${target.plate})-এর গোল্ড মাল্টি-জোন পাস রিভোক করা হয়েছে।`
      );
      showFeedback(
        nextStatus === 'approved'
          ? `${target.plate}-এর গোল্ড মাল্টি-জোন পাস অনুমোদিত ✓`
          : `${target.plate}-এর গোল্ড মাল্টি-জোন পাস রিভোকড`
      );
    },
    [goldPullers, appendAudit, showFeedback]
  );

  /* ---------------------------------------------------------------- */
  /*  Super Admin Governance — Central Staff Account Control          */
  /* ---------------------------------------------------------------- */
  const handleToggleStaffStatus = useCallback(
    (staffId) => {
      if (role.id !== 'super_admin') return;
      const target = staffAccounts.find((acc) => acc.id === staffId);
      if (!target) return;

      const nextStatus = target.status === 'active' ? 'suspended' : 'active';
      const prevLabel = target.status === 'active' ? 'সক্রিয়' : 'সাসপেন্ডেড';
      const nextLabel = nextStatus === 'active' ? 'সক্রিয়' : 'সাসপেন্ডেড';

      setStaffAccounts((prev) =>
        prev.map((acc) => (acc.id === staffId ? { ...acc, status: nextStatus } : acc))
      );
      appendAudit(
        'কেন্দ্রীয় অ্যাকাউন্ট নিয়ন্ত্রণ',
        `স্টাফ অ্যাকাউন্ট ${target.name} (${target.roleLabel} • ${target.area}) স্ট্যাটাস "${prevLabel}" → "${nextLabel}" করা হয়েছে।`
      );
      showFeedback(
        nextStatus === 'active'
          ? `${target.name}-এর অ্যাকাউন্ট পুনরায় সক্রিয় করা হয়েছে ✓`
          : `${target.name}-এর অ্যাকাউন্ট সাসপেন্ড করা হয়েছে`
      );
    },
    [role.id, staffAccounts, appendAudit, showFeedback]
  );

  const handleCreateStaffAccount = useCallback(
    ({ name, roleLabel, area }) => {
      if (role.id !== 'super_admin') return;
      const prefix =
        roleLabel === 'DNCC অ্যাডমিন'
          ? 'ADM-DNCC'
          : roleLabel === 'DSCC অ্যাডমিন'
          ? 'ADM-DSCC'
          : 'OPR-BOOTH';
      const seqNum = String(staffAccounts.length + 1).padStart(2, '0');
      const code = `${prefix}-${seqNum}`;

      const newAcc = {
        id: `stf-${Date.now()}`,
        code,
        name: name.trim(),
        roleLabel,
        area: area.trim(),
        status: 'active',
      };

      setStaffAccounts((prev) => [newAcc, ...prev]);
      appendAudit(
        'নতুন স্টাফ অ্যাকাউন্ট',
        `DTCA সুপার অ্যাডমিন কর্তৃক নতুন অ্যাকাউন্ট তৈরি: ${newAcc.name} (${newAcc.code} • ${newAcc.roleLabel} • ${newAcc.area}) — স্ট্যাটাস: সক্রিয়।`
      );
      showFeedback(`নতুন অ্যাকাউন্ট তৈরি হয়েছে: ${newAcc.name} (${newAcc.roleLabel}) ✓`);
    },
    [role.id, staffAccounts.length, appendAudit, showFeedback]
  );

  /* ---------------------------------------------------------------- */
  /*  Tab 3 Actions — Complaint Status SMS & Puller Rating Appeals    */
  /* ---------------------------------------------------------------- */
  const handleUpdateComplaintStatus = useCallback(
    (complaintId, nextStatus) => {
      const target = complaints.find((c) => c.id === complaintId);
      if (!target || target.status === nextStatus) return;

      setComplaints((prev) =>
        prev.map((c) => (c.id === complaintId ? { ...c, status: nextStatus } : c))
      );
      appendAudit(
        'অভিযোগ ও SMS আপডেট',
        `অভিযোগ ${complaintId} (${target.plate}) স্ট্যাটাস "${nextStatus}"-এ উন্নীত এবং অভিযোগকারীকে বাংলা SMS পাঠানো হয়েছে।`
      );
      showFeedback(`${complaintId}: "${nextStatus}" — যাত্রীর ফোনে বাংলা SMS পাঠানো হয়েছে`);
    },
    [complaints, appendAudit, showFeedback]
  );

  const handleDecideRatingAppeal = useCallback(
    (appealId, decision) => {
      const target = ratingAppeals.find((a) => a.id === appealId);
      if (!target) return;

      setRatingAppeals((prev) =>
        prev.map((a) => (a.id === appealId ? { ...a, status: decision } : a))
      );
      appendAudit(
        'রেটিং আপিল রায়',
        decision === 'approved'
          ? `${target.puller} (${target.plate})-এর ভয়েস আপিল মঞ্জুর; অস্বাভাবিক ১★ স্পাইক বাতিল ও ট্রাস্ট স্কোর সুরক্ষিত।`
          : `${target.puller} (${target.plate})-এর রেটিং আপিল নামঞ্জুর করা হয়েছে।`
      );
      showFeedback(
        decision === 'approved'
          ? `${target.plate} আপিল মঞ্জুর — ট্রাস্ট স্কোর সুরক্ষিত ✓`
          : `${target.plate} আপিল নামঞ্জুর করা হয়েছে`
      );
    },
    [ratingAppeals, appendAudit, showFeedback]
  );

  /* ---------------------------------------------------------------- */
  /*  Tab 4 Actions — Booth NID Onboarding & QR Revoke / Issue        */
  /* ---------------------------------------------------------------- */
  /* ---------------------------------------------------------------- */
  /*  Tab 4 Actions — New Booth Application, Verify, Approval & QR    */
  /* ---------------------------------------------------------------- */
  const handleCreateRegistration = useCallback(
    ({ puller, nid, garage, zoneId }) => {
      const targetZone = zones.find((z) => z.id === zoneId) || zones[0];

      // Generate next sequential ID (e.g., REG-2026-801..803 -> REG-2026-804)
      const maxSeq = boothQueue.reduce((maxNum, item) => {
        const match = String(item.id || '').match(/REG-2026-(\d+)/);
        const num = match ? Number(match[1]) : 800;
        return num > maxNum ? num : maxNum;
      }, 803);
      const nextId = `REG-2026-${maxSeq + 1}`;

      // Build clean 2-letter Bangla initials
      const cleanName = puller.replace(/^মোঃ\s+|^মোসাঃ\s+/u, '').trim() || puller.trim();
      const words = cleanName.split(/\s+/).filter(Boolean);
      const initials =
        words.length >= 2
          ? `${Array.from(words[0])[0] || ''}${Array.from(words[1])[0] || ''}`
          : Array.from(cleanName).slice(0, 2).join('') || 'চা';

      const boothByZone = {
        'DNCC-ZA': 'মোহাম্মদপুর সিটি বুথ-০২',
        'DSCC-ZA': 'ধানমন্ডি সিটি বুথ-০১',
        'DNCC-ZB': 'মিরপুর ১০ সিটি বুথ-০৩',
      };

      const plateBaseByZone = {
        'DNCC-ZA': 14830 + boothQueue.length,
        'DSCC-ZA': 20419 + boothQueue.length,
        'DNCC-ZB': 34020 + boothQueue.length,
      };
      const proposedPlate = `${targetZone.corp}-${plateBaseByZone[targetZone.id] || 15000 + boothQueue.length}`;

      const newApp = {
        id: nextId,
        puller: puller.trim(),
        initials,
        nid: nid.trim(),
        nidVerified: false,
        photoMatch: 'বুথ যাচাই বাকি',
        statusLabel: 'বুথ যাচাই বাকি',
        booth: boothByZone[targetZone.id] || 'সিটি কর্পোরেশন সহায়তা বুথ',
        zoneId: targetZone.id,
        plateColor: targetZone.plateColor,
        proposedPlate,
        garage: garage.trim(),
        stage: 'pending_booth',
      };

      setBoothQueue((prev) => [newApp, ...prev]);

      appendAudit(
        'নতুন নিবন্ধন আবেদন',
        `আবেদন ${nextId}: চালক ${newApp.puller} (NID: ${newApp.nid}, গ্যারেজ: ${newApp.garage}, ${targetZone.code} • ${targetZone.plateColor}) বুথ কিউতে যুক্ত হয়েছে (স্ট্যাটাস: বুথ যাচাই বাকি)।`
      );
      showFeedback(`নতুন নিবন্ধন আবেদন ${nextId} বুথ কিউতে যুক্ত হয়েছে ✓`);
    },
    [zones, boothQueue, appendAudit, showFeedback]
  );

  const handleBoothVerify = useCallback(
    (appId) => {
      const target = boothQueue.find((b) => b.id === appId);
      if (!target) return;

      setBoothQueue((prev) =>
        prev.map((b) =>
          b.id === appId
            ? {
                ...b,
                stage: 'booth_verified',
                nidVerified: true,
                photoMatch:
                  b.photoMatch === 'বুথ যাচাই বাকি' ? '৯৮% লাইভ ছবি মিল' : b.photoMatch,
              }
            : b
        )
      );
      appendAudit(
        'বুথ NID যাচাই',
        `আবেদন ${appId} (${target.puller}) — বুথে NID ও লাইভ ছবি যাচাই সম্পন্ন করে সিটি অ্যাডমিনে প্রেরণ করা হয়েছে।`
      );
      showFeedback(`${appId} বুথ যাচাই সম্পন্ন ও অ্যাডমিনে প্রেরিত`);
    },
    [boothQueue, appendAudit, showFeedback]
  );

  const handleFinalRegistrationDecision = useCallback(
    (appId, decision) => {
      const target = boothQueue.find((b) => b.id === appId);
      if (!target) return;

      setBoothQueue((prev) =>
        prev.map((b) => (b.id === appId ? { ...b, stage: decision } : b))
      );

      if (decision === 'approved') {
        setQrRegistry((prev) => [
          {
            id: `qr-${Date.now()}`,
            plate: target.proposedPlate,
            plateColor: target.plateColor,
            zoneId: target.zoneId,
            puller: target.puller,
            garage: target.garage,
            status: 'সক্রিয়',
            unpaidChallans: 0,
            scans30d: 1,
            note: `${target.booth} থেকে নতুন অনুমোদিত ও ইস্যুকৃত`,
          },
          ...prev,
        ]);
        appendAudit(
          'নিবন্ধন অনুমোদন ও QR ইস্যু',
          `${target.puller} (NID: ${target.nid})-এর আবেদন চূড়ান্ত অনুমোদিত এবং নতুন QR প্লেট ${target.proposedPlate} ইস্যু করা হয়েছে।`
        );
        showFeedback(`${target.proposedPlate} নিবন্ধন অনুমোদিত ও QR ইস্যুকৃত ✓`);
      } else {
        appendAudit(
          'নিবন্ধন বাতিল',
          `আবেদন ${appId} (${target.puller}) সিটি অ্যাডমিন কর্তৃক বাতিল করা হয়েছে।`
        );
        showFeedback(`${appId} আবেদন বাতিল করা হয়েছে`);
      }
    },
    [boothQueue, appendAudit, showFeedback]
  );

  const handleRevokeQr = useCallback(
    (qrId) => {
      const target = qrRegistry.find((q) => q.id === qrId);
      if (!target) return;

      setQrRegistry((prev) =>
        prev.map((q) =>
          q.id === qrId
            ? { ...q, status: 'রিভোকড', note: 'অ্যাডমিন কর্তৃক তাৎক্ষণিক বাতিলকৃত (অবৈধ/ক্লোন সুরক্ষা)' }
            : q
        )
      );
      appendAudit(
        'QR প্লেট রিভোক',
        `প্লেট ${target.plate} (${target.puller})-এর QR টোকেন ক্লোন/নিরাপত্তা কারণে তাৎক্ষণিক বাতিল করা হয়েছে।`
      );
      showFeedback(`${target.plate} QR প্লেট তাৎক্ষণিক রিভোক করা হয়েছে`);
    },
    [qrRegistry, appendAudit, showFeedback]
  );

  const handleReissueQr = useCallback(
    (qrId) => {
      if (qrId) {
        const target = qrRegistry.find((q) => q.id === qrId);
        if (!target) return;
        const freshPlate = `${target.plate.split('-')[0]}-${Math.floor(15000 + Math.random() * 70000)}`;
        setQrRegistry((prev) =>
          prev.map((q) =>
            q.id === qrId
              ? {
                  ...q,
                  plate: freshPlate,
                  status: 'সক্রিয়',
                  unpaidChallans: 0,
                  scans30d: 0,
                  note: `পুরনো প্লেট বাতিল করে নতুন টোকেন (${freshPlate}) ইস্যুকৃত`,
                }
              : q
          )
        );
        appendAudit(
          'নতুন QR প্লেট ইস্যু',
          `${target.puller}-এর জন্য নতুন ক্রিপ্টো-টোকেন QR প্লেট ${freshPlate} ইস্যু করা হয়েছে।`
        );
        showFeedback(`নতুন QR প্লেট ${freshPlate} ইস্যু হয়েছে ✓`);
      } else {
        const defaultZone = scopedZones[0] || zones[0];
        const freshPlate = `${defaultZone.corp}-${Math.floor(15000 + Math.random() * 70000)}`;
        setQrRegistry((prev) => [
          {
            id: `qr-${Date.now()}`,
            plate: freshPlate,
            plateColor: defaultZone.plateColor,
            zoneId: defaultZone.id,
            puller: 'নতুন বুথ বরাদ্দকৃত চালক',
            garage: 'মায়ের দোয়া গ্যারেজ',
            status: 'সক্রিয়',
            unpaidChallans: 0,
            scans30d: 0,
            note: 'কমান্ড ডেস্ক থেকে নতুন টেম্পার-প্রুফ QR প্লেট ইস্যুকৃত',
          },
          ...prev,
        ]);
        appendAudit(
          'নতুন QR প্লেট ইস্যু',
          `${defaultZone.code}-এ নতুন টেম্পার-প্রুফ QR প্লেট ${freshPlate} রেজিস্ট্রিতে যুক্ত হয়েছে।`
        );
        showFeedback(`নতুন প্লেট ${freshPlate} সফলভাবে ইস্যু হয়েছে ✓`);
      }
    },
    [qrRegistry, scopedZones, zones, appendAudit, showFeedback]
  );

  /* ---------------------------------------------------------------- */
  /*  Tab 5 Actions — Fare Rules, Challan Settle, Payments & Garages  */
  /* ---------------------------------------------------------------- */
  const handleUpdateFareRules = useCallback(
    ({ baseFare, perKmRate, zoneViolationFine }) => {
      if (role.id !== 'super_admin') return;
      const prevBase = fareRules.baseFare;
      const prevKm = fareRules.perKmRate;
      const prevFine = fareRules.zoneViolationFine ?? 200;
      const nextFine = zoneViolationFine ?? prevFine;

      setFareRules((prev) => ({
        ...prev,
        baseFare,
        perKmRate,
        zoneViolationFine: nextFine,
        lastUpdatedBy: `${role.officer} (${role.shortBadge})`,
        lastUpdatedAt: `এইমাত্র (${nowBnTime()})`,
      }));

      // Update live unpaid standard 2nd-offense zone-violation challans across the tab
      if (nextFine !== prevFine) {
        setChallans((prev) =>
          prev.map((ch) =>
            !ch.paid && ch.offenseCount === 2 ? { ...ch, amount: nextFine } : ch
          )
        );
      }

      appendAudit(
        'DTCA ভাড়া ও জরিমানা নীতি',
        `গ্লোবাল নীতি কার্যকর: সর্বনিম্ন ভাড়া ৳${toBn(prevBase)} → ৳${toBn(baseFare)}, প্রতি কিমি ভাড়া ৳${toBn(prevKm)} → ৳${toBn(perKmRate)}, জোন ভঙ্গের জরিমানা ৳${toBn(prevFine)} → ৳${toBn(nextFine)}।`
      );
      showFeedback(
        `DTCA গ্লোবাল নীতি কার্যকর হয়েছে (ভাড়া ৳${toBn(baseFare)} + ৳${toBn(perKmRate)}/কিমি • জরিমানা ৳${toBn(nextFine)}) ✓`
      );
    },
    [role, fareRules, appendAudit, showFeedback]
  );

  const handleSettleChallan = useCallback(
    (challanIdOrPlate) => {
      if (role.id !== 'dncc_admin' && role.id !== 'dscc_admin') return;

      const matchedChallan = challans.find(
        (c) => !c.paid && (c.id === challanIdOrPlate || c.plate === challanIdOrPlate)
      );
      const matchedQr = qrRegistry.find(
        (q) => q.plate === (matchedChallan?.plate || challanIdOrPlate)
      );
      const targetPlate = matchedChallan?.plate || matchedQr?.plate;
      if (!targetPlate) return;

      const prevUnpaid = matchedQr?.unpaidChallans ?? (matchedChallan ? 1 : 0);
      const nextUnpaid = Math.max(0, prevUnpaid - 1);
      const restoredToActive = prevUnpaid >= 3 && nextUnpaid < 3;
      const rcpId = `RCP-${Math.floor(885000 + Math.random() * 9000)}`;
      const paidAmount = matchedChallan?.amount ?? (fareRules.zoneViolationFine ?? 200);
      const pullerName = matchedChallan?.puller || matchedQr?.puller || 'নিবন্ধিত চালক';

      if (matchedChallan) {
        setChallans((prev) =>
          prev.map((c) =>
            c.id === matchedChallan.id
              ? { ...c, paid: true, method: 'বিকাশ / বুথ রসিদ' }
              : c
          )
        );
      }

      if (matchedQr) {
        setQrRegistry((prev) =>
          prev.map((q) =>
            q.id === matchedQr.id ? { ...q, unpaidChallans: nextUnpaid } : q
          )
        );
      }

      setPaymentReceipts((prev) => [
        {
          id: rcpId,
          plate: targetPlate,
          purpose: matchedChallan ? `ই-চালান (${matchedChallan.id})` : 'বকেয়া ই-চালান পরিশোধ',
          channel: 'বিকাশ',
          amount: paidAmount,
          time: nowBnTime(),
        },
        ...prev,
      ]);

      if (restoredToActive) {
        appendAudit(
          'বকেয়া পরিশোধ ও QR সচল',
          `প্লেট ${targetPlate} (${pullerName})-এর বকেয়া ই-চালান পরিশোধ মার্ক করা হয়েছে (বকেয়া চালান: ${toBn(prevUnpaid)} → ${toBn(nextUnpaid)}টি); ৩-এর নিচে নামায় QR প্লেট স্বয়ংক্রিয়ভাবে "সক্রিয়" অবস্থায় ফিরেছে।`
        );
        showFeedback(
          `${targetPlate}: বকেয়া পরিশোধিত (${toBn(nextUnpaid)}টি বাকি) — QR প্লেট পুনরায় সক্রিয় ✓`
        );
      } else {
        appendAudit(
          'ই-চালান পরিশোধ',
          `${matchedChallan ? `চালান ${matchedChallan.id}` : `প্লেট ${targetPlate}`} (৳${toBn(paidAmount)}) বকেয়া পরিশোধ মার্ক করা হয়েছে (বকেয়া চালান: ${toBn(nextUnpaid)}টি); রসিদ ${rcpId} তৈরি হয়েছে।`
        );
        showFeedback(
          `${targetPlate}: বকেয়া পরিশোধ মার্ক সম্পন্ন (বকেয়া চালান: ${toBn(nextUnpaid)}টি) ✓`
        );
      }
    },
    [role.id, challans, qrRegistry, fareRules.zoneViolationFine, appendAudit, showFeedback]
  );

  const handleReconcilePayments = useCallback(() => {
    appendAudit(
      'পেমেন্ট রিকনসিলিয়েশন',
      'বিকাশ, নগদ, বাংলা কিউআর ও নগদ ক্যাশ বুথ লেজারের দৈনিক রসিদ ১০০% রিকনসাইল সম্পন্ন হয়েছে।'
    );
    showFeedback('দৈনিক মোবাইল ও নগদ ক্যাশ লেজার রিকনসাইলড ✓');
  }, [appendAudit, showFeedback]);

  const handleToggleGaragePermit = useCallback(
    (garageId) => {
      const target = garages.find((g) => g.id === garageId);
      if (!target) return;
      const nextSuspended = !target.permitSuspended;

      setGarages((prev) =>
        prev.map((g) =>
          g.id === garageId ? { ...g, permitSuspended: nextSuspended } : g
        )
      );
      appendAudit(
        'গ্যারেজ পারমিট নিয়ন্ত্রণ',
        nextSuspended
          ? `"${target.name}"-এর নতুন রিকশা পারমিট রিপিট-ভায়োলেশনের কারণে স্থগিত করা হয়েছে।`
          : `"${target.name}"-এর নতুন রিকশা পারমিট শর্তসাপেক্ষে পুনর্বহাল করা হয়েছে।`
      );
      showFeedback(
        nextSuspended
          ? `${target.name}: নতুন পারমিট স্থগিত করা হয়েছে`
          : `${target.name}: পারমিট পুনর্বহাল করা হয়েছে ✓`
      );
    },
    [garages, appendAudit, showFeedback]
  );

  /* ---------------------------------------------------------------- */
  /*  Tab 6 Action — Bangla Voice Prompt Pack Broadcast               */
  /* ---------------------------------------------------------------- */
  const handleSyncVoicePack = useCallback(() => {
    appendAudit(
      'বাংলা ভয়েস প্যাক',
      'বাংলা ভয়েস প্রম্পট প্যাক v2.4 (৪৮টি অডিও ক্লিপ) চালক অ্যাপে ব্রডকাস্ট সম্পন্ন।'
    );
    showFeedback('বাংলা ভয়েস প্রম্পট প্যাক v2.4 ব্রডকাস্ট সম্পন্ন ✓');
  }, [appendAudit, showFeedback]);

  const handleLogout = useCallback(() => {
    try {
      localStorage.removeItem('chaka_admin_session');
    } catch {
      // Ignore storage errors
    }
    window.location.assign('/admin/login');
  }, []);

  const contextValue = useMemo(
    () => ({
      role,
      roleId,
      setRoleId: handleRoleSwitch,
      scopedZones,
      summary,
      activeTab,
      setActiveTab,
    }),
    [role, roleId, handleRoleSwitch, scopedZones, summary, activeTab]
  );

  return (
    <MotionConfig reducedMotion="user">
      <AdminRbacContext.Provider value={contextValue}>
        <div
          className="relative min-h-screen bg-[#FBF7EE] pb-8 text-[#0F172A] antialiased selection:bg-amber-200/70"
          style={{ fontFamily: "'Hind Siliguri', 'Plus Jakarta Sans', system-ui, sans-serif" }}
        >
          <style>{`
            .font-en { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
          `}</style>

          {/* Ultra-subtle 3.6% Dhaka Rickshaw-Art Alpona Backdrop */}
          <AlponaCanvasPattern />

          {/* Sticky Floating Hybrid Top-Bar + Contextual Scope/Shift/SOS Strip */}
          <div className="relative z-40 pt-3">
            <AdminTopBar
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              role={role}
              summary={summary}
              onLogout={handleLogout}
            />
          </div>

          {/* Full-Width Operational Workspace Shell */}
          <main className="relative z-10 mx-auto mt-3.5 w-full max-w-[1440px] px-3 sm:px-5">
            <AnimatePresence mode="wait">
              <AdminTabPanels
                key={`${activeTab}-${role.id}`}
                activeTab={activeTab}
                onSelectTab={setActiveTab}
                role={role}
                zones={zones}
                scopedZones={scopedZones}
                mapPins={INITIAL_MAP_PINS}
                goldPullers={goldPullers}
                officers={officers}
                alerts={alerts}
                scopedAlerts={scopedAlerts}
                hotspots={TRAFFIC_HOTSPOTS}
                sosHistory={sosHistory}
                complaints={complaints}
                ratingAppeals={ratingAppeals}
                boothQueue={boothQueue}
                qrRegistry={qrRegistry}
                fareRules={fareRules}
                challans={challans}
                paymentReceipts={paymentReceipts}
                garages={garages}
                auditLogs={auditLogs}
                staffAccounts={staffAccounts}
                onClaimAlert={handleClaimAlert}
                onDispatchSosAlert={handleDispatchSosAlert}
                onCallSosAlert={handleCallSosAlert}
                onToggleWatchSosAlert={handleToggleWatchSosAlert}
                onWarnSmsAlert={handleWarnSmsAlert}
                onIssueChallanAlert={handleIssueChallanAlert}
                onSimulateAlert={handleSimulateAlert}
                onReassignOfficer={handleReassignOfficer}
                onToggleGoldPass={handleToggleGoldPass}
                onToggleStaffStatus={handleToggleStaffStatus}
                onCreateStaffAccount={handleCreateStaffAccount}
                onDispatchSos={handleDispatchSosAlert}
                onResolveSos={handleResolveSos}
                onUpdateComplaintStatus={handleUpdateComplaintStatus}
                onDecideRatingAppeal={handleDecideRatingAppeal}
                onCreateRegistration={handleCreateRegistration}
                onBoothVerify={handleBoothVerify}
                onFinalDecision={handleFinalRegistrationDecision}
                onRevokeQr={handleRevokeQr}
                onReissueQr={handleReissueQr}
                onUpdateFareRules={handleUpdateFareRules}
                onSettleChallan={handleSettleChallan}
                onReconcilePayments={handleReconcilePayments}
                onToggleGaragePermit={handleToggleGaragePermit}
                onSyncVoicePack={handleSyncVoicePack}
                onShowFeedback={showFeedback}
              />
            </AnimatePresence>
          </main>

          {/* Subtle Bengali Attribution Footer */}
          <footer className="relative z-10 mx-auto mt-8 max-w-[1440px] border-t border-[#E8DEC8] bg-[#FBF7EE]/80 px-4 pt-4">
            <div className="flex items-center justify-center text-center text-xs font-normal text-[#64748B]">
              <span>© ২০২৬ চাকা • টিম ৪ গিগাবাইট</span>
            </div>
          </footer>

          {/* Subtle Action & RBAC Feedback Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="fixed bottom-5 right-5 z-50 inline-flex max-w-[92vw] items-center gap-2 rounded-full border border-[#E8DEC8] bg-[#FFFCF5] px-4 py-2 text-[12.5px] font-bold text-[#0F172A] shadow-[0_12px_30px_-10px_rgba(15,23,42,0.24)]"
              >
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-[#059669]">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <span className="truncate">{toast}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AdminRbacContext.Provider>
    </MotionConfig>
  );
}
