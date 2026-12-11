import React from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, ShoppingBag, Award, Map, Flame, Gem, Star, Home, Maximize2 } from 'lucide-react';
import Mascot from './Mascot.jsx';
import { getRank, getTotalStars, DAILY_QUESTS } from '../engine/storage.js';
import { sound } from '../engine/sound.js';

export default function TopHud({
  progress,
  streak,
  inWorld,
  showHomeButton = false,
  onGoHome,
  onGoMap,
  onOpenShop,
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
  const claimableCount = DAILY_QUESTS.filter(
    (q) =>
      q.metric(progress.dailyStats) >= q.target &&
      !(progress.dailyStats.claimedQuests || []).includes(q.id)
  ).length;

  return (
    <header className="sticky top-0 z-30 px-3 sm:px-6 pt-3 pb-2">
      <div className="max-w-6xl mx-auto glass-panel rounded-3xl px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Right side (RTL start): Back / Family Switch + Romi Profile & XP */}
        <div className="flex items-center gap-2.5">
          {!inWorld && showHomeButton && (
            <button
              onClick={() => {
                sound.playClick();
                onGoHome?.();
              }}
              className="btn-3d flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-indigo-900 font-extrabold text-xs sm:text-sm px-3 py-2 rounded-2xl border-b-4 border-slate-300 cursor-pointer"
              title="חזרה לבחירת שחקן (ליאו / רומי)"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">ליאו / רומי</span>
            </button>
          )}
          {inWorld && (
            <button
              onClick={() => {
                sound.playClick();
                onGoMap();
              }}
              className="btn-3d flex items-center gap-1.5 bg-indigo-600 text-white font-bold text-sm px-3.5 py-2 rounded-2xl border-b-4 border-indigo-800 cursor-pointer"
            >
              <Map className="w-4 h-4" />
              <span>למפת האיים</span>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl p-1 border border-indigo-200 shadow-inner">
              <Mascot buddy={progress.buddy} equipped={progress.equipped} size={46} mood={streak >= 3 ? 'happy' : 'idle'} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-indigo-950 text-base leading-tight">
                  {progress.playerName}
                </span>
                <span
                  style={{ backgroundColor: `${current.color}20`, color: current.color }}
                  className="text-xs font-extrabold px-2 py-0.5 rounded-full"
                >
                  {current.icon} {current.title}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-28 sm:w-36 h-2.5 bg-indigo-100 rounded-full overflow-hidden border border-indigo-200/70">
                  <motion.div
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                    className="h-full rounded-full bg-gradient-to-l from-amber-400 via-pink-500 to-indigo-600"
                  />
                </div>
                <span className="text-[11px] font-bold text-indigo-600" dir="ltr">
                  {progress.xp} XP {next ? `/ ${next.minXp}` : 'MAX'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Left side (RTL end): Stats & Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {streak >= 2 && (
            <motion.div
              key={streak}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-2xl font-extrabold text-sm shadow-sm border ${
                streak >= 5
                  ? 'bg-gradient-to-l from-orange-500 to-rose-500 text-white border-orange-300 animate-pulse-glow'
                  : 'bg-orange-100 text-orange-700 border-orange-200'
              }`}
            >
              <Flame className="w-4 h-4 fill-current" />
              <span>רצף {streak}!</span>
              {streak >= 3 && <span className="text-xs bg-white/25 px-1.5 rounded-full" dir="ltr">×{streak >= 5 ? 3 : 2}</span>}
            </motion.div>
          )}

          <div className="flex items-center gap-1.5 bg-amber-50 border-2 border-amber-200 text-amber-800 px-3 py-1.5 rounded-2xl font-extrabold text-sm">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span dir="ltr">{totalStars}</span>
          </div>

          <div className="flex items-center gap-1.5 bg-sky-50 border-2 border-sky-200 text-sky-800 px-3 py-1.5 rounded-2xl font-extrabold text-sm">
            <Gem className="w-4 h-4 text-sky-500 fill-sky-300" />
            <span dir="ltr">{progress.gems}</span>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onOpenShop();
            }}
            className="btn-3d flex items-center gap-1.5 bg-gradient-to-b from-pink-500 to-rose-500 text-white font-bold text-sm px-3 py-1.5 rounded-2xl border-b-4 border-rose-700 cursor-pointer"
            title="חנות האוצרות והלבשת המלווה"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">חנות</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onOpenMedals();
            }}
            className="btn-3d relative flex items-center gap-1.5 bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 font-extrabold text-sm px-3 py-1.5 rounded-2xl border-b-4 border-amber-700 cursor-pointer"
            title="משימות יומיות ומדליות"
          >
            <Award className="w-4 h-4" />
            <span className="hidden sm:inline">מדליות</span>
            {claimableCount > 0 && (
              <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-rose-500 text-white text-xs font-black flex items-center justify-center border-2 border-white shadow">
                {claimableCount}
              </span>
            )}
          </button>

          <button
            onClick={onToggleMute}
            aria-label={progress.muted ? 'הפעלת צלילים' : 'השתקת צלילים'}
            className="btn-3d bg-white text-indigo-700 p-2 rounded-2xl border-2 border-indigo-200 border-b-4 cursor-pointer"
          >
            {progress.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          {!isNativeAndroid && (
            <button
              onClick={toggleFullscreen}
              aria-label="מסך מלא"
              title="מסך מלא"
              className="btn-3d bg-white text-indigo-700 p-2 rounded-2xl border-2 border-indigo-200 border-b-4 cursor-pointer hidden sm:inline-flex"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
