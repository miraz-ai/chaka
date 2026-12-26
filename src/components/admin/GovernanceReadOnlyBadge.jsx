import { Eye } from 'lucide-react';

/**
 * Subtle, professional pill badge shown across `/admin` whenever `super_admin`
 * (DTCA / Central Authority) views daily operational execution controls.
 */
export default function GovernanceReadOnlyBadge({ className = '' }) {
  return (
    <span
      title="সুপার অ্যাডমিন (DTCA) কেন্দ্রীয় গভর্নেন্স ও অডিট পর্যবেক্ষণের জন্য নির্ধারিত — দৈনন্দিন অপারেশন সিটি অ্যাডমিন ও বুথ অপারেটর পরিচালনা করেন"
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DDD3BE] bg-[#FBF7EE] px-3 py-1 text-[11px] font-bold text-[#475569] ${className}`}
    >
      <Eye aria-hidden="true" className="h-3 w-3 shrink-0 text-[#059669]" />
      <span className="whitespace-nowrap">গভর্নেন্স মোড (Read-Only)</span>
    </span>
  );
}
