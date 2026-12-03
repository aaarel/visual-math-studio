// Persistent Offline Save System (localStorage) for Romi's Number Kingdom

const STORAGE_KEY = 'romi_math_kingdom_v1';

export const RANKS = [
  { minXp: 0, title: 'חוקרת מתחילה', icon: '🌱', color: '#10b981' },
  { minXp: 120, title: 'מגלה מספרים', icon: '🧭', color: '#0ea5e9' },
  { minXp: 300, title: 'קוסמת חישובים', icon: '✨', color: '#8b5cf6' },
  { minXp: 550, title: 'אבירת ההנדסה', icon: '📐', color: '#f59e0b' },
  { minXp: 900, title: 'שליטת הקשרים', icon: '💎', color: '#ec4899' },
  { minXp: 1400, title: 'אלופת הממלכה', icon: '👑', color: '#eab308' },
];

export const BUDDIES = [
  { id: 'owl', name: 'לונה הינשופה', desc: 'חכמה, סקרנית ואוהבת לפרק מספרים', color: '#8b5cf6' },
  { id: 'fox', name: 'פוקסי השועלה', desc: 'מהירה, חדה ומומחית בזוויות ומשולשים', color: '#f97316' },
  { id: 'unicorn', name: 'ניצוץ החד-קרן', desc: 'קסומה, שמחה ומעודדת בכל אתגר', color: '#ec4899' },
];

export const SHOP_ITEMS = [
  { id: 'hat_wizard', slot: 'hat', name: 'כובע קוסמת כוכבים', price: 25, emoji: '🧙‍♀️', desc: 'כובע סגול מנצנץ למלווה שלך' },
  { id: 'hat_crown', slot: 'hat', name: 'כתר מלכותי מזהב', price: 60, emoji: '👑', desc: 'כתר לאלופת ממלכת המספרים!' },
  { id: 'hat_bow', slot: 'hat', name: 'סרט ורוד מנצנץ', price: 20, emoji: '🎀', desc: 'סרט חמוד ומאיר עיניים' },
  { id: 'hat_astro', slot: 'hat', name: 'קסדת אסטרונאוטית', price: 50, emoji: '👩‍🚀', desc: 'למסע מתמטי אל הכוכבים' },
  { id: 'glasses_star', slot: 'glasses', name: 'משקפי כוכבים', price: 30, emoji: '🕶️', desc: 'עוזרים לראות תבניות ופירוקים!' },
  { id: 'glasses_round', slot: 'glasses', name: 'משקפי חוקרת חכמה', price: 20, emoji: '🤓', desc: 'משקפיים עגולים למדענית הנדסה' },
  { id: 'glasses_heart', slot: 'glasses', name: 'משקפי לבבות', price: 35, emoji: '💖', desc: 'סטייל זוהר במיוחד' },
  { id: 'prop_wand', slot: 'prop', name: 'שרביט קסם מוזהב', price: 40, emoji: '🪄', desc: 'מפרק כל תרגיל בקליק אחד!' },
  { id: 'prop_protractor', slot: 'prop', name: 'משולש קסם הנדסי', price: 35, emoji: '📐', desc: 'כלי ההנדסה המלכותי' },
  { id: 'prop_wings', slot: 'wings', name: 'כנפי פיה זוהרות', price: 70, emoji: '🧚‍♀️', desc: 'כנפיים צבעוניות שמרחפות על המפה' },
  { id: 'prop_cape', slot: 'wings', name: 'גלימת גיבורת-על', price: 55, emoji: '🦸‍♀️', desc: 'גלימה אדומה לאלופת האתגרים' },
  { id: 'prop_scarf', slot: 'neck', name: 'צעיף קשת בענן', price: 30, emoji: '🌈', desc: 'צעיף צבעוני וחמים' },
];

