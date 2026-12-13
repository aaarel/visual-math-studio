import React from 'react';
import { motion } from 'framer-motion';
import { Star, Play, Compass, Sparkles, CheckCircle2 } from 'lucide-react';
import AirplaneMascot from './AirplaneMascot.jsx';
import { sound } from '../engine/sound.js';

export const FLIGHT_ZONES = [
  {
    id: 'subitize',
    title: 'פסגת המבט המהיר',
    subtitle: 'מסגרת 5, מסגרת 10, תאומים ומבט כפול עד 18',
    emoji: '👀',
    gradient: 'from-sky-500 via-blue-500 to-indigo-600',
    border: 'border-sky-300',
    badgeBg: 'bg-sky-100 text-sky-900',
    stages: [
      { num: 1, label: 'מסגרת ה-5 המהירה' },
      { num: 2, label: 'מסגרת ה-10 (5 ועוד...)' },
      { num: 3, label: 'תאומים: קוביות ואצבעות' },
      { num: 4, label: 'מבט כפול עד 18!' },
    ],
  },
  {
    id: 'tenframe',
    title: 'מסלול ה-10 המושלג',
    subtitle: 'בניית 10, חסר ל-10 ומגדלי 11–20',
    emoji: '🔟',
    gradient: 'from-cyan-500 via-teal-500 to-emerald-600',
    border: 'border-teal-300',
    badgeBg: 'bg-teal-100 text-teal-900',
    stages: [
      { num: 1, label: 'טען את המטוס (+5!)' },
      { num: 2, label: 'כמה חסר ל-10?' },
      { num: 3, label: 'מגדלי 11–19' },
      { num: 4, label: 'בנה מגדל 11–20!' },
    ],
  },
  {
    id: 'bonds',
    title: 'גשר חברי המספר',
    subtitle: 'הזזת ארגזים, חברי 5 ו-10 וכנפיים תאומות',
    emoji: '🌉',
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    border: 'border-amber-300',
    badgeBg: 'bg-amber-100 text-amber-900',
    stages: [
      { num: 1, label: 'חברי ה-5 (הזז 1!)' },
      { num: 2, label: 'חברי ה-10 בכנפיים' },
      { num: 3, label: 'השלם קשר מספרים' },
      { num: 4, label: 'כנפיים תאומות (כפולים!)' },
    ],
  },
  {
    id: 'balance',
    title: 'מאזני השלג והחיבור',
    subtitle: 'חיבור וחיסור, שוויון וקפיצות דרך 10',
    emoji: '⚖️',
    gradient: 'from-violet-500 via-purple-500 to-fuchsia-600',
    border: 'border-purple-300',
    badgeBg: 'bg-purple-100 text-purple-900',
    stages: [
      { num: 1, label: 'חיבור וחיסור עד 10' },
      { num: 2, label: 'אזן את המטוס (=)' },
      { num: 3, label: 'קפיצה מעל 10 (+)' },
      { num: 4, label: 'נחיתה דרך 10 (−)' },
    ],
  },
  {
    id: 'radar',
    title: 'מכ"ם צורות ודפוסים',
    subtitle: 'צורות מסתובבות, השוואות, דפוסים וקפיצות',
    emoji: '🧭',
    gradient: 'from-rose-500 via-pink-500 to-orange-500',
    border: 'border-rose-300',
    badgeBg: 'bg-rose-100 text-rose-900',
    stages: [
      { num: 1, label: 'צורות מסתובבות' },
      { num: 2, label: 'איזה מטוס יותר?' },
      { num: 3, label: 'דפוסים על המסלול' },
      { num: 4, label: 'פינות וספירה בקפיצות' },
    ],
  },
  {
    id: 'sky_adventure',
    title: 'הרפתקת קפטן השמיים',
    subtitle: 'נחש הטיסה, ציד שלישיות, סיפורים וטורבו!',
    emoji: '🏆',
    gradient: 'from-emerald-500 via-teal-600 to-sky-700',
    border: 'border-emerald-300',
    badgeBg: 'bg-emerald-100 text-emerald-900',
    stages: [
      { num: 1, label: 'נחש הטיסה (±1 / ±2)' },
      { num: 2, label: 'ציד השלישיות (קאקומה!)' },
      { num: 3, label: 'טייס הסיפורים' },
      { num: 4, label: 'טיסת טורבו (10 אתגרים!)' },
    ],
  },
];

/** Compute the exact next stage across ALL zones so finishing any level ALWAYS moves forward cleanly */
export function getNextFlightTarget(zoneId, stageNum) {
  const zIdx = FLIGHT_ZONES.findIndex((z) => z.id === zoneId);
  if (zIdx < 0) return null;
  const zone = FLIGHT_ZONES[zIdx];
  const nextInZone = zone.stages.find((s) => s.num === stageNum + 1);
  if (nextInZone) {
    return { zone, stage: nextInZone, isNewZone: false };
  }
  const nextZone = FLIGHT_ZONES[zIdx + 1];
  if (nextZone) {
    return { zone: nextZone, stage: nextZone.stages[0], isNewZone: true };
  }
  return null;
}

