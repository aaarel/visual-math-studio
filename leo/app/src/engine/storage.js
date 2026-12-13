// Offline localStorage persistence, Hangar planes & upgrades, Pilot Ranks, Daily Flight Missions & Badges for Leo (5.5)

const STORAGE_KEY = 'leo_snowy_flight_v1';

export const PILOT_RANKS = [
  { minXp: 0, title: 'טייס טירון', icon: '✈️', color: '#0284c7' },
  { minXp: 80, title: 'טייס פסגות השלג', icon: '🏔️', color: '#0ea5e9' },
  { minXp: 200, title: 'קפטן העננים', icon: '☁️', color: '#6366f1' },
  { minXp: 360, title: 'אלוף הטורבו', icon: '⚡', color: '#f59e0b' },
  { minXp: 560, title: 'מפקד הקרחונים', icon: '❄️', color: '#0d9488' },
  { minXp: 820, title: 'טייס העל של האלפים', icon: '🚀', color: '#7c3aed' },
  { minXp: 1150, title: 'אגדת השמיים', icon: '👑', color: '#e11d48' },
];

export const PLANES = [
  {
    id: 'red_biplane',
    name: 'סקיי-אדום',
    desc: 'מטוס הפרופלור האדום הקלאסי להרי השלג!',
    price: 0,
    primary: '#ef4444',
    secondary: '#fef2f2',
    accent: '#fbbf24',
    kind: 'biplane',
  },
  {
    id: 'glacier_jet',
    name: 'סילון הקרח',
    desc: 'מטוס סילון כחול מהיר מעל הפסגות!',
    price: 30,
    primary: '#0284c7',
    secondary: '#e0f2fe',
    accent: '#38bdf8',
    kind: 'jet',
  },
  {
    id: 'rescue_yellow',
    name: 'מטוס החילוץ',
    desc: 'מטוס חילוץ צהוב ואמיץ בהרים המושלגים!',
    price: 45,
    primary: '#f59e0b',
    secondary: '#fef3c7',
    accent: '#0f172a',
    kind: 'rescue',
  },
  {
    id: 'star_rocket',
    name: 'חללית השלג',
    desc: 'מטוס-חללית סגול וזהוב לטיסות גבוהות!',
    price: 65,
    primary: '#7c3aed',
    secondary: '#ede9fe',
    accent: '#facc15',
    kind: 'rocket',
  },
  {
    id: 'alpine_heli',
    name: 'מסוק הפסגות',
    desc: 'מסוק חילוץ ירוק עם פרופלור ענק להרי השלג!',
    price: 85,
    primary: '#059669',
    secondary: '#d1fae5',
    accent: '#fbbf24',
    kind: 'heli',
  },
  {
    id: 'golden_eagle',
    name: 'נשר הזהב',
    desc: 'מטוס על-קולי מזהב לאלופי כל 6 התחנות!',
    price: 120,
    primary: '#d97706',
    secondary: '#fef3c7',
    accent: '#38bdf8',
    kind: 'eagle',
  },
];

export const HANGAR_ITEMS = [
  // Co-pilots sitting in the cockpit!
  { id: 'co_bear', slot: 'copilot', name: 'דובי טייס', desc: 'דובון שלג חמוד עם משקפי טייס', price: 20, icon: '🧸' },
  { id: 'co_penguin', slot: 'copilot', name: 'פינגווין השלג', desc: 'אלוף ההרים הקפואים!', price: 25, icon: '🐧' },
  { id: 'co_pup', slot: 'copilot', name: 'גור טייס', desc: 'כלבלב אמיץ שאוהב לספור!', price: 30, icon: '🐶' },
  { id: 'co_robo', slot: 'copilot', name: 'רובוט ניווט', desc: 'רובוט חכם למסגרת ה-10!', price: 40, icon: '🤖' },
  { id: 'co_fox', slot: 'copilot', name: 'שועל השלג', desc: 'שועל זריז שאוהב חידות מספרים!', price: 50, icon: '🦊' },

  // Sky Trails behind the airplane!
  { id: 'trail_snow', slot: 'trail', name: 'שובל פתיתי שלג', desc: 'משאיר פתיתי שלג נוצצים בשמיים', price: 20, icon: '❄️' },
  { id: 'trail_rainbow', slot: 'trail', name: 'שובל קשת בענן', desc: 'קשת צבעונית מאחורי הכנפיים!', price: 35, icon: '🌈' },
  { id: 'trail_stars', slot: 'trail', name: 'שובל כוכבי זהב', desc: 'כוכבים זוהרים בכל המראה', price: 45, icon: '✨' },
  { id: 'trail_lightning', slot: 'trail', name: 'שובל ברק טורבו', desc: 'ברקים מהירים למהירות על!', price: 55, icon: '⚡' },

  // Flight Gear on the airplane!
  { id: 'gear_skis', slot: 'gear', name: 'מגלשי שלג', desc: 'לנחיתה חלקה על כל פסגה מושלגת', price: 20, icon: '🎿' },
  { id: 'gear_turbo', slot: 'gear', name: 'מאיץ טורבו!', desc: 'להבת טורבו כתומה למהירות על', price: 30, icon: '🔥' },
  { id: 'gear_starwing', slot: 'gear', name: 'כוכב אלוף על הכנף', desc: 'סמל זהב נוצץ לטייס על!', price: 35, icon: '⭐' },
  { id: 'gear_crown', slot: 'gear', name: 'כתר קפטן השמיים', desc: 'כתר מלכותי נוצץ על המטוס!', price: 60, icon: '👑' },
];