export const BADGES = [
  { id: 'first_win', title: 'צעד ראשון בממלכה', desc: 'סיימת את השלב הראשון שלך!', icon: '🌟' },
  { id: 'streak_5', title: 'להבת רצף 5!', desc: 'ענית 5 תשובות נכונות ברצף!', icon: '🔥' },
  { id: 'funny_master', title: 'מאסטרית מספרים מצחיקים', desc: 'פתרת בהצלחה תרגילי העברת עשרת', icon: '🎩' },
  { id: 'mult_hero', title: 'גיבורת יער הכפל', desc: 'סיימת שלב באסטרטגיות כפל', icon: '🌲' },
  { id: 'div_wizard', title: 'קוסמת פירוק החילוק', desc: 'פיצחת חילוק באמצעות קשרי מספרים', icon: '⚡' },
  { id: 'bar_detective', title: 'בלשית מודל הפסים', desc: 'פתרת בעיות מילוליות בלי ליפול במלכודת!', icon: '🕵️‍♀️' },
  { id: 'angle_pro', title: 'אלופת הזוויות', desc: 'זיהית ובנית זוויות ישרות, חדות וקהות', icon: '📐' },
  { id: 'triangle_pro', title: 'אדריכלית המשולשים', desc: 'בנית ומיון משולשים לפי צלעות וזוויות', icon: '🔺' },
  { id: 'arena_champ', title: 'מלכת השלישיות', desc: 'ניצחת את זירת השלישיות החכמות', icon: '🏆' },
  { id: 'shopper', title: 'סטייליסטית הממלכה', desc: 'רכשת אביזר ראשון למלווה שלך', icon: '🛍️' },
  { id: 'stars_15', title: 'אוספת הכוכבים', desc: 'צברת 15 כוכבים בממלכה!', icon: '💫' },
  { id: 'all_worlds', title: 'חוקרת כל האיים', desc: 'שיחקת בכל 6 האיים של הממלכה!', icon: '🗺️' },
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createInitialState() {
  return {
    playerName: 'רומי',
    xp: 0,
    gems: 35, // Starter gems so Romi can explore the shop early!
    bestStreak: 0,
    totalSolved: 0,
    buddy: 'owl',
    ownedItems: [],
    equipped: { hat: null, glasses: null, prop: null, wings: null, neck: null },
    // stageStars: { "addsub:1": 3, "geo:1": 2, ... }
    stageStars: {},
    worldsPlayed: [],
    badges: [],
    muted: false,
    dailyDate: todayKey(),
    dailyStats: {
      solvedToday: 0,
      geoSolvedToday: 0,
      wordsSolvedToday: 0,
      claimedQuests: [],
    },
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    const merged = {
      ...base,
      ...parsed,
      equipped: { ...base.equipped, ...(parsed.equipped || {}) },
      stageStars: { ...(parsed.stageStars || {}) },
      dailyStats:
        parsed.dailyDate === todayKey()
          ? { ...base.dailyStats, ...(parsed.dailyStats || {}) }
          : base.dailyStats,
      dailyDate: todayKey(),
    };
    return merged;
  } catch {
    return createInitialState();
  }
}

export function saveProgress(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted modes
  }
}

export function getRank(xp) {
  let current = RANKS[0];
  let next = RANKS[1] || null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  const pct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, pct };
}

export function getTotalStars(stageStars) {
  return Object.values(stageStars || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
}

export const DAILY_QUESTS = [
  {
    id: 'q_solve_8',
    title: 'פתרי 8 אתגרים היום',
    target: 8,
    rewardGems: 25,
    metric: (ds) => ds.solvedToday || 0,
    icon: '⭐',
  },
  {
    id: 'q_geo_3',
    title: 'פתרי 3 אתגרי הנדסה (זוויות / משולשים)',
    target: 3,
    rewardGems: 20,
    metric: (ds) => ds.geoSolvedToday || 0,
    icon: '📐',
  },
  {
    id: 'q_words_2',
    title: 'פתרי 2 בעיות מילוליות במודל פסים',
    target: 2,
    rewardGems: 20,
    metric: (ds) => ds.wordsSolvedToday || 0,
    icon: '📖',
  },
];
