import React from 'react';
import { motion } from 'framer-motion';
import { Star, Sparkles, Compass, Play } from 'lucide-react';
import Mascot from './Mascot.jsx';
import { sound } from '../engine/sound.js';

export const WORLDS = [
  {
    id: 'addsub',
    title: 'אי הקסם',
    subtitle: 'חיבור וחיסור חכם + מספרים מצחיקים',
    emoji: '🪄',
    gradient: 'from-amber-400 via-orange-400 to-rose-500',
    border: 'border-orange-300',
    badgeBg: 'bg-orange-100 text-orange-800',
    stages: [
      { num: 1, label: 'השלמה לעשרת' },
      { num: 2, label: 'מספרים מצחיקים' },
      { num: 3, label: 'בוס האי' },
    ],
  },
  {
    id: 'mult',
    title: 'יער הכפל',
    subtitle: 'סודות לוח הכפל ומודל השטח',
    emoji: '🌲',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-600',
    border: 'border-emerald-300',
    badgeBg: 'bg-emerald-100 text-emerald-800',
    stages: [
      { num: 1, label: 'סודות הכפל' },
      { num: 2, label: 'מודל שטח' },
      { num: 3, label: 'בוס היער' },
    ],
  },
  {
    id: 'div',
    title: 'עמק החילוק',
    subtitle: 'לחלקים, להכלה ופירוק בקשרי מספרים',
    emoji: '⚡',
    gradient: 'from-sky-400 via-blue-500 to-indigo-600',
    border: 'border-sky-300',
    badgeBg: 'bg-sky-100 text-sky-800',
    stages: [
      { num: 1, label: 'חילוק בעיניים' },
      { num: 2, label: 'פירוק חכם' },
      { num: 3, label: 'בוס העמק' },
    ],
  },
  {
    id: 'words',
    title: 'מגדל החידות',
    subtitle: 'בעיות מילוליות בעברית + מודל פסים',
    emoji: '🏰',
    gradient: 'from-purple-500 via-violet-500 to-fuchsia-600',
    border: 'border-purple-300',
    badgeBg: 'bg-purple-100 text-purple-800',
    stages: [
      { num: 1, label: 'השוואה ומלכודות' },
      { num: 2, label: 'קבוצות שוות' },
      { num: 3, label: 'דו-שלביות' },
    ],
  },
  {
    id: 'geo',
    title: 'מבצר ההנדסה',
    subtitle: 'זוויות (פינת נייר!) ומשולשים — כיתה ג׳',
    emoji: '📐',
    gradient: 'from-teal-400 via-cyan-500 to-sky-600',
    border: 'border-teal-300',
    badgeBg: 'bg-teal-100 text-teal-800',
    stages: [
      { num: 1, label: 'מעבדת זוויות' },
      { num: 2, label: 'ממלכת המשולשים' },
      { num: 3, label: 'בוס ההנדסה' },
    ],
  },
  {
    id: 'arena',
    title: 'זירת האלופים',
    subtitle: 'שלישיות כפל וחיבור + חבילות שטף',
    emoji: '🏆',
    gradient: 'from-pink-500 via-rose-500 to-amber-500',
    border: 'border-pink-300',
    badgeBg: 'bg-pink-100 text-pink-800',
    stages: [
      { num: 1, label: 'שלישיות חיבור' },
      { num: 2, label: 'שלישיות כפל' },
      { num: 3, label: 'חבילות שטף' },
    ],
  },
];

/** Compute next stage or next island linearly across all worlds */
export function getNextWorldTarget(worldId, stageNum) {
  const wIdx = WORLDS.findIndex((w) => w.id === worldId);
  if (wIdx < 0) return null;
  const world = WORLDS[wIdx];
  const nextInWorld = world.stages.find((s) => s.num === stageNum + 1);
  if (nextInWorld) return { world, stage: nextInWorld, isNewWorld: false };
  const nextWorld = WORLDS[wIdx + 1];
  if (nextWorld) return { world: nextWorld, stage: nextWorld.stages[0], isNewWorld: true };
  return null;
}

