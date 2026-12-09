import React from 'react';
import { motion } from 'framer-motion';
import { Star, Play, Compass, Sparkles } from 'lucide-react';
import AirplaneMascot from './AirplaneMascot.jsx';
import { sound } from '../engine/sound.js';

export const FLIGHT_ZONES = [
  {
    id: 'subitize',
    title: 'פסגת המבט המהיר',
    subtitle: 'מסגרת 5, מסגרת 10 ותאומים בשמיים',
    emoji: '👀',
    gradient: 'from-sky-500 via-blue-500 to-indigo-600',
    border: 'border-sky-300',
    badgeBg: 'bg-sky-100 text-sky-900',
    stages: [
      { num: 1, label: 'מסגרת ה-5 המהירה' },
      { num: 2, label: 'מסגרת ה-10 (5 ועוד...)' },
      { num: 3, label: 'תאומים: קוביות ואצבעות' },
    ],
  },
  {
    id: 'tenframe',
    title: 'מסלול ה-10 המושלג',
    subtitle: 'בניית 10, חסר ל-10 ומספרי 11–19',
    emoji: '🔟',
    gradient: 'from-cyan-500 via-teal-500 to-emerald-600',
    border: 'border-teal-300',
    badgeBg: 'bg-teal-100 text-teal-900',
    stages: [
      { num: 1, label: 'טען את המטוס (+5!)' },
      { num: 2, label: 'כמה חסר ל-10?' },
      { num: 3, label: 'מגדלי 11–19' },
    ],
  },
  {
    id: 'bonds',
    title: 'גשר חברי המספר',
    subtitle: 'הזזת ארגזים ופירוק חכם ל-5 ול-10',
    emoji: '🌉',
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    border: 'border-amber-300',
    badgeBg: 'bg-amber-100 text-amber-900',
    stages: [
      { num: 1, label: 'חברי ה-5 (הזז 1!)' },
      { num: 2, label: 'חברי ה-10 בכנפיים' },
      { num: 3, label: 'השלם קשר מספרים' },
    ],
  },
  {
    id: 'balance',
    title: 'מאזני השלג והחיבור',
    subtitle: 'חיבור וחיסור, שוויון וקפיצה מעל 10',
    emoji: '⚖️',
    gradient: 'from-violet-500 via-purple-500 to-fuchsia-600',
    border: 'border-purple-300',
    badgeBg: 'bg-purple-100 text-purple-900',
    stages: [
      { num: 1, label: 'חיבור וחיסור עד 10' },
      { num: 2, label: 'אזן את המטוס (=)' },
      { num: 3, label: 'קפיצה מעל 10' },
    ],
  },
  {
    id: 'radar',
    title: 'מכ"ם צורות ודפוסים',
    subtitle: 'צורות מסתובבות, השוואות ודפוסים',
    emoji: '🧭',
    gradient: 'from-rose-500 via-pink-500 to-orange-500',
    border: 'border-rose-300',
    badgeBg: 'bg-rose-100 text-rose-900',
    stages: [
      { num: 1, label: 'צורות מסתובבות' },
      { num: 2, label: 'איזה מטוס יותר?' },
      { num: 3, label: 'דפוסים על המסלול' },
    ],
  },
];

export default function FlightMap({ progress, onSelectStage }) {
  const recommended = (() => {
    for (const z of FLIGHT_ZONES) {
      for (const s of z.stages) {
        if ((progress.stageStars[`${z.id}:${s.num}`] || 0) < 3) {
          return { zone: z, stage: s };
        }
      }
    }
    return { zone: FLIGHT_ZONES[0], stage: FLIGHT_ZONES[0].stages[0] };
  })();

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-6 pb-16 pt-3">
      {/* Hero Banner with Leo's Live Airplane */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="frost-panel rounded-3xl p-5 sm:p-6 mb-7 flex flex-col md:flex-row items-center justify-between gap-5"
      >
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="shrink-0 bg-gradient-to-b from-sky-200 to-white rounded-3xl p-3 border-2 border-sky-200 shadow-inner">
            <AirplaneMascot
              planeId={progress.plane}
              equipped={progress.equipped}
              mood="happy"
              size={132}
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 bg-sky-100 text-sky-900 text-xs font-extrabold px-3 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              טייס פסגות השלג · גן חובה והכנה לכיתה א׳
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              בוא נמריא מעל הרי השלג, {progress.playerName}! ✈️🏔️
            </h1>
            <p className="text-slate-600 font-bold mt-1.5 text-sm sm:text-base max-w-xl">
              בחר תחנת טיסה כדי לאסוף כוכבים, לשדרג את המטוס שלך בהאנגר ולהפוך לקפטן המספרים!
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
              <Compass className="w-3.5 h-3.5" /> הטיסה המומלצת עכשיו!
            </div>
            <div className="text-lg font-black leading-tight">
              {recommended.zone.title}: {recommended.stage.label}
            </div>
          </div>
        </button>
      </motion.section>

      {/* 5 Snowy Alpine Flight Zones Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {FLIGHT_ZONES.map((zone, idx) => {
          const zoneStars = zone.stages.reduce(
            (sum, s) => sum + (progress.stageStars[`${zone.id}:${s.num}`] || 0),
            0
          );

          return (
            <motion.div
              key={zone.id}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, type: 'spring', stiffness: 180, damping: 20 }}
              whileHover={{ y: -4 }}
              className={`frost-panel rounded-3xl overflow-hidden border-2 ${zone.border} flex flex-col justify-between`}
            >
              <div className={`bg-gradient-to-l ${zone.gradient} p-5 text-white min-h-[128px]`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-4xl mb-1.5 drop-shadow animate-float-plane inline-block">
                      {zone.emoji}
                    </div>
                    <h2 className="text-2xl font-black drop-shadow-sm">{zone.title}</h2>
                    <p className="text-white/95 text-sm font-semibold mt-0.5">{zone.subtitle}</p>
                  </div>
                  <div className="bg-black/20 backdrop-blur-sm px-2.5 py-1 rounded-2xl flex items-center gap-1 text-sm font-extrabold shrink-0">
                    <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                    <span dir="ltr">{zoneStars}/9</span>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-2.5 bg-white/85 flex-1 flex flex-col justify-center">
                {zone.stages.map((s) => {
                  const stars = progress.stageStars[`${zone.id}:${s.num}`] || 0;
                  return (
                    <button
                      key={s.num}
                      onClick={() => {
                        sound.playClick();
                        onSelectStage(zone.id, s.num);
                      }}
                      className="btn-3d w-full bg-white hover:bg-sky-50 border-2 border-slate-200 border-b-4 hover:border-sky-400 rounded-2xl px-3.5 py-3 flex items-center justify-between cursor-pointer text-right"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`text-xs font-black px-2.5 py-1 rounded-xl shrink-0 whitespace-nowrap ${zone.badgeBg}`}>
                          שלב {s.num}
                        </span>
                        <span className="font-black text-slate-900 text-sm sm:text-base truncate">
                          {s.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5" dir="ltr">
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