export const DAILY_MISSIONS = [
  {
    id: 'm_fly8',
    title: 'פתור 8 תרגילי טיסה היום',
    icon: '✈️',
    target: 8,
    rewardCoins: 20,
    metric: (s) => s.solvedToday || 0,
  },
  {
    id: 'm_tenframe',
    title: 'השלם 5 אתגרי מסגרת 10 / חברי מספר',
    icon: '🔟',
    target: 5,
    rewardCoins: 25,
    metric: (s) => s.framesSolvedToday || 0,
  },
  {
    id: 'm_shapes',
    title: 'זהה 3 צורות, דפוסים או שלישיות היום',
    icon: '🔺',
    target: 3,
    rewardCoins: 20,
    metric: (s) => s.shapesSolvedToday || 0,
  },
];

export const MEDALS = [
  { id: 'first_takeoff', title: 'המראה ראשונה!', desc: 'סיימת את משימת הטיסה הראשונה שלך', icon: '🛫' },
  { id: 'eagle_eyes', title: 'עיני נשר!', desc: 'זיהית כמויות במבט מהיר בלי לספור', icon: '🦅' },
  { id: 'ten_captain', title: 'קפטן מסגרת ה-10', desc: 'השלמת את מסלול ה-10 ומספרי העשרה', icon: '🔟' },
  { id: 'bond_builder', title: 'גשר חברי המספר', desc: 'גילית את חברי ה-5, ה-10 והתאומים!', icon: '🌉' },
  { id: 'balance_ace', title: 'טייס המאזניים', desc: 'איזנת כנפיים וקפצת דרך 10!', icon: '⚖️' },
  { id: 'radar_hero', title: 'גיבור המכ"ם', desc: 'זיהית צורות, דפוסים וספירה בקפיצות!', icon: '🧭' },
  { id: 'sky_captain', title: 'קפטן הרפתקאות השמיים', desc: 'ניצחת את נחש הטיסה, השלישיות והסיפורים!', icon: '🏆' },
  { id: 'streak_4', title: 'רצף טורבו 4!', desc: 'ענית 4 תשובות נכונות ברצף!', icon: '🔥' },
  { id: 'hangar_pro', title: 'מעצב מטוסים', desc: 'קנית שדרוג ראשון בהאנגר!', icon: '🛠️' },
  { id: 'all_zones', title: 'חוקר כל הפסגות', desc: 'טסת בכל 6 תחנות ההרים!', icon: '🏔️' },
  { id: 'stars_12', title: 'אספן כוכבים', desc: 'אספת 12 כוכבי טיסה!', icon: '🌟' },
  { id: 'stars_36', title: 'אלוף האלפים (36 כוכבים!)', desc: 'אספת 36 כוכבי טיסה בשמיים!', icon: '🌠' },
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function getDefaultProgress() {
  return {
    playerName: 'ליאו',
    xp: 0,
    starCoins: 35,
    plane: 'red_biplane',
    ownedPlanes: ['red_biplane'],
    ownedItems: [],
    equipped: { copilot: null, trail: null, gear: null },
    stageStars: {},
    badges: [],
    zonesPlayed: [],
    totalSolved: 0,
    bestStreak: 0,
    muted: false,
    dailyDate: todayKey(),
    dailyStats: {
      solvedToday: 0,
      framesSolvedToday: 0,
      shapesSolvedToday: 0,
      claimedMissions: [],
    },
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw);
    const merged = { ...getDefaultProgress(), ...parsed };
    if (merged.dailyDate !== todayKey()) {
      merged.dailyDate = todayKey();
      merged.dailyStats = {
        solvedToday: 0,
        framesSolvedToday: 0,
        shapesSolvedToday: 0,
        claimedMissions: [],
      };
    }
    return merged;
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(p) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Ignore storage quota errors
  }
}

export function getRank(xp) {
  let current = PILOT_RANKS[0];
  let next = PILOT_RANKS[1];
  for (let i = 0; i < PILOT_RANKS.length; i++) {
    if (xp >= PILOT_RANKS[i].minXp) {
      current = PILOT_RANKS[i];
      next = PILOT_RANKS[i + 1] || null;
    }
  }
  const pct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, pct };
}

export function getTotalStars(stageStars) {
  return Object.values(stageStars || {}).reduce((s, v) => s + v, 0);
}
