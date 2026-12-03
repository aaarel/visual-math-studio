import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, Gem, CheckCircle2, Target } from 'lucide-react';
import { BADGES, DAILY_QUESTS } from '../engine/storage.js';
import { sound } from '../engine/sound.js';
import { triggerBurst } from './ParticleCanvas.jsx';

export default function MedalsModal({ open, onClose, progress, onClaimQuest }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-indigo-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-3xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border-4 border-amber-200 p-5 sm:p-7"
          >
            <div className="flex items-center justify-between border-b-2 border-amber-100 pb-4 mb-5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-indigo-950 flex items-center gap-2">
                  <Award className="w-7 h-7 text-amber-500" />
                  משימות יומיות ומדליות
                </h2>
                <p className="text-sm text-slate-600 font-medium mt-0.5">
                  צברת עד היום {progress.totalSolved} פתרונות חכמים ושיא רצף של {progress.bestStreak}!
                </p>
              </div>
              <button
                onClick={onClose}
                className="btn-3d bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-2xl border-b-4 border-slate-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Daily Quests */}
            <div className="mb-6">
              <h3 className="font-extrabold text-indigo-900 mb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-rose-500" />
                משימות היום (פרסי אבני חן!)
              </h3>
              <div className="space-y-3">
                {DAILY_QUESTS.map((q) => {
                  const val = Math.min(q.target, q.metric(progress.dailyStats));
                  const done = val >= q.target;
                  const claimed = (progress.dailyStats.claimedQuests || []).includes(q.id);
                  const pct = Math.round((val / q.target) * 100);

                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl p-4 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        claimed
                          ? 'bg-emerald-50 border-emerald-200'
                          : done
                            ? 'bg-amber-50 border-amber-400'
                            : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className="text-2xl bg-white w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm">
                          {q.icon}
                        </div>
                        <div className="flex-1">
                          <div className="font-extrabold text-indigo-950 text-sm">{q.title}</div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <div className="flex-1 h-2.5 bg-white rounded-full overflow-hidden border border-slate-200">
                              <div
                                style={{ width: `${pct}%` }}
                                className="h-full bg-gradient-to-l from-emerald-400 to-teal-500 rounded-full transition-all"
                              />
                            </div>
                            <span className="text-xs font-extrabold text-slate-600" dir="ltr">
                              {val}/{q.target}
                            </span>
                          </div>
                        </div>
                      </div>

                      {claimed ? (
                        <div className="flex items-center gap-1 text-emerald-700 font-extrabold text-sm px-3 py-1.5">
                          <CheckCircle2 className="w-5 h-5" />
                          <span>נאסף!</span>
                        </div>
                      ) : done ? (
                        <button
                          onClick={(e) => {
                            const r = e.currentTarget.getBoundingClientRect();
                            sound.playVictory();
                            triggerBurst('streak', { x: r.left + r.width / 2, y: r.top });
                            onClaimQuest(q);
                          }}
                          className="btn-3d bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 font-black text-sm px-4 py-2 rounded-2xl border-b-4 border-amber-700 flex items-center gap-1.5 cursor-pointer animate-pulse-glow"
                        >
                          <Gem className="w-4 h-4" />
                          <span>אספי +{q.rewardGems}!</span>
                        </button>
                      ) : (
                        <div className="text-xs font-bold text-sky-700 bg-sky-100 px-3 py-1.5 rounded-xl flex items-center gap-1 self-start sm:self-center">
                          <Gem className="w-3.5 h-3.5" />+{q.rewardGems}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Achievement Badges */}
            <div>
              <h3 className="font-extrabold text-indigo-900 mb-3">מדליות ההישגים של רומי ({progress.badges.length}/{BADGES.length}):</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BADGES.map((b) => {
                  const unlocked = progress.badges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`rounded-2xl p-3.5 border-2 text-center transition ${
                        unlocked
                          ? 'bg-gradient-to-b from-amber-50 to-white border-amber-300 shadow-sm'
                          : 'bg-slate-50 border-slate-200 opacity-55 grayscale'
                      }`}
                    >
                      <div className="text-3xl mb-1">{b.icon}</div>
                      <div className="font-extrabold text-indigo-950 text-sm">{b.title}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{b.desc}</div>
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