export default function FlightMap({ progress, onSelectStage }) {
  // Pass 1: First UNPLAYED stage (stars === 0) so Leo ALWAYS moves forward even if he earned 1 or 2 stars!
  // Pass 2: Once every stage has >= 1 star, suggest polishing any stage with < 3 stars.
  // Pass 3: 100% mastered -> Captain's Endless Turbo Mix!
  const recommended = (() => {
    for (const z of FLIGHT_ZONES) {
      for (const s of z.stages) {
        if ((progress.stageStars[`${z.id}:${s.num}`] || 0) === 0) {
          return { zone: z, stage: s, mode: 'next' };
        }
      }
    }
    for (const z of FLIGHT_ZONES) {
      for (const s of z.stages) {
        if ((progress.stageStars[`${z.id}:${s.num}`] || 0) < 3) {
          return { zone: z, stage: s, mode: 'polish' };
        }
      }
    }
    const lastZone = FLIGHT_ZONES[FLIGHT_ZONES.length - 1];
    return { zone: lastZone, stage: lastZone.stages[lastZone.stages.length - 1], mode: 'turbo' };
  })();

  const completedStagesCount = FLIGHT_ZONES.reduce(
    (sum, z) => sum + z.stages.filter((s) => (progress.stageStars[`${z.id}:${s.num}`] || 0) > 0).length,
    0
  );
  const totalStagesCount = FLIGHT_ZONES.reduce((sum, z) => sum + z.stages.length, 0);

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-6 pb-16 pt-3">
      {/* Hero Banner with Leo's Live Airplane */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="frost-panel rounded-3xl p-5 sm:p-6 mb-6 flex flex-col md:flex-row items-center justify-between gap-5"
      >
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="shrink-0 bg-gradient-to-b from-sky-200 to-white rounded-3xl p-3 border-2 border-sky-200 shadow-inner">
            <AirplaneMascot
              planeId={progress.plane}
              equipped={progress.equipped}
              mood="happy"
              size={126}
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 bg-sky-100 text-sky-900 text-xs font-extrabold px-3 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              טייס פסגות השלג · {completedStagesCount}/{totalStagesCount} שלבים הושלמו!
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              בוא נמריא מעל הרי השלג, {progress.playerName}! ✈️🏔️
            </h1>
            <p className="text-slate-600 font-bold mt-1.5 text-sm sm:text-base max-w-xl">
              6 תחנות טיסה ו-24 שלבים מרתקים! אסוף כוכבים, שדרג את המטוס והמסוק בהאנגר והפוך לאגדת השמיים!
            </p>
          </div>
        </div>

        {/* Giant One-Tap Recommended Flight Button */}
        <button
          onClick={() => {
            sound.playWhoosh();
            onSelectStage(recommended.zone.id, recommended.stage.num);
          }}
          className="btn-3d shrink-0 bg-gradient-to-l from-red-500 via-rose-500 to-amber-500 text-white px-6 py-4 rounded-3xl border-b-[5px] border-rose-800 shadow-lg flex items-center gap-3 cursor-pointer w-full md:w-auto justify-center"
        >
          <div className="bg-white/25 p-2.5 rounded-2xl">
            <Play className="w-6 h-6 fill-white" />
          </div>
          <div className="text-right">
            <div className="text-xs font-bold opacity-95 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" />{' '}
              {recommended.mode === 'polish'
                ? 'שפר ל-3 כוכבים!'
                : recommended.mode === 'turbo'
                  ? 'טיסת טורבו אינסופית!'
                  : 'השלב הבא שמחכה לך!'}
            </div>
            <div className="text-lg font-black leading-tight">
              {recommended.zone.title}: {recommended.stage.label}
            </div>
          </div>
        </button>
      </motion.section>

      {/* 6 Snowy Alpine Flight Zones Grid (24 Stages!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {FLIGHT_ZONES.map((zone, idx) => {
          const maxZoneStars = zone.stages.length * 3;
          const zoneStars = zone.stages.reduce(
            (sum, s) => sum + (progress.stageStars[`${zone.id}:${s.num}`] || 0),
            0
          );

          return (
            <motion.div
              key={zone.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, type: 'spring', stiffness: 180, damping: 20 }}
              className={`frost-panel rounded-3xl overflow-hidden border-2 ${zone.border} flex flex-col justify-between`}
            >
              <div className={`bg-gradient-to-l ${zone.gradient} p-4 sm:p-5 text-white min-h-[120px]`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-4xl mb-1 drop-shadow animate-float-plane inline-block">
                      {zone.emoji}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black drop-shadow-sm">{zone.title}</h2>
                    <p className="text-white/95 text-xs sm:text-sm font-semibold mt-0.5">{zone.subtitle}</p>
                  </div>
                  <div className="bg-black/20 backdrop-blur-sm px-2.5 py-1 rounded-2xl flex items-center gap-1 text-sm font-extrabold shrink-0">
                    <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                    <span dir="ltr">{zoneStars}/{maxZoneStars}</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 space-y-2 bg-white/85 flex-1 flex flex-col justify-center">
                {zone.stages.map((s) => {
                  const stars = progress.stageStars[`${zone.id}:${s.num}`] || 0;
                  const isNextRecommended =
                    recommended.zone.id === zone.id && recommended.stage.num === s.num;
                  return (
                    <button
                      key={s.num}
                      onClick={() => {
                        sound.playClick();
                        onSelectStage(zone.id, s.num);
                      }}
                      className={`btn-3d w-full border-2 border-b-4 rounded-2xl px-3 py-2.5 flex items-center justify-between cursor-pointer text-right ${
                        isNextRecommended
                          ? 'bg-sky-50 border-sky-400 ring-2 ring-sky-200'
                          : 'bg-white hover:bg-sky-50 border-slate-200 hover:border-sky-400'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`text-xs font-black px-2 py-0.5 rounded-xl shrink-0 whitespace-nowrap ${zone.badgeBg}`}>
                          שלב {s.num}
                        </span>
                        <span className="font-black text-slate-900 text-sm truncate">
                          {s.label}
                        </span>
                        {stars > 0 && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0" dir="ltr">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`w-4 h-4 ${
                              n <= stars
                                ? 'fill-amber-400 text-amber-500 drop-shadow-sm'
                                : 'text-slate-200 fill-slate-100'
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </main>
  );
}
