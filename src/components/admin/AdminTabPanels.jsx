import { motion } from 'framer-motion';
import LiveMapTab from './LiveMapTab';
import ZonesOfficersTab from './ZonesOfficersTab';
import SosComplaintsTab from './SosComplaintsTab';
import RegistrationQrTab from './RegistrationQrTab';
import ChallanFareTab from './ChallanFareTab';
import SmsAuditTab from './SmsAuditTab';

const EASE = [0.22, 1, 0.36, 1];

/**
 * Dispatcher for all 6 operational tabs inside `/admin` Command Center.
 */
export default function AdminTabPanels({
  activeTab,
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
  smsTickets,
  auditLogs,
  onClaimAlert,
  onDispatchSosAlert,
  onCallSosAlert,
  onToggleWatchSosAlert,
  onWarnSmsAlert,
  onIssueChallanAlert,
  onSimulateAlert,
  onReassignOfficer,
  onToggleGoldPass,
  onDispatchSos,
  onResolveSos,
  onUpdateComplaintStatus,
  onDecideRatingAppeal,
  onBoothVerify,
  onFinalDecision,
  onRevokeQr,
  onReissueQr,
  onUpdateFareRules,
  onSettleChallan,
  onReconcilePayments,
  onToggleGaragePermit,
  onReplySmsTicket,
  onSyncVoicePack,
}) {
  return (
    <motion.div
      key={`${activeTab}-${role.id}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: EASE }}
    >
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
          onReassignOfficer={onReassignOfficer}
          onToggleGoldPass={onToggleGoldPass}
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
          zones={zones}
          smsTickets={smsTickets}
          auditLogs={auditLogs}
          onReplySmsTicket={onReplySmsTicket}
          onSyncVoicePack={onSyncVoicePack}
        />
      )}
    </motion.div>
  );
}
