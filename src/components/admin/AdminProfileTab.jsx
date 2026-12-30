import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Building2,
  Camera,
  Check,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
  Monitor,
  MapPin,
  LogOut,
} from 'lucide-react';
import { FolkCornerAccent } from '../landing/primitives';
import { getAdminProfile } from './adminRbacData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

const PERMISSION_LABELS = [
  { key: 'viewMap', label: 'লাইভ ঢাকা ম্যাপ পর্যবেক্ষণ' },
  { key: 'manageZones', label: 'জোন সীমানা ও ক্যাপাসিটি ব্যবস্থাপনা' },
  { key: 'appointOfficers', label: 'ডিউটি অফিসার রদবদল' },
  { key: 'manageGoldPass', label: 'গোল্ড মাল্টি-জোন পাস অনুমোদন/রিভোক' },
  { key: 'respondSos', label: '৯৯৯ জরুরি SOS ডিসপ্যাচ ও রেসপন্স' },
  { key: 'triageComplaints', label: 'যাত্রী অভিযোগ ট্রায়াজ ও SMS আপডেট' },
  { key: 'reviewAppeals', label: 'চালক রেটিং আপিল নিষ্পত্তি' },
  { key: 'boothVerifyRegistration', label: 'বুথ NID আবেদন এন্ট্রি ও যাচাই' },
  { key: 'finalApproveRegistration', label: 'চূড়ান্ত নিবন্ধন অনুমোদন' },
  { key: 'issueRevokeQr', label: 'QR প্লেট ইস্যু ও ফ্রড-লক/রিভোক' },
  { key: 'reconcilePayments', label: 'ই-চালান পরিশোধ ও লেজার রিকনসাইল' },
  { key: 'broadcastVoicePack', label: 'বাংলা ভয়েস প্যাক ব্রডকাস্ট' },
  { key: 'viewFullAudit', label: 'অপরিবর্তনীয় অ্যাডমিন অডিট লগ (Read-Only)' },
];

