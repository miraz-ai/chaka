import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BadgeCheck,
  Briefcase,
  Check,
  CheckCircle2,
  FileText,
  Lock,
  Paperclip,
  RefreshCw,
  Send,
} from 'lucide-react';
import { FolkCornerAccent } from '../landing/primitives';
import { V4_DRIVER } from '../passenger/passengerData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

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
 * `অভিযোগ ও রসিদ` Tab — Spacious Desktop 2-Column Layout
 * - Left: Complaint Submission Form (with `গোপন পরিচয়` anonymous toggle & `TRX-CHK-8421` receipt attachment) + Lost-Item Report (`#LST-208`)
 * - Right: Complaint Status Tracking Table (`#CHK-410 • অতিরিক্ত ভাড়া দাবি • তদন্তাধীন / সমাধানকৃত` + `#CHK-409`) & Lost-Item Recovery Table
 */
export default function PassengerComplaintsTab({
  complaints,
  lostItems,
  onSubmitComplaint,
  onToggleChk410Status,
  onSubmitLostItem,
}) {
  const [formTab, setFormTab] = useState('complaint'); // 'complaint' | 'lost'

  // Complaint Form State
  const [category, setCategory] = useState('অতিরিক্ত ভাড়া দাবি');
  const [plateInput, setPlateInput] = useState(V4_DRIVER.plate);
  const [anonymous, setAnonymous] = useState(true);
  const [attachReceipt, setAttachReceipt] = useState(true);
  const [note, setNote] = useState(
    'মোহাম্মদপুর থেকে ধানমন্ডি ২৭ (২.৮ কিমি) সরকারি ভাড়া ৪৭ টাকা হওয়া সত্ত্বেও গন্তব্যে পৌঁছে ৮০ টাকা দাবি ও আদায় করেছেন।'
  );

  // Lost-Item Form State
  const [lostCat, setLostCat] = useState('ব্যাগ / ব্যাকপ্যাক');
  const [lostDesc, setLostDesc] = useState(
    'কালো ব্যাকপ্যাক ও চার্জার — ধানমন্ডি ২৭ রাপা প্লাজায় নামার সময় রিকশায় রয়ে গেছে।'
  );

  const handleComplaintFormSubmit = (e) => {
    e.preventDefault();
    onSubmitComplaint?.({
      category,
      plate: plateInput.trim() || V4_DRIVER.plate,
      anonymous,
      attachReceipt,
      note: note.trim(),
    });
  };

  const handleLostFormSubmit = (e) => {
    e.preventDefault();
    onSubmitLostItem?.({
      category: lostCat,
      description: lostDesc.trim(),
      plate: plateInput.trim() || V4_DRIVER.plate,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      {/* =================================================================== */}
      {/* LEFT COLUMN (5 cols): COMPLAINT & LOST-ITEM SUBMISSION FORM         */}
      {/* =================================================================== */}
      <section className={`${CARD_CLS} space-y-4 p-5 lg:col-span-5`}>
        <FolkCornerAccent className="absolute -right-2 -top-2 opacity-25" />

        {/* Switcher: Complaint vs Lost Item */}
        <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] p-1">
          <button
            type="button"
            onClick={() => setFormTab('complaint')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[12.5px] transition ${
              formTab === 'complaint'
                ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.15] font-bold text-[#991B1B]'
                : 'font-semibold text-[#475569]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>অভিযোগ দাখিল</span>
          </button>

          <button
            type="button"
            onClick={() => setFormTab('lost')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[12.5px] transition ${
              formTab === 'lost'
                ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.15] font-bold text-[#991B1B]'
                : 'font-semibold text-[#475569]'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>হারানো জিনিস (#LST-208)</span>
          </button>
        </div>

        {formTab === 'complaint' ? (
          <form onSubmit={handleComplaintFormSubmit} className="space-y-3.5">
            <div>
              <h2 className="text-[17.5px] font-bold text-[#0F2137]">
                সিটি কর্পোরেশন অভিযোগ সেল
              </h2>
              <p className="text-[12px] text-[#475569]">
                প্রমাণ রসিদসহ অভিযোগ জমা দিলে চেকপোস্ট ও কন্ট্রোল রুমে তাৎক্ষণিক ফ্ল্যাগ যুক্ত হয়
              </p>
            </div>

            {/* Category Selector */}
            <div>
              <label className="mb-1.5 block text-[12px] font-bold text-[#0F2137]">
                অভিযোগের ধরন নির্বাচন করুন
              </label>
              <div className="grid grid-cols-2 gap-2">
                {COMPLAINT_CATEGORIES.map((cat) => {
                  const selected = cat === category;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`cursor-pointer rounded-xl border px-3 py-2 text-left text-[12px] font-bold transition ${
                        selected
                          ? 'border-[#DC2626] bg-[#FFF5F5] text-[#DC2626]'
                          : 'border-[#E8DEC8] bg-white text-[#475569] hover:border-[#F59E0B]'
                      }`}
                    >
                      {selected ? '✓ ' : ''}
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Plate Input */}
            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                রিকশা প্লেট বা বোল্ড কোড
              </label>
              <div className="flex h-[44px] items-center justify-between rounded-xl border border-[#E2D9C5] bg-white px-3.5">
                <input
                  type="text"
                  value={plateInput}
                  onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                  className="font-en w-full bg-transparent text-[13.5px] font-bold text-[#0F2137] outline-none"
                />
                <span className="ml-2 shrink-0 text-[11px] font-bold text-[#00824B]">
                  {V4_DRIVER.name}
                </span>
              </div>
            </div>

            {/* Digital Receipt Proof Attachment */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#CBEAD9] bg-[#F2FBF6] px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-[12px]">
                <Paperclip className="h-4 w-4 shrink-0 text-[#009E5C]" />
                <div>
                  <p className="font-bold text-[#0F2137]">
                    ডিজিটাল রসিদ সংযুক্ত (<span className="font-en">TRX-CHK-8421</span>)
                  </p>
                  <p className="text-[10.5px] text-[#007A47]">
                    সরকারি ৪৭৳ বনাম আদায়কৃত ৮০৳ প্রমাণ
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={attachReceipt}
                onClick={() => setAttachReceipt((v) => !v)}
                className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition ${
                  attachReceipt
                    ? 'justify-end bg-[#009E5C]'
                    : 'justify-start bg-slate-300'
                }`}
              >
                <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
              </button>
            </div>

            {/* Anonymous Protection Toggle */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E8DEC8] bg-[#FBF7EE] px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-[12px]">
                <Lock className="h-4 w-4 shrink-0 text-[#009E5C]" />
                <div>
                  <p className="font-bold text-[#0F2137]">
                    গোপন পরিচয় সুরক্ষা (Anonymous)
                  </p>
                  <p className="text-[10.5px] text-[#64748B]">
                    চালক বা গ্যারেজ আপনার নাম ও নম্বর দেখতে পাবে না
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={anonymous}
                onClick={() => setAnonymous((v) => !v)}
                className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition ${
                  anonymous
                    ? 'justify-end bg-[#009E5C]'
                    : 'justify-start bg-slate-300'
                }`}
              >
                <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
              </button>
            </div>

            {/* Description */}
            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                ঘটনার সংক্ষিপ্ত বিবরণ
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-[#E2D9C5] bg-white p-3 text-[12.5px] leading-relaxed text-[#0F2137] outline-none focus:border-[#009E5C]"
              />
            </div>

            <button
              type="submit"
              className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#009E5C] px-5 text-[13.5px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(0,158,92,0.35)] transition hover:bg-[#00874E]"
            >
              <Send className="h-4 w-4" />
              <span>অভিযোগ দাখিল ও ট্র্যাকিং হালনাগাদ করুন</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleLostFormSubmit} className="space-y-3.5">
            <div>
              <h2 className="text-[17.5px] font-bold text-[#0F2137]">
                হারানো জিনিস উদ্ধার রিপোর্ট
              </h2>
              <p className="text-[12px] text-[#475569]">
                আপনার মোবাইল নম্বর গোপন রেখে চালক ও নিবন্ধিত গ্যারেজে ১৬২৪৭ অ্যালার্ট পাঠানো হবে
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {LOST_CATEGORIES.map((c) => {
                const selected = c === lostCat;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setLostCat(c)}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-left text-[12px] font-bold transition ${
                      selected
                        ? 'border-[#D97706] bg-[#FFFBEB] text-[#92400E]'
                        : 'border-[#E8DEC8] bg-white text-[#475569]'
                    }`}
                  >
                    {selected ? '✓ ' : ''}
                    {c}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#0F2137]">
                জিনিসের বিবরণ ও নামার স্থান
              </label>
              <textarea
                rows={3}
                value={lostDesc}
                onChange={(e) => setLostDesc(e.target.value)}
                className="w-full rounded-xl border border-[#E2D9C5] bg-white p-3 text-[12.5px] text-[#0F2137] outline-none focus:border-[#009E5C]"
              />
            </div>

            <button
              type="submit"
              className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F2137] px-5 text-[13.5px] font-bold text-white transition hover:bg-[#193252]"
            >
              <Check className="h-4 w-4" />
              <span>হারানো জিনিস অ্যালার্ট পাঠান (#LST-208)</span>
            </button>
          </form>
        )}
      </section>

      {/* =================================================================== */}
      {/* RIGHT COLUMN (7 cols): COMPLAINT STATUS TRACKING TABLE & RECEIPTS   */}
      {/* =================================================================== */}
      <div className="space-y-4 lg:col-span-7">
        {/* 1. Complaint Status Tracking Table (`#CHK-410`, `#CHK-409`) */}
        <section className={`${CARD_CLS} overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DEC8] px-5 py-4">
            <div>
              <h3 className="text-[17px] font-bold text-[#0F2137]">
                দাখিলকৃত অভিযোগ ও স্ট্যাটাস ট্র্যাকিং
              </h3>
              <p className="text-[12px] text-[#64748B]">
                সিটি কর্পোরেশন ও ট্রাফিক পুলিশ চেকপোস্ট থেকে লাইভ নিষ্পত্তি আপডেট
              </p>
            </div>

            <button
              type="button"
              onClick={onToggleChk410Status}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F3D299] bg-[#FFFBEB] px-3 py-1 text-[11px] font-bold text-[#92400E] transition hover:bg-amber-100"
            >
              <RefreshCw className="h-3 w-3" />
              <span>#CHK-410 স্ট্যাটাস টগল (তদন্তাধীন ↔ সমাধানকৃত)</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#FBF7EE] text-[11.5px] font-bold text-[#475569]">
                <tr>
                  <th className="px-5 py-3">টিকিট ও প্লেট</th>
                  <th className="px-4 py-3">অভিযোগের ধরন</th>
                  <th className="px-4 py-3">গোপনীয়তা ও প্রমাণ</th>
                  <th className="px-5 py-3 text-right">বর্তমান অবস্থা</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => {
                  const resolved = c.status === 'resolved';
                  return (
                    <tr
                      key={c.id}
                      className="border-t border-[#EFE6D2] align-top"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-en font-extrabold text-[#0F2137]">
                          {c.id}
                        </p>
                        <p className="font-en text-[11px] font-bold text-[#475569]">
                          {c.plate} • {c.dateLabel}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#0F2137]">{c.category}</p>
                        <p className="mt-0.5 max-w-[250px] text-[11.5px] text-[#64748B]">
                          {c.note}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF7EE] px-2.5 py-0.5 text-[11px] font-bold text-[#007A47] ring-1 ring-[#E8DEC8]">
                          <Lock className="h-3 w-3" />
                          <span>{c.anonymous ? 'গোপন পরিচয়' : 'যাচাইকৃত'}</span>
                        </span>
                        {c.proof && (
                          <p className="font-en mt-1 text-[11px] font-bold text-[#0F2137]">
                            রসিদ: {c.proof}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {resolved ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F7EE] px-2.5 py-1 text-[11px] font-bold text-[#00824B]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{c.statusBadge}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-[#B45309] ring-1 ring-[#F3D299]">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            <span>{c.statusBadge}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. Lost-Item Recovery Status Card (`#LST-208` / `#LST-207`) */}
        <section className={`${CARD_CLS} p-5`}>
          <div className="flex items-center justify-between border-b border-[#EFE6D2] pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#D97706]" />
              <h4 className="text-[15.5px] font-bold text-[#0F2137]">
                হারানো জিনিস উদ্ধার ট্র্যাকার
              </h4>
            </div>
            <span className="rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B]">
              ১৬২৪৭ গ্যারেজ সিঙ্ক
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            {lostItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFE6D2] bg-[#FBF7EE] px-4 py-3 text-[12px]"
              >
                <div>
                  <p className="font-bold text-[#0F2137]">
                    <span className="font-en">{item.id}</span> • {item.itemTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    রিকশা: <span className="font-en font-semibold">{item.plate}</span> ({item.driver}) • {item.pickupNote}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#00824B] ring-1 ring-[#CBEAD9]">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  <span>{item.statusBadge}</span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
