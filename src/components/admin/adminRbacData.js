const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export const toBn = (v) => String(v).replace(/[0-9]/g, (d) => BN_DIGITS[d]);

export function nowBnTime() {
  const d = new Date();
  const hh = toBn(String(d.getHours()).padStart(2, '0'));
  const mm = toBn(String(d.getMinutes()).padStart(2, '0'));
  return `${hh}:${mm}`;
}

export const ADMIN_TABS = [
  { id: 'map', label: 'লাইভ ম্যাপ', shortDesc: 'ফুল-উইডথ ঢাকা জোন ম্যাপ, হটস্পট ও লাইভ বর্ডার/SOS অ্যালার্ট রেল' },
  { id: 'zones', label: 'জোন ও অফিসার', shortDesc: 'স্থায়ী জোন নীতিমালা, শিফটভিত্তিক ডিউটি রোস্টার ও গোল্ড মাল্টি-জোন পাস' },
  { id: 'sos', label: 'SOS ও অভিযোগ', shortDesc: '৯৯৯ + পরিবার SOS ডিসপ্যাচ, যাত্রী অভিযোগ ট্রায়াজ ও রেটিং আপিল' },
  { id: 'registration', label: 'নিবন্ধন ও QR', shortDesc: 'সিটি বুথ NID অনবোর্ডিং এবং টেম্পার-প্রুফ QR ইস্যু ও ক্লোন রিভোক' },
  { id: 'challan', label: 'ই-চালান ও ভাড়া', shortDesc: 'সরকারি ভাড়া চার্ট, অটো ই-চালান, পেমেন্ট রিকনসিলিয়েশন ও গ্যারেজ জবাবদিহিতা' },
  { id: 'sms_audit', label: 'অডিট ও ব্রডকাস্ট', shortDesc: 'বাংলা ভয়েস প্রম্পট প্যাক ব্রডকাস্ট ও অপরিবর্তনীয় টাইমস্ট্যাম্পড অডিট লগ' },
];

export const RBAC_ROLES = [
  {
    id: 'super_admin',
    name: 'সুপার অ্যাডমিন (DTCA / কেন্দ্রীয় কর্তৃপক্ষ)',
    shortBadge: 'সুপার অ্যাডমিন (DTCA)',
    officer: 'তাসমিন সানজিদা',
    scopeLabel: 'সমগ্র ঢাকা নেটওয়ার্ক • কেন্দ্রীয় গভর্নেন্স ও অডিট পর্যবেক্ষণ (Read-Only)',
    shift: 'সুপার অ্যাডমিন • ২৪/৭ কমান্ড',
    corpFilter: 'ALL',
    zoneFilter: null,
    isGovernanceReadOnly: true,
    badgeTone: 'bg-emerald-50 text-emerald-900 border-emerald-300/80',
    dotColor: '#059669',
    permissions: {
      viewMap: true,
      manageZones: false,
      appointOfficers: false,
      manageGoldPass: false,
      respondSos: false,
      triageComplaints: false,
      reviewAppeals: false,
      claimAlerts: false,
      sendWarningSms: false,
      boothVerifyRegistration: false,
      finalApproveRegistration: false,
      issueRevokeQr: false,
      issueSpotChallan: false,
      editFares: false,
      reconcilePayments: false,
      manageGarages: false,
      broadcastVoicePack: false,
      viewFullAudit: true,
    },
  },
  {
    id: 'dncc_admin',
    name: 'DNCC অ্যাডমিন - উত্তর সিটি',
    shortBadge: 'DNCC অ্যাডমিন - উত্তর সিটি',
    officer: 'ফারহানা ইয়াসমিন (DNCC নির্বাহী)',
    scopeLabel: 'DNCC জোনসমূহ (মোহাম্মদপুর–আদাবর, মিরপুর ১০–১১)',
    shift: 'সকাল ৮টা–৪টা • DNCC আঞ্চলিক কন্ট্রোল',
    corpFilter: 'DNCC',
    zoneFilter: null,
    badgeTone: 'bg-amber-50 text-amber-950 border-amber-300/80',
    dotColor: '#F59E0B',
    permissions: {
      viewMap: true,
      manageZones: true,
      appointOfficers: true,
      manageGoldPass: true,
      respondSos: true,
      triageComplaints: true,
      reviewAppeals: true,
      claimAlerts: true,
      sendWarningSms: true,
      boothVerifyRegistration: true,
      finalApproveRegistration: true,
      issueRevokeQr: true,
      issueSpotChallan: true,
      editFares: false,
      reconcilePayments: true,
      manageGarages: true,
      broadcastVoicePack: true,
      viewFullAudit: false,
    },
  },
  {
    id: 'dscc_admin',
    name: 'DSCC অ্যাডমিন - দক্ষিণ সিটি',
    shortBadge: 'DSCC অ্যাডমিন - দক্ষিণ সিটি',
    officer: 'মাহমুদুল হাসান (DSCC নির্বাহী)',
    scopeLabel: 'DSCC জোনসমূহ (ধানমন্ডি–কলাবাগান)',
    shift: 'সকাল ৮টা–৪টা • DSCC আঞ্চলিক কন্ট্রোল',
    corpFilter: 'DSCC',
    zoneFilter: null,
    badgeTone: 'bg-amber-50 text-amber-950 border-amber-300/80',
    dotColor: '#059669',
    permissions: {
      viewMap: true,
      manageZones: true,
      appointOfficers: true,
      manageGoldPass: true,
      respondSos: true,
      triageComplaints: true,
      reviewAppeals: true,
      claimAlerts: true,
      sendWarningSms: true,
      boothVerifyRegistration: true,
      finalApproveRegistration: true,
      issueRevokeQr: true,
      issueSpotChallan: true,
      editFares: false,
      reconcilePayments: true,
      manageGarages: true,
      broadcastVoicePack: true,
      viewFullAudit: false,
    },
  },
  {
    id: 'booth_operator',
    name: 'বুথ অপারেটর',
    shortBadge: 'বুথ অপারেটর',
    officer: 'নুসরাত জাহান (বুথ-০২ ডেস্ক)',
    scopeLabel: 'শুধুমাত্র সিটি বুথ নিবন্ধন অনবোর্ডিং কিউ',
    shift: 'সকাল ৮টা–৪টা • কাউন্টার ডেস্ক সচল',
    corpFilter: 'ALL',
    zoneFilter: null,
    badgeTone: 'bg-[#FAF5EB] text-[#0F172A] border-[#E5C98B]',
    dotColor: '#0F172A',
    permissions: {
      viewMap: false,
      manageZones: false,
      appointOfficers: false,
      manageGoldPass: false,
      respondSos: false,
      triageComplaints: false,
      reviewAppeals: false,
      claimAlerts: false,
      sendWarningSms: false,
      boothVerifyRegistration: true,
      finalApproveRegistration: false,
      issueRevokeQr: false,
      issueSpotChallan: false,
      editFares: false,
      reconcilePayments: false,
      manageGarages: false,
      broadcastVoicePack: false,
      viewFullAudit: false,
    },
  },
];