export default function AdminProfileTab({ role, onShowFeedback }) {
  const profile = getAdminProfile(role);
  const perms = role.permissions || {};

  const [avatarFailed, setAvatarFailed] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [formNotice, setFormNotice] = useState(null); // { tone: 'error' | 'success', text: string }
  const [otherSessionsCleared, setOtherSessionsCleared] = useState(false);

  const handleRevokeOtherSessions = () => {
    setOtherSessionsCleared(true);
    onShowFeedback?.('অন্যান্য সব সেশন সফলভাবে লগআউট করা হয়েছে ✓');
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setFormNotice(null);

    if (!currentPassword.trim()) {
      setFormNotice({ tone: 'error', text: 'বর্তমান পাসওয়ার্ড লিখুন।' });
      return;
    }
    if (newPassword.trim().length < 6) {
      setFormNotice({
        tone: 'error',
        text: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormNotice({
        tone: 'error',
        text: 'নতুন পাসওয়ার্ড ও নিশ্চিতকরণ পাসওয়ার্ড মিলেনি।',
      });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setFormNotice({
      tone: 'success',
      text: 'পাসওয়ার্ড সফলভাবে হালনাগাদ হয়েছে ✓',
    });
    onShowFeedback?.('পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে ✓');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE }}
      className="space-y-5"
    >
      {/* Profile Hero Header Card with Official Portrait Photo */}
      <section className={`${CARD_CLS} p-5 sm:p-6`}>
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Circular Official Avatar Photo + Emerald Ring + Camera Badge */}
            <div className="relative h-16 w-16 shrink-0">
              {profile.avatarUrl && !avatarFailed ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  onError={() => setAvatarFailed(true)}
                  className="h-16 w-16 rounded-full object-cover ring-[3px] ring-[#009E5C]/35 ring-offset-2 ring-offset-[#FFFCF5]"
                />
              ) : (
                <div
                  className={`grid h-16 w-16 place-items-center rounded-full text-[22px] font-bold ring-[3px] ring-[#009E5C]/35 ring-offset-2 ring-offset-[#FFFCF5] ${profile.avatarBg}`}
                >
                  {profile.initials}
                </div>
              )}
              <button
                type="button"
                aria-label="প্রোফাইল ছবি পরিবর্তন"
                onClick={() =>
                  onShowFeedback?.('প্রোফাইল ছবি আপলোড ফিচারটি শিগগিরই যুক্ত হবে')
                }
                className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 cursor-pointer place-items-center rounded-full border-2 border-[#FFFCF5] bg-[#009E5C] text-white shadow-sm transition hover:bg-[#00874E]"
              >
                <Camera className="h-3 w-3" strokeWidth={2.4} />
              </button>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[22px] font-bold tracking-tight text-[#0F2137]">
                  {profile.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-2.5 py-0.5 text-[11.5px] font-bold text-[#007A47]">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  <span>{profile.displayRole}</span>
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#475569]">
                <span className="inline-flex items-center gap-1.5 font-en font-medium">
                  <Mail className="h-3.5 w-3.5 text-[#009E5C]" />
                  {profile.email}
                </span>
                <span className="hidden text-[#D6C7B2] sm:inline">•</span>
                <span className="font-en text-[12.5px] font-bold text-[#0F2137]">
                  ID: {profile.officialId}
                </span>
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1.5 text-[12px] font-semibold text-[#475569]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#009E5C]" />
            <span>{profile.accessLevel}</span>
          </span>
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left — Official Details & Read-Only RBAC Permissions */}
        <div className="space-y-5">
          <section className={`${CARD_CLS} p-5`}>
            <div className="border-b border-[#EFE6D2] pb-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#009E5C]">
                <User className="h-3.5 w-3.5" /> ব্যক্তিগত ও দাপ্তরিক তথ্য
              </span>
              <h2 className="mt-0.5 text-[18px] font-bold text-[#0F2137]">
                কর্মকর্তার প্রোফাইল বিবরণ
              </h2>
            </div>

            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                <dt className="text-[11.5px] font-semibold text-[#64748B]">পূর্ণ নাম</dt>
                <dd className="mt-1 text-[14px] font-bold text-[#0F2137]">{profile.name}</dd>
              </div>
              <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                <dt className="text-[11.5px] font-semibold text-[#64748B]">অফিশিয়াল আইডি</dt>
                <dd className="font-en mt-1 text-[14px] font-bold text-[#0F2137]">
                  {profile.officialId}
                </dd>
              </div>
              <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                <dt className="flex items-center gap-1 text-[11.5px] font-semibold text-[#64748B]">
                  <Mail className="h-3 w-3 text-[#009E5C]" /> অফিশিয়াল ইমেইল
                </dt>
                <dd className="font-en mt-1 truncate text-[13.5px] font-semibold text-[#0F2137]">
                  {profile.email}
                </dd>
              </div>
              <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                <dt className="flex items-center gap-1 text-[11.5px] font-semibold text-[#64748B]">
                  <Building2 className="h-3 w-3 text-[#009E5C]" /> নির্ধারিত কর্পোরেশন / ডেস্ক
                </dt>
                <dd className="mt-1 text-[13.5px] font-bold text-[#0F2137]">
                  {profile.corporation}
                </dd>
              </div>
              <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5 sm:col-span-2">
                <dt className="flex items-center gap-1 text-[11.5px] font-semibold text-[#64748B]">
                  <Clock className="h-3 w-3 text-[#F59E0B]" /> শিফট ও অ্যাক্সেস লেভেল
                </dt>
                <dd className="mt-1 text-[13.5px] font-bold text-[#0F2137]">
                  {role.shift} <span className="mx-1.5 text-[#D6C7B2]">•</span>{' '}
                  <span className="text-[#007A47]">{profile.accessLevel}</span>
                </dd>
              </div>
            </dl>
          </section>

          <section className={`${CARD_CLS} p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-3.5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#009E5C]">
                  <ShieldCheck className="h-3.5 w-3.5" /> রোল-ভিত্তিক প্রবেশাধিকার (RBAC)
                </span>
                <h2 className="mt-0.5 text-[18px] font-bold text-[#0F2137]">
                  আপনার অনুমোদিত অনুমতিসমূহ
                </h2>
              </div>
              <span className="rounded-full border border-[#DDD3BE] bg-[#FBF7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#475569]">
                Read-Only তালিকা
              </span>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {PERMISSION_LABELS.map((item) => {
                const allowed = Boolean(perms[item.key]);
                return (
                  <div
                    key={item.key}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[12px] font-semibold ${
                      allowed
                        ? 'border-emerald-200 bg-emerald-50/75 text-[#0F2137]'
                        : 'border-[#EFE6D2] bg-[#FBF7EE]/65 text-[#64748B]'
                    }`}
                  >
                    {allowed ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#009E5C]" strokeWidth={2.8} />
                    ) : (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                    )}
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right — Change Password UI Form + Balanced Active Session Info Card */}
        <div className="space-y-5">
          <section className={`${CARD_CLS} p-5`}>
            <div className="border-b border-[#EFE6D2] pb-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#D97706]">
                <KeyRound className="h-3.5 w-3.5" /> নিরাপত্তা ও পাসওয়ার্ড
              </span>
              <h2 className="mt-0.5 text-[18px] font-bold text-[#0F2137]">
                পাসওয়ার্ড পরিবর্তন
              </h2>
            </div>

            {formNotice && (
              <div
                role="status"
                className={`mt-4 rounded-xl border px-3.5 py-2.5 text-[12.5px] font-semibold ${
                  formNotice.tone === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-[#007A47]'
                    : 'border-rose-200 bg-rose-50 text-[#DC2626]'
                }`}
              >
                {formNotice.text}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="profile-current-pass"
                  className="mb-1 block text-[12.5px] font-bold text-[#0F2137]"
                >
                  বর্তমান পাসওয়ার্ড
                </label>
                <div className="flex h-11 items-center gap-2 rounded-xl border border-[#DDD5C4] bg-white px-3.5 focus-within:border-[#009E5C] focus-within:ring-2 focus-within:ring-[#009E5C]/15">
                  <Lock className="h-4 w-4 shrink-0 text-[#64748B]" />
                  <input
                    id="profile-current-pass"
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="বর্তমান পাসওয়ার্ড লিখুন"
                    className="w-full bg-transparent text-[13.5px] text-[#0F2137] outline-none placeholder:text-[#94A3B8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    aria-label={showCurrent ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                    className="cursor-pointer text-[#64748B] hover:text-[#0F2137]"
                  >
                    {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-new-pass"
                  className="mb-1 block text-[12.5px] font-bold text-[#0F2137]"
                >
                  নতুন পাসওয়ার্ড
                </label>
                <div className="flex h-11 items-center gap-2 rounded-xl border border-[#DDD5C4] bg-white px-3.5 focus-within:border-[#009E5C] focus-within:ring-2 focus-within:ring-[#009E5C]/15">
                  <KeyRound className="h-4 w-4 shrink-0 text-[#64748B]" />
                  <input
                    id="profile-new-pass"
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড"
                    className="w-full bg-transparent text-[13.5px] text-[#0F2137] outline-none placeholder:text-[#94A3B8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    aria-label={showNew ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                    className="cursor-pointer text-[#64748B] hover:text-[#0F2137]"
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-confirm-pass"
                  className="mb-1 block text-[12.5px] font-bold text-[#0F2137]"
                >
                  নতুন পাসওয়ার্ড নিশ্চিত করুন
                </label>
                <input
                  id="profile-confirm-pass"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="নতুন পাসওয়ার্ড পুনরায় লিখুন"
                  className="h-11 w-full rounded-xl border border-[#DDD5C4] bg-white px-3.5 text-[13.5px] text-[#0F2137] outline-none placeholder:text-[#94A3B8] focus:border-[#009E5C] focus:ring-2 focus:ring-[#009E5C]/15"
                />
              </div>

              <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#009E5C] text-[13.5px] font-bold text-white shadow-[0_8px_18px_-10px_rgba(0,158,92,0.55)] transition hover:bg-[#00874E]"
              >
                <Check className="h-4 w-4" strokeWidth={2.6} />
                <span>পাসওয়ার্ড হালনাগাদ করুন</span>
              </motion.button>
            </form>
          </section>

          {/* Compact Active Session & Login Info Card (Balances Right Column) */}
          <section className={`${CARD_CLS} p-5`}>
            <div className="border-b border-[#EFE6D2] pb-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#009E5C]">
                <Monitor className="h-3.5 w-3.5" /> ডিভাইস ও লগইন ইতিহাস
              </span>
              <h2 className="mt-0.5 text-[18px] font-bold text-[#0F2137]">
                সক্রিয় সেশন ও লগইন তথ্য
              </h2>
            </div>

            <div className="mt-4 space-y-2.5">
              {/* Current Active Session */}
              <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13px] font-bold text-[#0F2137]">
                    <Monitor className="h-4 w-4 shrink-0 text-[#009E5C]" />
                    <span>Chrome / Desktop</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#009E5C]/12 px-2.5 py-0.5 text-[10.5px] font-bold text-[#007A47] ring-1 ring-emerald-300/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#009E5C]" />
                    বর্তমান সেশন
                  </span>
                </div>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#475569]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#009E5C]" />
                    ঢাকা, বাংলাদেশ
                  </span>
                  <span className="text-[#CBD5E1]">•</span>
                  <span>সর্বশেষ লগইন: আজ রাত ১০:১২</span>
                </p>
              </div>

              {/* Previous Login Entry */}
              <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#0F2137]">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                    <span>Edge / Office Workstation</span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                      otherSessionsCleared
                        ? 'bg-slate-200/70 text-[#475569]'
                        : 'bg-white text-[#475569] ring-1 ring-[#E8DEC8]'
                    }`}
                  >
                    {otherSessionsCleared ? 'লগআউট সম্পন্ন' : 'পূর্ববর্তী লগইন'}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] text-[#64748B]">
                  গতকাল বিকাল ০৪:৩৮ <span className="mx-1.5 text-[#CBD5E1]">•</span>{' '}
                  <span className="font-en font-medium">IP: 103.112.54.18</span>
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              disabled={otherSessionsCleared}
              whileHover={otherSessionsCleared ? undefined : { y: -1 }}
              whileTap={otherSessionsCleared ? undefined : { scale: 0.97 }}
              onClick={handleRevokeOtherSessions}
              className={`mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-[12.5px] font-bold transition ${
                otherSessionsCleared
                  ? 'cursor-default border-[#E8DEC8] bg-[#FBF7EE] text-[#007A47]'
                  : 'cursor-pointer border-[#E8DEC8] bg-[#FBF7EE] text-[#0F2137] hover:border-[#F59E0B]/60 hover:bg-amber-50/70'
              }`}
            >
              {otherSessionsCleared ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#009E5C]" strokeWidth={2.6} />
                  <span>অন্যান্য সব সেশন লগআউট হয়েছে</span>
                </>
              ) : (
                <>
                  <LogOut className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>অন্যান্য সব সেশন লগআউট</span>
                </>
              )}
            </motion.button>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
