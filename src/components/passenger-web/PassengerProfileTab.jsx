import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Camera,
  Check,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Monitor,
  Pencil,
  Plus,
  ShieldCheck,
  Smartphone,
  User,
  Users,
} from 'lucide-react';
import { FolkCornerAccent } from '../landing/primitives';
import { V4_DEFAULT_USER, toBn } from '../passenger/passengerData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

/**
 * `আমার প্রোফাইল` View — 2-Column Desktop Layout Matching `AdminProfileTab.jsx` Pixel-for-Pixel:
 * - Top Hero Card: Bangladeshi portrait (`/avatars/passenger-tanzila.jpg`) + Emerald ring + Camera badge + `তানজিলা আক্তার` + `+৮৮০ ১৭১২-৮৪৯২০৬` + `ID: PSG-DHK-1094`
 * - Left Column: Personal details (editable) + Saved Emergency SOS Contacts (`আব্বু`, `আম্মু`, `তানভীর আহমেদ`)
 * - Right Column: Password / Security Settings + Balanced `সক্রিয় সেশন ও লগইন তথ্য` card (NO duplicate red logout card)
 */
export default function PassengerProfileTab({
  user,
  totalTripsCount,
  contacts,
  onUpdateProfile,
  onAddEmergencyContact,
  onShowFeedback,
}) {
  const profile = user || V4_DEFAULT_USER;
  const avatarUrl = profile.avatarUrl || '/avatars/passenger-tanzila.jpg';

  const [avatarFailed, setAvatarFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [editArea, setEditArea] = useState(profile.area || V4_DEFAULT_USER.area);

  // Add Emergency Contact inline form
  const [addingContact, setAddingContact] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactRelation, setContactRelation] = useState('পরিবার');
  const [contactPhone, setContactPhone] = useState('');

  // Security / Password Form
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [formNotice, setFormNotice] = useState(null);
  const [otherSessionsCleared, setOtherSessionsCleared] = useState(false);

  const handleSaveDetails = (e) => {
    e.preventDefault();
    const cleanName = editName.trim() || profile.name;
    const parts = cleanName.split(/\s+/).filter(Boolean);
    const initials =
      parts
        .slice(0, 2)
        .map((w) => Array.from(w)[0] || '')
        .join('') || 'তা';

    onUpdateProfile?.({
      ...profile,
      name: cleanName,
      initials,
      phone: editPhone.trim() || profile.phone,
      area: editArea.trim() || profile.area,
      avatarUrl,
    });
    setEditing(false);
  };

  const handleCreateContact = (e) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    onAddEmergencyContact?.({
      name: contactName.trim(),
      relation: contactRelation.trim() || 'পরিবার',
      phone: contactPhone.trim(),
    });
    setContactName('');
    setContactPhone('');
    setAddingContact(false);
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    setFormNotice(null);
    if (!currentPin.trim()) {
      setFormNotice({
        tone: 'error',
        text: 'বর্তমান পাসওয়ার্ড / নিরাপত্তা পিন লিখুন।',
      });
      return;
    }
    if (newPin.trim().length < 6) {
      setFormNotice({
        tone: 'error',
        text: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
      });
      return;
    }
    if (newPin !== confirmPin) {
      setFormNotice({
        tone: 'error',
        text: 'নতুন পাসওয়ার্ড ও নিশ্চিতকরণ পাসওয়ার্ড মিলেনি।',
      });
      return;
    }
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setFormNotice({
      tone: 'success',
      text: 'পাসওয়ার্ড সফলভাবে হালনাগাদ হয়েছে ✓',
    });
    onShowFeedback?.('পাসওয়ার্ড ও নিরাপত্তা তথ্য আপডেট করা হয়েছে ✓');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE }}
      className="space-y-5"
    >
      {/* Top Profile Hero Card (Matching AdminProfileTab.jsx) */}
      <section className={`${CARD_CLS} p-5 sm:p-6`}>
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-30" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0">
              {!avatarFailed ? (
                <img
                  src={avatarUrl}
                  alt={profile.name}
                  onError={() => setAvatarFailed(true)}
                  className="h-16 w-16 rounded-full object-cover ring-[3px] ring-[#009E5C]/35 ring-offset-2 ring-offset-[#FFFCF5]"
                />
              ) : (
                <div className="grid h-16 w-16 place-items-center rounded-full bg-[#009E5C] text-[22px] font-bold text-white ring-[3px] ring-[#009E5C]/35 ring-offset-2 ring-offset-[#FFFCF5]">
                  {profile.initials || 'তা'}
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
                  <span>যাত্রী অ্যাকাউন্ট • NID ✓</span>
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#475569]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Smartphone className="h-3.5 w-3.5 text-[#009E5C]" />
                  {profile.phone}
                </span>
                <span className="hidden text-[#D6C7B2] sm:inline">•</span>
                <span className="font-en text-[12.5px] font-bold text-[#0F2137]">
                  ID: {profile.id || 'PSG-DHK-1094'}
                </span>
                <span className="hidden text-[#D6C7B2] sm:inline">•</span>
                <span className="font-semibold text-[#00824B]">
                  {toBn(totalTripsCount)}টি নিরাপদ ট্রিপ
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-3.5 py-1.5 text-[12px] font-bold text-[#0F2137] transition hover:border-[#F59E0B]"
          >
            <Pencil className="h-3.5 w-3.5 text-[#009E5C]" />
            <span>{editing ? 'সম্পাদনা বাতিল' : 'প্রোফাইল সম্পাদনা'}</span>
          </button>
        </div>
      </section>

      {/* Balanced 2-Column Layout Matching AdminProfileTab.jsx */}
      <div className="grid items-start gap-5 lg:grid-cols-[1.14fr_0.86fr]">
        {/* Left Column: Personal Details + Saved Emergency Contacts */}
        <div className="space-y-5">
          <section className={`${CARD_CLS} p-5`}>
            <div className="border-b border-[#EFE6D2] pb-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#009E5C]">
                <User className="h-3.5 w-3.5" /> ব্যক্তিগত ও যাচাইকৃত তথ্য
              </span>
              <h2 className="mt-0.5 text-[18px] font-bold text-[#0F2137]">
                যাত্রীর প্রোফাইল বিবরণ
              </h2>
            </div>

            {editing ? (
              <form onSubmit={handleSaveDetails} className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                      পূর্ণ নাম
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#DDD5C4] bg-white px-3 text-[13.5px] font-semibold text-[#0F2137] outline-none focus:border-[#009E5C]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                      মোবাইল নম্বর
                    </label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#DDD5C4] bg-white px-3 text-[13.5px] font-semibold text-[#0F2137] outline-none focus:border-[#009E5C]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                      নিয়মিত যাতায়াত এলাকা / জোন
                    </label>
                    <input
                      type="text"
                      value={editArea}
                      onChange={(e) => setEditArea(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#DDD5C4] bg-white px-3 text-[13.5px] font-semibold text-[#0F2137] outline-none focus:border-[#009E5C]"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#009E5C] px-5 text-[12.5px] font-bold text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>পরিবর্তন সংরক্ষণ করুন</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                  <dt className="text-[11.5px] font-semibold text-[#64748B]">
                    পূর্ণ নাম
                  </dt>
                  <dd className="mt-1 text-[14px] font-bold text-[#0F2137]">
                    {profile.name}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                  <dt className="text-[11.5px] font-semibold text-[#64748B]">
                    যাত্রী আইডি
                  </dt>
                  <dd className="font-en mt-1 text-[14px] font-bold text-[#0F2137]">
                    {profile.id || 'PSG-DHK-1094'}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                  <dt className="text-[11.5px] font-semibold text-[#64748B]">
                    মোবাইল নম্বর
                  </dt>
                  <dd className="mt-1 text-[13.5px] font-bold text-[#0F2137]">
                    {profile.phone}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                  <dt className="text-[11.5px] font-semibold text-[#64748B]">
                    জাতীয় পরিচয়পত্র (NID)
                  </dt>
                  <dd className="font-en mt-1 flex items-center gap-1.5 text-[13.5px] font-bold text-[#0F2137]">
                    <span>{profile.nid || V4_DEFAULT_USER.nid}</span>
                    <span className="font-sans text-[11px] text-[#00824B]">
                      (যাচাইকৃত ✓)
                    </span>
                  </dd>
                </div>
                <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5 sm:col-span-2">
                  <dt className="flex items-center gap-1 text-[11.5px] font-semibold text-[#64748B]">
                    <MapPin className="h-3 w-3 text-[#009E5C]" /> নিয়মিত যাতায়াত জোন
                  </dt>
                  <dd className="mt-1 text-[13.5px] font-bold text-[#0F2137]">
                    {profile.area || V4_DEFAULT_USER.area}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          {/* Saved Emergency Contacts Card */}
          <section className={`${CARD_CLS} p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D2] pb-3.5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#009E5C]">
                  <Users className="h-3.5 w-3.5" /> ৯৯৯ SOS ও লাইভ শেয়ারিং
                </span>
                <h2 className="mt-0.5 text-[18px] font-bold text-[#0F2137]">
                  সংরক্ষিত জরুরি পারিবারিক নম্বরসমূহ
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setAddingContact((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1 text-[11.5px] font-bold text-[#0F2137] hover:border-[#F59E0B]"
              >
                <Plus className="h-3.5 w-3.5 text-[#009E5C]" />
                <span>নতুন নম্বর যোগ</span>
              </button>
            </div>

            {addingContact && (
              <form
                onSubmit={handleCreateContact}
                className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] p-3 sm:grid-cols-4"
              >
                <input
                  type="text"
                  placeholder="নাম (যেমন: বোন)"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="h-9 rounded-lg border border-[#DDD5C4] bg-white px-2.5 text-[12.5px] outline-none"
                />
                <input
                  type="text"
                  placeholder="সম্পর্ক"
                  value={contactRelation}
                  onChange={(e) => setContactRelation(e.target.value)}
                  className="h-9 rounded-lg border border-[#DDD5C4] bg-white px-2.5 text-[12.5px] outline-none"
                />
                <input
                  type="text"
                  placeholder="+৮৮০ ১৭XX-XXXXXX"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="h-9 rounded-lg border border-[#DDD5C4] bg-white px-2.5 text-[12.5px] outline-none"
                />
                <button
                  type="submit"
                  className="h-9 cursor-pointer rounded-lg bg-[#009E5C] text-[12px] font-bold text-white"
                >
                  সংরক্ষণ করুন
                </button>
              </form>
            )}

            <div className="mt-4 space-y-2.5">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 px-3.5 py-2.5 text-[12.5px]"
                >
                  <div>
                    <p className="font-bold text-[#0F2137]">
                      {c.name}{' '}
                      <span className="text-[11px] font-medium text-[#64748B]">
                        • {c.relation}
                      </span>
                    </p>
                    <p className="text-[11.5px] text-[#475569]">{c.phone}</p>
                  </div>
                  <span className="rounded-full border border-[#CBEAD9] bg-[#F2FBF6] px-2.5 py-0.5 text-[10.5px] font-bold text-[#007A47]">
                    {c.mode}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Password / Security Settings + Active Sessions Card */}
        <div className="space-y-5">
          <section className={`${CARD_CLS} p-5`}>
            <div className="border-b border-[#EFE6D2] pb-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#D97706]">
                <KeyRound className="h-3.5 w-3.5" /> অ্যাকাউন্ট নিরাপত্তা
              </span>
              <h2 className="mt-0.5 text-[18px] font-bold text-[#0F2137]">
                পাসওয়ার্ড ও নিরাপত্তা পিন পরিবর্তন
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

            <form onSubmit={handlePasswordUpdate} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-[12.5px] font-bold text-[#0F2137]">
                  বর্তমান পাসওয়ার্ড / পিন
                </label>
                <div className="flex h-11 items-center gap-2 rounded-xl border border-[#DDD5C4] bg-white px-3.5 focus-within:border-[#009E5C]">
                  <Lock className="h-4 w-4 shrink-0 text-[#64748B]" />
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value)}
                    placeholder="বর্তমান পাসওয়ার্ড লিখুন"
                    className="w-full bg-transparent text-[13.5px] text-[#0F2137] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    className="cursor-pointer text-[#64748B]"
                  >
                    {showCurrent ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-bold text-[#0F2137]">
                  নতুন পাসওয়ার্ড
                </label>
                <div className="flex h-11 items-center gap-2 rounded-xl border border-[#DDD5C4] bg-white px-3.5 focus-within:border-[#009E5C]">
                  <KeyRound className="h-4 w-4 shrink-0 text-[#64748B]" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড"
                    className="w-full bg-transparent text-[13.5px] text-[#0F2137] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className="cursor-pointer text-[#64748B]"
                  >
                    {showNew ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-bold text-[#0F2137]">
                  নতুন পাসওয়ার্ড নিশ্চিত করুন
                </label>
                <input
                  type="password"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  placeholder="নতুন পাসওয়ার্ড পুনরায় লিখুন"
                  className="h-11 w-full rounded-xl border border-[#DDD5C4] bg-white px-3.5 text-[13.5px] text-[#0F2137] outline-none focus:border-[#009E5C]"
                />
              </div>

              <button
                type="submit"
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#009E5C] text-[13.5px] font-bold text-white shadow-[0_8px_18px_-10px_rgba(0,158,92,0.55)] transition hover:bg-[#00874E]"
              >
                <Check className="h-4 w-4" strokeWidth={2.6} />
                <span>পাসওয়ার্ড হালনাগাদ করুন</span>
              </button>
            </form>
          </section>

          {/* Active Sessions & Login History Card (Matching AdminProfileTab.jsx) */}
          <section className={`${CARD_CLS} p-5`}>
            <div className="border-b border-[#EFE6D2] pb-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#009E5C]">
                <Monitor className="h-3.5 w-3.5" /> ডিভাইস ও নিরাপত্তা ইতিহাস
              </span>
              <h2 className="mt-0.5 text-[18px] font-bold text-[#0F2137]">
                সক্রিয় সেশন ও লগইন তথ্য
              </h2>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13px] font-bold text-[#0F2137]">
                    <Monitor className="h-4 w-4 shrink-0 text-[#009E5C]" />
                    <span>Chrome / Desktop Web</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#009E5C]/12 px-2.5 py-0.5 text-[10.5px] font-bold text-[#007A47] ring-1 ring-emerald-300/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#009E5C]" />
                    বর্তমান সেশন
                  </span>
                </div>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#475569]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#009E5C]" />
                    ধানমন্ডি, ঢাকা
                  </span>
                  <span className="text-[#CBD5E1]">•</span>
                  <span>সর্বশেষ সক্রিয়: এইমাত্র</span>
                </p>
              </div>

              <div className="rounded-xl border border-[#EFE6D2] bg-[#FBF7EE]/75 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#0F2137]">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                    <span>Safari / iPhone • মোহাম্মদপুর</span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                      otherSessionsCleared
                        ? 'bg-slate-200/70 text-[#475569]'
                        : 'bg-white text-[#475569] ring-1 ring-[#E8DEC8]'
                    }`}
                  >
                    {otherSessionsCleared ? 'লগআউট সম্পন্ন' : 'মোবাইল সেশন'}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] text-[#64748B]">
                  গতকাল সন্ধ্যা ০৬:৪০ • OTP যাচাইকৃত লগইন
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={otherSessionsCleared}
              onClick={() => {
                setOtherSessionsCleared(true);
                onShowFeedback?.('অন্যান্য সব ডিভাইস থেকে লগআউট সম্পন্ন হয়েছে ✓');
              }}
              className={`mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-[12.5px] font-bold transition ${
                otherSessionsCleared
                  ? 'cursor-default border-[#E8DEC8] bg-[#FBF7EE] text-[#007A47]'
                  : 'cursor-pointer border-[#E8DEC8] bg-[#FBF7EE] text-[#0F2137] hover:border-[#F59E0B]/60 hover:bg-amber-50/70'
              }`}
            >
              {otherSessionsCleared ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 text-[#009E5C]" />
                  <span>অন্যান্য সব সেশন লগআউট হয়েছে</span>
                </>
              ) : (
                <>
                  <LogOut className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>অন্যান্য সব সেশন লগআউট</span>
                </>
              )}
            </button>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