/** 3 Permanent Color-Coded Dhaka Zone Boundaries */
export const INITIAL_ZONES = [
  {
    id: 'DNCC-ZA',
    code: 'DNCC Zone-A',
    name: 'মোহাম্মদপুর–আদাবর',
    corridor: 'টাউন হল • তাজমহল রোড • রিং রোড • আসাদগেট উত্তর',
    corp: 'DNCC',
    colorHex: '#D97706',
    fillHex: '#F59E0B',
    plateColor: 'হলুদ প্লেট',
    badgeCls: 'bg-amber-50 text-amber-950 border-amber-300',
    capacity: 450,
    activeRickshaws: 368,
    graceMin: 5,
  },
  {
    id: 'DNCC-ZB',
    code: 'DNCC Zone-B',
    name: 'মিরপুর ১০–১১',
    corridor: 'মিরপুর গোলচত্বর • বেগম রোকেয়া সরণি • পল্লবী ফিডার',
    corp: 'DNCC',
    colorHex: '#0D9488',
    fillHex: '#14B8A6',
    plateColor: 'টিল প্লেট',
    badgeCls: 'bg-teal-50 text-teal-950 border-teal-300',
    capacity: 380,
    activeRickshaws: 294,
    graceMin: 5,
  },
  {
    id: 'DSCC-ZA',
    code: 'DSCC Zone-A',
    name: 'ধানমন্ডি–কলাবাগান',
    corridor: 'ধানমন্ডি ২৭ • সাতমসজিদ রোড • কলাবাগান লেক • গ্রিন রোড',
    corp: 'DSCC',
    colorHex: '#059669',
    fillHex: '#10B981',
    plateColor: 'সবুজ প্লেট',
    badgeCls: 'bg-emerald-50 text-emerald-950 border-emerald-300',
    capacity: 420,
    activeRickshaws: 342,
    graceMin: 5,
  },
];

export const SHIFTS = ['সকাল ৮টা–৪টা', 'বিকাল ৪টা–১২টা', 'রাত ১২টা–৮টা'];

export const INITIAL_OFFICERS = [
  {
    id: 'off-1',
    name: 'সার্জেন্ট রাশেদ',
    rank: 'সার্জেন্ট',
    phone: '০১৭১১-৩৪০৯১২',
    callSign: 'DSCC-A1',
    zoneId: 'DSCC-ZA',
    shift: 'সকাল ৮টা–৪টা',
    post: 'ধানমন্ডি ২৭ – আসাদগেট মোড়',
    mapX: 432,
    mapY: 326,
    lat: 23.7552,
    lng: 90.3738,
    onRoad: true,
  },
  {
    id: 'off-2',
    name: 'সার্জেন্ট মোস্তাফিজ',
    rank: 'সার্জেন্ট',
    phone: '০১৭১৫-৭৮২৩১০',
    callSign: 'DNCC-A1',
    zoneId: 'DNCC-ZA',
    shift: 'সকাল ৮টা–৪টা',
    post: 'মোহাম্মদপুর বাসস্ট্যান্ড – টাউন হল',
    mapX: 218,
    mapY: 238,
    lat: 23.7615,
    lng: 90.3598,
    onRoad: true,
  },
  {
    id: 'off-3',
    name: 'এএসআই নাজমুল হুদা',
    rank: 'এএসআই',
    phone: '০১৮১৯-৫৫৪২০৯',
    callSign: 'DNCC-B1',
    zoneId: 'DNCC-ZB',
    shift: 'সকাল ৮টা–৪টা',
    post: 'মিরপুর ১০ গোলচত্বর পশ্চিম',
    mapX: 590,
    mapY: 132,
    lat: 23.8072,
    lng: 90.3672,
    onRoad: true,
  },
  {
    id: 'off-4',
    name: 'সার্জেন্ট মাহবুব আলম',
    rank: 'সার্জেন্ট',
    phone: '০১৭১২-৯৯৮১০৪',
    callSign: 'DSCC-A2',
    zoneId: 'DSCC-ZA',
    shift: 'বিকাল ৪টা–১২টা',
    post: 'সাতমসজিদ রোড – কলাবাগান',
    mapX: 525,
    mapY: 404,
    lat: 23.7452,
    lng: 90.3722,
    onRoad: false,
  },
  {
    id: 'off-5',
    name: 'এএসআই শফিকুল ইসলাম',
    rank: 'এএসআই',
    phone: '০১৯১১-৪৪০২৮৭',
    callSign: 'DNCC-A2',
    zoneId: 'DNCC-ZA',
    shift: 'বিকাল ৪টা–১২টা',
    post: 'আদাবর রিং রোড চেকপোস্ট',
    mapX: 162,
    mapY: 162,
    lat: 23.7712,
    lng: 90.3585,
    onRoad: false,
  },
  {
    id: 'off-6',
    name: 'এএসআই কামরুল হাসান',
    rank: 'এএসআই',
    phone: '০১৭১৬-৬১২৮৯০',
    callSign: 'NIGHT-N1',
    zoneId: 'DNCC-ZB',
    shift: 'রাত ১২টা–৮টা',
    post: 'মিরপুর ১১ – কাজীপাড়া নাইট পেট্রোল',
    mapX: 652,
    mapY: 176,
    lat: 23.8125,
    lng: 90.3688,
    onRoad: false,
  },
];

export const TRAFFIC_HOTSPOTS = [
  {
    id: 'hs-asadgate',
    name: 'আসাদগেট মোড়',
    intensity: 'উচ্চ চাপ • ৪৮ রিকশা/মি.',
    x: 372,
    y: 266,
    r: 56,
    lat: 23.7578,
    lng: 90.3732,
    radiusM: 380,
    zoneId: 'DSCC-ZA',
  },
  {
    id: 'hs-dhan27',
    name: 'ধানমন্ডি ২৭ মোড়',
    intensity: 'মাঝারি চাপ • ৩৬ রিকশা/মি.',
    x: 416,
    y: 356,
    r: 48,
    lat: 23.7542,
    lng: 90.3712,
    radiusM: 340,
    zoneId: 'DSCC-ZA',
  },
  {
    id: 'hs-mohammadpur',
    name: 'মোহাম্মদপুর বাসস্ট্যান্ড',
    intensity: 'উচ্চ চাপ • ৫২ রিকশা/মি.',
    x: 184,
    y: 262,
    r: 54,
    lat: 23.7592,
    lng: 90.3586,
    radiusM: 370,
    zoneId: 'DNCC-ZA',
  },
];

