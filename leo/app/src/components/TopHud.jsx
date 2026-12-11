import React from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Wrench, Award, Map, Flame, Star, Sparkles, Home, Maximize2 } from 'lucide-react';
import AirplaneMascot from './AirplaneMascot.jsx';
import { getRank, getTotalStars, DAILY_MISSIONS } from '../engine/storage.js';
import { sound } from '../engine/sound.js';

export default function TopHud({
  progress,
  streak,
  inZone,
  showHomeButton = false,
  onGoHome,
  onGoMap,
  onOpenHangar,
  onOpenMedals,
  onToggleMute,
}) {
  const isNativeAndroid = typeof window !== 'undefined' && Boolean(window.FamilyMathAndroid);
  const toggleFullscreen = () => {
    sound.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };
  const { current, next, pct } = getRank(progress.xp);
  const totalStars = getTotalStars(progress.stageStars);
  const claimableCount = DAILY_MISSIONS.filter(
    (m) =>
      m.metric(progress.dailyStats) >= m.target &&
      !(progress.dailyStats.claimedMissions || []).includes(m.id)
  ).length;

  return (
    <header className="sticky top-0 z-30 px-3 sm:px-6 pt-3 pb-2">
      <div className="max-w-6xl mx-auto frost-panel rounded-3xl px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* RTL Start: Back / Family Switch + Pilot Leo Profile */}
        <div className="flex items-center gap-2.5">
          {!inZone && showHomeButton && (
            <button
              onClick={() => {
                sound.playClick();
                onGoHome?.();
              }}
              className="btn-3d flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-sky-900 font-extrabold text-xs sm:text-sm px-3 py-2 rounded-2xl border-b-4 border-slate-300 cursor-pointer"
              title="חזרה לבחירת שחקן (ליאו / רומי)"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">ליאו / רומי</span>
            </button>
          )}
          {inZone && (
            <button
              onClick={() => {
                sound.playClick();
                onGoMap();
              }}
              className="btn-3d flex items-center gap-1.5 bg-sky-600 text-white font-extrabold text-sm px-4 py-2 rounded-2xl border-b-4 border-sky-800 cursor-pointer"
            >
              <Map className="w-4 h-4" />
              <span>למפת הפסגות</span>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-br from-sky-100 to-blue-100 rounded-2xl px-1.5 py-0.5 border border-sky-200 shadow-inner">
              <AirplaneMascot
                planeId={progress.plane}
                equipped={progress.equipped}
                size={64}
                mood={streak >= 3 ? 'happy' : 'idle'}
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-slate-900 text-base leading-tight">
                  הטייס {progress.playerName}
                </span>
                <span
                  style={{ backgroundColor: `${current.color}20`, color: current.color }}
                  className="text-xs font-extrabold px-2.5 py-0.5 rounded-full"
                >
                  {current.icon} {current.title}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-28 sm:w-36 h-2.5 bg-sky-100 rounded-full overflow-hidden border border-sky-200">
                  <motion.div
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                    className="h-full rounded-full bg-gradient-to-l from-amber-400 via-sky-500 to-indigo-600"
                  />
                </div>
                <span className="text-[11px] font-bold text-sky-700" dir="ltr">
                  {progress.xp} XP {next ? `/ ${next.minXp}` : 'MAX'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RTL End: Streak, Coins, Hangar, Medals, Audio */}
        <div className="flex items-center gap-2 flex-wrap">
          {streak >= 2 && (
            <motion.div
              key={streak}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-2xl font-black text-sm shadow-sm border ${
                streak >= 4
                  ? 'bg-gradient-to-l from-orange-500 to-rose-500 text-white border-orange-300 animate-pulse-sky'
                  : 'bg-orange-100 text-orange-800 border-orange-200'
              }`}
            >
              <Flame className="w-4 h-4 fill-current" />
              <span>טורבו {streak}!</span>
            </motion.div>
          )}

          <div className="flex items-center gap-1.5 bg-amber-50 border-2 border-amber-200 text-amber-800 px-3 py-1.5 rounded-2xl font-black text-sm" title="כוכבי שלבים">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span dir="ltr">{totalStars}</span>
          </div>

          <div className="flex items-center gap-1.5 bg-yellow-50 border-2 border-yellow-300 text-yellow-900 px-3 py-1.5 rounded-2xl font-black text-sm" title="כוכבי האנגר לשדרוג מטוסים">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-300" />
            <span dir="ltr">{progress.starCoins}</span>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onOpenHangar();
            }}
            className="btn-3d flex items-center gap-1.5 bg-gradient-to-b from-red-500 to-rose-600 text-white font-black text-sm px-3.5 py-1.5 rounded-2xl border-b-4 border-rose-800 cursor-pointer"
          >
            <Wrench className="w-4 h-4" />
            <span>האנגר</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onOpenMedals();
            }}
            className="btn-3d relative flex items-center gap-1.5 bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 font-black text-sm px-3.5 py-1.5 rounded-2xl border-b-4 border-amber-700 cursor-pointer"
          >
            <Award className="w-4 h-4" />
            <span>מדליות</span>
            {claimableCount > 0 && (
              <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-rose-500 text-white text-xs font-black flex items-center justify-center border-2 border-white shadow">
                {claimableCount}
              </span>
            )}
          </button>

          <button
            onClick={onToggleMute}
            aria-label={progress.muted ? 'הפעלת צלילים' : 'השתקת צלילים'}
            className="btn-3d bg-white text-sky-700 p-2 rounded-2xl border-2 border-sky-200 border-b-4 cursor-pointer"
          >
            {progress.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          {!isNativeAndroid && (
            <button
              onClick={toggleFullscreen}
              aria-label="מסך מלא"
              title="מסך מלא"
              className="btn-3d bg-white text-sky-700 p-2 rounded-2xl border-2 border-sky-200 border-b-4 cursor-pointer hidden sm:inline-flex"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
