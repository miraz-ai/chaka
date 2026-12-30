import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Receipt,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { toBn } from './trafficData';

const EASE = [0.22, 1, 0.36, 1];

const CARD_CLS =
  'relative overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] shadow-[0_4px_24px_-10px_rgba(120,85,20,0.08)]';

/**
 * `অভিযোগ কিউ` Tab — Covers Master Pack Screens 06 (Initial) & 22 (Updated):
 * - Pending (`#CHK-410`, `#CHK-411`) & Resolved (`#CHK-409`, plus `#CHK-410` after e-challan/warning)
 * - Strict anonymous passenger identity protection (`গোপন পরিচয়`)
 */
export default function TrafficComplaintsTab({
  complaints,
  onInspectPlate,
  onStartChallan,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'resolved'

  const pendingList = complaints.filter((c) => c.status === 'pending');
  const resolvedList = complaints.filter((c) => c.status === 'resolved');

  const visibleList =
    filter === 'pending'
      ? pendingList
      : filter === 'resolved'
      ? resolvedList
      : complaints;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: EASE }}
      className="space-y-4"
    >
      {/* Top Header & Filter Bar */}
      <section className={`${CARD_CLS} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D2] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[19px] font-bold text-[#0F2137]">
                অভিযোগ তদন্ত কিউ
              </h2>
              {pendingList.length > 0 ? (
                <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-[#DC2626]">
                  {toBn(pendingList.length)}টি তদন্তাধীন
                </span>
              ) : (
                <span className="rounded-full border border-[#CBEAD9] bg-[#E6F7EE] px-2.5 py-0.5 text-[11px] font-bold text-[#00824B]">
                  সব নিষ্পন্ন ✓
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[12.5px] text-[#475569]">
              যাত্রী অ্যাপ ও ১৬২৪৭ থেকে প্রাপ্ত রিকশা ভাড়া ও জোন সংক্রান্ত অভিযোগসমূহ
            </p>
          </div>

          {/* Pill Filter Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] transition ${
                filter === 'all'
                  ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                  : 'border border-[#E8DEC8] bg-[#FBF7EE] font-semibold text-[#475569]'
              }`}
            >
              সব অভিযোগ ({toBn(complaints.length)})
            </button>
            <button
              type="button"
              onClick={() => setFilter('pending')}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] transition ${
                filter === 'pending'
                  ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                  : 'border border-[#E8DEC8] bg-[#FBF7EE] font-semibold text-[#475569]'
              }`}
            >
              তদন্তাধীন ({toBn(pendingList.length)})
            </button>
            <button
              type="button"
              onClick={() => setFilter('resolved')}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] transition ${
                filter === 'resolved'
                  ? 'border border-[#F59E0B]/35 bg-[#F59E0B]/[0.14] font-bold text-[#991B1B]'
                  : 'border border-[#E8DEC8] bg-[#FBF7EE] font-semibold text-[#475569]'
              }`}
            >
              সমাধানকৃত ({toBn(resolvedList.length)})
            </button>
          </div>
        </div>

        {/* Anonymous Passenger Protection Banner */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#CBEAD9] bg-[#F2FBF6] px-4 py-2.5 text-[12px]">
          <div className="flex items-center gap-2 font-semibold text-[#007A47]">
            <Lock className="h-4 w-4 shrink-0 text-[#009E5C]" />
            <span>
              গোপন অভিযোগকারীর নাম ও মোবাইল নম্বর মাঠ পর্যায়ের স্ক্রিনে সর্বদা সুরক্ষিত ও এনক্রিপ্টেড থাকে।
            </span>
          </div>
          <span className="hidden shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-[#00824B] ring-1 ring-[#CBEAD9] sm:inline">
            গোপনীয়তা সুরক্ষিত ✓
          </span>
        </div>

        {/* Complaint Cards List */}
        <div className="mt-4 space-y-3">
          {visibleList.map((item) => {
            const isPending = item.status === 'pending';
            const isPrimaryFlag = item.id === '#CHK-410' && isPending;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 transition ${
                  isPrimaryFlag
                    ? 'border-2 border-[#DC2626] bg-[#FFF5F5]'
                    : isPending
                    ? 'border-[#F3D299] border-l-4 border-l-[#D97706] bg-[#FFFBEB]'
                    : 'border-[#CBEAD9] border-l-4 border-l-[#009E5C] bg-[#F2FBF6]/75'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-en text-[13.5px] font-extrabold text-[#0F2137]">
                      {item.id} • {item.plate}
                    </span>
                    <span className="font-en rounded-md border border-[#E8DEC8] bg-white px-2 py-0.5 text-[11px] font-bold text-[#475569]">
                      {item.code}
                    </span>
                    <span className="text-[11.5px] text-[#64748B]">
                      {item.timeLabel}
                    </span>
                  </div>

                  {isPending ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white ${
                        isPrimaryFlag ? 'bg-[#DC2626]' : 'bg-[#D97706]'
                      }`}
                    >
                      <AlertTriangle className="h-3 w-3" />
                      <span>{item.flagNote}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#009E5C] px-2.5 py-0.5 text-[11px] font-bold text-white">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>সমাধানকৃত ✓</span>
                    </span>
                  )}
                </div>

                <p className="mt-2 text-[15px] font-bold text-[#0F2137]">
                  {item.title}
                </p>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#475569]">
                  <span>
                    চালক: <strong className="text-[#0F2137]">{item.driverName}</strong>
                  </span>
                  <span>
                    প্রমাণ:{' '}
                    <strong className="font-en text-[#0F2137]">{item.proof}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#00824B]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>অভিযোগকারী: {item.reporter}</span>
                  </span>
                </div>

                {item.resolutionNote && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBEAD9] bg-white px-3 py-2 text-[11.5px] font-bold text-[#00824B]">
                    <span>{item.resolutionNote}</span>
                    <span>যাত্রীকে SMS আপডেট পাঠানো ✓</span>
                  </div>
                )}

                {isPending && (
                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-[#E8DEC8]/80 pt-3">
                    <button
                      type="button"
                      onClick={() => onInspectPlate?.(item.plate)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E8DEC8] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#0F2137] transition hover:border-[#F59E0B]"
                    >
                      <Search className="h-3.5 w-3.5 text-[#009E5C]" />
                      <span>রিকশা রেকর্ড যাচাই</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onStartChallan?.(
                          item.plate,
                          item.id === '#CHK-410' ? 'overcharge' : 'zone_breach'
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#DC2626] px-4 py-1.5 text-[12px] font-bold text-white shadow-2xs transition hover:bg-[#B91C1C]"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      <span>ই-চালান ও ব্যবস্থা নিন</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
