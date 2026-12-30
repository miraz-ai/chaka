import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BadgeCheck,
  ChevronDown,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Navigation,
  Siren,
  User,
  X,
} from 'lucide-react';
import { ChakaWheel, FolkMotif, LivePulse } from '../landing/primitives';
import { toBn } from '../passenger/passengerData';

const EASE = [0.22, 1, 0.36, 1];

const PASSENGER_WEB_TABS = [
  { id: 'home', label: 'হোম ও ম্যাপ' },
  { id: 'qr_fare', label: 'QR যাচাই ও ভাড়া' },
  { id: 'trips', label: 'আমার ট্রিপ' },
  { id: 'complaints', label: 'অভিযোগ ও রসিদ' },
  { id: 'sos', label: 'জরুরি SOS' },
];

/**
 * Final Clean Pill-Shaped Top Navbar + Compact Status Bar for `/passenger` Desktop Web Portal
 * Matches `AdminTopBar.jsx` pixel-for-pixel:
 * - Left: `চাকা` logo (NO `পাইলট সক্রিয়` badge, NO 3-color top strip)
 * - Center: 5 clean web tabs (`হোম ও ম্যাপ`, `QR যাচাই ও ভাড়া`, `আমার ট্রিপ`, `অভিযোগ ও রসিদ`, `জরুরি SOS`)
 * - Right: Clean Passenger Profile Pill with Bangladeshi portrait (`/avatars/passenger-tanzila.jpg`) + `তানজিলা আক্তার` (`যাত্রী অ্যাকাউন্ট`) + dropdown (`আমার প্রোফাইল`, `লগআউট`)
 * - Status Bar below: Left = `অবস্থান: সাতমসজিদ রোড, ধানমন্ডি • ZONE-A সবুজ জোন` | Right = `সক্রিয় ট্রিপ: ১টি`, `গোপন অভিযোগ সুরক্ষিত`, red `৯৯৯ SOS` quick trigger
 */