export const INITIAL_MAP_PINS = [
  {
    id: 'pin-r1',
    type: 'rickshaw',
    plate: 'DSCC-12408',
    plateColor: 'সবুজ প্লেট',
    puller: 'মোঃ আব্দুল করিম',
    garage: 'শাপলা রিকশা ডিপো',
    zoneId: 'DSCC-ZA',
    location: 'সাতমসজিদ রোড, ধানমন্ডি ২৭',
    statusText: 'অনুমোদিত জোনে সচল',
    trustScore: 89,
    x: 360,
    y: 382,
    lat: 23.7524,
    lng: 90.3676,
  },
  {
    id: 'pin-r2',
    type: 'rickshaw',
    plate: 'DNCC-21044',
    plateColor: 'হলুদ প্লেট',
    puller: 'মোঃ সাইফুল মিয়া',
    garage: 'বিসমিল্লাহ রিকশা ডিপো',
    zoneId: 'DNCC-ZA',
    location: 'তাজমহল রোড, মোহাম্মদপুর',
    statusText: 'অনুমোদিত জোনে সচল',
    trustScore: 82,
    x: 248,
    y: 204,
    lat: 23.7646,
    lng: 90.3625,
  },
  {
    id: 'pin-r3',
    type: 'rickshaw',
    plate: 'DNCC-30912',
    plateColor: 'টিল প্লেট',
    puller: 'মোঃ জাহাঙ্গীর আলম',
    garage: 'মিরপুর একতা গ্যারেজ',
    zoneId: 'DNCC-ZB',
    location: 'মিরপুর ১০ গোলচত্বর পূর্ব',
    statusText: 'অনুমোদিত জোনে সচল',
    trustScore: 84,
    x: 632,
    y: 104,
    lat: 23.8069,
    lng: 90.3724,
  },
  {
    id: 'pin-t1',
    type: 'trip',
    plate: 'DSCC-19204',
    plateColor: 'সবুজ প্লেট',
    puller: 'মোঃ আলমগীর হোসেন',
    garage: 'শাপলা রিকশা ডিপো',
    zoneId: 'DSCC-ZA',
    location: 'ধানমন্ডি ১৫ → কলাবাগান (ETA ৪ মি.)',
    statusText: 'লাইভ ট্রিপ চলছে (WhatsApp শেয়ার সক্রিয়)',
    trustScore: 91,
    x: 492,
    y: 374,
    lat: 23.7478,
    lng: 90.3772,
  },
  {
    id: 'pin-t2',
    type: 'trip',
    plate: 'DNCC-22410',
    plateColor: 'হলুদ প্লেট',
    puller: 'মোঃ রফিকুল ইসলাম',
    garage: 'মায়ের দোয়া গ্যারেজ',
    zoneId: 'DNCC-ZA',
    location: 'রিং রোড → শ্যামলী স্কয়ার (ETA ৬ মি.)',
    statusText: 'লাইভ ট্রিপ চলছে (সেফ রাইড ট্র্যাকিং)',
    trustScore: 87,
    x: 286,
    y: 152,
    lat: 23.7718,
    lng: 90.3642,
  },
  {
    id: 'pin-t3',
    type: 'trip',
    plate: 'DNCC-33108',
    plateColor: 'টিল প্লেট',
    puller: 'মোঃ দেলোয়ার হোসেন',
    garage: 'মিরপুর একতা গ্যারেজ',
    zoneId: 'DNCC-ZB',
    location: 'মিরপুর ১১ → কাজীপাড়া (ETA ৫ মি.)',
    statusText: 'লাইভ ট্রিপ চলছে (অ্যাপ ট্র্যাকিং)',
    trustScore: 86,
    x: 548,
    y: 168,
    lat: 23.8018,
    lng: 90.3712,
  },
];

export const INITIAL_GOLD_PULLERS = [
  {
    id: 'gp-1',
    puller: 'মোঃ আব্দুল মালেক',
    initials: 'আমা',
    plate: 'DNCC-10882',
    plateColor: 'হলুদ প্লেট',
    zoneId: 'DNCC-ZA',
    garage: 'মায়ের দোয়া গ্যারেজ',
    trustScore: 94,
    violations30d: 0,
    unpaidFines: 0,
    trips30d: 214,
    status: 'approved',
    mapX: 322,
    mapY: 238,
    lat: 23.7618,
    lng: 90.3710,
    location: 'আসাদগেট – কলেজগেট করিডোর',
  },
  {
    id: 'gp-2',
    puller: 'মোঃ সোহেল রানা',
    initials: 'সোরা',
    plate: 'DSCC-15490',
    plateColor: 'সবুজ প্লেট',
    zoneId: 'DSCC-ZA',
    garage: 'শাপলা রিকশা ডিপো',
    trustScore: 91,
    violations30d: 0,
    unpaidFines: 0,
    trips30d: 188,
    status: 'approved',
    mapX: 458,
    mapY: 344,
    lat: 23.7538,
    lng: 90.3762,
    location: 'ধানমন্ডি ২৭ – মিরপুর রোড সংযোগ',
  },
  {
    id: 'gp-3',
    puller: 'মোঃ মিজানুর রহমান',
    initials: 'মিরা',
    plate: 'DNCC-31804',
    plateColor: 'টিল প্লেট',
    zoneId: 'DNCC-ZB',
    garage: 'মিরপুর একতা গ্যারেজ',
    trustScore: 88,
    violations30d: 0,
    unpaidFines: 0,
    trips30d: 165,
    status: 'eligible',
    mapX: 572,
    mapY: 112,
    lat: 23.7975,
    lng: 90.3738,
    location: 'মিরপুর ১০ – আগারগাঁও সংযোগ',
  },
  {
    id: 'gp-4',
    puller: 'মোঃ নুরুল আমিন',
    initials: 'নুআ',
    plate: 'DSCC-17830',
    plateColor: 'সবুজ প্লেট',
    zoneId: 'DSCC-ZA',
    garage: 'কলাবাগান জনতা গ্যারেজ',
    trustScore: 86,
    violations30d: 0,
    unpaidFines: 0,
    trips30d: 152,
    status: 'eligible',
    mapX: 548,
    mapY: 422,
    lat: 23.7458,
    lng: 90.3818,
    location: 'কলাবাগান বাসস্ট্যান্ড – গ্রিন রোড',
  },
];

