import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  Check,
  Lock,
  ArrowUpRight,
  Menu,
  X,
  Clock,
  ShieldCheck,
  Siren,
  Smartphone,
} from 'lucide-react';
import { ChakaWheel, FolkMotif, LivePulse } from '../landing/primitives';
import {
  ADMIN_TABS,
  RBAC_ROLES,
  isTabRestrictedForRole,
  toBn,
} from './adminRbacData';

const EASE = [0.22, 1, 0.36, 1];

/**
 * Floating Hybrid Top-Bar + Contextual Role/Scope Summary Strip.
 * No permanent sidebar so operational maps & queues get 100% viewport width.
 */
export default function AdminTopBar({
  activeTab,
  onSelectTab,
  role,
  onSelectRole,
  summary,
  onOpenDriverApp,
}) {
  const reduce = useReducedMotion();
  const [hoveredTab, setHoveredTab] = useState(null);
  const [brandHovered, setBrandHovered] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setRoleMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setRoleMenuOpen(false);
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
      {/* Main Floating Pill Container */}
      <div className="relative flex items-center justify-between gap-2 rounded-full border border-[#E8DEC8] bg-[#FFFBF2]/90 px-3 py-2 shadow-[0_10px_32px_-14px_rgba(120,85,20,0.18)] backdrop-blur-md">
        {/* Clipped subtle floral rickshaw-art accent inside the pill */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          style={{
            maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
          }}
        >
          <FolkMotif opacity={0.28} />
        </div>

        {/* Left — Bare Chaka wheel (z-20) + "চাকা / অ্যাডমিন কমান্ড" sliding out from behind */}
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
              <span className="flex items-center gap-1.5">
                <span className="text-[19px] font-bold tracking-tight text-[#0F172A]">
                  চাকা
                </span>
                <span className="rounded-full bg-[#059669]/12 px-2 py-0.5 text-[10.5px] font-bold text-[#059669]">
                  অ্যাডমিন কমান্ড
                </span>
              </span>
              <span className="mt-0.5 hidden text-[10.5px] font-medium text-[#475569] xl:inline">
                সিটি কর্পোরেশন কন্ট্রোল রুম
              </span>
            </motion.span>
          </span>
        </button>

        {/* Center — 6 Focused Unboxed Operational Tabs (exact /landing pill highlight, zero bottom bars) */}
        <nav
          aria-label="অ্যাডমিন মডিউল ট্যাব"
          onMouseLeave={() => setHoveredTab(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setHoveredTab(null);
            }
          }}
          className="relative z-10 hidden items-center gap-0.5 lg:flex"
        >
          {ADMIN_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const isHighlighted = (hoveredTab ?? activeTab) === tab.id;
            const restricted = isTabRestrictedForRole(tab.id, role);
            const showSosDot = tab.id === 'sos' && !restricted && summary.sosUnread > 0;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onMouseEnter={() => setHoveredTab(tab.id)}
                onFocus={() => setHoveredTab(tab.id)}
                onClick={() => onSelectTab(tab.id)}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] transition-colors xl:px-4 xl:text-[13.5px] ${
                  isHighlighted
                    ? `${isActive ? 'font-bold' : 'font-semibold'} text-[#991B1B]`
                    : isActive
                    ? 'font-bold text-[#0F172A] hover:text-[#991B1B]'
                    : restricted
                    ? 'font-medium text-[#475569]/75 hover:text-[#991B1B]'
                    : 'font-semibold text-[#0F172A]/85 hover:text-[#991B1B]'
                }`}
              >
                {/* Exact /landing soft marigold-amber pill highlight (no bottom dashes/bars) */}
                {isHighlighted && (
                  <motion.span
                    layoutId="admin-topbar-hover-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    className="pointer-events-none absolute inset-0 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/[0.14]"
                  />
                )}

                <span className="relative whitespace-nowrap">{tab.label}</span>

                {showSosDot && (
                  <span className="relative inline-flex items-center justify-center rounded-full bg-[#DC2626] px-1.5 py-0.2 text-[10px] font-bold leading-tight text-white">
                    {toBn(summary.sosUnread)}
                  </span>
                )}

                {restricted && (
                  <Lock
                    className="relative h-3 w-3 shrink-0 text-[#475569]/65"
                    aria-label="সীমিত অনুমতি"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right — Live RBAC Role Switcher Dropdown + Compact Cross-App Links */}
        <div className="relative z-20 flex shrink-0 items-center gap-1.5">
          {/* Role Switcher Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={roleMenuOpen}
              onClick={() => setRoleMenuOpen((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-bold transition hover:brightness-[0.98] ${role.badgeTone}`}
            >
              <LivePulse color={role.dotColor} size={6} />
              <span className="max-w-[138px] truncate sm:max-w-[195px]">
                {role.shortBadge}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                  roleMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {roleMenuOpen && (
                <motion.div
                  role="listbox"
                  aria-label="অ্যাডমিন রোল পরিবর্তন করুন"
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: EASE }}
                  className="absolute right-0 mt-2 w-[305px] overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-2 shadow-[0_18px_44px_-14px_rgba(15,23,42,0.25)]"
                >
                  <div className="border-b border-[#EFE6D2] px-2.5 pb-2 pt-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                      লাইভ RBAC রোল সিমুলেটর (DNCC + DSCC)
                    </p>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {RBAC_ROLES.map((item) => {
                      const selected = item.id === role.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            onSelectRole(item.id);
                            setRoleMenuOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-start justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition ${
                            selected
                              ? 'bg-[#F59E0B]/15 ring-1 ring-[#F59E0B]/40'
                              : 'hover:bg-[#FBF7EE]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#0F172A]">
                              <span
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: item.dotColor }}
                              />
                              <span className="truncate">{item.name}</span>
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#475569]">
                              {item.scopeLabel}
                            </p>
                          </div>
                          {selected && (
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" strokeWidth={2.8} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Compact links to /landing & / */}
          <a
            href="/landing"
            className="hidden cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] font-semibold text-[#475569] transition-colors hover:bg-[#F59E0B]/[0.15] hover:text-[#991B1B] md:inline-flex"
          >
            <span>পাবলিক পেজ</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <a
            href="/"
            onClick={(e) => {
              if (onOpenDriverApp) {
                e.preventDefault();
                onOpenDriverApp();
              }
            }}
            className="hidden items-center gap-1 rounded-full border border-[#E8DEC8] bg-[#FFFCF5] px-2.5 py-1.5 text-[12px] font-bold text-[#059669] transition hover:bg-[#F59E0B]/15 xl:inline-flex"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>চালক অ্যাপ</span>
          </a>

          {/* Mobile / Tablet Tab Menu Toggle */}
          <button
            type="button"
            aria-label={mobileNavOpen ? 'মেনু বন্ধ করুন' : 'ট্যাব মেনু খুলুন'}
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((v) => !v)}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#E8DEC8] bg-[#FFFCF5] text-[#0F172A] lg:hidden"
          >
            {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Tab Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.2 }}
            className="mt-2 overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] p-2.5 shadow-[0_14px_34px_-12px_rgba(120,85,20,0.22)] lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {ADMIN_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                const restricted = isTabRestrictedForRole(tab.id, role);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(tab.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                      isActive
                        ? 'border border-[#F59E0B]/30 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                        : 'border border-transparent font-semibold text-[#0F172A]/85 hover:bg-[#F59E0B]/[0.14] hover:text-[#991B1B]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {restricted && <Lock className="h-3.5 w-3.5 text-[#475569]/70" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-end gap-2 border-t border-[#EFE6D2] pt-2 text-[12px] font-bold">
              <a
                href="/landing"
                className="rounded-lg px-2.5 py-1 text-[#475569] hover:bg-[#F59E0B]/12"
              >
                পাবলিক পেজ ↗
              </a>
              <a
                href="/"
                onClick={(e) => {
                  if (onOpenDriverApp) {
                    e.preventDefault();
                    onOpenDriverApp();
                  }
                }}
                className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[#059669]"
              >
                চালক অ্যাপ ↗
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contextual Role, Shift, Scope & Live SOS Summary Strip */}
      <motion.div
        key={role.id}
        initial={reduce ? false : { opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE }}
        className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5]/95 px-3.5 py-2 text-[12px] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
            <span>স্কোপ:</span>
            <span className="text-[#059669]">{role.scopeLabel}</span>
          </span>
          <span className="hidden text-[#E8DEC8] sm:inline">|</span>
          <span className="inline-flex items-center gap-1 text-[#475569]">
            <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
            <span className="font-medium">{role.officer}</span>
            <span className="hidden md:inline">• {role.shift}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {role.id === 'booth_operator' ? (
            <button
              type="button"
              onClick={() => onSelectTab('registration')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-[#059669] ring-1 ring-emerald-200 transition hover:bg-emerald-100/70"
            >
              <span>নিবন্ধন কিউ: {toBn(summary.pendingReg)}টি</span>
            </button>
          ) : (
            <>
              <span className="rounded-full bg-[#FBF7EE] px-2.5 py-0.5 font-semibold text-[#0F172A] ring-1 ring-[#E8DEC8]">
                সক্রিয় জোন: <b>{toBn(summary.zonesCount)}টি</b> • রিকশা:{' '}
                <b>{toBn(summary.activeRickshaws)}</b>
              </span>

              <button
                type="button"
                onClick={() => onSelectTab('sos')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-0.5 font-bold transition ${
                  summary.sosUnread > 0
                    ? 'bg-rose-50 text-[#DC2626] ring-1 ring-rose-200 hover:bg-rose-100/70'
                    : 'bg-emerald-50 text-[#059669] ring-1 ring-emerald-200'
                }`}
              >
                <Siren className="h-3.5 w-3.5" />
                <span>অপঠিত SOS: {toBn(summary.sosUnread)}টি</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onSelectTab('sms_audit')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-amber-900 ring-1 ring-amber-200/80 transition hover:bg-amber-100/70"
          >
            <span>১৬২৪৭ কিউ: {toBn(summary.smsQueue)}</span>
          </button>
        </div>
      </motion.div>
    </header>
  );
}