export default function PassengerWebTopBar({
  activeTab,
  onSelectTab,
  user,
  activeRideCount,
  pendingComplaintCount,
  sosActive,
  onQuickTriggerSos,
  onLogout,
}) {
  const reduce = useReducedMotion();
  const [hoveredTab, setHoveredTab] = useState(null);
  const [brandHovered, setBrandHovered] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const dropdownRef = useRef(null);

  const avatarUrl = user?.avatarUrl || '/avatars/passenger-tanzila.jpg';
  const displayName = user?.name || 'তানজিলা আক্তার';
  const displayPhone = user?.phone || '+৮৮০ ১৭১২-৮৪৯২০৬';
  const displayId = user?.id || 'PSG-DHK-1094';
  const initials = user?.initials || 'তা';

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setMobileNavOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <header className="sticky top-3 z-50 mx-auto w-full max-w-[1440px] px-3 sm:px-5">
      {/* Main Floating Pill Navbar */}
      <div className="relative flex items-center justify-between gap-2 rounded-full border border-[#E8DEC8] bg-[#FFFBF2]/92 px-3 py-2 shadow-[0_10px_32px_-14px_rgba(120,85,20,0.18)] backdrop-blur-md">
        {/* Clipped subtle Dhaka rickshaw-art floral watermark */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          style={{
            maskImage:
              'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
            WebkitMaskImage:
              'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
          }}
        >
          <FolkMotif opacity={0.28} />
        </div>

        {/* Left — Chaka Wheel + `চাকা` (NO badge, NO 3-color strip) */}
        <button
          type="button"
          onMouseEnter={() => setBrandHovered(true)}
          onMouseLeave={() => setBrandHovered(false)}
          onClick={() => onSelectTab('home')}
          className="group relative z-10 flex shrink-0 cursor-pointer items-center pl-1 pr-1.5 text-left"
        >
          <motion.span
            initial={reduce ? false : { rotate: -360 }}
            animate={{ rotate: 0 }}
            transition={{ duration: 1.5, ease: EASE }}
            className="relative z-20 inline-flex shrink-0 items-center justify-center"
          >
            <motion.span
              animate={{ rotate: brandHovered && !reduce ? 120 : 0 }}
              transition={{ duration: 1.15, ease: EASE }}
              className="inline-flex"
            >
              <ChakaWheel size={36} />
            </motion.span>
          </motion.span>

          <span className="relative z-10 overflow-hidden py-0.5">
            <motion.span
              initial={reduce ? false : { x: '-100%', opacity: 0 }}
              animate={{ x: '0%', opacity: 1 }}
              transition={{ duration: 1.3, delay: 0.15, ease: EASE }}
              className="flex flex-col pl-2.5 leading-none"
            >
              <span className="text-[19px] font-bold tracking-tight text-[#0F2137]">
                চাকা
              </span>
              <span className="mt-0.5 hidden text-[10.5px] font-medium text-[#475569] xl:inline">
                নিরাপদ রিকশা ও যাত্রী ওয়েব পোর্টাল
              </span>
            </motion.span>
          </span>
        </button>

        {/* Center — 5 Clean Web Navigation Tabs (Soft Amber Active Pill, Zero Bottom Bars) */}
        <nav
          aria-label="যাত্রী ওয়েব পোর্টাল ট্যাব"
          onMouseLeave={() => setHoveredTab(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setHoveredTab(null);
            }
          }}
          className="relative z-10 hidden items-center gap-0.5 lg:flex"
        >
          {PASSENGER_WEB_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const isHighlighted = (hoveredTab ?? activeTab) === tab.id;
            const showComplaintDot =
              tab.id === 'complaints' && pendingComplaintCount > 0;
            const showSosDot = tab.id === 'sos' && sosActive;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onMouseEnter={() => setHoveredTab(tab.id)}
                onFocus={() => setHoveredTab(tab.id)}
                onClick={() => onSelectTab(tab.id)}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] transition-colors xl:px-4 xl:text-[13.5px] ${
                  isHighlighted
                    ? `${isActive ? 'font-bold' : 'font-semibold'} text-[#991B1B]`
                    : isActive
                    ? 'font-bold text-[#0F2137] hover:text-[#991B1B]'
                    : 'font-semibold text-[#0F2137]/85 hover:text-[#991B1B]'
                }`}
              >
                {isHighlighted && (
                  <motion.span
                    layoutId="passenger-web-topbar-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    className="pointer-events-none absolute inset-0 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/[0.14]"
                  />
                )}

                <span className="relative whitespace-nowrap">{tab.label}</span>

                {showComplaintDot && (
                  <span className="relative inline-flex items-center justify-center rounded-full bg-[#F59E0B]/20 px-1.5 py-0.2 text-[10px] font-bold leading-tight text-[#92400E] ring-1 ring-[#F59E0B]/40">
                    {toBn(pendingComplaintCount)}
                  </span>
                )}

                {showSosDot && (
                  <span className="relative inline-flex items-center justify-center rounded-full bg-[#DC2626] px-1.5 py-0.2 text-[10px] font-bold leading-tight text-white">
                    লাইভ
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right — Clean Passenger Profile Pill + Dropdown */}
        <div className="relative z-20 flex shrink-0 items-center gap-1.5">
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              onClick={() => setProfileMenuOpen((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 text-left shadow-[0_2px_10px_-4px_rgba(120,85,20,0.18)] transition hover:border-[#F59E0B]/60 hover:bg-white ${
                activeTab === 'profile'
                  ? 'border-[#009E5C]/50 bg-white'
                  : 'border-[#E8DEC8] bg-[#FFFCF5]'
              }`}
            >
              {!avatarFailed ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  onError={() => setAvatarFailed(true)}
                  className="h-7 w-7 shrink-0 rounded-full object-cover ring-[1.5px] ring-[#009E5C]/55"
                />
              ) : (
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#009E5C] text-[11px] font-bold text-white ring-[1.5px] ring-[#009E5C]/45">
                  {initials}
                </span>
              )}
              <span className="hidden max-w-[152px] flex-col leading-tight sm:flex">
                <span className="truncate text-[12px] font-bold text-[#0F2137]">
                  {displayName}
                </span>
                <span className="truncate text-[10px] font-medium text-[#007A47]">
                  যাত্রী অ্যাকাউন্ট
                </span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-[#475569] transition-transform duration-200 ${
                  profileMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {profileMenuOpen && (
                <motion.div
                  role="menu"
                  aria-label="যাত্রী প্রোফাইল মেনু"
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: EASE }}
                  className="absolute right-0 mt-2 w-[276px] overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-2 shadow-[0_18px_44px_-14px_rgba(15,23,42,0.25)]"
                >
                  <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE] px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {!avatarFailed ? (
                        <img
                          src={avatarUrl}
                          alt={displayName}
                          onError={() => setAvatarFailed(true)}
                          className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-[#009E5C]/40"
                        />
                      ) : (
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#009E5C] text-[13px] font-bold text-white">
                          {initials}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-[#0F2137]">
                          {displayName}
                        </p>
                        <p className="truncate text-[11px] font-medium text-[#64748B]">
                          {displayPhone}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-2 py-0.5 text-[10.5px] font-bold text-[#007A47]">
                        <BadgeCheck className="h-3 w-3" />
                        <span>যাত্রী অ্যাকাউন্ট</span>
                      </span>
                      <span className="font-en rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#475569] ring-1 ring-[#E8DEC8]">
                        {displayId}
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSelectTab('profile');
                        setProfileMenuOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12.5px] font-semibold transition ${
                        activeTab === 'profile'
                          ? 'bg-[#F59E0B]/[0.14] text-[#991B1B]'
                          : 'text-[#0F2137] hover:bg-[#FBF7EE]'
                      }`}
                    >
                      <User className="h-4 w-4 text-[#009E5C]" />
                      <span>আমার প্রোফাইল</span>
                    </button>
                  </div>

                  <div className="mt-1.5 border-t border-[#EFE6D2] pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onLogout?.();
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12.5px] font-bold text-[#DC2626] transition hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>লগআউট</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile / Tablet Menu Button */}
          <button
            type="button"
            aria-label="মেনু টগল"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#E8DEC8] bg-[#FFFCF5] text-[#0F2137] lg:hidden"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Tablet/Mobile Tab Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="mt-2 overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-2.5 shadow-lg lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {PASSENGER_WEB_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(tab.id);
                      setMobileNavOpen(false);
                    }}
                    className={`rounded-xl px-3 py-2 text-left text-[13px] ${
                      isActive
                        ? 'border border-[#F59E0B]/30 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                        : 'font-semibold text-[#0F2137]/85 hover:bg-[#F59E0B]/[0.12]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Status Bar Below Navbar */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5]/95 px-3.5 py-2 text-[12px] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]">
        <div className="flex flex-wrap items-center gap-2 font-semibold text-[#0F2137]">
          <LivePulse color="#009E5C" size={7} />
          <MapPin className="h-3.5 w-3.5 text-[#009E5C]" />
          <span className="text-[#475569]">অবস্থান:</span>
          <span className="font-bold text-[#00824B]">
            সাতমসজিদ রোড, ধানমন্ডি • ZONE-A সবুজ জোন
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectTab('trips')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FBF7EE] px-2.5 py-0.5 font-semibold text-[#0F2137] ring-1 ring-[#E8DEC8] transition hover:border-[#F59E0B]"
          >
            <Navigation className="h-3 w-3 text-[#009E5C]" />
            <span>
              সক্রিয় ট্রিপ: <b>{toBn(activeRideCount)}টি</b>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('complaints')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-[#007A47] ring-1 ring-emerald-200 transition hover:bg-emerald-100/70"
          >
            <Lock className="h-3 w-3 text-[#009E5C]" />
            <span>গোপন অভিযোগ সুরক্ষিত</span>
          </button>

          <button
            type="button"
            onClick={onQuickTriggerSos}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#DC2626] px-3 py-0.5 font-bold text-white shadow-2xs transition hover:bg-[#B91C1C]"
          >
            <Siren className="h-3.5 w-3.5" />
            <span>৯৯৯ SOS</span>
          </button>
        </div>
      </div>
    </header>
  );
}
