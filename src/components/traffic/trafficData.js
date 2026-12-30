// =============================================================================
// CHAKA TRAFFIC POLICE ENFORCEMENT — SINGLE SOURCE OF TRUTH DATA & HELPERS
// Synced with 24-Screen Master Pack V2, Passenger V4, Driver V4 & Admin Portal
// =============================================================================

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export const toBn = (val) =>
  String(val ?? '').replace(/[0-9]/g, (d) => BN_DIGITS[d] || d);

export const formatBdtBn = (amount) => {
  const num = Number(amount || 0);
  return toBn(num.toLocaleString('en-IN'));
};

export const TRAFFIC_SESSION_KEY = 'chaka_traffic_officer_session';

export const TRAFFIC_OFFICER = {
  name: 'সার্জেন্ট মোঃ রাকিবুল ইসলাম',
  shortName: 'সার্জেন্ট রাকিবুল',
  initials: 'রা',
  badge: 'BP-8842105921',
  phone: '+৮৮০ ১৭১৩-৯০৪৫১২',
  maskedPhone: '+৮৮০ ১৭১৩-******',
  unit: 'ডিএমপি ট্রাফিক (ধানমন্ডি)',
  zoneCode: 'ZONE-A',
  zoneName: 'সবুজ জোন',
  checkpoint: 'সাতমসজিদ রোড মোড়, ধানমন্ডি',
  shift: 'সকাল ০৮:০০ – বিকাল ০৪:০০',
  avatarUrl: '/avatars/traffic-sergeant.jpg',
  helpline: '১৬২৪৭',
};

export const TRAFFIC_TABS = [
  { id: 'map', label: 'জোন ম্যাপ' },
  { id: 'scan', label: 'QR ও প্লেট যাচাই' },
  { id: 'complaints', label: 'অভিযোগ কিউ' },
  { id: 'challan', label: 'ই-চালান ও নবায়ন' },
  { id: 'sos', label: '৯৯৯ SOS ডিসপ্যাচ' },
];

// Assigned Dhanmondi Satmasjid Road Coordinates (ZONE-A Green, Grace Buffer, ZONE-B Red)
export const TRAFFIC_MAP_GEO = {
  center: [23.7472, 90.3735],
  zoom: 15,
  checkpointCoords: [23.7463, 90.3709],
  zoneACoords: [
    [23.7418, 90.3645],
    [23.7532, 90.3648],
    [23.7532, 90.3746],
    [23.7418, 90.3744],
  ],
  graceCorridorCoords: [
    [23.7418, 90.3744],
    [23.7532, 90.3746],
    [23.7532, 90.3766],
    [23.7418, 90.3764],
  ],
  zoneBCoords: [
    [23.7418, 90.3764],
    [23.7532, 90.3766],
    [23.7532, 90.3848],
    [23.7418, 90.3845],
  ],
  graceBoundaryLine: [
    [23.7418, 90.3755],
    [23.7532, 90.3757],
  ],
  sosCoords: [23.7493, 90.3721],
  sosRouteCoords: [
    [23.7463, 90.3709],
    [23.7474, 90.3713],
    [23.7484, 90.3717],
    [23.7493, 90.3721],
  ],
};

