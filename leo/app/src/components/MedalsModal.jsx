import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, CheckCircle2 } from 'lucide-react';
import { DAILY_MISSIONS, MEDALS } from '../engine/storage.js';
import { sound } from '../engine/sound.js';

export default function MedalsModal({ open, onClose, progress, onClaimMission }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 border-4 border-amber-300 shadow-2xl space-y-6"
            dir="rtl"
          >
            <div className="flex items-center justify-between border-b-2 border-slate-100 pb-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  🏅 משימות טיסה ומדליות של {progress.playerName}
                </h2>
                <p className="text-sm font-bold text-slate-500">
                  פתרת עד היום {progress.totalSolved} אתגרים ושיא הטורבו שלך הוא {progress.bestStreak}!
                </p>
              </div>
              <button
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                aria-label="סגור מדליות"
                className="btn-3d bg-slate-100 hover:bg-slate-200 p-2.5 rounded-2xl cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-700" />
              </button>
            </div>

            {/* Daily Flight Missions */}
            <div className="space-y-3">
              <div className="font-black text-sky-900 text-lg">🎯 משימות הטיסה של היום (פרסי כוכבים להאנגר!):</div>
              <div className="space-y-2.5">
                {DAILY_MISSIONS.map((m) => {
                  const val = Math.min(m.target, m.metric(progress.dailyStats));
                  const pct = Math.round((val / m.target) * 100);
                  const claimed = (progress.dailyStats.claimedMissions || []).includes(m.id);
                  const ready = val >= m.target && !claimed;

                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl border-2 border-sky-100 bg-sky-50/40 p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-[220px]">
                        <span className="text-3xl">{m.icon}</span>
                        <div className="flex-1">
                          <div className="font-black text-slate-900 text-sm sm:text-base">{m.title}</div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <div className="flex-1 h-2.5 bg-white rounded-full overflow-hidden border border-sky-200">
                              <div
                                style={{ width: `${pct}%` }}
                                className="h-full bg-gradient-to-l from-amber-400 to-sky-500 rounded-full transition-all"
                              />
                            </div>
                            <span className="text-xs font-black text-sky-800" dir="ltr">
                              {val}/{m.target}
                            </span>
                          </div>
                        </div>
                      </div>

                      {claimed ? (
                        <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-xl flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> נאסף!
                        </span>
                      ) : ready ? (
                        <button
                          onClick={() => {
                            sound.playVictory();
                            onClaimMission(m);
                          }}
                          className="btn-3d bg-emerald-500 text-white font-black text-sm px-4 py-2 rounded-xl border-b-4 border-emerald-700 cursor-pointer"
                        >
                          אסוף +{m.rewardCoins} ✨
                        </button>
                      ) : (
                        <span className="text-xs font-black text-amber-800 bg-amber-100 px-3 py-1.5 rounded-xl flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span dir="ltr">+{m.rewardCoins}</span>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Flight Badges */}
            <div className="space-y-3">
              <div className="font-black text-slate-900 text-lg">
                מדליות הטייס שלך (<span dir="ltr">{progress.badges.length}/{MEDALS.length}</span>):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {MEDALS.map((b) => {
                  const unlocked = progress.badges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`rounded-2xl p-3.5 border-2 text-center ${
                        unlocked
                          ? 'bg-gradient-to-b from-amber-50 to-white border-amber-300 shadow-sm'
                          : 'bg-slate-50 border-slate-200 opacity-55 grayscale'
                      }`}
                    >
                      <div className="text-4xl mb-1">{b.icon}</div>
                      <div className="font-black text-slate-900 text-sm">{b.title}</div>
                      <div className="text-xs font-semibold text-slate-500 mt-0.5">{b.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
