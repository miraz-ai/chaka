import { motion } from 'framer-motion';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import LiveMapTab from './LiveMapTab';
import ZonesOfficersTab from './ZonesOfficersTab';
import SosComplaintsTab from './SosComplaintsTab';
import RegistrationQrTab from './RegistrationQrTab';
import ChallanFareTab from './ChallanFareTab';
import SmsAuditTab from './SmsAuditTab';
import AdminProfileTab from './AdminProfileTab';
import { isTabRestrictedForRole } from './adminRbacData';

const EASE = [0.22, 1, 0.36, 1];
const BOOTH_RESTRICTED_TABS = new Set(['map', 'zones', 'sos', 'challan', 'sms_audit']);

function BoothRestrictedScreen({ onReturnToRegistration }) {
  return (
    <section
      role="alert"
      aria-labelledby="restricted-access-title"
      className="flex min-h-[62vh] w-full items-center justify-center rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] px-4 py-12"
    >
      <div className="relative w-full max-w-[520px] overflow-hidden rounded-2xl border border-[#E8DEC8] bg-[#FFFCF5] px-6 py-10 text-center shadow-[0_14px_40px_-24px_rgba(15,33,55,0.18)] sm:px-10">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 flex h-[3px]">
          <span className="flex-1 bg-[#0F2137]" />
          <span className="flex-1 bg-[#009E5C]" />
          <span className="flex-1 bg-[#F59E0B]" />
        </div>

        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8DEC8] bg-[#FBF7EE] text-[#0F2137] shadow-xs">
          <ShieldAlert className="h-8 w-8 text-[#0F2137]" strokeWidth={1.9} />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DEC8] bg-[#FBF7EE] px-3 py-1 text-[11.5px] font-bold text-[#475569]">
          রোল-ভিত্তিক নিরাপত্তা সুরক্ষা (RBAC)
        </span>

        <h2
          id="restricted-access-title"
          className="mt-3 text-[24px] font-bold tracking-tight text-[#0F2137]"
        >
          অ্যাক্সেস সীমাবদ্ধ
        </h2>

        <p className="mx-auto mt-2.5 max-w-[420px] text-[14px] leading-relaxed text-[#475569]">
          আপনার বর্তমান রোল (বুথ অপারেটর)-এর জন্য এই সেকশনটি দেখার অনুমতি নেই। নিরাপত্তার স্বার্থে শহরের লাইভ ম্যাপ, জোন, SOS, ই-চালান ও অডিট ডেটা শুধু অনুমোদিত কর্মকর্তা ও অ্যাডমিনদের জন্য সংরক্ষিত।
        </p>

        <div className="mt-7 flex justify-center">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onReturnToRegistration}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#009E5C] px-5 py-2.5 text-[14px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(0,158,92,0.55)] transition hover:bg-[#00874E]"
          >
            <span>নিবন্ধন ও QR-এ ফিরে যান</span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </section>
  );
}

/**
 * Dispatcher for all 6 operational tabs inside `/admin` Command Center.
 */
export default function AdminTabPanels({
  activeTab,
  onSelectTab,
  role,
  zones,
  scopedZones,
  mapPins,
  goldPullers,
  officers,
  alerts,
  scopedAlerts,
  hotspots,
  sosHistory,
  complaints,
  ratingAppeals,
  boothQueue,
  qrRegistry,
  fareRules,
  challans,
  paymentReceipts,
  garages,
  auditLogs,
  staffAccounts,
  onClaimAlert,
  onDispatchSosAlert,
  onCallSosAlert,
  onToggleWatchSosAlert,
  onWarnSmsAlert,
  onIssueChallanAlert,
  onSimulateAlert,
  onReassignOfficer,
  onToggleGoldPass,
  onToggleStaffStatus,
  onCreateStaffAccount,
  onDispatchSos,
  onResolveSos,
  onUpdateComplaintStatus,
  onDecideRatingAppeal,
  onCreateRegistration,
  onBoothVerify,
  onFinalDecision,
  onRevokeQr,
  onReissueQr,
  onUpdateFareRules,
  onSettleChallan,
  onReconcilePayments,
  onToggleGaragePermit,
  onSyncVoicePack,
  onShowFeedback,
}) {
  const isBoothRestricted =
    activeTab !== 'profile' &&
    role.id === 'booth_operator' &&
    (BOOTH_RESTRICTED_TABS.has(activeTab) || isTabRestrictedForRole(activeTab, role));

  return (
    <motion.div
      key={`${activeTab}-${role.id}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: EASE }}
    >
      {isBoothRestricted ? (
        <BoothRestrictedScreen
          onReturnToRegistration={() => onSelectTab?.('registration')}
        />
      ) : (
        <>
          {activeTab === 'map' && (
            <LiveMapTab
              role={role}
              zones={zones}
              mapPins={mapPins}
              goldPullers={goldPullers}
              officers={officers}
              alerts={alerts}
              scopedAlerts={scopedAlerts}
              hotspots={hotspots}
              onClaimAlert={onClaimAlert}
              onDispatchSosAlert={onDispatchSosAlert}
              onCallSosAlert={onCallSosAlert}
              onToggleWatchSosAlert={onToggleWatchSosAlert}
              onWarnSmsAlert={onWarnSmsAlert}
              onIssueChallanAlert={onIssueChallanAlert}
              onSimulateAlert={onSimulateAlert}
            />
          )}

          {activeTab === 'zones' && (
            <ZonesOfficersTab
              role={role}
              zones={zones}
              scopedZones={scopedZones}
              officers={officers}
              alerts={alerts}
              goldPullers={goldPullers}
              staffAccounts={staffAccounts}
              onReassignOfficer={onReassignOfficer}
              onToggleGoldPass={onToggleGoldPass}
              onToggleStaffStatus={onToggleStaffStatus}
              onCreateStaffAccount={onCreateStaffAccount}
            />
          )}

          {activeTab === 'sos' && (
            <SosComplaintsTab
              role={role}
              zones={zones}
              alerts={alerts}
              sosHistory={sosHistory}
              complaints={complaints}
              ratingAppeals={ratingAppeals}
              onDispatchSos={onDispatchSos}
              onResolveSos={onResolveSos}
              onUpdateComplaintStatus={onUpdateComplaintStatus}
              onDecideRatingAppeal={onDecideRatingAppeal}
            />
          )}

          {activeTab === 'registration' && (
            <RegistrationQrTab
              role={role}
              zones={zones}
              boothQueue={boothQueue}
              qrRegistry={qrRegistry}
              onCreateRegistration={onCreateRegistration}
              onBoothVerify={onBoothVerify}
              onFinalDecision={onFinalDecision}
              onRevokeQr={onRevokeQr}
              onReissueQr={onReissueQr}
            />
          )}

          {activeTab === 'challan' && (
            <ChallanFareTab
              role={role}
              zones={zones}
              fareRules={fareRules}
              challans={challans}
              qrRegistry={qrRegistry}
              paymentReceipts={paymentReceipts}
              garages={garages}
              onUpdateFareRules={onUpdateFareRules}
              onSettleChallan={onSettleChallan}
              onReconcilePayments={onReconcilePayments}
              onToggleGaragePermit={onToggleGaragePermit}
            />
          )}

          {activeTab === 'sms_audit' && (
            <SmsAuditTab
              role={role}
              auditLogs={auditLogs}
              onSyncVoicePack={onSyncVoicePack}
              onShowFeedback={onShowFeedback}
            />
          )}

          {activeTab === 'profile' && (
            <AdminProfileTab
              role={role}
              onShowFeedback={onShowFeedback}
            />
          )}
        </>
      )}
    </motion.div>
  );
}
