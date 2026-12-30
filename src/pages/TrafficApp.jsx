import { useCallback, useId, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import TrafficTopBar from '../components/traffic/TrafficTopBar';
import TrafficZoneMapTab from '../components/traffic/TrafficZoneMapTab';
import TrafficScanInspectTab from '../components/traffic/TrafficScanInspectTab';
import TrafficComplaintsTab from '../components/traffic/TrafficComplaintsTab';
import TrafficChallanTab from '../components/traffic/TrafficChallanTab';
import TrafficSosTab from '../components/traffic/TrafficSosTab';
import TrafficOfficerProfileTab from '../components/traffic/TrafficOfficerProfileTab';
import {
  INITIAL_CHALLAN_LOGS,
  INITIAL_COMPLAINTS_QUEUE,
  INITIAL_RENEWAL_REMINDERS,
  TRAFFIC_OFFICER,
  clearTrafficSession,
  toBn,
} from '../components/traffic/trafficData';

/** Subtle 3.6% Dhaka rickshaw-art alpona tiling pattern on warm cream #FBF7EE */
function AlponaCanvasPattern() {
  const pid = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.036]"
    >
      <defs>
        <pattern
          id={`tp-alpona-${pid}`}
          width="120"
          height="120"
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx="60"
            cy="60"
            r="24"
            fill="none"
            stroke="#B45309"
            strokeWidth="1.2"
          />
          <circle
            cx="60"
            cy="60"
            r="8"
            fill="none"
            stroke="#009E5C"
            strokeWidth="1.2"
          />
          <path
            d="M60 22 C66 34 66 42 60 52 C54 42 54 34 60 22 Z"
            fill="#DC2626"
          />
          <path
            d="M60 98 C66 86 66 78 60 68 C54 78 54 86 60 98 Z"
            fill="#DC2626"
          />
          <path
            d="M22 60 C34 54 42 54 52 60 C42 66 34 66 22 60 Z"
            fill="#F59E0B"
          />
          <path
            d="M98 60 C86 54 78 54 68 60 C78 66 86 66 98 60 Z"
            fill="#F59E0B"
          />
          <path
            d="M0 60 Q30 30 60 0 M60 120 Q90 90 120 60"
            fill="none"
            stroke="#009E5C"
            strokeWidth="0.9"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#tp-alpona-${pid})`} />
    </svg>
  );
}

/**
 * `/traffic` — CHAKA Traffic Police Enforcement Portal
 * - Starts directly on the Assigned Zone Live Map (`ZONE-A • সাতমসজিদ রোড মোড়, ধানমন্ডি`)
 * - Preserves 100% of the 24-Screen Master Pack data & end-to-end state transitions:
 *   Initial (`18` verifications / `6` e-challans `1,550৳` / `2` active complaints / `0` SOS resolved)
 *   -> Updated (`19` verifications / `7` e-challans `1,750৳` / `1` active complaint / `1` SOS resolved)
 */
