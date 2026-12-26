import { useState } from 'react';
import {
  Bell,
  Briefcase,
  Check,
  FileText,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { V4_DEFAULT_USER, haptic, toBn } from './passengerData';

/**
 * Tab 4 (`প্রোফাইল`): Screens 09 & 29 + Editable Profile Modal + Clear Red `লগআউট করুন` Button
 * - Shows `তানজিলা আক্তার` (`তা`, `NID ✓`, `+৮৮০ ১৭১২-৮৪৯২০৬ • নিয়মিত যাত্রী`)
 * - Working `প্রোফাইল এডিট` drawer/form that updates name, phone, NID, and area in `localStorage`
 * - Dynamic counters: `১৪টি -> ১৫টি` নিরাপদ ট্রিপ, `৩টি` SOS কন্টাক্ট, `০টি -> ১টি` সক্রিয় অভিযোগ
 * - Safety toggles (`বাংলা ভয়েস নির্দেশনা`, `অটো-রুট গার্ড অ্যালার্ট`, `অভিযোগে SMS আপডেট`)
 * - Clear red `লগআউট করুন` button (`LogOut`) that clears `localStorage` and returns immediately to Login
 */
export default function ProfileSafetyTab({
  user,
  isGuest,
  totalTripsCount,
  activeComplaintCount,
  contacts,
  onAddSosContact,
  completedTrips,
  onUpdateProfile,
  onOpenComplaints,
  onOpenLostItems,
  onLogout,
  onRequireLogin,
}) {
  const profile = user || V4_DEFAULT_USER;

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [editNid, setEditNid] = useState(profile.nid || V4_DEFAULT_USER.nid);
  const [editArea, setEditArea] = useState(profile.area || V4_DEFAULT_USER.area);

  const [voiceGuide, setVoiceGuide] = useState(true);
  const [routeGuard, setRouteGuard] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);

  const [addingContact, setAddingContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  const buildInitials = (fullName) => {
    const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'তা';
    return parts.slice(0, 2).map((w) => Array.from(w)[0] || '').join('') || 'তা';
  };

  const handleSaveProfile = () => {
    haptic(16);
    const updated = {
      ...profile,
      name: editName.trim() || profile.name,
      initials: buildInitials(editName.trim() || profile.name),
      phone: editPhone.trim() || profile.phone,
      nid: editNid.trim() || profile.nid,
      area: editArea,
    };
    onUpdateProfile(updated);
    setEditing(false);
  };

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-24 space-y-3">
      {/* Guest Notice if browsing as Guest */}
      {isGuest && (
        <div className="rounded-3xl bg-[#FEF9EC] ring-1 ring-[#F5A623]/45 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[13.5px] font-bold text-[#92400E]">আপনি গেস্ট মোডে আছেন</p>
            <p className="text-[11.5px] text-[#B45309]">
              নিজের প্রোফাইল ও জরুরি SOS নম্বর সংরক্ষণ করতে লগইন করুন
            </p>
          </div>
          <button
            type="button"
            onClick={onRequireLogin}
            className="px-3.5 py-2 rounded-xl bg-[#009E5C] text-white text-[12.5px] font-bold shrink-0 cursor-pointer"
          >
            লগইন করুন
          </button>
        </div>
      )}

      {/* Passenger Identity & Dynamic 3-KPI Card (Screens 09 & 29) */}
      <div className="rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#009E5C] text-white text-[16px] font-bold flex items-center justify-center shrink-0 shadow-xs">
              {profile.initials || 'তা'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[16px] font-bold text-[#0F2137] truncate">{profile.name}</h2>
                <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[10.5px] font-bold shrink-0">
                  NID ✓
                </span>
              </div>
              <p className="text-[12px] text-[#64748B] truncate">
                {profile.phone} • {profile.roleLabel || 'নিয়মিত যাত্রী'}
              </p>
              <p className="font-en text-[11px] font-bold text-[#00824B] mt-0.5">
                ID: {profile.id || 'PSG-DHK-1094'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              haptic(12);
              setEditName(profile.name);
              setEditPhone(profile.phone);
              setEditNid(profile.nid || V4_DEFAULT_USER.nid);
              setEditArea(profile.area || V4_DEFAULT_USER.area);
              setEditing((v) => !v);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 text-[#0F2137] text-[12px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            {editing ? <X className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
            <span>{editing ? 'বাতিল' : 'এডিট'}</span>
          </button>
        </div>

        {/* Inline Editable Profile Drawer */}
        {editing && (
          <div className="rounded-2xl bg-[#FBF7F0] p-3.5 space-y-2.5 ring-1 ring-[#E8DEC8]">
            <p className="text-[12.5px] font-bold text-[#0F2137]">প্রোফাইল তথ্য সম্পাদনা করুন</p>
            <div>
              <label className="block text-[11.5px] font-bold text-[#475569] mb-0.5">পূর্ণ নাম</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full h-[38px] rounded-xl bg-white ring-1 ring-slate-200 px-3 text-[13px] font-semibold text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-bold text-[#475569] mb-0.5">মোবাইল নম্বর</label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full h-[38px] rounded-xl bg-white ring-1 ring-slate-200 px-3 text-[13px] font-semibold text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
              />
            </div>
            <div className="grid grid-cols-1 gap-2">
              <div>
                <label className="block text-[11.5px] font-bold text-[#475569] mb-0.5">NID নম্বর</label>
                <input
                  type="text"
                  value={editNid}
                  onChange={(e) => setEditNid(e.target.value)}
                  className="w-full h-[38px] rounded-xl bg-white ring-1 ring-slate-200 px-3 font-en text-[12.5px] font-bold text-[#0F2137] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold text-[#475569] mb-0.5">এলাকা / জোন</label>
                <select
                  value={editArea}
                  onChange={(e) => setEditArea(e.target.value)}
                  className="w-full h-[38px] rounded-xl bg-white ring-1 ring-slate-200 px-3 text-[12.5px] font-semibold text-[#0F2137] outline-none"
                >
                  <option value="মোহাম্মদপুর - ধানমন্ডি (ZONE-A)">
                    মোহাম্মদপুর - ধানমন্ডি (ZONE-A)
                  </option>
                  <option value="আসাদগেট - শ্যামলী (ZONE-A)">আসাদগেট - শ্যামলী (ZONE-A)</option>
                  <option value="মিরপুর ১০ - ১১ (ZONE-B)">মিরপুর ১০ - ১১ (ZONE-B)</option>
                  <option value="কলাবাগান - নিউমার্কেট">কলাবাগান - নিউমার্কেট</option>
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSaveProfile}
              className="w-full h-[42px] rounded-xl bg-[#009E5C] text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" /> পরিবর্তন সংরক্ষণ করুন
            </button>
          </div>
        )}

        {/* 3 Dynamic KPI Tiles (`১৪টি -> ১৫টি`, `৩টি SOS`, `০টি -> ১টি অভিযোগ`) */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-[#E6F7EE]/75 p-2.5">
            <p className="text-[16px] font-extrabold text-[#00824B]">
              {toBn(totalTripsCount)}টি
            </p>
            <p className="text-[11px] font-semibold text-[#0F2137]">নিরাপদ ট্রিপ</p>
          </div>

          <div className="rounded-2xl bg-[#EFF6FF] p-2.5">
            <p className="text-[16px] font-extrabold text-[#2563EB]">
              {toBn(contacts.length)}টি
            </p>
            <p className="text-[11px] font-semibold text-[#0F2137]">SOS কন্টাক্ট</p>
          </div>

          <button
            type="button"
            onClick={onOpenComplaints}
            className={`rounded-2xl p-2.5 cursor-pointer ${
              activeComplaintCount > 0
                ? 'bg-[#FEF9EC] ring-1 ring-[#F5A623]'
                : 'bg-[#F8FAFC]'
            }`}
          >
            <p
              className={`text-[16px] font-extrabold ${
                activeComplaintCount > 0 ? 'text-[#B45309]' : 'text-[#0F2137]'
              }`}
            >
              {toBn(activeComplaintCount)}টি
            </p>
            <p className="text-[11px] font-semibold text-[#0F2137]">সক্রিয় অভিযোগ</p>
          </button>
        </div>
      </div>

      {/* Quick Links to Complaints `#CHK-410` & Lost-Item `#LST-208` */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOpenComplaints}
          className="rounded-2xl bg-white p-3 text-left shadow-[0_4px_14px_-6px_rgba(15,33,55,0.07)] ring-1 ring-slate-900/[0.05] flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#FEF9EC] text-[#B45309] flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[12.5px] font-bold text-[#0F2137] truncate">অভিযোগ ট্র্যাকার</p>
            <p className="text-[11px] text-[#64748B] truncate">
              {activeComplaintCount > 0 ? '#CHK-410 তদন্তাধীন' : '#CHK-409 নিষ্পত্তি'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenLostItems}
          className="rounded-2xl bg-white p-3 text-left shadow-[0_4px_14px_-6px_rgba(15,33,55,0.07)] ring-1 ring-slate-900/[0.05] flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#E6F7EE] text-[#00824B] flex items-center justify-center shrink-0">
            <Briefcase className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[12.5px] font-bold text-[#0F2137] truncate">হারানো জিনিস</p>
            <p className="text-[11px] text-[#64748B] truncate">১৬২৪৭ গ্যারেজ ডেস্ক</p>
          </div>
        </button>
      </div>

      {/* Trusted Family SOS Contacts Manager */}
      <div className="rounded-3xl bg-white p-4 shadow-[0_6px_20px_-10px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#009E5C]" />
            <h3 className="text-[13.5px] font-bold text-[#0F2137]">জরুরি SOS পরিবার নম্বর</h3>
          </div>
          <button
            type="button"
            onClick={() => setAddingContact((v) => !v)}
            className="text-[12px] font-bold text-[#00824B] inline-flex items-center gap-0.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> যোগ করুন
          </button>
        </div>

        {addingContact && (
          <div className="rounded-2xl bg-[#FBF7F0] p-3 space-y-2">
            <input
              type="text"
              value={newContactName}
              onChange={(e) => setNewContactName(e.target.value)}
              placeholder="নাম ও সম্পর্ক (যেমন: খালা)"
              className="w-full h-[38px] rounded-xl bg-white ring-1 ring-slate-200 px-3 text-[12.5px] font-semibold outline-none"
            />
            <div className="flex items-center gap-2">
              <input
                type="tel"
                value={newContactPhone}
                onChange={(e) => setNewContactPhone(e.target.value)}
                placeholder="+৮৮০ ১৭XX-XXXXXX"
                className="flex-1 h-[38px] rounded-xl bg-white ring-1 ring-slate-200 px-3 text-[12.5px] font-semibold outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newContactName.trim() || !newContactPhone.trim()) return;
                  onAddSosContact(newContactName.trim(), newContactPhone.trim());
                  setNewContactName('');
                  setNewContactPhone('');
                  setAddingContact(false);
                }}
                className="h-[38px] px-3.5 rounded-xl bg-[#009E5C] text-white text-[12px] font-bold cursor-pointer"
              >
                সংরক্ষণ
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {contacts.map((c) => (
            <div
              key={c.id}
              className="rounded-xl bg-[#F8FAFC] px-3 py-2 flex items-center justify-between text-[12px]"
            >
              <div>
                <p className="font-bold text-[#0F2137]">{c.name}</p>
                <p className="text-[11.5px] text-[#64748B]">{c.phone}</p>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[11px] font-bold">
                {c.mode}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Safety & Accessibility Settings */}
      <div className="rounded-3xl bg-white p-4 shadow-[0_6px_20px_-10px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] space-y-2.5">
        <h3 className="text-[13.5px] font-bold text-[#0F2137]">নিরাপত্তা ও ভয়েস সেটিংস</h3>

        {[
          {
            label: 'বাংলা ভয়েস নির্দেশনা চালু',
            icon: Volume2,
            value: voiceGuide,
            toggle: () => setVoiceGuide((v) => !v),
          },
          {
            label: 'অটো-রুট গার্ড ও জোন অ্যালার্ট',
            icon: ShieldCheck,
            value: routeGuard,
            toggle: () => setRouteGuard((v) => !v),
          },
          {
            label: 'অভিযোগ ও ১৬২৪৭ SMS আপডেট',
            icon: Bell,
            value: smsAlerts,
            toggle: () => setSmsAlerts((v) => !v),
          },
        ].map((row) => {
          const RIcon = row.icon;
          return (
            <button
              key={row.label}
              type="button"
              onClick={row.toggle}
              className="w-full py-1.5 flex items-center justify-between text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5 text-[12.5px] font-semibold text-[#0F2137]">
                <RIcon className="w-4 h-4 text-[#009E5C]" />
                {row.label}
              </span>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  row.value ? 'bg-[#009E5C] justify-end' : 'bg-slate-200 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Recent Trip Highlight (Screen 29 parity when 15th trip is completed) */}
      {completedTrips.length > 0 && (
        <div className="rounded-3xl bg-white p-4 shadow-[0_6px_20px_-10px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] space-y-2">
          <h3 className="text-[13px] font-bold text-[#0F2137]">সর্বশেষ সম্পন্ন যাত্রা</h3>
          <div className="rounded-2xl bg-[#F8FAFC] p-3 flex items-center justify-between text-[12px]">
            <div>
              <p className="font-bold text-[#0F2137]">{completedTrips[0].route}</p>
              <p className="text-[11.5px] text-[#64748B]">
                {completedTrips[0].driver} • <span className="font-en">{completedTrips[0].plate}</span>
              </p>
            </div>
            <div className="text-right">
              <p
                className={`font-extrabold ${
                  completedTrips[0].overcharged ? 'text-[#E62E2D]' : 'text-[#00824B]'
                }`}
              >
                {toBn(completedTrips[0].paidFare)} টাকা
              </p>
              <p className="text-[11px] font-bold text-[#B45309]">{completedTrips[0].rating}</p>
            </div>
          </div>
        </div>
      )}

      {/* CLEAR RED LOGOUT BUTTON — Immediately clears localStorage & routes to Login */}
      <button
        type="button"
        onClick={() => {
          haptic(22);
          onLogout();
        }}
        className="w-full min-h-[48px] rounded-2xl bg-[#FEF2F2] ring-1 ring-[#FECACA] hover:bg-[#FEE2E2] text-[#E62E2D] text-[14px] font-bold flex items-center justify-center gap-2 active:scale-[0.985] transition-all cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>{isGuest ? 'লগইন স্ক্রিনে ফিরে যান' : 'লগআউট করুন'}</span>
      </button>
    </div>
  );
}
