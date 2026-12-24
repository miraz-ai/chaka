// =============================================================================
// CHAKA PASSENGER V4 — SINGLE SOURCE OF TRUTH DATA & STORAGE HELPERS
// Matches:
// - chaka-passenger-complete-master-v4-light.html (30 screens)
// - chaka-complaints-cell-3-states-light.html (#CHK-409 -> DNCC-14820 -> #CHK-410)
// - chaka-lost-item-report-v4-light.html (#LST-207 -> #LST-208)
// =============================================================================

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBn(val) {
  return String(val ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function haptic(ms = 14) {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore vibration errors
  }
}

export function nowBnTime() {
  const d = new Date();
  const h24 = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const period = h24 < 12 ? 'সকাল' : h24 < 16 ? 'দুপুর' : h24 < 19 ? 'বিকাল' : 'রাত';
  const h12 = h24 % 12 || 12;
  return `${period} ${toBn(h12)}:${toBn(m)}`;
}

// V4 Fare Rule: First 1 km = 20 BDT, each additional km = 15 BDT (e.g., 2.8 km = 20 + 1.8*15 = 47 BDT)
export function calcV4OfficialFare(km) {
  const d = Math.max(0.5, Number(km) || 1);
  if (d <= 1) return 20;
  return Math.round(20 + (d - 1) * 15);
}

export const V4_DEFAULT_USER = {
  id: 'PSG-DHK-1094',
  name: 'তানজিলা আক্তার',
  initials: 'তা',
  phone: '+৮৮০ ১৭১২-৮৪৯২০৬',
  nid: '1999261482051',
  nidVerified: true,
  area: 'মোহাম্মদপুর - ধানমন্ডি (ZONE-A)',
  roleLabel: 'নিয়মিত যাত্রী',
  baseTripCount: 14,
};

export const V4_DRIVER = {
  name: 'মোঃ কামাল হোসেন',
  initials: 'কহ',
  nidVerified: true,
  plate: 'DNCC-14820',
  code: 'K74-39M',
  zoneCode: 'ZONE-A',
  zoneLabel: 'সবুজ জোন (ZONE-A)',
  corridor: 'ধানমন্ডি - মোহাম্মদপুর অনুমোদিত করিডোর',
  garage: 'মায়ের দোয়া রিকশা গ্যারেজ, মোহাম্মদপুর',
  garageOwner: 'হাজী মোঃ নুরুল ইসলাম',
  licenceValidTill: 'ডিসেম্বর ২০২৭ (নবায়নকৃত)',
  initialRating: 4.6,
  postComplaintRating: 4.4,
  totalTrips: 84,
  recentReview: {
    author: 'ফারহানা ইয়াসমিন',
    stars: '৫.০ ★',
    text: '“খুব নিরাপদ ও ভদ্রভাবে ধানমন্ডি ২৭ পৌঁছে দিয়েছেন। নির্ধারিত ভাড়াই নিয়েছেন।”',
  },
};

export const V4_PRIMARY_ROUTE = {
  id: 'mohammadpur-dhanmondi27',
  from: 'মোহাম্মদপুর বাস স্ট্যান্ড',
  to: 'ধানমন্ডি ২৭ (রাপা প্লাজা)',
  shortLabel: 'মোহাম্মদপুর → ধানমন্ডি ২৭',
  km: 2.8,
  officialFare: 47,
  demandedFare: 80,
  extraFare: 33,
  zone: 'ZONE-A • সবুজ জোন',
  etaMin: 8,
  remainingMin: 4,
  remainingKm: 1.1,
  startCoords: [23.7572, 90.3616],
  endCoords: [23.7508, 90.3752],
  pathCoords: [
    [23.7572, 90.3616],
    [23.7576, 90.3662],
    [23.7568, 90.3702],
    [23.7544, 90.3718],
    [23.7518, 90.3728],
    [23.7508, 90.3752],
  ],
  corridorSteps: [
    {
      id: 'step-1',
      status: 'done',
      title: 'মোহাম্মদপুর → আসাদ অ্যাভিনিউ',
      sub: '১.৭ কিমি সম্পন্ন • অনুমোদিত ফিডার সড়ক',
    },
    {
      id: 'step-2',
      status: 'current',
      title: 'সাতমসজিদ রোড, ধানমন্ডি',
      sub: 'এখন এখানে • মূল সড়ক এড়িয়ে নিরাপদ লেন',
    },
    {
      id: 'step-3',
      status: 'upcoming',
      title: 'ধানমন্ডি ২৭ (রাপা প্লাজা)',
      sub: 'আর ১.১ কিমি বাকি • আনুমানিক ৪ মিনিট',
    },
  ],
};

export const V4_FEEDER_ROUTES = [
  V4_PRIMARY_ROUTE,
  {
    id: 'dhanmondi32-jigatola',
    from: 'ধানমন্ডি ৩২',
    to: 'জিগাতলা বাস স্ট্যান্ড',
    shortLabel: 'ধানমন্ডি ৩২ → জিগাতলা',
    km: 2.0,
    officialFare: 35,
    demandedFare: 35,
    extraFare: 0,
    zone: 'ZONE-A • সবুজ জোন',
    etaMin: 6,
    remainingMin: 3,
    remainingKm: 0.9,
    startCoords: [23.7516, 90.3778],
    endCoords: [23.7398, 90.3736],
    pathCoords: [
      [23.7516, 90.3778],
      [23.7478, 90.3755],
      [23.7434, 90.3742],
      [23.7398, 90.3736],
    ],
    corridorSteps: V4_PRIMARY_ROUTE.corridorSteps,
  },
  {
    id: 'asadgate-shyamoli',
    from: 'আসাদগেট মোড়',
    to: 'শ্যামলী স্কয়ার',
    shortLabel: 'আসাদগেট → শ্যামলী',
    km: 2.3,
    officialFare: 40,
    demandedFare: 40,
    extraFare: 0,
    zone: 'ZONE-A • সবুজ জোন',
    etaMin: 7,
    remainingMin: 4,
    remainingKm: 1.0,
    startCoords: [23.7601, 90.3728],
    endCoords: [23.7744, 90.3654],
    pathCoords: [
      [23.7601, 90.3728],
      [23.7655, 90.3702],
      [23.7706, 90.3674],
      [23.7744, 90.3654],
    ],
    corridorSteps: V4_PRIMARY_ROUTE.corridorSteps,
  },
];

export const PASSENGER_ORIGIN = {
  label: 'মোহাম্মদপুর বাস স্ট্যান্ড (ZONE-A)',
  coords: [23.7572, 90.3616],
};

export const NEARBY_RICKSHAWS = [
  {
    plate: 'DNCC-14820',
    code: 'K74-39M',
    driver: 'মোঃ কামাল হোসেন',
    initials: 'কহ',
    rating: 4.6,
    trips: 84,
    garage: 'মায়ের দোয়া রিকশা গ্যারেজ',
    zone: 'সবুজ জোন (ZONE-A)',
    etaMin: 2,
    coords: [23.7579, 90.3635],
  },
  {
    plate: 'DNCC-12408',
    code: 'M42-18B',
    driver: 'মোঃ আব্দুল করিম',
    initials: 'আক',
    rating: 4.8,
    trips: 112,
    garage: 'বিসমিল্লাহ রিকশা গ্যারেজ',
    zone: 'সবুজ জোন (ZONE-A)',
    etaMin: 3,
    coords: [23.7551, 90.3688],
  },
  {
    plate: 'DSCC-09412',
    code: 'R19-82D',
    driver: 'মোঃ রফিকুল ইসলাম',
    initials: 'রই',
    rating: 4.7,
    trips: 96,
    garage: 'সাতমসজিদ সিটি গ্যারেজ',
    zone: 'সবুজ জোন (ZONE-A)',
    etaMin: 4,
    coords: [23.7521, 90.3739],
  },
];

export const INITIAL_SOS_CONTACTS = [
  {
    id: 'sos-1',
    name: 'আব্বু',
    initials: 'আ',
    relation: 'প্রাথমিক জরুরি অভিভাবক',
    phone: '+৮৮০ ১৭১১-৪৮২৯১০',
    mode: 'প্রাথমিক • SMS + কল',
    selected: true,
    avatarBg: '#E6F7EE',
    avatarColor: '#00824B',
  },
  {
    id: 'sos-2',
    name: 'আম্মু',
    initials: 'আম',
    relation: 'পরিবার • জরুরি সতর্কতা',
    phone: '+৮৮০ ১৮১৯-৭৩৪০২১',
    mode: 'SMS অ্যালার্ট',
    selected: true,
    avatarBg: '#EFF6FF',
    avatarColor: '#2563EB',
  },
  {
    id: 'sos-3',
    name: 'তানভীর আহমেদ (ভাই)',
    initials: 'তা',
    relation: 'ভাই • লাইভ লোকেশন',
    phone: '+৮৮০ ১৯১২-৬১৫৮৯০',
    mode: 'SMS অ্যালার্ট',
    selected: false,
    avatarBg: '#FEF9EC',
    avatarColor: '#B45309',
  },
];

export const INITIAL_COMPLETED_TRIPS = [
  {
    id: 'trip-14',
    route: 'ফার্মগেট → কলাবাগান',
    dateLabel: 'গতকাল • সন্ধ্যা ৬:৪০',
    driver: 'আব্দুল করিম',
    plate: 'DNCC-09214',
    code: 'B92-14K',
    km: 3.0,
    paidFare: 50,
    officialFare: 50,
    rating: '৫.০ ★',
    overcharged: false,
  },
  {
    id: 'trip-13',
    route: 'ধানমন্ডি ১৫ → নিউমার্কেট',
    dateLabel: '১৯ ডিসে • দুপুর ১:১৫',
    driver: 'রফিকুল ইসলাম',
    plate: 'DSCC-04182',
    code: 'N41-82S',
    km: 2.7,
    paidFare: 45,
    officialFare: 45,
    rating: '৪.৮ ★',
    overcharged: false,
  },
  {
    id: 'trip-12',
    route: 'আসাদগেট → শ্যামলী',
    dateLabel: '১৬ ডিসে • সকাল ১০:০৫',
    driver: 'সোহেল মিয়া',
    plate: 'DNCC-11038',
    code: 'S10-38M',
    km: 2.0,
    paidFare: 35,
    officialFare: 35,
    rating: '৫.০ ★',
    overcharged: false,
  },
];

export const INITIAL_COMPLAINTS = [
  {
    id: '#CHK-409',
    dateLabel: '১২ ডিসে',
    category: 'রুট অমান্য',
    driver: 'জাহাঙ্গীর আলম',
    plate: 'DNCC-08719',
    code: 'J87-19D',
    status: 'resolved',
    statusBadge: 'নিষ্পত্তি ✓ (সতর্কতা জারি)',
    anonymous: false,
    note: 'অনুমোদিত ফিডার লেন ছেড়ে মূল সড়কে উঠেছিলেন; সিটি কর্পোরেশন সতর্কতা জারি করেছে।',
  },
];

export const INITIAL_LOST_ITEMS = [
  {
    id: '#LST-207',
    itemTitle: 'কালো ফোল্ডিং ছাতা',
    category: 'ছাতা / অন্যান্য',
    dateLabel: '১১ ডিসে',
    plate: 'DSCC-04182',
    driver: 'রফিকুল ইসলাম',
    status: 'recovered',
    statusBadge: 'উদ্ধারকৃত ✓',
    pickupNote: 'গ্যারেজ থেকে যাত্রী বুঝে পেয়েছেন।',
  },
];

// =============================================================================
// LOCAL STORAGE PERSISTENCE (`chaka_passenger_user`)
// =============================================================================
const USER_STORAGE_KEY = 'chaka_passenger_user';
const CONTACTS_STORAGE_KEY = 'chaka_passenger_sos_v4';

export function loadPassengerUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.phone) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePassengerUser(userObj) {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userObj));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearPassengerUser() {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSosContacts() {
  try {
    const raw = localStorage.getItem(CONTACTS_STORAGE_KEY);
    if (!raw) return INITIAL_SOS_CONTACTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SOS_CONTACTS;
  } catch {
    return INITIAL_SOS_CONTACTS;
  }
}

export function saveSosContacts(list) {
  try {
    localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}