export const INITIAL_ALERTS = [
  {
    id: 'alt-sos-1',
    kind: 'sos',
    crossCorp: false,
    zoneId: 'DSCC-ZA',
    involvedCorps: ['DSCC'],
    location: 'কলাবাগান লেক রোড • পান্থপথ মুখী',
    coords: '23.7465° N, 90.3788° E',
    tripContext: 'যাত্রী বিপদে • লাইভ পিন সক্রিয়',
    timeAgo: '৪৫ সে. আগে',
    emergencyPhone: '০১৭১১-৩৪০৯১২',
    plate: 'DSCC-16209',
    plateColor: 'সবুজ প্লেট',
    puller: 'মোঃ বাবুল আক্তার',
    initials: 'বাআ',
    garage: 'কলাবাগান জনতা গ্যারেজ',
    familyNotified: 'পরিবারের ৩টি নম্বরে SMS ও লাইভ লিংক প্রেরিত',
    historyTag: '৯৯৯ + পরিবারের ৩ নম্বরে লাইভ পিন প্রেরিত',
    overGraceText: 'জরুরি SOS • ৪৫ সে. আগে',
    x: 534,
    y: 352,
    lat: 23.7485,
    lng: 90.3802,
    slaSecondsLeft: 30,
    slaKept: false,
    slaEscalated: false,
    slaEscalatedAt: null,
    dispatchedBy: null,
    dispatchedAt: null,
    watchingBy: null,
    watchingAt: null,
    callLoggedAt: null,
    claimedBy: null,
    claimedAt: null,
    resolved: false,
    resolvedAt: null,
    smsSent: false,
    challanId: null,
  },
  {
    id: 'alt-sos-2',
    kind: 'sos',
    crossCorp: false,
    zoneId: 'DNCC-ZA',
    involvedCorps: ['DNCC'],
    location: 'আদাবর রিং রোড • শ্যামলী মুখী',
    coords: '23.7704° N, 90.3618° E',
    tripContext: 'যাত্রী বিপদে • লাইভ পিন সক্রিয়',
    timeAgo: '১ মি. আগে',
    emergencyPhone: '০১৭১৫-৭৮২৩১০',
    plate: 'DNCC-15402',
    plateColor: 'হলুদ প্লেট',
    puller: 'মোঃ তাজুল ইসলাম',
    initials: 'তাই',
    garage: 'মায়ের দোয়া গ্যারেজ',
    familyNotified: 'পরিবারের ৩টি নম্বরে SMS ও লাইভ লিংক প্রেরিত',
    historyTag: '৯৯৯ + পরিবারের ৩ নম্বরে লাইভ পিন প্রেরিত',
    overGraceText: 'জরুরি SOS • ১ মি. আগে',
    x: 246,
    y: 168,
    lat: 23.7704,
    lng: 90.3618,
    slaSecondsLeft: 30,
    slaKept: false,
    slaEscalated: false,
    slaEscalatedAt: null,
    dispatchedBy: null,
    dispatchedAt: null,
    watchingBy: null,
    watchingAt: null,
    callLoggedAt: null,
    claimedBy: null,
    claimedAt: null,
    resolved: false,
    resolvedAt: null,
    smsSent: false,
    challanId: null,
  },
  {
    id: 'alt-zb-1',
    kind: 'zone_break',
    crossCorp: true,
    zoneId: 'DSCC-ZA',
    originZoneId: 'DNCC-ZA',
    involvedCorps: ['DNCC', 'DSCC'],
    location: 'আসাদগেট মোড় • ধানমন্ডি ২৭ দক্ষিণমুখী',
    plate: 'DNCC-14820',
    plateColor: 'হলুদ প্লেট',
    puller: 'মোঃ কামাল হোসেন',
    initials: 'কহো',
    garage: 'মায়ের দোয়া গ্যারেজ',
    overstayTag: '+৩ মি. বাইরে',
    historyTag: '৭ দিনে ২য় বার',
    overGraceText: 'গ্রেস টাইম শেষ (+৩ মি. বাইরে)',
    x: 382,
    y: 288,
    lat: 23.7564,
    lng: 90.3734,
    claimedBy: null,
    claimedAt: null,
    smsSent: false,
    challanId: null,
  },
  {
    id: 'alt-zb-2',
    kind: 'zone_break',
    crossCorp: false,
    zoneId: 'DNCC-ZA',
    originZoneId: 'DNCC-ZA',
    involvedCorps: ['DNCC'],
    location: 'মোহাম্মদপুর বাসস্ট্যান্ড • বছিলা ব্রিজমুখী লেন',
    plate: 'DNCC-20815',
    plateColor: 'হলুদ প্লেট',
    puller: 'মোঃ লিটন শেখ',
    initials: 'লিশে',
    garage: 'বিসমিল্লাহ রিকশা ডিপো',
    overstayTag: '+৬ মি. বাইরে',
    historyTag: '৩০ দিনে ৩য় বার',
    overGraceText: 'গ্রেস টাইম শেষ (+৬ মি. বাইরে)',
    x: 164,
    y: 292,
    lat: 23.7586,
    lng: 90.3562,
    claimedBy: null,
    claimedAt: null,
    smsSent: false,
    challanId: null,
  },
  {
    id: 'alt-zb-3',
    kind: 'zone_break',
    crossCorp: false,
    zoneId: 'DNCC-ZB',
    originZoneId: 'DNCC-ZB',
    involvedCorps: ['DNCC'],
    location: 'মিরপুর ১০ গোলচত্বর • প্রধান ভিআইপি রোড লেন',
    plate: 'DNCC-31490',
    plateColor: 'টিল প্লেট',
    puller: 'মোঃ শাহীন মিয়া',
    initials: 'শামি',
    garage: 'মিরপুর একতা গ্যারেজ',
    overstayTag: '+২ মি. বাইরে',
    historyTag: '৭ দিনে ১ম বার',
    overGraceText: 'গ্রেস টাইম শেষ (+২ মি. বাইরে)',
    x: 616,
    y: 154,
    lat: 23.8084,
    lng: 90.3694,
    claimedBy: null,
    claimedAt: null,
    smsSent: false,
    challanId: null,
  },
];

export const SIMULATED_ALERT_POOL = [
  {
    kind: 'zone_break',
    crossCorp: true,
    zoneId: 'DSCC-ZA',
    originZoneId: 'DNCC-ZA',
    involvedCorps: ['DNCC', 'DSCC'],
    location: 'ধানমন্ডি ২৭ পশ্চিম মাথা • মিরপুর রোড ক্রসিং',
    plate: 'DNCC-18340',
    plateColor: 'হলুদ প্লেট',
    puller: 'মোঃ হাবিবুর রহমান',
    initials: 'হারা',
    garage: 'মায়ের দোয়া গ্যারেজ',
    overstayTag: '+১ মি. বাইরে',
    historyTag: '৭ দিনে ২য় বার',
    overGraceText: 'গ্রেস টাইম শেষ (+১ মি. বাইরে)',
    x: 396,
    y: 336,
    lat: 23.7544,
    lng: 90.3662,
  },
  {
    kind: 'zone_break',
    crossCorp: false,
    zoneId: 'DNCC-ZA',
    originZoneId: 'DNCC-ZA',
    involvedCorps: ['DNCC'],
    location: 'আদাবর রিং রোড • শ্যামলী হাইওয়ে সংযোগ মুখী',
    plate: 'DNCC-24901',
    plateColor: 'হলুদ প্লেট',
    puller: 'মোঃ আনোয়ার হোসেন',
    initials: 'আহো',
    garage: 'বিসমিল্লাহ রিকশা ডিপো',
    overstayTag: '+৪ মি. বাইরে',
    historyTag: '১৪ দিনে ২য় বার',
    overGraceText: 'গ্রেস টাইম শেষ (+৪ মি. বাইরে)',
    x: 242,
    y: 144,
    lat: 23.7738,
    lng: 90.3612,
  },
  {
    kind: 'zone_break',
    crossCorp: true,
    zoneId: 'DNCC-ZA',
    originZoneId: 'DSCC-ZA',
    involvedCorps: ['DSCC', 'DNCC'],
    location: 'আসাদগেট আন্ডারপাস • মোহাম্মদপুর টাউন হল মুখী',
    plate: 'DSCC-13992',
    plateColor: 'সবুজ প্লেট',
    puller: 'মোঃ ফারুক আহমেদ',
    initials: 'ফাআ',
    garage: 'শাপলা রিকশা ডিপো',
    overstayTag: '+২ মি. বাইরে',
    historyTag: '৩০ দিনে ১ম বার',
    overGraceText: 'গ্রেস টাইম শেষ (+২ মি. বাইরে)',
    x: 338,
    y: 256,
    lat: 23.7595,
    lng: 90.3726,
  },
];

