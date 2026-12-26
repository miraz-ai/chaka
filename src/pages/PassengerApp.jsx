import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import {
  FloatingNavCard,
  PassengerBottomNav,
  PassengerStyles,
} from '../components/passenger/PassengerChrome';
import PassengerAuthFlow from '../components/passenger/PassengerAuthFlow';
import {
  EmergencySosFlowView,
  HomeDashboardView,
  OfficialFareCalcView,
} from '../components/passenger/HomeAndSosViews';
import ScanAndDriverViews from '../components/passenger/ScanAndDriverViews';
import TripsAndRideViews from '../components/passenger/TripsAndRideViews';
import ComplaintsAndLostViews from '../components/passenger/ComplaintsAndLostViews';
import ProfileSafetyTab from '../components/passenger/ProfileSafetyTab';
import {
  INITIAL_COMPLAINTS,
  INITIAL_COMPLETED_TRIPS,
  INITIAL_LOST_ITEMS,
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

/**
 * CHAKA Passenger App V4 (`/passenger`)
 * - Rebuilt to match all 30 V4 HTML screens (`chaka-passenger-complete-master-v4-light.html`,
 *   `chaka-complaints-cell-3-states-light.html`, `chaka-lost-item-report-v4-light.html`).
 * - Reuses the exact Driver App `FloatingNavCard` (`RickshawNavBackdrop` Shapla/Kolka motif +
 *   `ChakaLogo` + radial cream scrim + `VoicePill`) across EVERY `/passenger` screen.
 * - Keeps the live interactive Leaflet GPS Map with strictly free OpenStreetMap Standard tiles
 *   (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`, NO CartoDB / NO API key).
 */
export default function PassengerApp() {
  const [user, setUser] = useState(loadPassengerUser);
  const [guestMode, setGuestMode] = useState(false);

  // 4 Primary Tabs: 'home' | 'scan' | 'trips' | 'profile'
  const [activeTab, setActiveTab] = useState('home');

  // Sub-views per tab covering all 30 V4 screens
  const [homeSubView, setHomeSubView] = useState('dashboard'); // 'dashboard' | 'fare-calc' | 'sos' | 'complaints-lost'
  const [sosStep, setSosStep] = useState('sos-hub'); // 'sos-hub' | 'sos-active' | 'call-999' | 'sos-safe-success'
  const [complaintsMode, setComplaintsMode] = useState('complaints'); // 'complaints' | 'lost'
  const [complaintsStep, setComplaintsStep] = useState('main'); // 'main' | 'complaint-success' | 'lost-success'

  const [scanSubView, setScanSubView] = useState('qr'); // 'qr' | 'code' | 'driver-profile'
  const [tripsSubView, setTripsSubView] = useState('list'); // 'list' | 'live-ride' | 'path-finder' | 'whatsapp-share' | 'whatsapp-chat' | 'payment' | 'payment-success' | 'rating' | 'rating-success'

  // Single Source of Truth Story State
  const [selectedRoute, setSelectedRoute] = useState(V4_PRIMARY_ROUTE);
  const [liveRideActive, setLiveRideActive] = useState(false);
  const [driverRating, setDriverRating] = useState(V4_DRIVER.initialRating); // 4.6 -> 4.4 after 2.0★ rating
  const [completedTrips, setCompletedTrips] = useState(INITIAL_COMPLETED_TRIPS);
  const [v4TripCompleted, setV4TripCompleted] = useState(false); // 14 -> 15 trips
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [lostItems, setLostItems] = useState(INITIAL_LOST_ITEMS);
  const [contacts, setContacts] = useState(loadSosContacts);

  // Floating 3s Green Toast + Bangla Voice Readout
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);
  const [speaking, setSpeaking] = useState(false);
  const speechTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3000);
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
      if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
      speechTimerRef.current = setTimeout(() => setSpeaking(false), 3400);
      showToast('🔊 বাংলা ভয়েস গাইড চালু');
    },
    [showToast]
  );

  const totalTripsCount = (user?.baseTripCount || V4_DEFAULT_USER.baseTripCount) + (v4TripCompleted ? 1 : 0);
  const activeComplaintCount = complaints.filter((c) => c.status !== 'resolved').length;

  // ===========================================================================
  // AUTH & NAVIGATION HANDLERS
  // ===========================================================================
  const handleCompleteAuth = (userObj, toastMsg) => {
    savePassengerUser(userObj);
    setUser(userObj);
    setGuestMode(false);
    setActiveTab('home');
    setHomeSubView('dashboard');
    showToast(toastMsg || `লগইন সফল হয়েছে! স্বাগতম, ${userObj.name}`);
  };

  const handleLogout = () => {
    clearPassengerUser();
    setUser(null);
    setGuestMode(false);
    setLiveRideActive(false);
    setActiveTab('home');
    setHomeSubView('dashboard');
    showToast('সফলভাবে লগআউট হয়েছেন');
  };

  const handleStartSafeRide = () => {
    setLiveRideActive(true);
    setActiveTab('trips');
    setTripsSubView('live-ride');
    showToast(
      `ভাড়া লক ও সেফ রাইড শুরু (সরকারি ৳${toBn(selectedRoute.officialFare)}) — নিরাপদ যাত্রা!`
    );
  };

  const handleCompletePayment = ({ paidAmount, officialFare, overchargeDiff }) => {
    setLiveRideActive(false);
    if (!v4TripCompleted) {
      setV4TripCompleted(true);
      const newTrip = {
        id: 'trip-15',
        route: selectedRoute.shortLabel,
        dateLabel: `আজ • ${nowBnTime()}`,
        driver: V4_DRIVER.name,
        plate: V4_DRIVER.plate,
        code: V4_DRIVER.code,
        km: selectedRoute.km,
        paidFare: paidAmount,
        officialFare,
        rating: overchargeDiff > 0 ? '২.০ ★' : '৫.০ ★',
        overcharged: overchargeDiff > 0,
        complaintId: null,
      };
      setCompletedTrips((prev) => [newTrip, ...prev.filter((t) => t.id !== 'trip-15')]);
    }
    setTripsSubView('payment-success');
    showToast(`৳${toBn(paidAmount)} পেমেন্ট ও রসিদ TRX-CHK-8421 সংরক্ষিত হয়েছে!`);
  };

  const handleCompleteRating = ({ stars }) => {
    if (stars <= 2) {
      setDriverRating(V4_DRIVER.postComplaintRating); // 4.6 -> 4.4
    }
    setCompletedTrips((prev) =>
      prev.map((t) =>
        t.id === 'trip-15' ? { ...t, rating: `${toBn(stars)}.০ ★` } : t
      )
    );
    setTripsSubView('rating-success');
    showToast(`ধন্যবাদ! আপনার ${toBn(stars)}★ রেটিং জমা হয়েছে`);
  };

  const handleOpenComplaintsCell = () => {
    setActiveTab('home');
    setHomeSubView('complaints-lost');
    setComplaintsMode('complaints');
    setComplaintsStep('main');
  };

  const handleOpenLostItems = () => {
    setActiveTab('home');
    setHomeSubView('complaints-lost');
    setComplaintsMode('lost');
    setComplaintsStep('main');
  };

  const handleSubmitComplaint = ({ category, plate, anonymous, note }) => {
    const newTicket = {
      id: '#CHK-410',
      dateLabel: `আজ • ${nowBnTime()}`,
      category,
      driver: V4_DRIVER.name,
      plate,
      code: V4_DRIVER.code,
      status: 'investigating',
      statusBadge: '● তদন্তাধীন',
      anonymous,
      note,
    };
    setComplaints((prev) => [newTicket, ...prev.filter((c) => c.id !== '#CHK-410')]);
    setCompletedTrips((prev) =>
      prev.map((t) => (t.id === 'trip-15' ? { ...t, complaintId: '#CHK-410' } : t))
    );
    setComplaintsStep('complaint-success');
    showToast('অভিযোগ #CHK-410 সফলভাবে জমা হয়েছে');
  };

  const handleSubmitLostItem = ({ category, description }) => {
    const newLost = {
      id: '#LST-208',
      itemTitle: 'কালো ব্যাকপ্যাক ও চার্জার',
      category,
      dateLabel: `আজ • ${nowBnTime()}`,
      plate: V4_DRIVER.plate,
      driver: V4_DRIVER.name,
      status: 'active',
      statusBadge: 'গ্যারেজে অ্যালার্ট গেছে ●',
      pickupNote: description || 'মায়ের দোয়া রিকশা গ্যারেজ ও ১৬২৪৭ সংযুক্ত।',
    };
    setLostItems((prev) => [newLost, ...prev.filter((i) => i.id !== '#LST-208')]);
    setComplaintsStep('lost-success');
    showToast('হারানো রিপোর্ট #LST-208 সফলভাবে জমা হয়েছে');
  };

  const handleSelectBottomTab = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'home') {
      setHomeSubView('dashboard');
    } else if (tabId === 'scan') {
      setScanSubView('qr');
    } else if (tabId === 'trips') {
      setTripsSubView(liveRideActive ? 'live-ride' : 'list');
    }
  };

  // ===========================================================================
  // DYNAMIC FLOATING NAVBAR HEADER METADATA FOR EVERY MAIN SCREEN
  // ===========================================================================
  const getHeaderConfig = () => {
    if (activeTab === 'home') {
      if (homeSubView === 'fare-calc') {
        return {
          title: 'ভাড়া ক্যালকুলেটর',
          subtitle: 'প্রথম ১ কিমি ২০৳ • পরবর্তী প্রতি কিমি ১৫৳',
          statusDot: '#009E5C',
          chipLabel: '← হোম',
          onChipClick: () => setHomeSubView('dashboard'),
          voice: 'মোহাম্মদপুর থেকে ধানমন্ডি ২৭ পর্যন্ত দুই দশমিক আট কিলোমিটারের সরকারি ভাড়া সাতচল্লিশ টাকা।',
        };
      }
      if (homeSubView === 'sos') {
        return {
          title: 'জরুরি SOS ও ৯৯৯',
          subtitle: 'পুলিশ কন্ট্রোল ও পরিবারের ৩টি নম্বর সংযুক্ত',
          statusDot: '#E62E2D',
          chipLabel: '← হোম',
          onChipClick: () => setHomeSubView('dashboard'),
          voice: 'বিপদে পড়লে লাল এসওএস বোতামে চাপ দিন। সাথে সাথে ৯৯৯ ও আপনার পরিবারে লোকেশন চলে যাবে।',
        };
      }
      if (homeSubView === 'complaints-lost') {
        return {
          title:
            complaintsMode === 'complaints'
              ? 'অভিযোগ সেল'
              : 'হারানো জিনিস উদ্ধার',
          subtitle:
            complaintsMode === 'complaints'
              ? 'গোপন পরিচয়ে অভিযোগ ও SMS ট্র্যাকিং'
              : 'গ্যারেজ নোটিশ ও ১৬২৪৭ গোপন রিলে',
          statusDot: '#F5A623',
          chipLabel: '← হোম',
          onChipClick: () => setHomeSubView('dashboard'),
          voice:
            complaintsMode === 'complaints'
              ? 'অতিরিক্ত ভাড়া বা রুট অমান্যের প্রমাণসহ গোপন পরিচয়ে অভিযোগ জমা দিন।'
              : 'রিকশায় কিছু ফেলে এলে বিবরণ লিখে রিপোর্ট করুন, গ্যারেজে সাথে সাথে বার্তা যাবে।',
        };
      }
      return {
        title: 'সবুজ জোন • নিরাপদ',
        subtitle: `${user?.name || 'গেস্ট যাত্রী'} • ধানমন্ডি–মোহাম্মদপুর (ZONE-A)`,
        statusDot: '#009E5C',
        chipLabel: null,
        onChipClick: null,
        voice: 'চাকা যাত্রী অ্যাপে স্বাগতম। রিকশায় ওঠার আগে কিউআর স্ক্যান করুন অথবা সরকারি ভাড়া দেখে নিন।',
      };
    }

    if (activeTab === 'scan') {
      if (scanSubView === 'driver-profile') {
        return {
          title: 'চালকের প্রোফাইল',
          subtitle: `${V4_DRIVER.plate} • ${V4_DRIVER.code} • NID যাচাইকৃত`,
          statusDot: '#009E5C',
          chipLabel: '← স্ক্যান',
          onChipClick: () => setScanSubView('qr'),
          voice: 'চালক মোঃ কামাল হোসেন এনআইডি যাচাইকৃত এবং সবুজ জোন এ রিকশা চালানোর অনুমোদিত।',
        };
      }
      if (scanSubView === 'code') {
        return {
          title: 'কোড ও প্লেট যাচাই',
          subtitle: 'QR অস্পষ্ট হলে K74-39M লিখে যাচাই করুন',
          statusDot: '#F5A623',
          chipLabel: '← QR',
          onChipClick: () => setScanSubView('qr'),
          voice: 'রিকশার পেছনে লেখা ছয় অক্ষরের বড় কোড যেমন কে সেভেন ফোর থ্রি নাইন এম লিখে যাচাই করুন।',
        };
      }
      return {
        title: 'QR স্ক্যান ও যাচাই',
        subtitle: `${V4_DRIVER.plate} • ${V4_DRIVER.code} • সবুজ জোন বৈধ`,
        statusDot: '#009E5C',
        chipLabel: 'কোড',
        onChipClick: () => setScanSubView('code'),
        voice: 'রিকশার কিউআর কোড স্ক্যান সম্পন্ন হয়েছে। চালক মোঃ কামাল হোসেন বৈধ।',
      };
    }

    if (activeTab === 'trips') {
      if (tripsSubView === 'live-ride') {
        return {
          title: 'লাইভ সেফ রাইড',
          subtitle: `${V4_DRIVER.plate} • ${selectedRoute.shortLabel}`,
          statusDot: '#009E5C',
          chipLabel: 'তালিকা',
          onChipClick: () => setTripsSubView('list'),
          voice: 'আপনার লাইভ সেফ রাইড চালু আছে। হোয়াটসঅ্যাপে পরিবারের সাথে লোকেশন শেয়ার করতে পারেন।',
        };
      }
      if (tripsSubView === 'path-finder') {
        return {
          title: 'গন্তব্য ও পথ খুঁজুন',
          subtitle: 'সাতমসজিদ রোড • অনুমোদিত ফিডার রুট',
          statusDot: '#2563EB',
          chipLabel: '← ম্যাপ',
          onChipClick: () => setTripsSubView('live-ride'),
          voice: 'আপনি এখন সাতমসজিদ রোডে অনুমোদিত সবুজ জোন করিডোরে আছেন। গন্তব্য আর চার মিনিট।',
        };
      }
      if (tripsSubView === 'whatsapp-share' || tripsSubView === 'whatsapp-chat') {
        return {
          title: 'লাইভ রাইড শেয়ার',
          subtitle: `chaka.bd/live/${V4_DRIVER.code} • অ্যাপ ছাড়াই ট্র্যাকিং`,
          statusDot: '#009E5C',
          chipLabel: '← রাইড',
          onChipClick: () => setTripsSubView('live-ride'),
          voice: 'আপনার আব্বু ও পরিবারের নম্বরে লাইভ জিপিএস ট্র্যাকিং লিংক পাঠানো হয়েছে।',
        };
      }
      if (tripsSubView === 'payment' || tripsSubView === 'payment-success') {
        return {
          title: 'ভাড়া পরিশোধ',
          subtitle: `সরকারি ৪৭ টাকা • রসিদ TRX-CHK-8421`,
          statusDot: '#F5A623',
          chipLabel: '← ট্রিপস',
          onChipClick: () => setTripsSubView('list'),
          voice: 'সরকারি ভাড়া সাতচল্লিশ টাকা। অতিরিক্ত ভাড়া দাবি করলে ডিজিটাল রসিদসহ পেমেন্ট করে অভিযোগ করুন।',
        };
      }
      if (tripsSubView === 'rating' || tripsSubView === 'rating-success') {
        return {
          title: 'যাত্রা রেটিং',
          subtitle: `${V4_DRIVER.name} • ${V4_DRIVER.plate}`,
          statusDot: '#F5A623',
          chipLabel: '← ট্রিপস',
          onChipClick: () => setTripsSubView('list'),
          voice: 'আপনার যাত্রার অভিজ্ঞতা অনুযায়ী চালককে এক থেকে পাঁচ তারকা রেটিং দিন।',
        };
      }
      return {
        title: 'আমার যাত্রাসমূহ',
        subtitle: `মোট ${toBn(totalTripsCount)}টি নিরাপদ যাত্রা সম্পন্ন`,
        statusDot: '#009E5C',
        chipLabel: null,
        onChipClick: null,
        voice: `আপনি এ পর্যন্ত ${toBn(totalTripsCount)}টি নিরাপদ যাত্রা সম্পন্ন করেছেন।`,
      };
    }

    // Profile Tab
    return {
      title: 'প্রোফাইল ও নিরাপত্তা',
      subtitle: `${user?.name || V4_DEFAULT_USER.name} • NID যাচাইকৃত ✓`,
      statusDot: '#009E5C',
      chipLabel: null,
      onChipClick: null,
      voice: 'আপনার প্রোফাইল, জরুরি এসওএস নম্বর এবং নিরাপত্তা সেটিংস এখান থেকে পরিবর্তন করতে পারবেন।',
    };
  };

  const headerCfg = getHeaderConfig();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] w-full bg-[#EFE9DC] font-bn text-[#0F2137]">
        <PassengerStyles />

        {/* Unified Mobile-First App Shell: full-bleed on mobile (<640px), centered 430px on desktop */}
        <div className="relative w-full min-h-[100dvh] mx-0 rounded-none border-0 shadow-none sm:max-w-[430px] sm:mx-auto sm:min-h-[100dvh] sm:border-x sm:border-[#E8DEC8] sm:shadow-2xl bg-[#FBF7F0] flex flex-col overflow-x-hidden">
          {/* Crisp Floating 3s Green Confirmation Toast (top-20 below top header card) */}
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast}
                initial={{ opacity: 0, y: -18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                className="pointer-events-none fixed top-20 inset-x-0 sm:max-w-[430px] sm:mx-auto px-4 z-50 flex justify-center"
              >
                <div className="px-3.5 py-2 rounded-2xl bg-[#059669] text-white text-[12.5px] font-bold shadow-[0_12px_28px_rgba(5,150,105,0.32)] inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{toast}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* =============================================================== */}
          {/* STANDALONE AUTH & GUEST QR FLOW WHEN LOGGED OUT                 */}
          {/* =============================================================== */}
          {!user && !guestMode ? (
            <PassengerAuthFlow
              onCompleteAuth={handleCompleteAuth}
              onEnterGuestRide={() => {
                setGuestMode(true);
                setActiveTab('home');
                setHomeSubView('dashboard');
                showToast('গেস্ট মোডে প্রবেশ করেছেন — রিকশা ও ভাড়া যাচাই করুন');
              }}
              onShowToast={showToast}
              speaking={speaking}
              onSpeak={speakBangla}
            />
          ) : (
            <>
              {/* Exact Driver App FloatingNavCard on EVERY Main Screen */}
              <FloatingNavCard
                title={headerCfg.title}
                subtitle={headerCfg.subtitle}
                statusDot={headerCfg.statusDot}
                chipLabel={headerCfg.chipLabel}
                onChipClick={headerCfg.onChipClick}
                speaking={speaking}
                onVoice={() => speakBangla(headerCfg.voice)}
                onSos={() => {
                  setActiveTab('home');
                  setHomeSubView('sos');
                  setSosStep('sos-hub');
                }}
              />

              {/* TAB 1: HOME, FARE CALCULATOR, SOS HUB/999, COMPLAINTS & LOST ITEM */}
              {activeTab === 'home' && homeSubView === 'dashboard' && (
                <HomeDashboardView
                  user={user}
                  isGuest={guestMode && !user}
                  totalTripsCount={totalTripsCount}
                  activeComplaintCount={activeComplaintCount}
                  liveRideActive={liveRideActive}
                  selectedRoute={selectedRoute}
                  onOpenScanQr={() => {
                    setActiveTab('scan');
                    setScanSubView('qr');
                  }}
                  onOpenScanCode={() => {
                    setActiveTab('scan');
                    setScanSubView('code');
                  }}
                  onOpenFareCalc={() => setHomeSubView('fare-calc')}
                  onOpenLiveRide={() => {
                    setActiveTab('trips');
                    setTripsSubView(liveRideActive ? 'live-ride' : 'list');
                  }}
                  onOpenSosHub={() => {
                    setHomeSubView('sos');
                    setSosStep('sos-hub');
                  }}
                  onOpenComplaints={handleOpenComplaintsCell}
                  onOpenLostItem={handleOpenLostItems}
                  onRequireLogin={() => setGuestMode(false)}
                />
              )}

              {activeTab === 'home' && homeSubView === 'fare-calc' && (
                <OfficialFareCalcView
                  selectedRoute={selectedRoute}
                  onSelectRoute={setSelectedRoute}
                  onStartVerifyAndRide={() => {
                    setActiveTab('scan');
                    setScanSubView('qr');
                  }}
                />
              )}

              {activeTab === 'home' && homeSubView === 'sos' && (
                <EmergencySosFlowView
                  sosStep={sosStep}
                  onChangeSosStep={setSosStep}
                  contacts={contacts}
                  onReturnHome={() => {
                    setSosStep('sos-hub');
                    setHomeSubView('dashboard');
                  }}
                  onShowToast={showToast}
                />
              )}

              {activeTab === 'home' && homeSubView === 'complaints-lost' && (
                <ComplaintsAndLostViews
                  mode={complaintsMode}
                  onChangeMode={(m) => {
                    setComplaintsMode(m);
                    setComplaintsStep('main');
                  }}
                  subStep={complaintsStep}
                  onChangeSubStep={setComplaintsStep}
                  complaints={complaints}
                  lostItems={lostItems}
                  prefillOvercharge
                  onSubmitComplaint={handleSubmitComplaint}
                  onSubmitLostItem={handleSubmitLostItem}
                  onBackHome={() => setHomeSubView('dashboard')}
                />
              )}

              {/* TAB 2: QR SCANNER, 6-CHAR CODE `K74-39M`, DRIVER PROFILE */}
              {activeTab === 'scan' && (
                <ScanAndDriverViews
                  subView={scanSubView}
                  onChangeSubView={setScanSubView}
                  driverRating={driverRating}
                  selectedRoute={selectedRoute}
                  onStartSafeRide={handleStartSafeRide}
                  onReportMismatch={() => {
                    showToast('সতর্কতা: ছবি না মিললে রিকশায় উঠবেন না — অভিযোগ সেল খোলা হয়েছে');
                    handleOpenComplaintsCell();
                  }}
                />
              )}

              {/* TAB 3: TRIPS, LIVE SAFE RIDE (LEAFLET), PATH FINDER, WHATSAPP, PAYMENT, RATING */}
              {activeTab === 'trips' && (
                <TripsAndRideViews
                  subView={tripsSubView}
                  onChangeSubView={setTripsSubView}
                  liveRideActive={liveRideActive}
                  selectedRoute={selectedRoute}
                  completedTrips={completedTrips}
                  totalTripsCount={totalTripsCount}
                  contacts={contacts}
                  onToggleContactSelect={(id) => {
                    const next = contacts.map((c) =>
                      c.id === id ? { ...c, selected: !c.selected } : c
                    );
                    setContacts(next);
                    saveSosContacts(next);
                  }}
                  onScanNewRide={() => {
                    setActiveTab('scan');
                    setScanSubView('qr');
                  }}
                  onOpenSos={() => {
                    setActiveTab('home');
                    setHomeSubView('sos');
                    setSosStep('sos-hub');
                  }}
                  onCompletePayment={handleCompletePayment}
                  onCompleteRating={handleCompleteRating}
                  onProceedToComplaint={handleOpenComplaintsCell}
                  onShowToast={showToast}
                />
              )}

              {/* TAB 4: PROFILE, EDIT PROFILE, SOS CONTACTS, SETTINGS, CLEAR RED LOGOUT */}
              {activeTab === 'profile' && (
                <ProfileSafetyTab
                  user={user}
                  isGuest={guestMode && !user}
                  totalTripsCount={totalTripsCount}
                  activeComplaintCount={activeComplaintCount}
                  contacts={contacts}
                  onAddSosContact={(name, phone) => {
                    const next = [
                      ...contacts,
                      {
                        id: `sos-${Date.now()}`,
                        name,
                        initials: Array.from(name)[0] || 'প',
                        relation: 'পরিবার • জরুরি সতর্কতা',
                        phone,
                        mode: 'SMS অ্যালার্ট',
                        selected: true,
                        avatarBg: '#E6F7EE',
                        avatarColor: '#00824B',
                      },
                    ];
                    setContacts(next);
                    saveSosContacts(next);
                    showToast(`${name} জরুরি SOS তালিকায় যুক্ত হয়েছেন!`);
                  }}
                  completedTrips={completedTrips}
                  onUpdateProfile={(updatedUser) => {
                    savePassengerUser(updatedUser);
                    setUser(updatedUser);
                    showToast('প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!');
                  }}
                  onOpenComplaints={handleOpenComplaintsCell}
                  onOpenLostItems={handleOpenLostItems}
                  onLogout={handleLogout}
                  onRequireLogin={() => setGuestMode(false)}
                />
              )}

              {/* Permanent 4-Tab Mobile Bottom Navigation (`হোম`, `স্ক্যান`, `ট্রিপস`, `প্রোফাইল`) */}
              <PassengerBottomNav
                activeTab={activeTab}
                onSelectTab={handleSelectBottomTab}
                liveRideActive={liveRideActive}
                activeComplaintCount={activeComplaintCount}
              />
            </>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
