import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Gem, ArrowLeft, RotateCcw, Map } from 'lucide-react';
import ParticleCanvas, { triggerBurst } from './components/ParticleCanvas.jsx';
import TopHud from './components/TopHud.jsx';
import WorldMap, { WORLDS, getNextWorldTarget } from './components/WorldMap.jsx';
import ShopModal from './components/ShopModal.jsx';
import MedalsModal from './components/MedalsModal.jsx';
import Mascot from './components/Mascot.jsx';
import MagicAddSubWorld from './worlds/MagicAddSubWorld.jsx';
import MultiplyForestWorld from './worlds/MultiplyForestWorld.jsx';
import DivisionValleyWorld from './worlds/DivisionValleyWorld.jsx';
import WordProblemsWorld from './worlds/WordProblemsWorld.jsx';
import GeometryFortress from './worlds/GeometryFortress.jsx';
import ChampionsArena from './worlds/ChampionsArena.jsx';
import {
  loadProgress,
  saveProgress,
  getTotalStars,
  BADGES,
} from './engine/storage.js';
import { sound } from './engine/sound.js';

export default function App() {
  const [progress, setProgress] = useState(() => {
    const p = loadProgress();
    sound.setMuted(p.muted);
    return p;
  });

  const [activeWorld, setActiveWorld] = useState(null); // { id, stage }
  const [runNonce, setRunNonce] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shopOpen, setShopOpen] = useState(false);
  const [medalsOpen, setMedalsOpen] = useState(false);
  const [victoryModal, setVictoryModal] = useState(null);
  const [badgeToast, setBadgeToast] = useState(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Always start cleanly at the top when entering an island or returning to the map
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeWorld]);

  const showHomeButton =
    typeof window !== 'undefined' &&
    (Boolean(window.FamilyMathAndroid) || window.location.search.includes('family=1'));

  const handleGoHome = useCallback(() => {
    if (window.FamilyMathAndroid?.goHome) {
      window.FamilyMathAndroid.goHome();
    } else {
      window.location.href = '../index.html';
    }
  }, []);

  // Intercept Android system Back gesture gracefully inside the Family Math APK
  useEffect(() => {
    window.__handleAndroidBack = () => {
      if (shopOpen) {
        setShopOpen(false);
        return true;
      }
      if (medalsOpen) {
        setMedalsOpen(false);
        return true;
      }
      if (victoryModal) {
        setVictoryModal(null);
        setActiveWorld(null);
        return true;
      }
      if (activeWorld) {
        setActiveWorld(null);
        return true;
      }
      if (showHomeButton) {
        handleGoHome();
        return true;
      }
      return false;
    };
    return () => {
      delete window.__handleAndroidBack;
    };
  }, [shopOpen, medalsOpen, victoryModal, activeWorld, showHomeButton, handleGoHome]);

  const showBadgeToast = useCallback((badgeId) => {
    const meta = BADGES.find((b) => b.id === badgeId);
    if (!meta) return;
    setBadgeToast(meta);
    setTimeout(() => {
      setBadgeToast((cur) => (cur?.id === badgeId ? null : cur));
    }, 3600);
  }, []);

  const handleAnswerCorrect = useCallback(
    ({ worldId, origin, isGeo = false, isWordProblem = false }) => {
      setStreak((prevStreak) => {
        const nextStreak = prevStreak + 1;
        sound.playCorrect(nextStreak);
        triggerBurst(nextStreak >= 3 ? 'streak' : 'correct', origin);

        const mult = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 1;
        const xpGain = 12 * mult;
        const gemGain = 4 * mult;

        setProgress((prev) => {
          const newBadges = [...prev.badges];
          if (nextStreak >= 5 && !newBadges.includes('streak_5')) {
            newBadges.push('streak_5');
            showBadgeToast('streak_5');
          }
          const worldsPlayed = prev.worldsPlayed.includes(worldId)
            ? prev.worldsPlayed
            : [...prev.worldsPlayed, worldId];
          if (worldsPlayed.length >= 6 && !newBadges.includes('all_worlds')) {
            newBadges.push('all_worlds');
            showBadgeToast('all_worlds');
          }

          return {
            ...prev,
            xp: prev.xp + xpGain,
            gems: prev.gems + gemGain,
            totalSolved: prev.totalSolved + 1,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
            worldsPlayed,
            badges: newBadges,
            dailyStats: {
              ...prev.dailyStats,
              solvedToday: (prev.dailyStats.solvedToday || 0) + 1,
              geoSolvedToday: (prev.dailyStats.geoSolvedToday || 0) + (isGeo ? 1 : 0),
              wordsSolvedToday: (prev.dailyStats.wordsSolvedToday || 0) + (isWordProblem ? 1 : 0),
            },
          };
        });

        return nextStreak;
      });
    },
    [showBadgeToast]
  );

  const handleStageComplete = useCallback(
    ({ worldId, stage, stars, badgeUnlock }) => {
      sound.playVictory();
      triggerBurst('victory');
      const bonusGems = stars * 8;
      const bonusXp = stars * 20;

      setProgress((prev) => {
        const key = `${worldId}:${stage}`;
        const prevStars = prev.stageStars[key] || 0;
        const nextStageStars = { ...prev.stageStars, [key]: Math.max(prevStars, stars) };
        const newBadges = [...prev.badges];

        const maybeUnlock = (id) => {
          if (id && !newBadges.includes(id)) {
            newBadges.push(id);
            showBadgeToast(id);
          }
        };
        maybeUnlock('first_win');
        maybeUnlock(badgeUnlock);
        if (getTotalStars(nextStageStars) >= 15) maybeUnlock('stars_15');

        return {
          ...prev,
          xp: prev.xp + bonusXp,
          gems: prev.gems + bonusGems,
          stageStars: nextStageStars,
          badges: newBadges,
        };
      });

      setVictoryModal({ worldId, stage, stars, bonusGems, bonusXp });
    },
    [showBadgeToast]
  );

  const handleSelectStage = (id, stage) => {
    setVictoryModal(null);
    setActiveWorld({ id, stage });
    setRunNonce((n) => n + 1);
  };

  const handleToggleMute = () => {
    setProgress((prev) => {
      const nextMuted = !prev.muted;
      sound.setMuted(nextMuted);
      if (!nextMuted) sound.playClick();
      return { ...prev, muted: nextMuted };
    });
  };

  const handleBuyItem = (item) => {
    setProgress((prev) => {
      if (prev.ownedItems.includes(item.id) || prev.gems < item.price) return prev;
      const newBadges = [...prev.badges];
      if (!newBadges.includes('shopper')) {
        newBadges.push('shopper');
        showBadgeToast('shopper');
      }
      return {
        ...prev,
        gems: prev.gems - item.price,
        ownedItems: [...prev.ownedItems, item.id],
        equipped: { ...prev.equipped, [item.slot]: item.id },
        badges: newBadges,
      };
    });
  };

  const handleToggleEquip = (item) => {
    setProgress((prev) => ({
      ...prev,
      equipped: {
        ...prev.equipped,
        [item.slot]: prev.equipped[item.slot] === item.id ? null : item.id,
      },
    }));
  };

  const handleClaimQuest = (quest) => {
    setProgress((prev) => {
      if ((prev.dailyStats.claimedQuests || []).includes(quest.id)) return prev;
      return {
        ...prev,
        gems: prev.gems + quest.rewardGems,
        xp: prev.xp + 25,
        dailyStats: {
          ...prev.dailyStats,
          claimedQuests: [...(prev.dailyStats.claimedQuests || []), quest.id],
        },
      };
    });
  };

  const worldMeta = activeWorld ? WORLDS.find((w) => w.id === activeWorld.id) : null;

  return (
    <div dir="rtl" className="min-h-screen relative text-right">
      {/* 60fps HiDPI Canvas Layer */}
      <ParticleCanvas feverMode={streak >= 5} />

      {/* Top HUD */}
      <TopHud
        progress={progress}
        streak={streak}
        inWorld={Boolean(activeWorld)}
        showHomeButton={showHomeButton}
        onGoHome={handleGoHome}
        onGoMap={() => {
          setActiveWorld(null);
          setVictoryModal(null);
        }}
        onOpenShop={() => setShopOpen(true)}
        onOpenMedals={() => setMedalsOpen(true)}
        onToggleMute={handleToggleMute}
      />

      {/* Active View */}
      {!activeWorld ? (
        <WorldMap progress={progress} onSelectStage={handleSelectStage} />
      ) : (
        <div key={`${activeWorld.id}_${activeWorld.stage}_${runNonce}`}>
          {activeWorld.id === 'addsub' && (
            <MagicAddSubWorld
              stage={activeWorld.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeWorld.id === 'mult' && (
            <MultiplyForestWorld
              stage={activeWorld.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeWorld.id === 'div' && (
            <DivisionValleyWorld
              stage={activeWorld.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeWorld.id === 'words' && (
            <WordProblemsWorld
              stage={activeWorld.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeWorld.id === 'geo' && (
            <GeometryFortress
              stage={activeWorld.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeWorld.id === 'arena' && (
            <ChampionsArena
              stage={activeWorld.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
        </div>
      )}

      {/* Stage Victory Modal */}
      <AnimatePresence>
        {victoryModal && (() => {
          const nextWorldTarget = getNextWorldTarget(victoryModal.worldId, victoryModal.stage);
          return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-indigo-950/55 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.85, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="bg-white rounded-3xl max-w-md w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-6 text-center border-4 border-amber-300 shadow-2xl space-y-3 my-auto"
            >
              <Mascot buddy={progress.buddy} equipped={progress.equipped} mood="celebrate" size={108} />
              <h2 className="text-2xl sm:text-3xl font-black text-indigo-950">כל הכבוד רומי!! 🎉</h2>
              <p className="text-slate-600 font-bold text-sm sm:text-base">
                סיימת בהצלחה את {worldMeta?.title} — שלב {victoryModal.stage}!
              </p>

              {/* Animated Stars */}
              <div className="flex justify-center gap-2 py-1" dir="ltr">
                {[1, 2, 3].map((n) => (
                  <motion.div
                    key={n}
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: n * 0.14, type: 'spring' }}
                  >
                    <Star
                      className={`w-11 h-11 ${
                        n <= victoryModal.stars
                          ? 'fill-amber-400 text-amber-500 drop-shadow'
                          : 'fill-slate-100 text-slate-200'
                      }`}
                    />
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-center gap-2.5 flex-wrap">
                <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl px-3.5 py-1.5 font-black text-sky-800 text-sm flex items-center gap-1.5">
                  <Gem className="w-4 h-4 text-sky-500 fill-sky-300" />
                  <span>+{victoryModal.bonusGems} אבני חן</span>
                </div>
                <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl px-3.5 py-1.5 font-black text-purple-800 text-sm">
                  +{victoryModal.bonusXp} XP
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                {nextWorldTarget && (
                  <button
                    onClick={() => {
                      sound.playPop();
                      handleSelectStage(nextWorldTarget.world.id, nextWorldTarget.stage.num);
                    }}
                    className="btn-3d w-full bg-gradient-to-l from-emerald-500 to-teal-500 text-white font-black text-lg py-3.5 px-4 rounded-2xl border-b-4 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {nextWorldTarget.isNewWorld
                        ? `לאי הבא! ${nextWorldTarget.world.emoji} ${nextWorldTarget.world.title}`
                        : `לשלב הבא! (שלב ${nextWorldTarget.stage.num}: ${nextWorldTarget.stage.label})`}
                    </span>
                    <ArrowLeft className="w-5 h-5 shrink-0" />
                  </button>
                )}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      sound.playClick();
                      handleSelectStage(victoryModal.worldId, victoryModal.stage);
                    }}
                    className="btn-3d bg-amber-100 text-amber-900 font-extrabold py-2.5 rounded-2xl border-b-4 border-amber-300 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>שוב!</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setVictoryModal(null);
                      setActiveWorld(null);
                    }}
                    className="btn-3d bg-indigo-100 text-indigo-900 font-extrabold py-2.5 rounded-2xl border-b-4 border-indigo-300 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Map className="w-4 h-4" />
                    <span>למפת האיים</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Modals */}
      <ShopModal
        open={shopOpen}
        onClose={() => setShopOpen(false)}
        progress={progress}
        onSelectBuddy={(buddyId) => setProgress((p) => ({ ...p, buddy: buddyId }))}
        onBuyItem={handleBuyItem}
        onToggleEquip={handleToggleEquip}
      />
      <MedalsModal
        open={medalsOpen}
        onClose={() => setMedalsOpen(false)}
        progress={progress}
        onClaimQuest={handleClaimQuest}
      />

      {/* Achievement Unlock Toast */}
      <AnimatePresence>
        {badgeToast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-5 right-5 z-50 bg-gradient-to-l from-amber-400 to-amber-500 text-amber-950 px-5 py-3.5 rounded-3xl shadow-2xl border-2 border-white flex items-center gap-3"
          >
            <span className="text-3xl">{badgeToast.icon}</span>
            <div>
              <div className="text-xs font-black opacity-80">מדליה חדשה נפתחה!</div>
              <div className="font-black text-base">{badgeToast.title}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