/* ================================================================== */
/*  STEP 3 DATASETS — #1, #2, #4, #5, #6, #7, #8, #9, #10, #12         */
/* ================================================================== */

/** #4 Additional Resolved/Active SOS history items paired with live SOS alerts */
export const INITIAL_SOS_HISTORY = [
  {
    id: 'sos-h1',
    zoneId: 'DNCC-ZA',
    location: 'তাজমহল রোড সি-ব্লক • মোহাম্মদপুর',
    coords: '23.7618° N, 90.3612° E',
    plate: 'DNCC-21890',
    puller: 'মোঃ সিরাজুল ইসলাম',
    garage: 'মায়ের দোয়া গ্যারেজ',
    familyNotified: 'পরিবারের ৩টি নম্বরে SMS ও লোকেশন পিন প্রেরিত',
    nineNineNine: '৯৯৯ মোহাম্মদপুর টহল ইউনিট-১ যুক্ত',
    dispatchedOfficer: 'সার্জেন্ট মোস্তাফিজ',
    status: 'resolved', // active | dispatched | resolved
    reportedAt: '১১:১৮',
    resolvedAt: '১১:২৬ (৮ মি.)',
  },
];

/** #5 Passenger Complaints (OTP / Anonymous) */
export const INITIAL_COMPLAINTS = [
  {
    id: '#CHK-410',
    category: 'অতিরিক্ত ভাড়া',
    anonymous: true,
    reporterPhone: 'গোপন পরিচয় (OTP হ্যাশড)',
    plate: 'DNCC-14820',
    puller: 'মোঃ কামাল হোসেন',
    zoneId: 'DSCC-ZA',
    evidence: 'ধানমন্ডি ২৭ → আসাদগেট সরকারি ভাড়া ৳৩০ স্থলে ৳৬০ দাবি (চালকের ভয়েস নোট সংযুক্ত)।',
    status: 'নতুন', // 'নতুন' | 'তদন্তাধীন' | 'সমাধান'
    time: '১১:৩৫',
  },
  {
    id: '#CHK-418',
    category: 'জোন ভাঙা',
    anonymous: false,
    reporterPhone: '০১৭১২-•••৮৪১ (OTP যাচাইকৃত)',
    plate: 'DNCC-20815',
    puller: 'মোঃ লিটন শেখ',
    zoneId: 'DNCC-ZA',
    evidence: 'নিষিদ্ধ প্রধান সড়কে প্রবেশ করে ইউ-টার্ন নেওয়ায় দীর্ঘ যানজট সৃষ্টি।',
    status: 'তদন্তাধীন',
    time: '১০:৫০',
  },
  {
    id: '#CHK-424',
    category: 'দুর্ব্যবহার',
    anonymous: true,
    reporterPhone: 'গোপন পরিচয় (OTP হ্যাশড)',
    plate: 'DSCC-18402',
    puller: 'মোঃ মনিরুল হক',
    zoneId: 'DSCC-ZA',
    evidence: 'কলাবাগান সিগন্যালে গন্তব্যে যেতে অস্বীকৃতি ও যাত্রীর সাথে অসৌজন্যমূলক আচরণ।',
    status: 'নতুন',
    time: '১০:১৫',
  },
  {
    id: '#CHK-429',
    category: 'অতিরিক্ত ভাড়া',
    anonymous: false,
    reporterPhone: '০১৮১৯-•••২০৫ (OTP যাচাইকৃত)',
    plate: 'DNCC-31490',
    puller: 'মোঃ শাহীন মিয়া',
    zoneId: 'DNCC-ZB',
    evidence: 'বৃষ্টির অজুহাতে মিরপুর ১০ থেকে ১১ যেতে দ্বিগুণ ভাড়া দাবি।',
    status: 'সমাধান',
    time: 'গতকাল',
  },
];

/** #7 Post-Ride Ratings & Puller Appeals */
export const INITIAL_RATING_APPEALS = [
  {
    id: 'APL-RAT-109',
    plate: 'DNCC-14820',
    puller: 'মোঃ কামাল হোসেন',
    zoneId: 'DNCC-ZA',
    currentRating: '৪.৪ ★',
    spikeFlag: 'অস্বাভাবিক স্পাইক: ৪ মিনিটে একই ডিভাইস সাবনেট থেকে ৩টি ১★ রেটিং',
    pullerNote: 'ভয়েস আপিল: “বৃষ্টির কারণে গলি পানিতে ডুবে ছিল, তাই প্রধান সড়ক ঘুরে যেতে হয়েছে।”',
    status: 'pending', // pending | approved | rejected
  },
  {
    id: 'APL-RAT-114',
    plate: 'DSCC-12408',
    puller: 'মোঃ আব্দুল করিম',
    zoneId: 'DSCC-ZA',
    currentRating: '৪.৮ ★',
    spikeFlag: 'যাত্রী ভুলবশত ১★ চাপার পর পুনরায় সংশোধন রিকোয়েস্ট পাঠিয়েছেন',
    pullerNote: 'ভয়েস আপিল: “যাত্রী নিজেই জানিয়েছেন ফোনের টাচে ভুল স্টার পড়েছে।”',
    status: 'pending',
  },
];

/** #1 Registration & NID Assisted Booth Queue */
export const INITIAL_BOOTH_QUEUE = [
  {
    id: 'REG-2026-801',
    puller: 'মোঃ রফিকুল ইসলাম',
    initials: 'রই',
    nid: '১৯৯২২৬৯৪৮১০২৪',
    nidVerified: true,
    photoMatch: '৯৯% লাইভ ছবি মিল',
    booth: 'মোহাম্মদপুর সিটি বুথ-০২',
    zoneId: 'DNCC-ZA',
    plateColor: 'হলুদ প্লেট',
    proposedPlate: 'DNCC-14829',
    garage: 'মায়ের দোয়া গ্যারেজ',
    stage: 'pending_booth', // pending_booth | booth_verified | approved | rejected
  },
  {
    id: 'REG-2026-802',
    puller: 'মোঃ জসিম উদ্দিন',
    initials: 'জউ',
    nid: '১৯৮৮২৬১৫৪০৯৩৩',
    nidVerified: true,
    photoMatch: '৯৮% লাইভ ছবি মিল',
    booth: 'ধানমন্ডি সিটি বুথ-০১',
    zoneId: 'DSCC-ZA',
    plateColor: 'সবুজ প্লেট',
    proposedPlate: 'DSCC-20418',
    garage: 'শাপলা রিকশা ডিপো',
    stage: 'booth_verified',
  },
  {
    id: 'REG-2026-803',
    puller: 'মোঃ খোরশেদ আলম',
    initials: 'খোআ',
    nid: '১৯৯৫২৬৩৩১০৮৭১',
    nidVerified: true,
    photoMatch: '৯৭% লাইভ ছবি মিল',
    booth: 'মিরপুর ১০ সিটি বুথ-০৩',
    zoneId: 'DNCC-ZB',
    plateColor: 'টিল প্লেট',
    proposedPlate: 'DNCC-34019',
    garage: 'মিরপুর একতা গ্যারেজ',
    stage: 'booth_verified',
  },
];

