import { useCallback, useId, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import PassengerWebTopBar from '../components/passenger-web/PassengerWebTopBar';
import PassengerHomeMapTab from '../components/passenger-web/PassengerHomeMapTab';
import PassengerQrFareTab from '../components/passenger-web/PassengerQrFareTab';
import PassengerTripsTab from '../components/passenger-web/PassengerTripsTab';
import PassengerComplaintsTab from '../components/passenger-web/PassengerComplaintsTab';
import PassengerSosTab from '../components/passenger-web/PassengerSosTab';
import PassengerProfileTab from '../components/passenger-web/PassengerProfileTab';
import {
  INITIAL_COMPLETED_TRIPS,
  V4_DEFAULT_USER,
  V4_DRIVER,
  V4_PRIMARY_ROUTE,
  clearPassengerUser,
  loadPassengerUser,
  loadSosContacts,
  nowBnTime,
  savePassengerUser,
  saveSosContacts,
  toBn,
} from '../components/passenger/passengerData';

/** Subtle 3.6% Dhaka rickshaw-art alpona tiling background on warm cream #FBF7EE */
function AlponaCanvasPattern() {
  const pid = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.036]"
    >
      <defs>
        <pattern
          id={`psg-web-alpona-${pid}`}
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
      <rect width="100%" height="100%" fill={`url(#psg-web-alpona-${pid})`} />
    </svg>
  );
}

const INITIAL_WEB_COMPLAINTS = [
  {
    id: '#CHK-410',
    dateLabel: 'আজ • ১১:৩৪',
    category: 'অতিরিক্ত ভাড়া দাবি (৪৭৳ → ৮০৳)',
    driver: V4_DRIVER.name,
    plate: V4_DRIVER.plate,
    code: V4_DRIVER.code,
    proof: 'TRX-CHK-8421',
    status: 'pending',
    statusBadge: 'তদন্তাধীন (চেকপোস্টে ফ্ল্যাগড)',
    anonymous: true,
    note: 'মোহাম্মদপুর থেকে ধানমন্ডি ২৭ (২.৮ কিমি) সরকারি ভাড়া ৪৭ টাকা হওয়া সত্ত্বেও গন্তব্যে ৮০ টাকা আদায় করেছেন।',
  },
  {
    id: '#CHK-409',
    dateLabel: '১২ ডিসে',
    category: 'নির্ধারিত রুট অমান্য',
    driver: 'জাহাঙ্গীর আলম',
    plate: 'DNCC-08719',
    code: 'J87-19D',
    proof: 'ECH-2026-8914',
    status: 'resolved',
    statusBadge: 'সমাধানকৃত ✓ (ই-চালান সম্পন্ন)',
    anonymous: true,
    note: 'অনুমোদিত ফিডার লেন ছেড়ে মূল সড়কে উঠেছিলেন; সিটি কর্পোরেশন ব্যবস্থা গ্রহণ করেছে।',
  },
];

const INITIAL_WEB_LOST_ITEMS = [
  {
    id: '#LST-208',
    itemTitle: 'কালো ব্যাকপ্যাক ও চার্জার',
    dateLabel: 'আজ • ১১:৩৫',
    plate: V4_DRIVER.plate,
    driver: V4_DRIVER.name,
    status: 'active',
    statusBadge: 'গ্যারেজে ১৬২৪৭ অ্যালার্ট প্রেরিত',
    pickupNote: 'মায়ের দোয়া রিকশা গ্যারেজে চালকের কাছে যাচাই চলছে',
  },
  {
    id: '#LST-207',
    itemTitle: 'কালো ফোল্ডিং ছাতা',
    dateLabel: '১১ ডিসে',
    plate: 'DSCC-04182',
    driver: 'রফিকুল ইসলাম',
    status: 'recovered',
    statusBadge: 'উদ্ধারকৃত ✓',
    pickupNote: 'গ্যারেজ থেকে যাত্রী বুঝে পেয়েছেন',
  },
];