export default function TrafficApp() {
  // Primary Tabs: 'map' (Starting View) | 'scan' | 'complaints' | 'challan' | 'sos' | 'profile'
  const [activeTab, setActiveTab] = useState('map');

  // Sub-views
  const [scanMode, setScanMode] = useState('camera'); // 'camera' | 'code'
  const [selectedPlate, setSelectedPlate] = useState('DNCC-14820');

  const [challanSubView, setChallanSubView] = useState('log'); // 'log' | 'form' | 'payment' | 'receipt-success' | 'warning-success'
  const [challanTargetPlate, setChallanTargetPlate] = useState('DNCC-14820');
  const [selectedClauseId, setSelectedClauseId] = useState('overcharge');
  const [lastIssuedReceipt, setLastIssuedReceipt] = useState(null);

  const [sosView, setSosView] = useState('dispatch'); // 'dispatch' | 'calling' | 'resolved'
  const [sosActive, setSosActive] = useState(true);
  const [sosResolvedCount, setSosResolvedCount] = useState(0);

  // Live Shift Counters & Lists (18 / 6 / 2 -> 19 / 7 / 1)
  const [verificationsCount, setVerificationsCount] = useState(18);
  const verifiedNewPlatesRef = useRef(new Set());
  const [challanLogs, setChallanLogs] = useState(INITIAL_CHALLAN_LOGS);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS_QUEUE);
  const [renewalReminders, setRenewalReminders] = useState(
    INITIAL_RENEWAL_REMINDERS
  );
  const [warningIssued, setWarningIssued] = useState(false);

  // Officer Field Settings Toggles
  const [settings, setSettings] = useState({
    sosSound: true,
    graceFilter: true,
    voiceAssistant: true,
  });

  // Feedback Toast & Bangla Speech Synthesis
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);
  const [speaking, setSpeaking] = useState(false);
  const speechTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(''), 2900);
  }, []);

  const speakBangla = useCallback(
    (text) => {
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = 'bn-BD';
          u.rate = 0.96;
          u.onstart = () => setSpeaking(true);
          u.onend = () => setSpeaking(false);
          u.onerror = () => setSpeaking(false);
          window.speechSynthesis.speak(u);
        } else {
          setSpeaking(true);
        }
      } catch {
        setSpeaking(true);
      }
      clearTimeout(speechTimerRef.current);
      speechTimerRef.current = setTimeout(() => setSpeaking(false), 3500);
      showToast('বাংলা ভয়েস অ্যাসিস্ট্যান্ট চালু');
    },
    [showToast]
  );

  const pendingComplaintsCount = complaints.filter(
    (c) => c.status === 'pending'
  ).length;
  const totalChallanAmount = challanLogs.reduce((s, c) => s + c.amount, 0);
  const chk410Item = complaints.find((c) => c.id === '#CHK-410');
  const chk410Resolved = chk410Item?.status === 'resolved';
  const dsccRenewalSmsSent = Boolean(
    renewalReminders.find((r) => r.plate === 'DSCC-09341')?.smsSent
  );

  const markPlateVerifiedOnce = useCallback((plate) => {
    if (!verifiedNewPlatesRef.current.has(plate)) {
      verifiedNewPlatesRef.current.add(plate);
      setVerificationsCount((c) => c + 1);
    }
  }, []);

  // Navigation & Action Handlers
  const handleInspectPlate = useCallback((plateOrCode) => {
    const clean = String(plateOrCode || 'DNCC-14820')
      .trim()
      .toUpperCase();
    const plateMap = {
      'K74-39M': 'DNCC-14820',
      'DNCC-14820': 'DNCC-14820',
      'R42-81P': 'DSCC-09341',
      'DSCC-09341': 'DSCC-09341',
      'J19-08B': 'DNCC-08719',
      'DNCC-08719': 'DNCC-08719',
      'S11-20G': 'DNCC-11204',
      'DNCC-11204': 'DNCC-11204',
    };
    const resolvedPlate = plateMap[clean] || 'DNCC-14820';
    setSelectedPlate(resolvedPlate);
    setScanMode(clean.length === 7 && !clean.startsWith('D') ? 'code' : 'camera');
    setActiveTab('scan');
  }, []);

  const handleStartChallanForPlate = useCallback((plate, clauseId = 'overcharge') => {
    setChallanTargetPlate(plate || 'DNCC-14820');
    setSelectedClauseId(clauseId);
    setChallanSubView('form');
    setActiveTab('challan');
  }, []);

  const handleConfirmIssueChallan = useCallback(
    ({ id, plate, driverName, clause, paymentMethod }) => {
      const complaintId =
        plate === 'DNCC-14820'
          ? '#CHK-410'
          : plate === 'DNCC-08719'
          ? '#CHK-411'
          : null;

      const newEntry = {
        id,
        time: 'এইমাত্র',
        plate,
        driverName,
        reason: `${clause.title}${complaintId ? ` (${complaintId})` : ''}`,
        amount: clause.fine,
        method: paymentMethod.shortLabel,
        isNew: true,
      };

      setChallanLogs((prev) => [
        newEntry,
        ...prev.filter((item) => item.id !== id),
      ]);

      markPlateVerifiedOnce(plate);

      if (complaintId) {
        setComplaints((prev) =>
          prev.map((c) =>
            c.id === complaintId
              ? {
                  ...c,
                  status: 'resolved',
                  flagNote: 'সমাধানকৃত ✓',
                  resolutionNote: `ই-চালান: ${id} (${toBn(clause.fine)}৳ • ${paymentMethod.shortLabel})`,
                }
              : c
          )
        );
      }

      setLastIssuedReceipt({
        id,
        plate,
        driverName,
        amount: clause.fine,
        method: paymentMethod.shortLabel,
        complaintId: complaintId || 'সরাসরি চেকপোস্ট',
      });

      setChallanSubView('receipt-success');
      showToast(`ই-চালান ${id} (${toBn(clause.fine)}৳) ইস্যু ও SMS রসিদ প্রেরিত ✓`);
    },
    [markPlateVerifiedOnce, showToast]
  );

  const handleConfirmIssueWarning = useCallback(
    (plate = 'DNCC-14820') => {
      setChallanTargetPlate(plate);
      setWarningIssued(true);
      markPlateVerifiedOnce(plate);

      if (plate === 'DNCC-14820') {
        setComplaints((prev) =>
          prev.map((c) =>
            c.id === '#CHK-410'
              ? {
                  ...c,
                  status: 'resolved',
                  flagNote: 'সমাধানকৃত ✓',
                  resolutionNote: 'অফিশিয়াল সতর্কবার্তা: WRN-2026-318 (জরিমানা ০৳)',
                }
              : c
          )
        );
      }

      setActiveTab('challan');
      setChallanSubView('warning-success');
      showToast('অফিশিয়াল সতর্কবার্তা (WRN-2026-318) নথিভুক্ত হয়েছে ✓');
    },
    [markPlateVerifiedOnce, showToast]
  );

  const handleSendRenewalSms = useCallback(
    (plate) => {
      setRenewalReminders((prev) =>
        prev.map((r) => (r.plate === plate ? { ...r, smsSent: true } : r))
      );
      showToast(`${plate}-এর চালকের বাটন ফোনে নবায়ন রিমাইন্ডার SMS পাঠানো হয়েছে ✓`);
    },
    [showToast]
  );

  const handleClearCleanRecord = useCallback(
    (plate) => {
      markPlateVerifiedOnce(plate);
      if (plate === 'DSCC-09341') {
        setRenewalReminders((prev) =>
          prev.map((r) =>
            r.plate === 'DSCC-09341' ? { ...r, smsSent: true } : r
          )
        );
      }
      showToast(`${plate} যাচাই সম্পন্ন • নবায়ন SMS ও ছাড়পত্র দেওয়া হয়েছে ✓`);
    },
    [markPlateVerifiedOnce, showToast]
  );

  const handleMarkSosResolved = useCallback(() => {
    if (sosActive) {
      setSosActive(false);
      setSosResolvedCount((c) => (c === 0 ? 1 : c));
    }
    setSosView('resolved');
    showToast('SOS-999-204 ক্লোজড • যাত্রী তানজিলা আক্তার নিরাপদ ✓');
  }, [sosActive, showToast]);

  const handleReopenDemoSos = useCallback(() => {
    setSosActive(true);
    setSosView('dispatch');
    showToast('জরুরি SOS-999-204 ডেমো পুনরায় সক্রিয় করা হয়েছে');
  }, [showToast]);

  const handleToggleSetting = useCallback(
    (key) => {
      setSettings((prev) => {
        const nextVal = !prev[key];
        showToast(
          nextVal ? 'সেটিংস সক্রিয় করা হয়েছে ✓' : 'সেটিংস নিষ্ক্রিয় করা হয়েছে'
        );
        return { ...prev, [key]: nextVal };
      });
    },
    [showToast]
  );

  const handleResetDemoState = useCallback(() => {
    setVerificationsCount(18);
    verifiedNewPlatesRef.current = new Set();
    setChallanLogs(INITIAL_CHALLAN_LOGS);
    setComplaints(INITIAL_COMPLAINTS_QUEUE);
    setRenewalReminders(INITIAL_RENEWAL_REMINDERS);
    setWarningIssued(false);
    setLastIssuedReceipt(null);
    setSosActive(true);
    setSosResolvedCount(0);
    setSosView('dispatch');
    setChallanSubView('log');
    setActiveTab('map');
    showToast('শিফট ডেমো প্রাথমিক অবস্থায় (১৮ / ৬ / ২) রিসেট হয়েছে ✓');
  }, [showToast]);

  const handleCopyText = useCallback(
    (text, msg) => {
      try {
        navigator.clipboard?.writeText(text);
      } catch {
        // Ignore clipboard errors
      }
      showToast(msg || 'তথ্য কপি হয়েছে ✓');
    },
    [showToast]
  );

  const handleLogout = useCallback(() => {
    clearTrafficSession();
    window.location.assign('/traffic/login');
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative flex min-h-screen flex-col bg-[#FBF7EE] text-[#0F2137] antialiased selection:bg-amber-200/70"
        style={{
          fontFamily: "'Hind Siliguri', 'Plus Jakarta Sans', system-ui, sans-serif",
        }}
      >
        <style>{`
          .font-en { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
        `}</style>

        <AlponaCanvasPattern />

        {/* Clean Pill-Shaped Top Navbar */}
        <TrafficTopBar
          activeTab={activeTab}
          onSelectTab={(tabId) => {
            if (tabId === 'challan' && challanSubView !== 'log') {
              setChallanSubView('log');
            }
            if (tabId === 'sos') {
              setSosView(sosActive ? 'dispatch' : 'resolved');
            }
            setActiveTab(tabId);
          }}
          pendingComplaintsCount={pendingComplaintsCount}
          sosActive={sosActive}
          verificationsCount={verificationsCount}
          challansCount={challanLogs.length}
          voiceEnabled={settings.voiceAssistant}
          speaking={speaking}
          onSpeakSummary={() =>
            speakBangla(
              `${TRAFFIC_OFFICER.shortName}, আপনি ${TRAFFIC_OFFICER.checkpoint} চেকপোস্টে আছেন। আজকের যাচাই ${toBn(
                verificationsCount
              )}টি, ই-চালান ${toBn(challanLogs.length)}টি এবং সক্রিয় অভিযোগ ${toBn(
                pendingComplaintsCount
              )}টি।`
            )
          }
          onLogout={handleLogout}
        />

        {/* Main Operational Workspace */}
        <main className="relative z-10 mx-auto mt-4 w-full max-w-[1440px] flex-1 px-3 pb-10 sm:px-5">
          {activeTab === 'map' && (
            <TrafficZoneMapTab
              verificationsCount={verificationsCount}
              challansCount={challanLogs.length}
              totalChallanAmount={totalChallanAmount}
              pendingComplaintsCount={pendingComplaintsCount}
              sosResolvedCount={sosResolvedCount}
              sosActive={sosActive}
              chk410Resolved={chk410Resolved}
              graceFilterEnabled={settings.graceFilter}
              onOpenSosDispatch={() => {
                setSosView(sosActive ? 'dispatch' : 'resolved');
                setActiveTab('sos');
              }}
              onOpenQrScanner={() => {
                setScanMode('camera');
                setActiveTab('scan');
              }}
              onInspectPlate={handleInspectPlate}
              onStartChallanForPlate={handleStartChallanForPlate}
              onNavigateTab={(tabId) => {
                if (tabId === 'challan') setChallanSubView('log');
                setActiveTab(tabId);
              }}
            />
          )}

          {activeTab === 'scan' && (
            <TrafficScanInspectTab
              selectedPlate={selectedPlate}
              onSelectPlate={setSelectedPlate}
              scanMode={scanMode}
              onChangeScanMode={setScanMode}
              chk410Resolved={chk410Resolved}
              chk410ResolutionLabel={chk410Item?.resolutionNote}
              warningIssued={warningIssued}
              dsccRenewalSmsSent={dsccRenewalSmsSent}
              onIssueChallan={handleStartChallanForPlate}
              onIssueWarning={handleConfirmIssueWarning}
              onClearCleanRecord={handleClearCleanRecord}
              onCopyText={handleCopyText}
            />
          )}

          {activeTab === 'complaints' && (
            <TrafficComplaintsTab
              complaints={complaints}
              onInspectPlate={handleInspectPlate}
              onStartChallan={handleStartChallanForPlate}
            />
          )}

          {activeTab === 'challan' && (
            <TrafficChallanTab
              subView={challanSubView}
              onChangeSubView={setChallanSubView}
              targetPlate={challanTargetPlate}
              onChangeTargetPlate={setChallanTargetPlate}
              selectedClauseId={selectedClauseId}
              onChangeClauseId={setSelectedClauseId}
              challanLogs={challanLogs}
              renewalReminders={renewalReminders}
              lastIssuedReceipt={lastIssuedReceipt}
              onConfirmIssueChallan={handleConfirmIssueChallan}
              onConfirmIssueWarning={handleConfirmIssueWarning}
              onSendRenewalSms={handleSendRenewalSms}
              onInspectPlate={handleInspectPlate}
              onReturnHomeMap={() => setActiveTab('map')}
            />
          )}

          {activeTab === 'sos' && (
            <TrafficSosTab
              sosView={sosView}
              onChangeSosView={setSosView}
              sosActive={sosActive}
              onMarkSosResolved={handleMarkSosResolved}
              onReopenDemoSos={handleReopenDemoSos}
              onReturnHomeMap={() => setActiveTab('map')}
            />
          )}

          {activeTab === 'profile' && (
            <TrafficOfficerProfileTab
              verificationsCount={verificationsCount}
              challansCount={challanLogs.length}
              totalChallanAmount={totalChallanAmount}
              sosResolvedCount={sosResolvedCount}
              settings={settings}
              onToggleSetting={handleToggleSetting}
              onResetDemoState={handleResetDemoState}
              onLogout={handleLogout}
            />
          )}
        </main>

        {/* Centered CHAKA Footer */}
        <footer className="relative z-10 mx-auto w-full max-w-[1440px] border-t border-[#E8DEC8] bg-[#FBF7EE]/85 px-5 py-4">
          <div className="flex items-center justify-center text-center text-xs font-normal text-[#64748B]">
            <span>© ২০২৬ চাকা • টিম ৪ গিগাবাইট</span>
          </div>
        </footer>

        {/* Floating Feedback Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 rounded-full border border-[#E8DEC8] bg-[#FFFCF5] px-4 py-2.5 text-[12.5px] font-bold text-[#0F2137] shadow-[0_14px_34px_-10px_rgba(15,33,55,0.28)]"
            >
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-[#009E5C]">
                <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
              </span>
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