/** #2 Tamper-Proof QR Plates, Clone Detection & 3+ Unpaid Challan Auto-Suspension */
export const INITIAL_QR_REGISTRY = [
  {
    id: 'qr-5',
    plate: 'DNCC-20815',
    plateColor: 'হলুদ প্লেট',
    zoneId: 'DNCC-ZA',
    puller: 'মোঃ লিটন শেখ',
    garage: 'বিসমিল্লাহ রিকশা ডিপো',
    status: 'সক্রিয়',
    unpaidChallans: 3,
    scans30d: 164,
    note: 'নিয়মিত জোন রুট যাচাইকৃত (মোহাম্মদপুর–আদাবর)',
  },
  {
    id: 'qr-6',
    plate: 'DSCC-18402',
    plateColor: 'সবুজ প্লেট',
    zoneId: 'DSCC-ZA',
    puller: 'মোঃ মনিরুল হক',
    garage: 'কলাবাগান জনতা গ্যারেজ',
    status: 'সক্রিয়',
    unpaidChallans: 3,
    scans30d: 142,
    note: 'নিয়মিত জোন রুট যাচাইকৃত (ধানমন্ডি–কলাবাগান)',
  },
  {
    id: 'qr-1',
    plate: 'DSCC-12408',
    plateColor: 'সবুজ প্লেট',
    zoneId: 'DSCC-ZA',
    puller: 'মোঃ আব্দুল করিম',
    garage: 'শাপলা রিকশা ডিপো',
    status: 'সক্রিয়', // 'সক্রিয়' | 'ক্লোন-ফ্ল্যাগড' | 'রিভোকড'
    unpaidChallans: 0,
    scans30d: 318,
    note: 'স্বাভাবিক স্ক্যান প্যাটার্ন (ধানমন্ডি ২৭–কলাবাগান)',
  },
  {
    id: 'qr-2',
    plate: 'DNCC-11904',
    plateColor: 'হলুদ প্লেট',
    zoneId: 'DNCC-ZA',
    puller: 'মোঃ হারুন মিয়া',
    garage: 'বিসমিল্লাহ রিকশা ডিপো',
    status: 'ক্লোন-ফ্ল্যাগড',
    unpaidChallans: 2,
    scans30d: 482,
    note: 'সতর্কতা: ২ মিনিটের ব্যবধানে মোহাম্মদপুর ও মিরপুরে একসাথে স্ক্যান!',
  },
  {
    id: 'qr-3',
    plate: 'DNCC-14820',
    plateColor: 'হলুদ প্লেট',
    zoneId: 'DNCC-ZA',
    puller: 'মোঃ কামাল হোসেন',
    garage: 'মায়ের দোয়া গ্যারেজ',
    status: 'সক্রিয়',
    unpaidChallans: 1,
    scans30d: 274,
    note: 'পেছনের রিফ্লেক্টিভ মেটাল QR প্লেট যাচাইকৃত',
  },
  {
    id: 'qr-4',
    plate: 'DNCC-30912',
    plateColor: 'টিল প্লেট',
    zoneId: 'DNCC-ZB',
    puller: 'মোঃ জাহাঙ্গীর আলম',
    garage: 'মিরপুর একতা গ্যারেজ',
    status: 'সক্রিয়',
    unpaidChallans: 0,
    scans30d: 196,
    note: 'স্বাভাবিক স্ক্যান প্যাটার্ন (মিরপুর ১০–১১)',
  },
];

/** DTCA Central Admin & Operator Staff Directory (Managed exclusively by super_admin) */
export const INITIAL_STAFF_ACCOUNTS = [
  {
    id: 'stf-1',
    code: 'ADM-DNCC-01',
    name: 'ফারহানা ইয়াসমিন',
    roleLabel: 'DNCC অ্যাডমিন',
    area: 'DNCC উত্তর সিটি (মোহাম্মদপুর–আদাবর, মিরপুর ১০–১১)',
    status: 'active',
  },
  {
    id: 'stf-2',
    code: 'ADM-DSCC-01',
    name: 'মাহমুদুল হাসান',
    roleLabel: 'DSCC অ্যাডমিন',
    area: 'DSCC দক্ষিণ সিটি (ধানমন্ডি–কলাবাগান)',
    status: 'active',
  },
  {
    id: 'stf-3',
    code: 'OPR-BOOTH-02',
    name: 'নুসরাত জাহান',
    roleLabel: 'বুথ অপারেটর',
    area: 'মোহাম্মদপুর সিটি বুথ-০২ কাউন্টার',
    status: 'active',
  },
  {
    id: 'stf-4',
    code: 'OPR-BOOTH-03',
    name: 'তানভীর আহমেদ',
    roleLabel: 'বুথ অপারেটর',
    area: 'ধানমন্ডি সিটি বুথ-০১ কাউন্টার',
    status: 'suspended',
  },
];

/** #6 & #8 DTCA Global Fare & Penalty Policy Rules */
export const INITIAL_FARE_RULES = {
  baseFare: 20,
  perKmRate: 10,
  zoneViolationFine: 200,
  waitingPerMin: 2,
  maxRainSurchargePct: 10,
  lastUpdatedBy: 'তাসমিন সানজিদা (সুপার অ্যাডমিন • DTCA)',
  lastUpdatedAt: 'আজ সকাল ০৯:০০',
};

/** #8 e-Challan & Repeat-Offender Auto-Fine + Trust Score (0–100) */
export const INITIAL_CHALLANS = [
  {
    id: 'ECH-2026-9042',
    plate: 'DNCC-14820',
    puller: 'মোঃ কামাল হোসেন',
    garage: 'মায়ের দোয়া গ্যারেজ',
    zoneId: 'DNCC-ZA',
    trustScore: 72,
    offenseCount: 2,
    ruleLabel: '২য়+ বার: অটো জরিমানা',
    reason: 'অতিরিক্ত ভাড়া ও গ্রেস-পরবর্তী বর্ডার ক্রসিং',
    amount: 200,
    paid: false,
    method: null,
    time: '১১:৩৮',
  },
  {
    id: 'ECH-2026-9038',
    plate: 'DNCC-20815',
    puller: 'মোঃ লিটন শেখ',
    garage: 'বিসমিল্লাহ রিকশা ডিপো',
    zoneId: 'DNCC-ZA',
    trustScore: 44,
    offenseCount: 4,
    ruleLabel: '৩য়+ বার: অটো জরিমানা (৩টি বকেয়া)',
    reason: 'নিষিদ্ধ ভিআইপি লেন ও বারবার জোন লঙ্ঘন',
    amount: 400,
    paid: false,
    method: null,
    time: '১০:৪৫',
  },
  {
    id: 'ECH-2026-9033',
    plate: 'DSCC-18402',
    puller: 'মোঃ মনিরুল হক',
    garage: 'কলাবাগান জনতা গ্যারেজ',
    zoneId: 'DSCC-ZA',
    trustScore: 48,
    offenseCount: 3,
    ruleLabel: '৩য়+ বার: অটো জরিমানা (৩টি বকেয়া)',
    reason: 'কলাবাগান সিগন্যাল ও মিরপুর রোড করিডোর লঙ্ঘন',
    amount: 200,
    paid: false,
    method: null,
    time: '১০:২০',
  },
  {
    id: 'ECH-2026-9029',
    plate: 'DSCC-12408',
    puller: 'মোঃ আব্দুল করিম',
    garage: 'শাপলা রিকশা ডিপো',
    zoneId: 'DSCC-ZA',
    trustScore: 89,
    offenseCount: 1,
    ruleLabel: '১ম বার: শুধু সতর্ক SMS',
    reason: 'ইউ-টার্নে সামান্য দেরি (প্রথমবার মানবিক ছাড়)',
    amount: 0,
    paid: true,
    method: 'সতর্ক SMS (৳০)',
    time: '০৯:৫০',
  },
  {
    id: 'ECH-2026-9017',
    plate: 'DNCC-30912',
    puller: 'মোঃ জাহাঙ্গীর আলম',
    garage: 'মিরপুর একতা গ্যারেজ',
    zoneId: 'DNCC-ZB',
    trustScore: 86,
    offenseCount: 2,
    ruleLabel: '২য়+ বার: অটো জরিমানা',
    reason: 'মিরপুর ১০ প্রধান সড়ক লেন অতিক্রম',
    amount: 200,
    paid: true,
    method: 'বিকাশ',
    time: 'গতকাল',
  },
];