/**
 * `/passenger` — Full 1440px-Grade Desktop Web CHAKA Passenger Portal
 * Matches the finalized Admin Web Portal (`AdminLanding.jsx`) pixel-for-pixel in
 * layout architecture, pill navbar, status bar, warm cream palette, and typography.
 */
export default function PassengerApp() {
  const [user, setUser] = useState(() => {
    const stored = loadPassengerUser();
    return stored
      ? { ...stored, avatarUrl: stored.avatarUrl || '/avatars/passenger-tanzila.jpg' }
      : { ...V4_DEFAULT_USER, avatarUrl: '/avatars/passenger-tanzila.jpg' };
  });

  // Tabs: 'home' | 'qr_fare' | 'trips' | 'complaints' | 'sos' | 'profile'
  const [activeTab, setActiveTab] = useState('home');

  // Shared Live Passenger State
  const [selectedRoute, setSelectedRoute] = useState(V4_PRIMARY_ROUTE);
  const [liveRideActive, setLiveRideActive] = useState(true);
  const [driverRating, setDriverRating] = useState(V4_DRIVER.postComplaintRating); // 4.4 ★
  const [completedTrips, setCompletedTrips] = useState(() => [
    {
      id: 'trip-15',
      route: V4_PRIMARY_ROUTE.shortLabel,
      dateLabel: 'আজ • ১১:৩১ (চলমান রসিদ)',
      driver: V4_DRIVER.name,
      plate: V4_DRIVER.plate,
      code: V4_DRIVER.code,
      km: V4_PRIMARY_ROUTE.km,
      paidFare: 80,
      officialFare: 47,
      rating: '২.০ ★',
      overcharged: true,
      trxId: 'TRX-CHK-8421',
    },
    ...INITIAL_COMPLETED_TRIPS,
  ]);
  const [complaints, setComplaints] = useState(INITIAL_WEB_COMPLAINTS);
  const [lostItems, setLostItems] = useState(INITIAL_WEB_LOST_ITEMS);
  const [contacts, setContacts] = useState(loadSosContacts);
  const [sosActive, setSosActive] = useState(false);

  // Toast Feedback
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(''), 2900);
  }, []);

  const totalTripsCount = completedTrips.length + 10; // 14 -> 15 trips
  const pendingComplaintCount = complaints.filter(
    (c) => c.status !== 'resolved'
  ).length;

  // Handlers
  const handleStartSafeRide = useCallback(() => {
    setLiveRideActive(true);
    setActiveTab('home');
    showToast(
      `ভাড়া লক (${toBn(selectedRoute.officialFare)}৳) ও সেফ রাইড সক্রিয় করা হয়েছে ✓`
    );
  }, [selectedRoute, showToast]);

  const handleCompletePayment = useCallback(
    ({ paidAmount, officialFare, overchargeDiff, methodLabel, stars, trxId }) => {
      setLiveRideActive(false);
      setDriverRating(overchargeDiff > 0 ? 4.4 : 4.7);

      const updatedTrip = {
        id: 'trip-15',
        route: selectedRoute.shortLabel,
        dateLabel: `আজ • ${nowBnTime()} (${methodLabel})`,
        driver: V4_DRIVER.name,
        plate: V4_DRIVER.plate,
        code: V4_DRIVER.code,
        km: selectedRoute.km,
        paidFare: paidAmount,
        officialFare,
        rating: `${toBn(stars.toFixed(1))} ★`,
        overcharged: overchargeDiff > 0,
        trxId: trxId || 'TRX-CHK-8421',
      };

      setCompletedTrips((prev) => [
        updatedTrip,
        ...prev.filter((t) => t.id !== 'trip-15'),
      ]);

      showToast(
        `${methodLabel} পেমেন্ট সফল (${toBn(paidAmount)}৳) • রসিদ ${trxId} সংরক্ষিত ✓`
      );
    },
    [selectedRoute, showToast]
  );

  const handleSubmitComplaint = useCallback(
    ({ category, plate, anonymous, attachReceipt, note }) => {
      const updated = {
        id: '#CHK-410',
        dateLabel: `আজ • ${nowBnTime()}`,
        category,
        driver: V4_DRIVER.name,
        plate,
        code: V4_DRIVER.code,
        proof: attachReceipt ? 'TRX-CHK-8421' : null,
        status: 'pending',
        statusBadge: 'তদন্তাধীন (চেকপোস্টে ফ্ল্যাগড)',
        anonymous,
        note:
          note ||
          'সরকারি নির্ধারিত ভাড়ার চেয়ে অতিরিক্ত ভাড়া আদায়ের অভিযোগ দাখিল।',
      };

      setComplaints((prev) => [
        updated,
        ...prev.filter((c) => c.id !== '#CHK-410'),
      ]);
      showToast('অভিযোগ #CHK-410 গোপন পরিচয়ে সফলভাবে দাখিল হয়েছে ✓');
    },
    [showToast]
  );

  const handleToggleChk410Status = useCallback(() => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== '#CHK-410') return c;
        const nextResolved = c.status !== 'resolved';
        return {
          ...c,
          status: nextResolved ? 'resolved' : 'pending',
          statusBadge: nextResolved
            ? 'সমাধানকৃত ✓ (ই-চালান ECH-2026-9042)'
            : 'তদন্তাধীন (চেকপোস্টে ফ্ল্যাগড)',
        };
      })
    );
    showToast('#CHK-410 অভিযোগ স্ট্যাটাস আপডেট হয়েছে ✓');
  }, [showToast]);

  const handleSubmitLostItem = useCallback(
    ({ category, description, plate }) => {
      const entry = {
        id: '#LST-208',
        itemTitle: `${category} (${description.slice(0, 28)})`,
        dateLabel: `আজ • ${nowBnTime()}`,
        plate,
        driver: V4_DRIVER.name,
        status: 'active',
        statusBadge: '১৬২৪৭ গ্যারেজ অ্যালার্ট সক্রিয়',
        pickupNote: 'মায়ের দোয়া রিকশা গ্যারেজে তাৎক্ষণিক বার্তা প্রেরিত',
      };
      setLostItems((prev) => [
        entry,
        ...prev.filter((i) => i.id !== '#LST-208'),
      ]);
      showToast('হারানো জিনিসের রিপোর্ট (#LST-208) জমা হয়েছে ✓');
    },
    [showToast]
  );

  const handleToggleContact = useCallback(
    (contactId) => {
      setContacts((prev) => {
        const next = prev.map((c) =>
          c.id === contactId ? { ...c, selected: !c.selected } : c
        );
        saveSosContacts(next);
        return next;
      });
      showToast('জরুরি SOS কন্টাক্ট তালিকা আপডেট হয়েছে ✓');
    },
    [showToast]
  );

  const handleAddEmergencyContact = useCallback(
    ({ name, relation, phone }) => {
      const parts = name.split(/\s+/).filter(Boolean);
      const initials =
        parts
          .slice(0, 2)
          .map((w) => Array.from(w)[0] || '')
          .join('') || 'জ';
      const newContact = {
        id: `sos-${Date.now()}`,
        name,
        initials,
        relation,
        phone,
        mode: 'SMS + লাইভ লোকেশন',
        selected: true,
        avatarBg: '#E6F7EE',
        avatarColor: '#00824B',
      };
      setContacts((prev) => {
        const next = [...prev, newContact];
        saveSosContacts(next);
        return next;
      });
      showToast(`${name}-কে জরুরি SOS তালিকায় যুক্ত করা হয়েছে ✓`);
    },
    [showToast]
  );

  const handleUpdateProfile = useCallback(
    (updatedUser) => {
      setUser(updatedUser);
      savePassengerUser(updatedUser);
      showToast('যাত্রী প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে ✓');
    },
    [showToast]
  );

  const handleCopyText = useCallback(
    (txt, customMsg) => {
      try {
        navigator.clipboard?.writeText(txt);
      } catch {
        // Ignore clipboard errors
      }
      showToast(customMsg || `${txt} কপি করা হয়েছে ✓`);
    },
    [showToast]
  );

  const handleQuickTriggerSos = useCallback(() => {
    setSosActive(true);
    setActiveTab('sos');
    showToast('জরুরি ৯৯৯ SOS ও পারিবারিক লোকেশন প্যানেল খোলা হয়েছে');
  }, [showToast]);

  const handleLogout = useCallback(() => {
    clearPassengerUser();
    window.location.assign('/passenger/login');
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

        {/* Clean Pill-Shaped Desktop Top Navbar + Status Bar */}
        <PassengerWebTopBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          user={user}
          activeRideCount={liveRideActive ? 1 : 0}
          pendingComplaintCount={pendingComplaintCount}
          sosActive={sosActive}
          onQuickTriggerSos={handleQuickTriggerSos}
          onLogout={handleLogout}
        />

        {/* Spacious 1440px Desktop Operational Workspace */}
        <main className="relative z-10 mx-auto mt-4 w-full max-w-[1440px] flex-1 px-3 pb-10 sm:px-5">
          {activeTab === 'home' && (
            <PassengerHomeMapTab
              selectedRoute={selectedRoute}
              onSelectRoute={setSelectedRoute}
              liveRideActive={liveRideActive}
              driverRating={driverRating}
              totalTripsCount={totalTripsCount}
              complaints={complaints}
              onOpenPaymentCheckout={() => setActiveTab('trips')}
              onOpenQrScanner={() => setActiveTab('qr_fare')}
              onOpenComplaints={() => setActiveTab('complaints')}
              onTriggerSos={handleQuickTriggerSos}
              onShareLiveLocation={() =>
                handleCopyText(
                  'https://chaka.gov.bd/live/DNCC-14820',
                  'পরিবারের জন্য লাইভ সেফ রাইড ট্র্যাকিং লিংক কপি হয়েছে ✓'
                )
              }
            />
          )}

          {activeTab === 'qr_fare' && (
            <PassengerQrFareTab
              driverRating={driverRating}
              selectedRoute={selectedRoute}
              onSelectRoute={setSelectedRoute}
              onStartSafeRide={handleStartSafeRide}
              onOpenComplaintForMismatch={() => setActiveTab('complaints')}
            />
          )}

          {activeTab === 'trips' && (
            <PassengerTripsTab
              selectedRoute={selectedRoute}
              liveRideActive={liveRideActive}
              completedTrips={completedTrips}
              onCompletePayment={handleCompletePayment}
              onFileOverchargeComplaint={() => setActiveTab('complaints')}
              onCopyReceipt={(id) =>
                handleCopyText(id, `পেমেন্ট রসিদ (${id}) কপি হয়েছে ✓`)
              }
            />
          )}

          {activeTab === 'complaints' && (
            <PassengerComplaintsTab
              complaints={complaints}
              lostItems={lostItems}
              onSubmitComplaint={handleSubmitComplaint}
              onToggleChk410Status={handleToggleChk410Status}
              onSubmitLostItem={handleSubmitLostItem}
            />
          )}

          {activeTab === 'sos' && (
            <PassengerSosTab
              sosActive={sosActive}
              onToggleSosActive={(next) => {
                setSosActive(next);
                showToast(
                  next
                    ? 'জরুরি ৯৯৯ SOS ডিসপ্যাচ সক্রিয় করা হয়েছে'
                    : 'আপনি নিরাপদ • SOS-999-204 বন্ধ করা হয়েছে ✓'
                );
              }}
              contacts={contacts}
              onToggleContact={handleToggleContact}
              onCopyShareLink={(url) =>
                handleCopyText(url, 'জরুরি লাইভ লোকেশন লিংক কপি হয়েছে ✓')
              }
            />
          )}

          {activeTab === 'profile' && (
            <PassengerProfileTab
              user={user}
              totalTripsCount={totalTripsCount}
              contacts={contacts}
              onUpdateProfile={handleUpdateProfile}
              onAddEmergencyContact={handleAddEmergencyContact}
              onShowFeedback={showToast}
            />
          )}
        </main>

        {/* Centered CHAKA Footer Matching Admin Portal */}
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