export default function WorldMap({ progress, onSelectStage }) {
  // Pass 1: First UNPLAYED stage (stars === 0) so Romi ALWAYS moves forward even if she got 1 or 2 stars!
  // Pass 2: Once every stage has >= 1 star, suggest polishing any < 3 star stage.
  const recommended = (() => {
    for (const w of WORLDS) {
      for (const s of w.stages) {
        if ((progress.stageStars[`${w.id}:${s.num}`] || 0) === 0) {
          return { world: w, stage: s };
        }
      }
    }
    for (const w of WORLDS) {
      for (const s of w.stages) {
        if ((progress.stageStars[`${w.id}:${s.num}`] || 0) < 3) {
          return { world: w, stage: s };
        }
      }
    }
    return { world: WORLDS[5], stage: WORLDS[5].stages[0] };
  })();

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-6 pb-14 pt-3">
      {/* Hero Banner with Animated Mascot Companion */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel rounded-3xl p-5 sm:p-6 mb-7 flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden"
      >
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="shrink-0">
            <Mascot buddy={progress.buddy} equipped={progress.equipped} mood="happy" size={108} />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 bg-indigo-100 text-indigo-800 text-xs font-extrabold px-3 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              מתמטיקה והנדסה שעושים שכל — כיתה ג׳
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-indigo-950 tracking-tight">
              ברוכה הבאה לממלכת המספרים, {progress.playerName}!
            </h1>
            <p className="text-slate-600 font-medium mt-1.5 text-sm sm:text-base max-w-xl">
              בחרי אחד מששת האיים כדי לגלות טריקים חכמים, לאסוף כוכבים ואבני חן ולהלביש את המלווה שלך!
            </p>
          </div>
        </div>

        {/* Instant Recommended Next Adventure Button */}
        <button
          onClick={() => {
            sound.playPop();
            onSelectStage(recommended.world.id, recommended.stage.num);
          }}
          className="btn-3d shrink-0 bg-gradient-to-l from-indigo-600 via-purple-600 to-pink-500 text-white px-6 py-4 rounded-3xl border-b-4 border-indigo-900 shadow-lg flex items-center gap-3 cursor-pointer w-full md:w-auto justify-center"
        >
          <div className="bg-white/20 p-2 rounded-2xl">
            <Play className="w-6 h-6 fill-white" />
          </div>
          <div className="text-right">
            <div className="text-xs font-bold opacity-90 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> ההרפתקה המומלצת עכשיו
            </div>
            <div className="text-lg font-black leading-tight">
              {recommended.world.title}: {recommended.stage.label}
            </div>
          </div>
        </button>
      </motion.section>

      {/* 6 Floating Islands Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {WORLDS.map((world, idx) => {
          const worldStars = world.stages.reduce(
            (sum, s) => sum + (progress.stageStars[`${world.id}:${s.num}`] || 0),
            0
          );

          return (
            <motion.div
              key={world.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, type: 'spring', stiffness: 180, damping: 20 }}
              whileHover={{ y: -4 }}
              className={`glass-panel rounded-3xl overflow-hidden border-2 ${world.border} flex flex-col justify-between`}
            >
              {/* Colorful Island Header */}
              <div className={`bg-gradient-to-l ${world.gradient} p-5 text-white relative overflow-hidden min-h-[124px]`}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-4xl mb-1.5 drop-shadow animate-float-slow inline-block">
                      {world.emoji}
                    </div>
                    <h2 className="text-2xl font-black drop-shadow-sm">{world.title}</h2>
                    <p className="text-white/95 text-sm font-semibold mt-0.5">{world.subtitle}</p>
                  </div>
                  <div className="bg-black/20 backdrop-blur-sm px-2.5 py-1 rounded-2xl flex items-center gap-1 text-sm font-extrabold">
                    <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                    <span dir="ltr">{worldStars}/9</span>
                  </div>
                </div>
              </div>

              {/* 3 Progressive Stage Buttons */}
              <div className="p-4 space-y-2.5 bg-white/80 flex-1 flex flex-col justify-center">
                {world.stages.map((s) => {
                  const stars = progress.stageStars[`${world.id}:${s.num}`] || 0;
                  return (
                    <button
                      key={s.num}
                      onClick={() => {
                        sound.playClick();
                        onSelectStage(world.id, s.num);
                      }}
                      className="btn-3d w-full bg-white hover:bg-indigo-50/70 border-2 border-slate-200 border-b-4 hover:border-indigo-300 rounded-2xl px-3.5 py-2.5 flex items-center justify-between cursor-pointer text-right"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`text-xs font-black px-2.5 py-1 rounded-xl ${world.badgeBg}`}>
                          שלב {s.num}
                        </span>
                        <span className="font-extrabold text-indigo-950 text-sm sm:text-base">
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