/** #9 Mobile Payments (bKash/Nagad/Bangla QR) + Cash Reconciliation */
export const PAYMENT_CHANNELS = [
  { name: 'বিকাশ', sharePct: 54, amountToday: 28400, tone: 'bg-pink-600' },
  { name: 'নগদ', sharePct: 22, amountToday: 11600, tone: 'bg-amber-500' },
  { name: 'বাংলা কিউআর', sharePct: 10, amountToday: 5200, tone: 'bg-emerald-600' },
  { name: 'নগদ ক্যাশ (বুথ)', sharePct: 14, amountToday: 7400, tone: 'bg-slate-700' },
];

export const INITIAL_PAYMENT_RECEIPTS = [
  {
    id: 'RCP-884120',
    plate: 'DNCC-30912',
    purpose: 'ই-চালান পরিশোধ',
    channel: 'বিকাশ',
    amount: 200,
    time: '১১:১২',
  },
  {
    id: 'RCP-884098',
    plate: 'DSCC-15490',
    purpose: 'বার্ষিক পারমিট নবায়ন',
    channel: 'নগদ ক্যাশ (বুথ)',
    amount: 500,
    time: '১০:৩৪',
  },
  {
    id: 'RCP-884055',
    plate: 'DNCC-10882',
    purpose: 'দৈনিক গ্যারেজ জমা রসিদ',
    channel: 'বাংলা কিউআর',
    amount: 500,
    time: '০৯:২০',
  },
];

/** #10 Fixed Daily Jama Agreement & Garage Accountability */
export const INITIAL_GARAGES = [
  {
    id: 'gar-1',
    name: 'মায়ের দোয়া গ্যারেজ',
    owner: 'হাজী মোঃ নুরুল ইসলাম',
    zoneId: 'DNCC-ZA',
    rickshawCount: 42,
    fixedJama: 500,
    rating: 4.7,
    trustScore: 88,
    repeatViolations30d: 1,
    permitSuspended: false,
  },
  {
    id: 'gar-2',
    name: 'শাপলা রিকশা ডিপো',
    owner: 'মোঃ মোশাররফ হোসেন',
    zoneId: 'DSCC-ZA',
    rickshawCount: 38,
    fixedJama: 500,
    rating: 4.8,
    trustScore: 91,
    repeatViolations30d: 0,
    permitSuspended: false,
  },
  {
    id: 'gar-3',
    name: 'বিসমিল্লাহ রিকশা ডিপো',
    owner: 'মোঃ আকবর আলী',
    zoneId: 'DNCC-ZA',
    rickshawCount: 31,
    fixedJama: 500,
    rating: 3.2,
    trustScore: 46,
    repeatViolations30d: 7,
    permitSuspended: true, // Auto-flagged for repeated offenders
  },
  {
    id: 'gar-4',
    name: 'মিরপুর একতা গ্যারেজ',
    owner: 'মোঃ ফজলুল করিম',
    zoneId: 'DNCC-ZB',
    rickshawCount: 35,
    fixedJama: 500,
    rating: 4.5,
    trustScore: 82,
    repeatViolations30d: 2,
    permitSuspended: false,
  },
];

export const INITIAL_AUDIT_LOGS = [
  {
    id: 'aud-init-1',
    time: '১২:০১',
    actor: 'তাসমিন সানজিদা (সুপার অ্যাডমিন • DTCA)',
    actorRole: 'super_admin',
    category: 'সিস্টেম আর্কিটেকচার',
    detail: 'DTCA কেন্দ্রীয় কমান্ড সেন্টার (DNCC + DSCC), ১২-ফিচার RBAC এবং ৫-মিনিট GPS গ্রেস নীতিমালা সক্রিয় করা হয়েছে।',
  },
  {
    id: 'aud-init-2',
    time: '১১:৫৪',
    actor: 'মাহমুদুল হাসান (DSCC অ্যাডমিন - দক্ষিণ সিটি)',
    actorRole: 'dscc_admin',
    category: 'জোন মনিটর',
    detail: 'ধানমন্ডি ২৭ বর্ডার করিডোরে ক্রস-কর্পোরেশন জোন স্ক্যান ও প্লেট তালিকা যাচাইকৃত।',
  },
  {
    id: 'aud-init-3',
    time: '১১:৪২',
    actor: 'ফারহানা ইয়াসমিন (DNCC অ্যাডমিন - উত্তর সিটি)',
    actorRole: 'dncc_admin',
    category: 'গোল্ড পাস',
    detail: 'চালক মোঃ আব্দুল মালেক (DNCC-10882)-এর মাল্টি-জোন গোল্ড পাস নবায়ন অনুমোদিত।',
  },
  {
    id: 'aud-init-4',
    time: '১১:২৮',
    actor: 'নুসরাত জাহান (বুথ অপারেটর)',
    actorRole: 'booth_operator',
    category: 'বুথ NID যাচাই',
    detail: 'মোহাম্মদপুর সিটি বুথ-০২ ডেস্কে সকাল শিফটের চালক নিবন্ধন ডকুমেন্ট ও লাইভ ছবি যাচাই সম্পন্ন।',
  },
];

export const ADMIN_ROLE_STORAGE_KEY = 'chaka_admin_role';

export function getRoleById(roleId) {
  return RBAC_ROLES.find((r) => r.id === roleId) || RBAC_ROLES[0];
}

