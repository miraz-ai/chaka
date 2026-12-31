import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BadgeCheck,
  ChevronDown,
  LogOut,
  Menu,
  ShieldCheck,
  Siren,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { ChakaWheel, FolkMotif, LivePulse } from '../landing/primitives';
import { TRAFFIC_OFFICER, TRAFFIC_TABS, toBn } from './trafficData';

const EASE = [0.22, 1, 0.36, 1];

/**
 * Clean Pill-Shaped Top Navbar for `/traffic`
 * Matches the FINAL Admin/Passenger pill navbar style:
 * - Left: `চাকা পুলিশ` logo (NO `পাইলট সক্রিয়` badge, NO 3-color top strip)
 * - Center: 5 unlocked tabs with soft amber active pill (`border-[#F59E0B]/30 bg-[#F59E0B]/[0.14] text-[#991B1B]`)
 * - Right: Officer Profile Pill with realistic Bangladeshi portrait + `সার্জেন্ট মোঃ রাকিবুল ইসলাম` + `BP-8842105921` dropdown
 */
export default function TrafficTopBar({
  activeTab,
  onSelectTab,
  pendingComplaintsCount,
  sosActive,
  verificationsCount,
  challansCount,
  voiceEnabled,
  speaking,
  onSpeakSummary,
  onLogout,
}) {
  const reduce = useReducedMotion();
  const [hoveredTab, setHoveredTab] = useState(null);
  const [brandHovered, setBrandHovered] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const dropdownRef = useRef(null);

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
    <>
      <header className="sticky top-0 z-50 mx-auto w-full max-w-[1440px] overflow-visible px-3 pt-3 sm:px-5">
        {/* Main Floating Pill Container */}
        <div className="relative flex items-center justify-between gap-2 overflow-visible rounded-full border border-[#E8DEC8] bg-[#FFFBF2]/92 px-3 py-2 shadow-[0_10px_32px_-14px_rgba(120,85,20,0.18)] backdrop-blur-md">
        {/* Clipped subtle floral rickshaw-art accent inside the pill */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          style={{
            maskImage:
              'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
            WebkitMaskImage:
              'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
          }}
        >
          <FolkMotif opacity={0.26} />
        </div>

        {/* Left — Chaka Wheel + চাকা পুলিশ (Clean, Zero Clutter) */}
        <button
          type="button"
          onMouseEnter={() => setBrandHovered(true)}
          onMouseLeave={() => setBrandHovered(false)}
          onClick={() => onSelectTab('map')}
          className="group relative z-10 flex shrink-0 cursor-pointer items-center pl-1 pr-1.5 text-left"
        >
          <motion.span
            initial={reduce ? false : { rotate: -360 }}
            animate={{ rotate: 0 }}
            transition={{ duration: 1.45, ease: EASE }}
            className="relative z-20 inline-flex shrink-0 items-center justify-center"
          >
            <motion.span
              animate={{ rotate: brandHovered && !reduce ? 120 : 0 }}
              transition={{ duration: 1.1, ease: EASE }}
              className="inline-flex"
            >
              <ChakaWheel size={36} />
            </motion.span>
          </motion.span>

          <span className="relative z-10 overflow-hidden py-0.5">
            <motion.span
              initial={reduce ? false : { x: '-100%', opacity: 0 }}
              animate={{ x: '0%', opacity: 1 }}
              transition={{ duration: 1.25, delay: 0.14, ease: EASE }}
              className="flex flex-col pl-2.5 leading-none"
            >
              <span className="text-[19px] font-bold tracking-tight text-[#0F2137]">
                চাকা পুলিশ
              </span>
              <span className="mt-0.5 hidden text-[10.5px] font-medium text-[#475569] xl:inline">
                ডিএমপি ট্রাফিক এনফোর্সমেন্ট
              </span>
            </motion.span>
          </span>
        </button>

        {/* Center — 5 Clean Operational Navigation Tabs (Soft Amber Active Pill, Zero Bottom Bars) */}
        <nav
          aria-label="ট্রাফিক পুলিশ নেভিগেশন ট্যাব"
          onMouseLeave={() => setHoveredTab(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setHoveredTab(null);
            }
          }}
          className="relative z-10 hidden items-center gap-0.5 lg:flex"
        >
          {TRAFFIC_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const isHighlighted = (hoveredTab ?? activeTab) === tab.id;
            const showComplaintCount =
              tab.id === 'complaints' && pendingComplaintsCount > 0;
            const showSosBadge = tab.id === 'sos' && sosActive;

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
                    layoutId="traffic-topbar-hover-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    className="pointer-events-none absolute inset-0 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/[0.14]"
                  />
                )}

                <span className="relative whitespace-nowrap">{tab.label}</span>

                {showComplaintCount && (
                  <span className="relative inline-flex items-center justify-center rounded-full bg-[#F59E0B]/20 px-1.5 py-0.2 text-[10px] font-bold leading-tight text-[#92400E] ring-1 ring-[#F59E0B]/40">
                    {toBn(pendingComplaintsCount)}
                  </span>
                )}

                {showSosBadge && (
                  <span className="relative inline-flex items-center justify-center rounded-full bg-[#DC2626] px-1.5 py-0.2 text-[10px] font-bold leading-tight text-white">
                    ১
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right — Officer Profile Pill + Mobile Menu Toggle */}
        <div className="relative z-50 flex shrink-0 items-center gap-1.5 overflow-visible">
          <div ref={dropdownRef} className="relative z-50 overflow-visible">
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
                  src={TRAFFIC_OFFICER.avatarUrl}
                  alt={TRAFFIC_OFFICER.name}
                  onError={() => setAvatarFailed(true)}
                  className="h-7 w-7 shrink-0 rounded-full object-cover ring-[1.5px] ring-[#009E5C]/55"
                />
              ) : (
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0F2137] text-[11px] font-bold text-white ring-[1.5px] ring-[#009E5C]/45">
                  {TRAFFIC_OFFICER.initials}
                </span>
              )}
              <span className="hidden max-w-[172px] flex-col leading-tight sm:flex">
                <span className="truncate text-[12px] font-bold text-[#0F2137]">
                  {TRAFFIC_OFFICER.name}
                </span>
                <span className="font-en truncate text-[10px] font-bold text-[#007A47]">
                  {TRAFFIC_OFFICER.badge}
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
                  aria-label="অফিসার প্রোফাইল মেনু"
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: EASE }}
                  className="absolute right-0 top-full z-50 mt-2 w-[288px] rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-2 shadow-[0_18px_44px_-14px_rgba(15,23,42,0.25)]"
                >
                  {/* Officer Identity Summary */}
                  <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE] px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {!avatarFailed ? (
                        <img
                          src={TRAFFIC_OFFICER.avatarUrl}
                          alt={TRAFFIC_OFFICER.name}
                          onError={() => setAvatarFailed(true)}
                          className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#009E5C]/45"
                        />
                      ) : (
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0F2137] text-[13px] font-bold text-white">
                          {TRAFFIC_OFFICER.initials}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-bold text-[#0F2137]">
                          {TRAFFIC_OFFICER.name}
                        </p>
                        <p className="font-en truncate text-[11px] font-bold text-[#007A47]">
                          {TRAFFIC_OFFICER.badge}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#E8DEC8]/80 pt-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] px-2.5 py-0.5 text-[10.5px] font-bold text-[#991B1B]">
                        <BadgeCheck className="h-3 w-3 text-[#009E5C]" />
                        <span>{TRAFFIC_OFFICER.unit}</span>
                      </span>
                      <span className="font-en rounded-md border border-[#E8DEC8] bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#00824B]">
                        {TRAFFIC_OFFICER.zoneCode}
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onSelectTab('profile');
                      }}
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-semibold transition ${
                        activeTab === 'profile'
                          ? 'bg-[#F59E0B]/15 text-[#991B1B]'
                          : 'text-[#0F2137] hover:bg-[#FBF7EE]'
                      }`}
                    >
                      <User className="h-4 w-4 text-[#009E5C]" />
                      <span>অফিসার প্রোফাইল ও সেটিংস</span>
                    </button>
                  </div>

                  <div className="my-1.5 border-t border-[#E8DEC8]" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onLogout?.();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-bold text-[#DC2626] transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>শিফট শেষ ও লগআউট</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label="মোবাইল মেনু"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#E8DEC8] bg-[#FFFCF5] text-[#0F2137] lg:hidden"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Tab Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="mt-2 flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-2.5 shadow-lg lg:hidden"
          >
            {TRAFFIC_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(tab.id);
                    setMobileNavOpen(false);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold ${
                    isActive
                      ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] text-[#991B1B]'
                      : 'border border-[#E8DEC8] bg-[#FBF7EE] text-[#0F2137]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.id === 'complaints' && pendingComplaintsCount > 0 && (
                    <span className="rounded-full bg-[#F59E0B]/25 px-1.5 text-[10px] text-[#92400E]">
                      {toBn(pendingComplaintsCount)}
                    </span>
                  )}
                  {tab.id === 'sos' && sosActive && (
                    <span className="rounded-full bg-[#DC2626] px-1.5 text-[10px] text-white">
                      ১
                    </span>
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
      </header>

      {/* Contextual Duty Checkpoint & Live Shift Status Strip (Normal Flow — Not Sticky) */}
      <div className="relative z-10 mx-auto mt-2 w-full max-w-[1440px] px-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-[#E8DEC8] bg-[#FFFCF5]/92 px-4 py-1.5 text-[12px] shadow-[0_4px_18px_-10px_rgba(120,85,20,0.12)] backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-2 font-semibold text-[#0F2137]">
          <LivePulse color="#009E5C" size={7} />
          <span className="text-[#475569]">চেকপোস্ট:</span>
          <span className="text-[#00824B]">
            {TRAFFIC_OFFICER.checkpoint} • {TRAFFIC_OFFICER.zoneCode} ({TRAFFIC_OFFICER.zoneName})
          </span>
          <span className="hidden text-[#D6C7B2] md:inline">•</span>
          <span className="hidden text-[#475569] md:inline">
            শিফট: {TRAFFIC_OFFICER.shift}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {voiceEnabled && (
            <button
              type="button"
              onClick={onSpeakSummary}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                speaking
                  ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]'
                  : 'border-[#F3D299] bg-[#FFFBEB]/80 text-[#B45309] hover:bg-[#FFFBEB]'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>শুনুন</span>
            </button>
          )}

          <span className="rounded-full bg-[#FBF7EE] px-2.5 py-0.5 font-semibold text-[#0F2137] ring-1 ring-[#E8DEC8]">
            যাচাই: <b>{toBn(verificationsCount)}টি</b> • ই-চালান:{' '}
            <b>{toBn(challansCount)}টি</b>
          </span>

          {sosActive ? (
            <button
              type="button"
              onClick={() => onSelectTab('sos')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 font-bold text-[#DC2626] ring-1 ring-rose-200 transition hover:bg-rose-100"
            >
              <Siren className="h-3.5 w-3.5" />
              <span>SOS-999-204 সক্রিয়</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F7EE] px-2.5 py-0.5 font-bold text-[#00824B] ring-1 ring-[#BDEBD3]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>SOS নিরাপদ ✓</span>
            </span>
          )}
        </div>
        </div>
      </div>
    </>
  );
}
