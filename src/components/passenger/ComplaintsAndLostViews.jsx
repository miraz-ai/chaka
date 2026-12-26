import { useState } from 'react';
import {
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  FileText,
  Lock,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { AnimatedSuccessScreen } from './PassengerChrome';
import { V4_DRIVER, V4_PRIMARY_ROUTE, haptic, toBn } from './passengerData';

const COMPLAINT_CATEGORIES = [
  'অতিরিক্ত ভাড়া দাবি',
  'নির্ধারিত রুট অমান্য',
  'চালকের অসদাচরণ',
  'ভুয়া QR প্লেট সন্দেহ',
];

const LOST_CATEGORIES = [
  'ব্যাগ / ব্যাকপ্যাক',
  'ফোন / ইলেকট্রনিক্স',
  'মানিব্যাগ / কার্ড',
  'ছাতা / অন্যান্য',
];

/**
 * Combined V4 Complaints Cell (3 States + Screen 28 Animated `#CHK-410` Success)
 * & Lost-Item Recovery Flow (`chaka-lost-item-report-v4-light.html` + Animated `#LST-208` Success).
 */
export default function ComplaintsAndLostViews({
  mode = 'complaints', // 'complaints' | 'lost'
  onChangeMode,
  subStep = 'main', // 'main' | 'complaint-success' | 'lost-success'
  onChangeSubStep,
  complaints,
  lostItems,
  prefillOvercharge = true,
  onSubmitComplaint,
  onSubmitLostItem,
  onBackHome,
}) {
  const hasChk410 = complaints.some((c) => c.id === '#CHK-410');
  const [showFilingForm, setShowFilingForm] = useState(!hasChk410);

  // Complaint Form State (State 2: Filing New `DNCC-14820`)
  const [category, setCategory] = useState('অতিরিক্ত ভাড়া দাবি');
  const [plateInput, setPlateInput] = useState(V4_DRIVER.plate);
  const [anonymous, setAnonymous] = useState(true);
  const [attachReceipt, setAttachReceipt] = useState(prefillOvercharge);
  const [note, setNote] = useState(
    'মোহাম্মদপুর থেকে ধানমন্ডি ২৭ (২.৮ কিমি) সরকারি ভাড়া ৪৭ টাকা হওয়া সত্ত্বেও গন্তব্যে পৌঁছে ৮০ টাকা দাবি ও আদায় করেছেন।'
  );

  // Lost-Item Form State (`#LST-208`)
  const [lostCategory, setLostCategory] = useState('ব্যাগ / ব্যাকপ্যাক');
  const [lostDesc, setLostDesc] = useState(
    'কালো ব্যাকপ্যাক ও চার্জার — রিকশার সিটের পাশে ভুলে ফেলে এসেছি।'
  );
  const [lostPhotoAdded, setLostPhotoAdded] = useState(true);
  const [alertGarage16247, setAlertGarage16247] = useState(true);

  // =========================================================================
  // SCREEN 28: ANIMATED COMPLAINT SUBMITTED SUCCESS (`#CHK-410`)
  // =========================================================================
  if (subStep === 'complaint-success') {
    return (
      <AnimatedSuccessScreen
        badgeText="অভিযোগ সেল • টিকিট #CHK-410"
        title="অভিযোগ সফলভাবে জমা হয়েছে!"
        description="আপনার পরিচয় সম্পূর্ণ গোপন রেখে সিটি কর্পোরেশন অভিযোগ সেল ও সংশ্লিষ্ট গ্যারেজে নোটিশ পাঠানো হয়েছে।"
        rows={[
          { label: 'অভিযোগ টিকিট আইডি:', value: '#CHK-410', en: true, tone: 'amber' },
          { label: 'অভিযুক্ত রিকশা ও চালক:', value: `${V4_DRIVER.name} (${plateInput})` },
          { label: 'অভিযোগের ধরন:', value: `${category} (৪৭৳ → ৮০৳)`, tone: 'red' },
          {
            label: 'সংযুক্ত প্রমাণ:',
            value: attachReceipt ? 'রসিদ TRX-CHK-8421 যুক্ত ✓' : 'যাত্রা লগ যুক্ত ✓',
            tone: 'green',
          },
          {
            label: 'যাত্রীর গোপনীয়তা:',
            value: anonymous ? 'গোপন পরিচয় সুরক্ষিত ✓' : 'যাচাইকৃত প্রোফাইল',
            tone: 'green',
          },
        ]}
        primaryLabel="লাইভ অভিযোগ স্ট্যাটাস দেখুন (#CHK-410) →"
        onPrimary={() => {
          setShowFilingForm(false);
          onChangeSubStep('main');
        }}
        secondaryLabel="হোম স্ক্রিনে ফিরে যান"
        onSecondary={onBackHome}
      />
    );
  }

  // =========================================================================
  // ANIMATED LOST-ITEM REPORT SUCCESS (`#LST-208`)
  // =========================================================================
  if (subStep === 'lost-success') {
    return (
      <AnimatedSuccessScreen
        badgeText="হারানো জিনিস উদ্ধার • #LST-208"
        title="হারানো জিনিসের রিপোর্ট জমা হয়েছে!"
        description={`চালক ${V4_DRIVER.name} ও ${V4_DRIVER.garage}-এ তাৎক্ষণিক অ্যালার্ট গেছে। আপনার ব্যক্তিগত মোবাইল নম্বর গোপন রেখে ১৬২৪৭ হেল্পলাইন সংযুক্ত করা হয়েছে।`}
        rows={[
          { label: 'রিপোর্ট টিকিট:', value: '#LST-208', en: true, tone: 'amber' },
          { label: 'হারানো জিনিস:', value: `${lostCategory} (কালো ব্যাকপ্যাক)` },
          { label: 'শনাক্তকৃত রিকশা:', value: `${V4_DRIVER.plate} • ${V4_DRIVER.code}`, en: true },
          { label: 'গ্যারেজ ও হেল্পলাইন:', value: 'মায়ের দোয়া গ্যারেজ • ১৬২৪৭ সক্রিয় ✓', tone: 'green' },
        ]}
        primaryLabel="উদ্ধার ট্র্যাকার দেখুন (#LST-208) →"
        onPrimary={() => onChangeSubStep('main')}
        secondaryLabel="হোম স্ক্রিনে ফিরে যান"
        onSecondary={onBackHome}
      />
    );
  }

  const activeChk410 = complaints.find((c) => c.id === '#CHK-410');
  const resolvedComplaints = complaints.filter((c) => c.id !== '#CHK-410');

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pt-1.5 pb-24 space-y-3">
      {/* Top 2-Mode Switcher (`অভিযোগ দাখিল / স্ট্যাটাস` | `হারানো জিনিস উদ্ধার`) */}
      <div className="bg-white rounded-2xl p-1 shadow-2xs ring-1 ring-slate-900/[0.05] grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => {
            haptic(12);
            onChangeMode('complaints');
          }}
          className={`py-2 rounded-xl text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            mode === 'complaints'
              ? 'bg-[#0F2137] text-white shadow-xs'
              : 'text-[#475569]'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>অভিযোগ সেল</span>
        </button>

        <button
          type="button"
          onClick={() => {
            haptic(12);
            onChangeMode('lost');
          }}
          className={`py-2 rounded-xl text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            mode === 'lost' ? 'bg-[#0F2137] text-white shadow-xs' : 'text-[#475569]'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>হারানো জিনিস</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* MODE 1: COMPLAINTS CELL (3 V4 STATES: #CHK-409 -> FORM -> #CHK-410) */}
      {/* =================================================================== */}
      {mode === 'complaints' && (
        <>
          {/* STATE 3: Live `#CHK-410` Active Investigation Card (when submitted) */}
          {activeChk410 && (
            <div className="rounded-3xl bg-[#FFFBEB] p-4 ring-1 ring-[#F5A623]/55 shadow-[0_8px_24px_-10px_rgba(245,166,35,0.2)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-white text-[#B45309] text-[11.5px] font-extrabold ring-1 ring-[#F5A623]/40">
                  ● তদন্তাধীন • <span className="font-en">{activeChk410.id}</span>
                </span>
                <span className="text-[11.5px] font-bold text-[#00824B]">
                  {activeChk410.anonymous ? 'গোপন পরিচয় ✓' : 'যাচাইকৃত'}
                </span>
              </div>

              <div>
                <h3 className="text-[15px] font-bold text-[#0F2137]">
                  {activeChk410.category} • ৪৭৳ → ৮০৳ (+৩৩৳ বেশি)
                </h3>
                <p className="text-[12px] text-[#475569] mt-0.5">
                  চালক: {activeChk410.driver} (<strong className="font-en">{activeChk410.plate}</strong>) • রসিদ{' '}
                  <strong className="font-en">TRX-CHK-8421</strong>
                </p>
              </div>

              {/* 3-Step Live City Corp Investigation Timeline */}
              <div className="rounded-2xl bg-white p-3 space-y-2 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#00824B]">১. অভিযোগ ও পেমেন্ট রসিদ গৃহীত</span>
                  <span className="text-[#00824B] font-bold">সম্পন্ন ✓</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-1.5">
                  <span className="font-bold text-[#00824B]">২. মায়ের দোয়া গ্যারেজে নোটিশ প্রেরণ</span>
                  <span className="text-[#00824B] font-bold">সম্পন্ন ✓</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-1.5">
                  <span className="font-bold text-[#B45309]">৩. সিটি কর্পোরেশন যাচাই ও ই-চালান</span>
                  <span className="px-2 py-0.5 rounded bg-[#FEF9EC] text-[#B45309] font-bold">
                    ● চলমান
                  </span>
                </div>
              </div>

              {!showFilingForm && (
                <button
                  type="button"
                  onClick={() => setShowFilingForm(true)}
                  className="w-full h-[40px] rounded-xl bg-white ring-1 ring-[#F5A623]/40 text-[#92400E] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> নতুন আরেকটি অভিযোগ দাখিল করুন
                </button>
              )}
            </div>
          )}

          {/* STATE 2: Filing New Complaint Form (`DNCC-14820` + `TRX-CHK-8421`) */}
          {showFilingForm && (
            <div className="rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[14.5px] font-bold text-[#0F2137]">নতুন অভিযোগ দাখিল করুন</h3>
                <span className="px-2 py-0.5 rounded-md bg-[#FEF2F2] text-[#E62E2D] text-[11px] font-bold">
                  SMS আপডেটসহ
                </span>
              </div>

              {/* Attached Trip & Proof Banner */}
              <div className="rounded-2xl bg-[#FBF7F0] p-3 flex items-center justify-between gap-2 text-[12px]">
                <div>
                  <p className="font-bold text-[#0F2137]">
                    {V4_DRIVER.name} • <span className="font-en">{plateInput}</span>
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    {V4_PRIMARY_ROUTE.shortLabel} • ৪৭৳ → ৮০৳
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachReceipt((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer shrink-0 ${
                    attachReceipt
                      ? 'bg-[#E6F7EE] text-[#00824B]'
                      : 'bg-white text-[#64748B] ring-1 ring-slate-200'
                  }`}
                >
                  {attachReceipt ? 'TRX-CHK-8421 ✓' : '+ রসিদ যুক্ত'}
                </button>
              </div>

              {/* Plate Override if passenger wants to report a different plate */}
              <div>
                <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                  রিকশা প্লেট / ৬-অক্ষরের কোড
                </label>
                <input
                  type="text"
                  value={plateInput}
                  onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                  className="w-full h-[40px] rounded-xl bg-[#F8FAFC] ring-1 ring-slate-200 px-3 font-en text-[13px] font-extrabold text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
                />
              </div>

              {/* Category Chips */}
              <div>
                <label className="block text-[12px] font-bold text-[#0F2137] mb-1.5">
                  অভিযোগের ধরন নির্বাচন করুন
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {COMPLAINT_CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`py-2 px-2.5 rounded-xl text-[12px] font-bold text-left cursor-pointer ${
                          active
                            ? 'bg-[#FEF2F2] text-[#E62E2D] ring-1 ring-[#E62E2D]'
                            : 'bg-[#F8FAFC] text-[#475569]'
                        }`}
                      >
                        {active ? `✓ ${cat}` : cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Anonymous Protection Toggle */}
              <button
                type="button"
                onClick={() => setAnonymous((v) => !v)}
                className="w-full rounded-2xl bg-[#E6F7EE]/70 p-3 flex items-center justify-between text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-[#00824B] shrink-0" />
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F2137]">
                      গোপন পরিচয়ে অভিযোগ (নিরাপদ)
                    </p>
                    <p className="text-[11px] text-[#00824B]">
                      চালক বা গ্যারেজ আপনার নাম ও ফোন নম্বর দেখবে না
                    </p>
                  </div>
                </div>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    anonymous ? 'bg-[#009E5C] text-white' : 'bg-white ring-1 ring-slate-300'
                  }`}
                >
                  {anonymous && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>

              <div>
                <label className="block text-[12px] font-bold text-[#0F2137] mb-1">
                  ঘটনার সংক্ষিপ্ত বিবরণ
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-2xl bg-[#F8FAFC] ring-1 ring-slate-200 p-3 text-[12.5px] text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  haptic(20);
                  onSubmitComplaint({
                    category,
                    plate: plateInput || V4_DRIVER.plate,
                    anonymous,
                    note,
                  });
                }}
                className="w-full h-[48px] rounded-xl bg-[#E62E2D] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(230,46,45,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
              >
                প্রমাণসহ অভিযোগ জমা দিন →
              </button>
            </div>
          )}

          {/* STATE 1 & 3 HISTORY: Previous Resolved Ticket `#CHK-409` */}
          <div className="rounded-3xl bg-white p-4 shadow-[0_6px_20px_-10px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-[13px] font-bold text-[#0F2137]">পূর্ববর্তী অভিযোগের ইতিহাস</h4>
              <span className="text-[11.5px] font-semibold text-[#64748B]">
                মোট {toBn(complaints.length)}টি রেকর্ড
              </span>
            </div>

            {resolvedComplaints.map((c) => (
              <div key={c.id} className="rounded-2xl bg-[#F8FAFC] p-3 space-y-1.5 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="font-en font-extrabold text-[#0F2137]">
                    {c.id} • <span className="font-bn font-bold">{c.category}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[11px] font-bold">
                    {c.statusBadge}
                  </span>
                </div>
                <p className="text-[11.5px] text-[#64748B]">
                  {c.dateLabel} • চালক: {c.driver} (<span className="font-en">{c.plate}</span>)
                </p>
                <p className="text-[11.5px] text-[#475569]">{c.note}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* =================================================================== */}
      {/* MODE 2: LOST-ITEM RECOVERY (`#LST-208` + `#LST-207`)                */}
      {/* =================================================================== */}
      {mode === 'lost' && (
        <>
          <div className="rounded-3xl bg-white p-4 shadow-[0_8px_26px_-10px_rgba(15,33,55,0.1)] ring-1 ring-slate-900/[0.05] space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[14.5px] font-bold text-[#0F2137]">
                হারানো জিনিস উদ্ধারের রিপোর্ট
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF9EC] text-[#B45309] text-[11px] font-bold">
                ১৬২৪৭ গোপন কল
              </span>
            </div>

            {/* Auto-attached Last Verified Rickshaw */}
            <div className="rounded-2xl bg-[#FBF7F0] p-3 flex items-center justify-between text-[12px]">
              <div>
                <p className="font-bold text-[#0F2137]">
                  সর্বশেষ রিকশা: <span className="font-en">{V4_DRIVER.plate}</span> ({V4_DRIVER.code})
                </p>
                <p className="text-[11.5px] text-[#64748B]">
                  {V4_DRIVER.name} • {V4_DRIVER.garage}
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#E6F7EE] text-[#00824B] text-[11px] font-bold">
                শনাক্তকৃত ✓
              </span>
            </div>

            {/* 4 Item Category Pills */}
            <div>
              <label className="block text-[12px] font-bold text-[#0F2137] mb-1.5">
                কী ধরনের জিনিস হারিয়েছে?
              </label>
              <div className="grid grid-cols-2 gap-2">
                {LOST_CATEGORIES.map((cat) => {
                  const active = lostCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setLostCategory(cat)}
                      className={`py-2 px-2.5 rounded-xl text-[12px] font-bold text-left cursor-pointer ${
                        active
                          ? 'bg-[#FEF9EC] text-[#92400E] ring-1 ring-[#F5A623]'
                          : 'bg-[#F8FAFC] text-[#475569]'
                      }`}
                    >
                      {active ? `✓ ${cat}` : cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[12px] font-bold text-[#0F2137]">বিবরণ ও চিহ্ন</label>
                <button
                  type="button"
                  onClick={() => setLostPhotoAdded((v) => !v)}
                  className={`inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer ${
                    lostPhotoAdded ? 'text-[#00824B]' : 'text-[#64748B]'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{lostPhotoAdded ? 'ছবি যুক্ত ✓' : '+ ছবি দিন'}</span>
                </button>
              </div>
              <textarea
                rows={2}
                value={lostDesc}
                onChange={(e) => setLostDesc(e.target.value)}
                className="w-full rounded-2xl bg-[#F8FAFC] ring-1 ring-slate-200 p-3 text-[12.5px] text-[#0F2137] outline-none focus:ring-2 focus:ring-[#009E5C]"
              />
            </div>

            <button
              type="button"
              onClick={() => setAlertGarage16247((v) => !v)}
              className="w-full rounded-2xl bg-[#E6F7EE]/70 p-3 flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#00824B] shrink-0" />
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F2137]">
                    চালক ও গ্যারেজে তাৎক্ষণিক অ্যালার্ট
                  </p>
                  <p className="text-[11px] text-[#00824B]">
                    ১৬২৪৭ গোপন রিলে নম্বরে যোগাযোগ — ব্যক্তিগত নম্বর গোপন থাকবে
                  </p>
                </div>
              </div>
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  alertGarage16247 ? 'bg-[#009E5C] text-white' : 'bg-white ring-1 ring-slate-300'
                }`}
              >
                {alertGarage16247 && <Check className="w-3.5 h-3.5" />}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptic(20);
                onSubmitLostItem({
                  category: lostCategory,
                  description: lostDesc,
                });
              }}
              className="w-full h-[48px] rounded-xl bg-[#009E5C] text-white text-[14px] font-bold flex items-center justify-center shadow-[0_10px_22px_rgba(0,158,92,0.24)] active:scale-[0.985] transition-transform cursor-pointer"
            >
              হারানো জিনিসের রিপোর্ট জমা দিন →
            </button>
          </div>

          {/* Active `#LST-208` + Previous `#LST-207` List */}
          <div className="rounded-3xl bg-white p-4 shadow-[0_6px_20px_-10px_rgba(15,33,55,0.08)] ring-1 ring-slate-900/[0.05] space-y-2.5">
            <h4 className="text-[13px] font-bold text-[#0F2137]">হারানো জিনিস ট্র্যাকিং ইতিহাস</h4>
            {lostItems.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl p-3 space-y-1 text-[12px] ${
                  item.status === 'active'
                    ? 'bg-[#FEF9EC] ring-1 ring-[#F5A623]/45'
                    : 'bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <strong className="text-[#0F2137]">
                    <span className="font-en">{item.id}</span> • {item.itemTitle}
                  </strong>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      item.status === 'active'
                        ? 'bg-white text-[#B45309]'
                        : 'bg-[#E6F7EE] text-[#00824B]'
                    }`}
                  >
                    {item.statusBadge}
                  </span>
                </div>
                <p className="text-[11.5px] text-[#64748B]">
                  {item.dateLabel} • চালক: {item.driver} (<span className="font-en">{item.plate}</span>)
                </p>
                <p className="text-[11.5px] text-[#475569] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#009E5C]" /> {item.pickupNote}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