export const ADMIN_PROFILES = {
  super_admin: {
    name: 'তাসমিন সানজিদা',
    displayRole: 'সুপার অ্যাডমিন (DTCA)',
    officialId: 'DTCA-SA-01',
    email: 'tasmin.sanjida@dtca.gov.bd',
    corporation: 'DTCA কেন্দ্রীয় কর্তৃপক্ষ (DNCC + DSCC)',
    initials: 'TS',
    avatarUrl: '/avatars/super-admin.jpg',
    avatarBg: 'bg-[#009E5C] text-white',
    accessLevel: 'কেন্দ্রীয় গভর্নেন্স (Read-Only + অডিট ও নীতি)',
  },
  dncc_admin: {
    name: 'ফারহানা ইয়াসমিন',
    displayRole: 'DNCC অ্যাডমিন - উত্তর সিটি',
    officialId: 'EMP-DNCC-042',
    email: 'admin@dncc.gov.bd',
    corporation: 'ঢাকা উত্তর সিটি কর্পোরেশন (DNCC)',
    initials: 'ফা',
    avatarUrl: '/avatars/dncc-admin.jpg',
    avatarBg: 'bg-[#D97706] text-white',
    accessLevel: 'আঞ্চলিক পূর্ণ অপারেশনাল নিয়ন্ত্রণ (DNCC)',
  },
  dscc_admin: {
    name: 'মাহমুদুল হাসান',
    displayRole: 'DSCC অ্যাডমিন - দক্ষিণ সিটি',
    officialId: 'EMP-DSCC-019',
    email: 'admin@dscc.gov.bd',
    corporation: 'ঢাকা দক্ষিণ সিটি কর্পোরেশন (DSCC)',
    initials: 'মা',
    avatarUrl: '/avatars/dscc-admin.jpg',
    avatarBg: 'bg-[#059669] text-white',
    accessLevel: 'আঞ্চলিক পূর্ণ অপারেশনাল নিয়ন্ত্রণ (DSCC)',
  },
  booth_operator: {
    name: 'নুসরাত জাহান',
    displayRole: 'বুথ অপারেটর',
    officialId: 'BOOTH-02',
    email: 'booth02@chaka.gov.bd',
    corporation: 'মোহাম্মদপুর সিটি সহায়তা বুথ-০২',
    initials: 'নু',
    avatarUrl: '/avatars/booth-operator.jpg',
    avatarBg: 'bg-[#0F2137] text-[#F59E0B]',
    accessLevel: 'সীমিত অনবোর্ডিং ডেস্ক (শুধুমাত্র নিবন্ধন ও QR)',
  },
};

export function getAdminProfile(role) {
  const base = ADMIN_PROFILES[role?.id] || {
    name: role?.officer || 'অ্যাডমিন কর্মকর্তা',
    displayRole: role?.shortBadge || 'অ্যাডমিন',
    officialId: 'CHAKA-ADM-01',
    email: 'admin@chaka.gov.bd',
    corporation: role?.scopeLabel || 'ঢাকা সিটি কর্পোরেশন',
    initials: 'চা',
    avatarBg: 'bg-[#009E5C] text-white',
    accessLevel: 'প্রশাসনিক অ্যাক্সেস',
  };

  try {
    const raw = localStorage.getItem('chaka_admin_session');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.role === role?.id && typeof parsed?.identifier === 'string') {
        const idVal = parsed.identifier.trim();
        if (idVal.includes('@')) {
          return { ...base, email: idVal };
        }
        if (idVal) {
          return { ...base, officialId: idVal };
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return base;
}

export function loadStoredAdminRoleId() {
  try {
    const saved = localStorage.getItem(ADMIN_ROLE_STORAGE_KEY);
    if (saved && RBAC_ROLES.some((r) => r.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'super_admin';
}

export function saveStoredAdminRoleId(roleId) {
  try {
    if (RBAC_ROLES.some((r) => r.id === roleId)) {
      localStorage.setItem(ADMIN_ROLE_STORAGE_KEY, roleId);
    }
  } catch {
    // Ignore storage errors
  }
}

export function isZoneInRoleScope(zone, role) {
  if (!zone) return false;
  if (role.zoneFilter && role.zoneFilter.length > 0) {
    return role.zoneFilter.includes(zone.id);
  }
  if (role.corpFilter && role.corpFilter !== 'ALL') {
    return zone.corp === role.corpFilter;
  }
  return true;
}

export function getScopedZones(role, zones = INITIAL_ZONES) {
  return zones.filter((z) => isZoneInRoleScope(z, role));
}

export function getScopedAlerts(role, alerts, zones = INITIAL_ZONES) {
  return alerts.filter((alt) => {
    if (role.id === 'super_admin') return true;
    if (role.id === 'booth_operator') return false;
    if (role.zoneFilter && role.zoneFilter.length > 0) {
      return (
        role.zoneFilter.includes(alt.zoneId) ||
        (alt.originZoneId && role.zoneFilter.includes(alt.originZoneId))
      );
    }
    if (role.corpFilter && role.corpFilter !== 'ALL') {
      if (alt.crossCorp && alt.involvedCorps?.includes(role.corpFilter)) return true;
      const z = zones.find((item) => item.id === alt.zoneId);
      return z?.corp === role.corpFilter;
    }
    return true;
  });
}

export function getScopedSummary(
  role,
  zones = INITIAL_ZONES,
  alerts = INITIAL_ALERTS,
  complaints = INITIAL_COMPLAINTS,
  boothQueue = INITIAL_BOOTH_QUEUE,
  challans = INITIAL_CHALLANS
) {
  const scopedZ = getScopedZones(role, zones);
  const zoneIds = new Set(scopedZ.map((z) => z.id));
  const scopedA = getScopedAlerts(role, alerts, zones);

  const sosUnread = scopedA.filter(
    (a) => a.kind === 'sos' && !a.resolved && !a.claimedBy && !a.dispatchedBy
  ).length;
  const activeBreaches = scopedA.filter((a) => a.kind === 'zone_break').length;
  const complaintsOpen = complaints.filter(
    (c) => zoneIds.has(c.zoneId) && c.status !== 'সমাধান'
  ).length;
  const pendingReg = boothQueue.filter(
    (b) => zoneIds.has(b.zoneId) && b.stage !== 'approved' && b.stage !== 'rejected'
  ).length;
  const challansToday = challans.filter((ch) => zoneIds.has(ch.zoneId)).length;

  const activeRickshaws = scopedZ.reduce((sum, z) => sum + z.activeRickshaws, 0);

  return {
    zonesCount: scopedZ.length,
    activeRickshaws,
    sosUnread,
    activeBreaches,
    complaintsOpen,
    pendingReg,
    challansToday,
  };
}

export function isTabRestrictedForRole(tabId, role) {
  if (role.id === 'super_admin') return false;
  const p = role.permissions;
  switch (tabId) {
    case 'map':
      return !p.viewMap;
    case 'zones':
      return !p.manageZones && !p.appointOfficers && !p.manageGoldPass;
    case 'sos':
      return !p.respondSos && !p.triageComplaints;
    case 'registration':
      return !p.boothVerifyRegistration && !p.finalApproveRegistration && !p.issueRevokeQr;
    case 'challan':
      return !p.issueSpotChallan && !p.editFares && !p.reconcilePayments;
    case 'sms_audit':
      return !p.viewFullAudit && !p.broadcastVoicePack;
    default:
      return false;
  }
}