// Rickshaw & Driver Records (Flagged DNCC-14820, Clean DSCC-09341, Breach DNCC-08719, Grace DNCC-11204)
export const RICKSHAW_RECORDS = {
  'DNCC-14820': {
    plate: 'DNCC-14820',
    code: 'K74-39M',
    driverName: 'মোঃ কামাল হোসেন',
    initials: 'কহ',
    nidVerified: true,
    rating: '৪.৪ ★',
    phone: '+৮৮০ ১৭১৫-৮৮২৪০৯',
    zoneCode: 'ZONE-A',
    zoneLabel: 'সবুজ জোন (ZONE-A)',
    zoneValid: true,
    gpsStatus: 'সীমানায় ✓',
    expiryDate: '১৫ জানু ২০২৭',
    expiryDays: 27,
    garageName: 'মায়ের দোয়া রিকশা গ্যারেজ',
    agreementStatus: 'সক্রিয় (স্থির দৈনিক জমা ৫০০৳) ✓',
    pastChallans: '১টি (পরিশোধিত)',
    safeTrips: 118,
    unpaidAmount: 0,
    recordType: 'flagged', // 'flagged' | 'clean' | 'breach' | 'grace'
    complaint: {
      id: '#CHK-410',
      category: 'অতিরিক্ত ভাড়া দাবি: সরকারি ৪৭৳ → নিয়েছেন ৮০৳',
      shortReason: 'অতিরিক্ত ভাড়া (৪৭৳ → ৮০৳)',
      reporterType: 'গোপন পরিচয়',
      proofTrx: 'TRX-CHK-8421',
      routeTime: 'মোহাম্মদপুর → ধানমন্ডি ২৭ (১১:৩২)',
      defaultClauseId: 'overcharge',
    },
    coords: [23.7493, 90.3721],
  },
  'DSCC-09341': {
    plate: 'DSCC-09341',
    code: 'R42-81P',
    driverName: 'রফিকুল ইসলাম',
    initials: 'রই',
    nidVerified: true,
    rating: '৫.০ ★',
    phone: '+৮৮০ ১৭১৮-৫৪৩২১০',
    zoneCode: 'ZONE-A',
    zoneLabel: 'সবুজ জোন (ZONE-A)',
    zoneValid: true,
    gpsStatus: 'সীমানায় ✓',
    expiryDate: '২৪ ডিসেম্বর ২০২৬',
    expiryDays: 5,
    garageName: 'ভাই-ভাই রিকশা গ্যারেজ',
    agreementStatus: 'ভাই-ভাই রিকশা গ্যারেজ ✓',
    pastChallans: '০টি (কোনো বকেয়া নেই)',
    safeTrips: 162,
    unpaidAmount: 0,
    recordType: 'clean',
    complaint: null,
    coords: [23.7445, 90.3688],
  },
  'DNCC-08719': {
    plate: 'DNCC-08719',
    code: 'J19-08B',
    driverName: 'জাহাঙ্গীর আলম',
    initials: 'জা',
    nidVerified: true,
    rating: '৩.৯ ★',
    phone: '+৮৮০ ১৭১৯-৩৩৪৮১২',
    zoneCode: 'ZONE-B',
    zoneLabel: 'লাল জোন (ZONE-B)',
    zoneValid: false,
    gpsStatus: '৭ মি ২৪ সে বাইরে (গ্রেস অতিক্রান্ত)',
    expiryDate: '১৮ ফেব্রু ২০২৭',
    expiryDays: 49,
    garageName: 'বিসমিল্লাহ রিকশা গ্যারেজ',
    agreementStatus: 'সক্রিয় (স্থির দৈনিক জমা ৫০০৳) ✓',
    pastChallans: '১টি (৩০০৳ নগদ পরিশোধিত)',
    safeTrips: 84,
    unpaidAmount: 0,
    recordType: 'breach',
    complaint: {
      id: '#CHK-411',
      category: 'অনুমোদিত জোন অমান্য ও দুর্ব্যবহার',
      shortReason: 'লাল জোন (ZONE-B) পারমিট • ৭ মি ২৪ সে বাইরে',
      reporterType: 'OTP যাচাইকৃত যাত্রী',
      proofTrx: 'GPS-LOG-08719',
      routeTime: 'কলাবাগান → সাতমসজিদ রোড (১১:১৮)',
      defaultClauseId: 'zone_breach',
    },
    coords: [23.7484, 90.3788],
  },
  'DNCC-11204': {
    plate: 'DNCC-11204',
    code: 'S11-20G',
    driverName: 'সোহেল রানা',
    initials: 'সো',
    nidVerified: true,
    rating: '৪.৮ ★',
    phone: '+৮৮০ ১৭১৬-৪৪১০২৯',
    zoneCode: 'ZONE-B',
    zoneLabel: 'গ্রেস মার্জিনে (১ মি ৪০ সে)',
    zoneValid: true,
    gpsStatus: 'বাকি ৩ মি ২০ সে • জরিমানা নয় ✓',
    expiryDate: '১০ মার্চ ২০২৭',
    expiryDays: 70,
    garageName: 'আল্লাহর দান গ্যারেজ',
    agreementStatus: 'সক্রিয় ✓',
    pastChallans: '০টি',
    safeTrips: 140,
    unpaidAmount: 0,
    recordType: 'grace',
    complaint: null,
    coords: [23.7475, 90.3754],
  },
};

export function findRickshawRecord(query) {
  const clean = String(query || '')
    .trim()
    .toUpperCase();
  if (!clean) return null;
  if (RICKSHAW_RECORDS[clean]) return RICKSHAW_RECORDS[clean];
  return (
    Object.values(RICKSHAW_RECORDS).find(
      (r) =>
        r.code.toUpperCase() === clean ||
        r.plate.toUpperCase() === clean ||
        r.plate.replace('-', '').toUpperCase() === clean.replace('-', '') ||
        r.code.replace('-', '').toUpperCase() === clean.replace('-', '')
    ) || null
  );
}

