import { useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Phone,
  QrCode,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import {
  AnimatedSuccessScreen,
  ChakaLogo,
  FloatingNavCard,
  RealisticQrGraphic,
} from './PassengerChrome';
import {
  V4_DEFAULT_USER,
  V4_DRIVER,
  V4_PRIMARY_ROUTE,
  haptic,
  toBn,
} from './passengerData';

/**
 * Complete V4 Auth + Guest QR Screens (`01`–`06` & `30`) inside `/passenger`:
 * - Preserves the exact Driver `FloatingNavCard` top header on EVERY screen!
 * - Screens:
 *   1. `login` (Screen 01: Mobile + 6-digit PIN + OTP Login + Guest QR + Register)
 *   2. `otp-login` (Screen 02: 6-digit OTP verify `7 3 5 1 9 0`)
 *   3. `forgot-pin` (Screen 03: OTP `4 8 2 9 1 6` + New PIN + Confirm PIN)
 *   4. `pin-reset-success` (Screen 04: Animated PIN Reset Success)
 *   5. `register` (Screen 05: Name + Phone + NID + Photo + SOS Contact + PIN)
 *   6. `register-success` (Screen 06: Animated Registration Success `PSG-DHK-1094`)
 *   7. `guest-qr` (Screen 30: Guest QR & `K74-39M` Verify without login)
 */
export default function PassengerAuthFlow({
  initialScreen = 'login',
  onCompleteAuth,
  onEnterGuestRide,
  onShowToast,
  speaking,
  onSpeak,
}) {
  const [screen, setScreen] = useState(initialScreen);
  const [roleNotice, setRoleNotice] = useState('');

  // Screen 01: Login state
  const [phone, setPhone] = useState(V4_DEFAULT_USER.phone);
  const [pin, setPin] = useState('123456');
  const [showPin, setShowPin] = useState(false);

  // Screen 02: OTP Login state
  const [otpCode, setOtpCode] = useState('735190');

  // Screen 03: Forgot PIN state
  const [resetOtp, setResetOtp] = useState('482916');
  const [newPin, setNewPin] = useState('258046');
  const [confirmPin, setConfirmPin] = useState('258046');

  // Screen 05: Registration state
  const [regName, setRegName] = useState(V4_DEFAULT_USER.name);
  const [regPhone, setRegPhone] = useState(V4_DEFAULT_USER.phone);
  const [regNid, setRegNid] = useState(V4_DEFAULT_USER.nid);
  const [regPhotoTaken, setRegPhotoTaken] = useState(true);
  const [regArea, setRegArea] = useState('মোহাম্মদপুর - ধানমন্ডি (ZONE-A)');
  const [regSosPhone, setRegSosPhone] = useState('+৮৮০ ১৭১১-৪৮২৯১০ (আব্বু)');
  const [regPin, setRegPin] = useState('123456');
  const [regTerms, setRegTerms] = useState(true);

  // Screen 30: Guest QR / 6-char code verify state
  const [guestCode, setGuestCode] = useState(V4_DRIVER.code);

  const handleRoleSwitch = (role) => {
    haptic(12);
    if (role === 'passenger') {
      setRoleNotice('');
      return;
    }
    setRoleNotice(
      role === 'driver'
        ? 'চালক অ্যাপে যেতে প্রধান পেজ (/) ব্যবহার করুন — এখন যাত্রী পোর্টালে আছেন।'
        : 'গ্যারেজ পোর্টাল সিটি কর্পোরেশন পাইলটে সংযুক্ত — এখন যাত্রী পোর্টালে আছেন।'
    );
  };

  const buildInitials = (fullName) => {
    const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'তা';
    return parts.slice(0, 2).map((w) => Array.from(w)[0] || '').join('') || 'তা';
  };

  const finishLogin = (customUser = null, toastMsg = null) => {
    const userPayload = customUser || {
      ...V4_DEFAULT_USER,
      phone: phone.trim() || V4_DEFAULT_USER.phone,
    };
    onCompleteAuth(
      userPayload,
      toastMsg || `লগইন সফল হয়েছে! স্বাগতম, ${userPayload.name}`
    );
  };

  // Dynamic header props so FloatingNavCard is preserved on EVERY auth/guest screen
  const navMeta = {
    login: {
      title: 'যাত্রী লগইন • চাকা',
      subtitle: 'মোবাইল নম্বর, পিন অথবা OTP দিয়ে প্রবেশ করুন',
      chipLabel: null,
      onChipClick: null,
      voiceText:
        'চাকা যাত্রী পোর্টালে স্বাগতম। মোবাইল নম্বর ও পিন দিয়ে লগইন করুন, অথবা লগইন ছাড়াই রিকশার কিউআর স্ক্যান করুন।',
    },
    'otp-login': {
      title: 'OTP যাচাই • লগইন',
      subtitle: `${phone} নম্বরে ৬-সংখ্যার কোড পাঠানো হয়েছে`,
      chipLabel: '← ফিরে যান',
      onChipClick: () => setScreen('login'),
      voiceText: 'আপনার মোবাইল নম্বরে পাঠানো ছয় সংখ্যার ওটিপি কোডটি নিশ্চিত করে লগইন সম্পন্ন করুন।',
    },
    'forgot-pin': {
      title: 'পিন রিসেট করুন',
      subtitle: 'OTP যাচাই ও নতুন ৬-সংখ্যার পিন সেট করুন',
      chipLabel: '← লগইন',
      onChipClick: () => setScreen('login'),
      voiceText: 'পিন ভুলে গেলে ওটিপি কোড দিয়ে নতুন ছয় সংখ্যার পিন সেট করুন।',
    },
    'pin-reset-success': {
      title: 'পিন রিসেট সম্পন্ন ✓',
      subtitle: 'নিরাপত্তা যাচাই সফল হয়েছে',
      chipLabel: null,
      onChipClick: null,
      voiceText: 'আপনার নতুন ছয় সংখ্যার পিন সফলভাবে সেট করা হয়েছে। এখন লগইন করুন।',
    },
    register: {
      title: 'নতুন যাত্রী নিবন্ধন',
      subtitle: 'NID ও জরুরি SOS নম্বরসহ নিরাপদ প্রোফাইল',
      chipLabel: '← লগইন',
      onChipClick: () => setScreen('login'),
      voiceText: 'আপনার নাম, মোবাইল নম্বর, এনআইডি এবং জরুরি এসওএস নম্বর দিয়ে নিবন্ধন সম্পন্ন করুন।',
    },
    'register-success': {
      title: 'নিবন্ধন সফল ✓',
      subtitle: 'ID: PSG-DHK-1094 • NID ও SOS সক্রিয়',
      chipLabel: null,
      onChipClick: null,
      voiceText: 'অভিনন্দন! আপনার যাত্রী নিবন্ধন সফলভাবে সম্পন্ন হয়েছে।',
    },
    'guest-qr': {
      title: 'গেস্ট QR যাচাই',
      subtitle: 'লগইন ছাড়াই রিকশা ও চালক যাচাই করুন',
      chipLabel: '← লগইন',
      onChipClick: () => setScreen('login'),
      voiceText:
        'গেস্ট মোডে রিকশা যাচাই সফল হয়েছে। চালক মোঃ কামাল হোসেন, সবুজ জোন এ অনুমোদিত।',
    },
  }[screen];

  const digitsArray = (str) =>
    Array.from({ length: 6 }, (_, i) => String(str || '').replace(/\s/g, '')[i] || '•');

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#FBF7F0]">
      {/* Exact Driver FloatingNavCard on EVERY Auth & Guest screen */}
      <FloatingNavCard
        title={navMeta.title}
        subtitle={navMeta.subtitle}
        statusDot="#009E5C"
        chipLabel={navMeta.chipLabel}
        onChipClick={navMeta.onChipClick}
        speaking={speaking}
        onVoice={() => onSpeak(navMeta.voiceText)}
      />

      {/* =================================================================== */}
      {/* SCREEN 01: PASSENGER LOGIN                                          */}
      {/* =================================================================== */}
      {screen === 'login' && (
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-5 flex flex-col justify-between gap-3">
          <div className="rounded-3xl bg-white p-4 shadow-[0_8px_28px_-10px_rgba(15,33,55,0.09)] ring-1 ring-slate-900/[0.05] space-y-3.5">
            {/* Brand Emblem + Animated Wheel-to-Wordmark */}
            <div className="flex flex-col items-center text-center pt-1">
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="anim-logo-wheel inline-flex">
                  <ChakaLogo size={42} />
                </span>
                <span className="anim-logo-word text-[28px] font-bold text-[#0F2137] tracking-tight">
                  চাকা
                </span>
              </div>
              <h2 className="text-[20px] font-bold text-[#0F2137] leading-tight">স্বাগতম!</h2>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                আপনার মোবাইল নম্বর দিয়ে যাত্রী পোর্টালে লগইন করুন
              </p>
            </div>

            {/* 3-Role Switcher (`যাত্রী ✓ | চালক | গ্যারেজ`) */}
            <div className="w-full bg-[#F1F5F9] rounded-full p-1 grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => handleRoleSwitch('passenger')}
                className="py-1.5 rounded-full bg-[#009E5C] text-white text-[12.5px] font-bold text-center shadow-xs cursor-pointer"
              >
                যাত্রী ✓
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('driver')}
                className="py-1.5 rounded-full text-[#475569] hover:text-[#0F2137] text-[12.5px] font-semibold text-center cursor-pointer"
              >
                চালক
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('garage')}
                className="py-1.5 rounded-full text-[#475569] hover:text-[#0F2137] text-[12.5px] font-semibold text-center cursor-pointer"
              >
                গ্যারেজ
              </button>
            </div>

            {roleNotice && (
              <p className="rounded-xl bg-[#FFFBEB] px-3 py-2 text-[11.5px] font-semibold text-[#B45309]">
                {roleNotice}
              </p>
            )}

            {/* Mobile & 6-Digit PIN Inputs */}
            <div className="space-y-3">
              <div>
                <label className="block text-[12.5px] font-bold text-[#0F2137] mb-1">
                  মোবাইল নম্বর
                </label>
                <div className="w-full h-[46px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-[#009E5C] px-3.5 flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#64748B] shrink-0" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+৮৮০ ১৭১২-৮৪৯২০৬"
                    className="w-full bg-transparent text-[13.5px] font-semibold text-[#0F2137] outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[12.5px] font-bold text-[#0F2137]">৬-সংখ্যার পিন</label>
                  <button
                    type="button"
                    onClick={() => {
                      setPin('123456');
                      onShowToast?.('ডেমো পিন ১২৩৪৫৬ বসানো হয়েছে');
                    }}
                    className="text-[11px] font-bold text-[#00824B] cursor-pointer"
                  >
                    ডেমো পিন
                  </button>
                </div>
                <div className="w-full h-[46px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-[#009E5C] px-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-1">
                    <Lock className="w-4 h-4 text-[#64748B] shrink-0" />
                    <input
                      type={showPin ? 'text' : 'password'}
                      inputMode="numeric"
                      maxLength={6}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="••••••"
                      className="w-full bg-transparent text-[14px] font-bold tracking-widest text-[#0F2137] outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPin((s) => !s)}
                    aria-label="পিন দেখুন"
                    className="text-[#64748B] hover:text-[#0F2137] cursor-pointer"
                  >
                    {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSpeak(
                        'মোবাইল নম্বর ও পিন দেওয়া আছে। লাল রঙের লগইন করুন বোতামে চাপ দিন।'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF9EC] ring-1 ring-[#F5A623]/55 text-[#B45309] text-[11px] font-bold cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#F5A623]" />
                    <span>বাংলা ভয়েস চালু</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      haptic(12);
                      setScreen('forgot-pin');
                    }}
                    className="text-[12px] font-bold text-[#475569] hover:text-[#E62E2D] cursor-pointer"
                  >
                    পিন ভুলে গেছেন?
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons matching Screen 01 */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  haptic(18);
                  finishLogin();
                }}
                className="w-full h-[48px] rounded-xl bg-[#E62E2D] text-white text-[14.5px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(230,46,45,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
              >
                লগইন করুন
              </button>

              <button
                type="button"
                onClick={() => {
                  haptic(14);
                  setScreen('otp-login');
                }}
                className="w-full h-[44px] rounded-xl bg-white ring-1 ring-slate-200 text-[#0F2137] text-[13.5px] font-bold flex items-center justify-center active:scale-[0.985] transition-transform cursor-pointer"
              >
                OTP দিয়ে লগইন করুন
              </button>

              <button
                type="button"
                onClick={() => {
                  haptic(14);
                  setScreen('guest-qr');
                }}
                className="w-full h-[44px] rounded-xl bg-[#E6F7EE] ring-1 ring-[#009E5C]/30 text-[#00824B] text-[13px] font-bold flex items-center justify-center gap-1.5 active:scale-[0.985] transition-transform cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                <span>লগইন ছাড়াই QR স্ক্যান করুন →</span>
              </button>
            </div>
          </div>

          {/* Bottom Register Link */}
          <p className="text-center text-[13px] text-[#64748B] pb-1">
            অ্যাকাউন্ট নেই?{' '}
            <button
              type="button"
              onClick={() => {
                haptic(14);
                setScreen('register');
              }}
              className="font-bold text-[#E62E2D] underline-offset-2 hover:underline cursor-pointer"
            >
              নিবন্ধন করুন
            </button>
          </p>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN 02: OTP LOGIN VERIFY                                         */}
      {/* =================================================================== */}
      {screen === 'otp-login' && (
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-5 flex flex-col justify-between gap-3">
          <div className="rounded-3xl bg-white p-4 shadow-[0_8px_28px_-10px_rgba(15,33,55,0.09)] ring-1 ring-slate-900/[0.05] space-y-4">
            <div className="rounded-2xl bg-[#E6F7EE] p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#009E5C] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[13px] font-bold text-[#0F2137]">
                  এককালীন OTP কোড পাঠানো হয়েছে
                </p>
                <p className="text-[12px] text-[#00824B] font-semibold mt-0.5">
                  {phone} • মেয়াদ ০১:৪৫ মিনিট
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[12.5px] font-bold text-[#0F2137]">
                  ৬-সংখ্যার OTP কোড দিন
                </label>
                <span className="px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[11px] font-bold text-[#475569]">
                  ডেমো কোড: ৭৩৫১৯০
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2 mb-2.5">
                {digitsArray(otpCode).map((d, idx) => (
                  <div
                    key={idx}
                    className="h-[46px] rounded-xl bg-[#E6F7EE]/65 ring-2 ring-[#009E5C] font-en text-[17px] font-extrabold text-[#0F2137] flex items-center justify-center"
                  >
                    {d}
                  </div>
                ))}
              </div>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="৬-সংখ্যার কোড পরিবর্তন করুন"
                className="w-full h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 font-en text-[13.5px] font-bold tracking-widest text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
              />
            </div>

            <div className="rounded-xl bg-[#F8FAFC] p-3 flex items-center justify-between text-[12px]">
              <span className="text-[#64748B]">SMS পাননি?</span>
              <button
                type="button"
                onClick={() => {
                  haptic(12);
                  setOtpCode('735190');
                  onShowToast?.('নতুন OTP কোড পাঠানো হয়েছে ✓');
                }}
                className="font-bold text-[#00824B] cursor-pointer"
              >
                পুনরায় OTP পাঠান →
              </button>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  haptic(18);
                  finishLogin(null, 'OTP যাচাই সফল! স্বাগতম, তানজিলা আক্তার');
                }}
                className="w-full h-[48px] rounded-xl bg-[#009E5C] text-white text-[14.5px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(0,158,92,0.25)] active:scale-[0.985] transition-transform cursor-pointer"
              >
                OTP যাচাই ও লগইন করুন →
              </button>
              <button
                type="button"
                onClick={() => setScreen('login')}
                className="w-full h-[42px] rounded-xl bg-white ring-1 ring-slate-200 text-[#475569] text-[13px] font-bold cursor-pointer"
              >
                ← পিন দিয়ে লগইনে ফিরে যান
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN 03: FORGOT PIN RESET                                         */}
      {/* =================================================================== */}
      {screen === 'forgot-pin' && (
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-5 flex flex-col justify-between gap-3">
          <div className="rounded-3xl bg-white p-4 shadow-[0_8px_28px_-10px_rgba(15,33,55,0.09)] ring-1 ring-slate-900/[0.05] space-y-3.5">
            <div className="rounded-2xl bg-[#FEF9EC] p-3 flex items-center justify-between">
              <div>
                <p className="text-[12.5px] font-bold text-[#0F2137]">যাচাইকৃত নম্বর: {phone}</p>
                <p className="text-[11.5px] text-[#B45309] mt-0.5">
                  OTP কোড ও নতুন ৬-সংখ্যার পিন সেট করুন
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-white text-[#00824B] text-[11px] font-bold">
                OTP ✓
              </span>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#0F2137] mb-1.5">
                মোবাইলে আসা ৬-সংখ্যার OTP
              </label>
              <div className="grid grid-cols-6 gap-1.5 mb-2">
                {digitsArray(resetOtp).map((d, idx) => (
                  <div
                    key={idx}
                    className="h-[42px] rounded-xl bg-[#E6F7EE]/60 ring-1 ring-[#009E5C] font-en text-[15px] font-extrabold text-[#0F2137] flex items-center justify-center"
                  >
                    {d}
                  </div>
                ))}
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={resetOtp}
                onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full h-[38px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 font-en text-[13px] font-bold text-[#0F2137] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                  নতুন ৬-সংখ্যার পিন
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  className="w-full h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3.5 text-[14px] font-bold tracking-widest text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                  নতুন পিন নিশ্চিত করুন
                </label>
                <div className="relative">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    className="w-full h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3.5 text-[14px] font-bold tracking-widest text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
                  />
                  {newPin.length >= 4 && newPin === confirmPin && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#00824B]">
                      মিলেছে ✓
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                haptic(18);
                setPin(newPin || '258046');
                setScreen('pin-reset-success');
              }}
              className="w-full h-[48px] rounded-xl bg-[#E62E2D] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(230,46,45,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
            >
              নতুন পিন সেট করুন →
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN 04: ANIMATED PIN RESET SUCCESS                               */}
      {/* =================================================================== */}
      {screen === 'pin-reset-success' && (
        <AnimatedSuccessScreen
          badgeText="নিরাপত্তা যাচাই • সম্পন্ন ✓"
          title="পিন রিসেট সফল হয়েছে!"
          description={`আপনার ${phone} নম্বরের নতুন ৬-সংখ্যার পিন সফলভাবে আপডেট করা হয়েছে। এখন নতুন পিন দিয়ে লগইন করুন।`}
          summaryHeader={
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#009E5C] text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                  তা
                </div>
                <div>
                  <p className="text-[13.5px] font-bold text-[#0F2137] leading-tight">
                    তানজিলা আক্তার
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">{phone} • যাত্রী অ্যাকাউন্ট</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[11px] font-bold">
                NID ✓
              </span>
            </div>
          }
          rows={[
            { label: 'অ্যাকাউন্ট ধরন:', value: 'তানজিলা আক্তার (যাত্রী)' },
            { label: 'পিন স্ট্যাটাস:', value: 'নতুন ৬-সংখ্যার পিন সক্রিয় ✓', tone: 'green' },
          ]}
          primaryLabel="লগইন পেজে ফিরে যান →"
          onPrimary={() => setScreen('login')}
          secondaryLabel="সরাসরি পোর্টালে প্রবেশ করুন"
          onSecondary={() => finishLogin(null, 'নতুন পিনসহ লগইন সফল হয়েছে!')}
          footerHint="নতুন ৬-সংখ্যার পিন ব্যবহার করে নিরাপদে প্রবেশ করুন"
        />
      )}

      {/* =================================================================== */}
      {/* SCREEN 05: PASSENGER REGISTRATION + NID                             */}
      {/* =================================================================== */}
      {screen === 'register' && (
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-5">
          <div className="rounded-3xl bg-white p-4 shadow-[0_8px_28px_-10px_rgba(15,33,55,0.09)] ring-1 ring-slate-900/[0.05] space-y-3">
            <div>
              <label className="block text-[12px] font-bold text-[#0F2137] mb-1">পূর্ণ নাম</label>
              <input
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="আপনার পূর্ণ নাম"
                className="w-full h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 text-[13px] font-semibold text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                মোবাইল নম্বর (OTP যাচাই)
              </label>
              <div className="w-full h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 flex items-center justify-between gap-2">
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full bg-transparent text-[13px] font-semibold text-[#0F2137] outline-none"
                />
                <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[11px] font-bold shrink-0">
                  OTP ✓
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                জাতীয় পরিচয়পত্র (NID) নম্বর
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={regNid}
                  onChange={(e) => setRegNid(e.target.value)}
                  className="flex-1 h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 font-en text-[13px] font-bold text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
                />
                <button
                  type="button"
                  onClick={() => {
                    haptic(12);
                    setRegPhotoTaken((v) => !v);
                  }}
                  className={`h-[42px] px-3 rounded-xl text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    regPhotoTaken
                      ? 'bg-[#E6F7EE] text-[#00824B] ring-1 ring-[#009E5C]/30'
                      : 'bg-[#F8FAFC] text-[#475569] ring-1 ring-slate-200'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{regPhotoTaken ? 'NID ছবি ✓' : 'ছবি তুলুন'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                  এলাকা / জোন
                </label>
                <select
                  value={regArea}
                  onChange={(e) => setRegArea(e.target.value)}
                  className="w-full h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 text-[13px] font-semibold text-[#0F2137] outline-none"
                >
                  <option value="মোহাম্মদপুর - ধানমন্ডি (ZONE-A)">
                    মোহাম্মদপুর - ধানমন্ডি (ZONE-A)
                  </option>
                  <option value="আসাদগেট - শ্যামলী (ZONE-A)">আসাদগেট - শ্যামলী (ZONE-A)</option>
                  <option value="মিরপুর ১০ - ১১ (ZONE-B)">মিরপুর ১০ - ১১ (ZONE-B)</option>
                  <option value="কলাবাগান - নিউমার্কেট">কলাবাগান - নিউমার্কেট</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                  প্রাথমিক জরুরি SOS নম্বর (পরিবার)
                </label>
                <input
                  type="text"
                  value={regSosPhone}
                  onChange={(e) => setRegSosPhone(e.target.value)}
                  className="w-full h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 text-[13px] font-semibold text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                  ৬-সংখ্যার নিরাপত্তা পিন
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={regPin}
                  onChange={(e) => setRegPin(e.target.value)}
                  className="w-full h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 text-[14px] font-bold tracking-widest text-[#0F2137] outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRegTerms((v) => !v)}
              className="w-full flex items-center gap-2.5 text-left pt-0.5 cursor-pointer"
            >
              <span
                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                  regTerms ? 'bg-[#009E5C] text-white' : 'bg-slate-100 ring-1 ring-slate-300'
                }`}
              >
                {regTerms && <Check className="w-3.5 h-3.5" />}
              </span>
              <span className="text-[12px] text-[#475569]">
                আমি সিটি কর্পোরেশন নিরাপদ যাত্রী নীতিমালায় সম্মত আছি
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptic(18);
                setScreen('register-success');
              }}
              className="w-full h-[48px] rounded-xl bg-[#E62E2D] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(230,46,45,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
            >
              যাত্রী হিসেবে নিবন্ধন সম্পন্ন করুন →
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN 06: ANIMATED REGISTRATION SUCCESS (`PSG-DHK-1094`)           */}
      {/* =================================================================== */}
      {screen === 'register-success' && (
        <AnimatedSuccessScreen
          badgeText="যাত্রী প্রোফাইল সক্রিয় • PSG-DHK-1094"
          title="যাত্রী নিবন্ধন সফল হয়েছে!"
          description="আপনার NID যাচাই ও জরুরি SOS কন্টাক্ট সফলভাবে যুক্ত হয়েছে। এখন চাকার সব সেবা ব্যবহার করতে পারবেন।"
          summaryHeader={
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#009E5C] text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                  {buildInitials(regName)}
                </div>
                <div>
                  <p className="text-[13.5px] font-bold text-[#0F2137] leading-tight">
                    {regName || V4_DEFAULT_USER.name}
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    {regPhone || V4_DEFAULT_USER.phone}
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[11px] font-bold">
                NID ✓
              </span>
            </div>
          }
          rows={[
            { label: 'যাত্রী আইডি:', value: 'PSG-DHK-1094', en: true },
            { label: 'জোন এলাকা:', value: regArea },
            { label: 'জরুরি SOS নম্বর:', value: regSosPhone, tone: 'green' },
          ]}
          primaryLabel="যাত্রী হোমে প্রবেশ করুন →"
          onPrimary={() => {
            const newUser = {
              ...V4_DEFAULT_USER,
              name: regName.trim() || V4_DEFAULT_USER.name,
              initials: buildInitials(regName),
              phone: regPhone.trim() || V4_DEFAULT_USER.phone,
              nid: regNid.trim() || V4_DEFAULT_USER.nid,
              area: regArea,
            };
            finishLogin(newUser, 'অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!');
          }}
        />
      )}

      {/* =================================================================== */}
      {/* SCREEN 30: GUEST QR & 6-CHAR CODE VERIFY WITHOUT LOGIN              */}
      {/* =================================================================== */}
      {screen === 'guest-qr' && (
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-5 space-y-3">
          {/* QR Viewfinder + Instant Code Verify */}
          <div className="rounded-3xl bg-white p-4 shadow-[0_8px_28px_-10px_rgba(15,33,55,0.09)] ring-1 ring-slate-900/[0.05] space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-[#FEF9EC] text-[#B45309] text-[11.5px] font-bold">
                গেস্ট মোড • লগইন ছাড়াই যাচাই
              </span>
              <span className="font-en text-[11.5px] font-bold text-[#00824B]">Web-QR ✓</span>
            </div>

            <div className="relative mx-auto w-[166px] h-[166px] rounded-2xl bg-[#FBF7F0] ring-2 ring-[#009E5C] p-3 flex items-center justify-center overflow-hidden">
              <RealisticQrGraphic size={132} />
              <div className="anim-qr-laser absolute inset-x-3 top-0 h-[2.5px] rounded-full bg-[#009E5C] shadow-[0_0_10px_#009E5C]" />
            </div>

            {/* 6-char bold code lookup */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={guestCode}
                onChange={(e) => setGuestCode(e.target.value.toUpperCase())}
                placeholder="K74-39M / DNCC-14820"
                className="flex-1 h-[42px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 font-en text-[14px] font-extrabold tracking-wider text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
              />
              <span className="px-3 h-[42px] rounded-xl bg-[#E6F7EE] text-[#00824B] text-[12px] font-bold inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> বৈধ
              </span>
            </div>
          </div>

          {/* Verified Puller Card (`মোঃ কামাল হোসেন • DNCC-14820`) */}
          <div className="rounded-3xl bg-white p-4 shadow-[0_8px_28px_-10px_rgba(15,33,55,0.09)] ring-1 ring-[#009E5C]/25 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shrink-0">
                  {V4_DRIVER.initials}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-[15px] font-bold text-[#0F2137]">{V4_DRIVER.name}</h3>
                    <span className="px-1.5 py-0.5 rounded bg-[#E6F7EE] text-[#00824B] text-[10.5px] font-bold">
                      NID ✓
                    </span>
                  </div>
                  <p className="font-en text-[12px] font-bold text-[#475569]">
                    {V4_DRIVER.plate} • {V4_DRIVER.code}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="px-2.5 py-1 rounded-full bg-[#FEF9EC] text-[#B45309] text-[12px] font-bold">
                  {toBn(V4_DRIVER.initialRating)} ★
                </span>
                <p className="text-[11px] text-[#64748B] mt-0.5">{toBn(V4_DRIVER.totalTrips)}টি ট্রিপ</p>
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] p-2.5 text-[12px] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">অনুমোদিত জোন:</span>
                <strong className="text-[#00824B]">{V4_DRIVER.zoneLabel} ✓</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">গ্যারেজ:</span>
                <strong className="text-[#0F2137]">{V4_DRIVER.garage}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">সরকারি ভাড়া ({toBn(V4_PRIMARY_ROUTE.km)} কিমি):</span>
                <strong className="text-[#00824B]">{toBn(V4_PRIMARY_ROUTE.officialFare)} টাকা</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => {
                  haptic(18);
                  onEnterGuestRide();
                }}
                className="w-full h-[46px] rounded-xl bg-[#009E5C] text-white text-[13.5px] font-bold flex items-center justify-center shadow-[0_8px_18px_rgba(0,158,92,0.22)] active:scale-[0.985] transition-transform cursor-pointer"
              >
                গেস্ট মোডে ভাড়া ও ম্যাপ দেখুন →
              </button>
              <button
                type="button"
                onClick={() => setScreen('login')}
                className="w-full h-[42px] rounded-xl bg-[#F8FAFC] text-[#0F2137] text-[12.5px] font-bold cursor-pointer"
              >
                পূর্ণ সেফ রাইড ও অভিযোগের জন্য লগইন করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