export const VIOLATION_CLAUSES = [
  {
    id: 'overcharge',
    title: 'অতিরিক্ত ভাড়া দাবি',
    fine: 200,
    section: 'ধারা ১৪(ক) • নির্ধারিত ভাড়া লঙ্ঘন',
  },
  {
    id: 'zone_breach',
    title: 'জোন পারমিট লঙ্ঘন',
    fine: 300,
    section: 'ধারা ০৯(খ) • গ্রেস মার্জিন অতিক্রান্ত',
  },
  {
    id: 'expired_license',
    title: 'মেয়াদোত্তীর্ণ লাইসেন্স',
    fine: 250,
    section: 'ধারা ১১(গ) • পারমিট নবায়ন বকেয়া',
  },
  {
    id: 'fake_qr',
    title: 'ভুয়া / অস্পষ্ট QR প্লেট',
    fine: 500,
    section: 'ধারা ০৬(ক) • টেম্পারড নিবন্ধন প্লেট',
  },
];

export const PAYMENT_METHODS = [
  {
    id: 'bkash',
    label: 'বিকাশ (bKash)',
    shortLabel: 'বিকাশ',
    subtitle: 'সরাসরি সিটি কর্পোরেশন অ্যাকাউন্টে জমা',
    img: '/payments/bkash.png',
    accentBorder: 'border-[#E2136E]',
    accentBg: 'bg-[#FDF2F8]',
    badgeBg: 'bg-[#E2136E]',
    fallbackText: 'bKash',
  },
  {
    id: 'nagad',
    label: 'নগদ (Nagad)',
    shortLabel: 'নগদ',
    subtitle: 'নগদ থেকে তাৎক্ষণিক চালান পরিশোধ',
    img: '/payments/nagad.png',
    accentBorder: 'border-[#F97316]',
    accentBg: 'bg-[#FFF7ED]',
    badgeBg: 'bg-[#F97316]',
    fallbackText: 'Nagad',
  },
  {
    id: 'bangla_qr',
    label: 'বাংলা কিউআর (Bangla QR)',
    shortLabel: 'বাংলা QR',
    subtitle: 'যেকোনো MFS অ্যাপে স্ক্যান করে পরিশোধ',
    img: '/payments/bangla-qr.png',
    accentBorder: 'border-[#0F2137]',
    accentBg: 'bg-[#FBF7EE]',
    badgeBg: 'bg-[#0F2137]',
    fallbackText: 'B-QR',
  },
  {
    id: 'cash',
    label: 'নগদ গ্রহণ (অফিশিয়াল SMS রসিদসহ)',
    shortLabel: 'নগদ ক্যাশ',
    subtitle: 'বাটন ফোন চালকের জন্য রসিদ বাধ্যতামূলক',
    img: null,
    accentBorder: 'border-[#009E5C]',
    accentBg: 'bg-[#F2FBF6]',
    badgeBg: 'bg-[#009E5C]',
    fallbackText: '৳',
  },
];

export const INITIAL_COMPLAINTS_QUEUE = [
  {
    id: '#CHK-410',
    plate: 'DNCC-14820',
    code: 'K74-39M',
    driverName: 'মোঃ কামাল হোসেন',
    title: 'অতিরিক্ত ভাড়া দাবি (৪৭৳ → ৮০৳)',
    proof: 'TRX-CHK-8421',
    reporter: 'গোপন পরিচয়',
    anonymous: true,
    timeLabel: 'আজ • ১১:৩২',
    status: 'pending', // 'pending' | 'resolved'
    flagNote: 'নতুন • তদন্তাধীন',
    resolutionNote: null,
  },
  {
    id: '#CHK-411',
    plate: 'DNCC-08719',
    code: 'J19-08B',
    driverName: 'জাহাঙ্গীর আলম',
    title: 'অনুমোদিত জোন অমান্য ও দুর্ব্যবহার',
    proof: 'GPS-LOG-08719',
    reporter: 'OTP যাচাইকৃত',
    anonymous: false,
    timeLabel: 'আজ • ১১:১৮',
    status: 'pending',
    flagNote: 'চেকপোস্টে ফ্ল্যাগ করা হয়েছে',
    resolutionNote: null,
  },
  {
    id: '#CHK-409',
    plate: 'DNCC-08719',
    code: 'J19-08B',
    driverName: 'জাহাঙ্গীর আলম',
    title: 'রুট অমান্য ও সীমানা লঙ্ঘন',
    proof: 'ECH-2026-8914',
    reporter: 'গোপন পরিচয়',
    anonymous: true,
    timeLabel: '১২ ডিসে',
    status: 'resolved',
    flagNote: 'সমাধানকৃত ✓',
    resolutionNote: '১২ ডিসে • রুট অমান্য • সতর্কবার্তা ও ই-চালান সম্পন্ন',
  },
];

// Initial 6 challans totaling exactly 1,550 BDT (300 + 250 + 300 + 200 + 300 + 200 = 1,550)
export const INITIAL_CHALLAN_LOGS = [
  {
    id: 'ECH-2026-9041',
    time: 'সকাল ১০:৪৫',
    plate: 'DNCC-08719',
    driverName: 'জাহাঙ্গীর আলম',
    reason: 'জোন লঙ্ঘন (গ্রেস মার্জিন অতিক্রান্ত)',
    amount: 300,
    method: 'নগদ ক্যাশ',
    isNew: false,
  },
  {
    id: 'ECH-2026-9040',
    time: 'সকাল ০৯:৫০',
    plate: 'DNCC-07412',
    driverName: 'মোঃ শফিকুল ইসলাম',
    reason: 'মেয়াদোত্তীর্ণ জোন পারমিট',
    amount: 250,
    method: 'বিকাশ',
    isNew: false,
  },
  {
    id: 'ECH-2026-9039',
    time: 'সকাল ০৯:২০',
    plate: 'DNCC-15208',
    driverName: 'আব্দুর রহিম',
    reason: 'জোন পারমিট লঙ্ঘন',
    amount: 300,
    method: 'নগদ',
    isNew: false,
  },
  {
    id: 'ECH-2026-9038',
    time: 'সকাল ০৮:৫৫',
    plate: 'DSCC-11804',
    driverName: 'মোঃ হারুন মিয়া',
    reason: 'অতিরিক্ত ভাড়া দাবি',
    amount: 200,
    method: 'বিকাশ',
    isNew: false,
  },
  {
    id: 'ECH-2026-9037',
    time: 'সকাল ০৮:৩৫',
    plate: 'DNCC-19310',
    driverName: 'মোঃ বিল্লাল হোসেন',
    reason: 'জোন পারমিট লঙ্ঘন',
    amount: 300,
    method: 'বাংলা QR',
    isNew: false,
  },
  {
    id: 'ECH-2026-9036',
    time: 'সকাল ০৮:১৫',
    plate: 'DNCC-10492',
    driverName: 'সাইফুল ইসলাম',
    reason: 'অতিরিক্ত ভাড়া দাবি',
    amount: 200,
    method: 'নগদ ক্যাশ',
    isNew: false,
  },
];

export const INITIAL_RENEWAL_REMINDERS = [
  {
    id: 'ren-1',
    plate: 'DSCC-09341',
    code: 'R42-81P',
    driverName: 'রফিকুল ইসলাম',
    phone: '+৮৮০ ১৭১৮-৫৪৩২১০',
    note: 'পারমিট মেয়াদ আর ৫ দিন বাকি (২৪ ডিসে)',
    daysLeft: 5,
    smsSent: false,
  },
  {
    id: 'ren-2',
    plate: 'DNCC-14820',
    code: 'K74-39M',
    driverName: 'মোঃ কামাল হোসেন',
    phone: '+৮৮০ ১৭১৫-৮৮২৪০৯',
    note: 'নবায়ন মেয়াদ ২৭ দিন বাকি (১৫ জানু ২০২৭)',
    daysLeft: 27,
    smsSent: true,
  },
];

export const INITIAL_SOS_DISPATCH = {
  id: 'SOS-999-204',
  passengerName: 'তানজিলা আক্তার',
  passengerInitials: 'তা',
  passengerPhone: '+৮৮০ ১৭১২-৮৪৯২০৬',
  plate: 'DNCC-14820',
  code: 'K74-39M',
  driverName: 'মোঃ কামাল হোসেন',
  location: 'সাতমসজিদ রোড, ধানমন্ডি',
  distanceLabel: '৩৫০ মিটার',
  etaLabel: '২ মিনিট',
  familyStatus: '৯৯৯ কন্ট্রোল ও আব্বু সংযুক্ত ✓',
  responseTimeLabel: '২ মিনিট ৪০ সেকেন্ড',
};

export function loadTrafficSession() {
  try {
    const raw = localStorage.getItem(TRAFFIC_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.badge) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveTrafficSession(data = {}) {
  const payload = {
    name: TRAFFIC_OFFICER.name,
    badge: data.badge || TRAFFIC_OFFICER.badge,
    phone: data.phone || TRAFFIC_OFFICER.phone,
    zoneCode: TRAFFIC_OFFICER.zoneCode,
    checkpoint: TRAFFIC_OFFICER.checkpoint,
    loginAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(TRAFFIC_SESSION_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
  return payload;
}

export function clearTrafficSession() {
  try {
    localStorage.removeItem(TRAFFIC_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
