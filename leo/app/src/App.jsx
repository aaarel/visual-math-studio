import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Sparkles, ArrowLeft, RotateCcw, Map, Wrench } from 'lucide-react';
import SnowySkyCanvas, { triggerBurst } from './components/SnowySkyCanvas.jsx';
import TopHud from './components/TopHud.jsx';
import FlightMap, { FLIGHT_ZONES, getNextFlightTarget } from './components/FlightMap.jsx';
import HangarModal from './components/HangarModal.jsx';
import MedalsModal from './components/MedalsModal.jsx';
import AirplaneMascot from './components/AirplaneMascot.jsx';
import SubitizePeakZone from './worlds/SubitizePeakZone.jsx';
import TenFrameRunwayZone from './worlds/TenFrameRunwayZone.jsx';
import NumberBondsBridgeZone from './worlds/NumberBondsBridgeZone.jsx';
import BalanceFlightZone from './worlds/BalanceFlightZone.jsx';
import RadarShapesZone from './worlds/RadarShapesZone.jsx';
import SkyAdventureZone from './worlds/SkyAdventureZone.jsx';
import { loadProgress, saveProgress, getTotalStars, MEDALS } from './engine/storage.js';
import { sound } from './engine/sound.js';

export default function App() {
  const [progress, setProgress] = useState(() => {
    const p = loadProgress();
    sound.setMuted(p.muted);
    return p;
  });

  const [activeZone, setActiveZone] = useState(null); // { id, stage }
  const [runNonce, setRunNonce] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hangarOpen, setHangarOpen] = useState(false);
  const [medalsOpen, setMedalsOpen] = useState(false);
  const [victoryModal, setVictoryModal] = useState(null);
  const [badgeToast, setBadgeToast] = useState(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Always start cleanly at the top when switching flight zones or returning to the map
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeZone, runNonce]);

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
      if (hangarOpen) {
        setHangarOpen(false);
        return true;
      }
      if (medalsOpen) {
        setMedalsOpen(false);
        return true;
      }
      if (victoryModal) {
        setVictoryModal(null);
        setActiveZone(null);
        return true;
      }
      if (activeZone) {
        setActiveZone(null);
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
  }, [hangarOpen, medalsOpen, victoryModal, activeZone, showHomeButton, handleGoHome]);

  const showBadgeToast = useCallback((badgeId) => {
    const meta = MEDALS.find((m) => m.id === badgeId);
    if (!meta) return;
    setBadgeToast(meta);
    setTimeout(() => {
      setBadgeToast((cur) => (cur?.id === badgeId ? null : cur));
    }, 3600);
  }, []);

  const handleAnswerCorrect = useCallback(
    ({ zoneId, origin, isFrame = false, isShape = false }) => {
      setStreak((prevStreak) => {
        const nextStreak = prevStreak + 1;
        sound.playCorrect(nextStreak);
        triggerBurst(nextStreak >= 3 ? 'streak' : 'correct', origin);

        const mult = nextStreak >= 4 ? 2 : 1;
        const xpGain = 10 * mult;
        const coinGain = 4 * mult;

        setProgress((prev) => {
          const newBadges = [...prev.badges];
          if (nextStreak >= 4 && !newBadges.includes('streak_4')) {
            newBadges.push('streak_4');
            showBadgeToast('streak_4');
          }
          const zonesPlayed = prev.zonesPlayed.includes(zoneId)
            ? prev.zonesPlayed
            : [...prev.zonesPlayed, zoneId];
          if (zonesPlayed.length >= FLIGHT_ZONES.length && !newBadges.includes('all_zones')) {
            newBadges.push('all_zones');
            showBadgeToast('all_zones');
          }

          return {
            ...prev,
            xp: prev.xp + xpGain,
            starCoins: prev.starCoins + coinGain,
            totalSolved: prev.totalSolved + 1,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
            zonesPlayed,
            badges: newBadges,
            dailyStats: {
              ...prev.dailyStats,
              solvedToday: (prev.dailyStats.solvedToday || 0) + 1,
              framesSolvedToday: (prev.dailyStats.framesSolvedToday || 0) + (isFrame ? 1 : 0),
              shapesSolvedToday: (prev.dailyStats.shapesSolvedToday || 0) + (isShape ? 1 : 0),
            },
          };
        });

        return nextStreak;
      });
    },
    [showBadgeToast]
  );

  const handleStageComplete = useCallback(
    ({ zoneId, stage, stars, badgeUnlock }) => {
      sound.playVictory();
      triggerBurst('victory');
      const isTurbo = zoneId === 'sky_adventure' && stage === 4;
      const bonusCoins = stars * (isTurbo ? 14 : 9);
      const bonusXp = stars * (isTurbo ? 26 : 18);

      setProgress((prev) => {
        const key = `${zoneId}:${stage}`;
        const prevStars = prev.stageStars[key] || 0;
        const nextStageStars = { ...prev.stageStars, [key]: Math.max(prevStars, stars) };
        const newBadges = [...prev.badges];

        const maybeUnlock = (id) => {
          if (id && !newBadges.includes(id)) {
            newBadges.push(id);
            showBadgeToast(id);
          }
        };
        maybeUnlock('first_takeoff');
        maybeUnlock(badgeUnlock);
        const totalSt = getTotalStars(nextStageStars);
        if (totalSt >= 12) maybeUnlock('stars_12');
        if (totalSt >= 36) maybeUnlock('stars_36');

        return {
          ...prev,
          xp: prev.xp + bonusXp,
          starCoins: prev.starCoins + bonusCoins,
          stageStars: nextStageStars,
          badges: newBadges,
        };
      });

      setVictoryModal({ zoneId, stage, stars, bonusCoins, bonusXp });
    },
    [showBadgeToast]
  );

  const handleSelectStage = (id, stage) => {
    setVictoryModal(null);
    setActiveZone({ id, stage });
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

  const handleSelectOrBuyPlane = (plane) => {
    setProgress((prev) => {
      if (prev.ownedPlanes.includes(plane.id)) {
        return { ...prev, plane: plane.id };
      }
      if (prev.starCoins < plane.price) return prev;
      const newBadges = [...prev.badges];
      if (!newBadges.includes('hangar_pro')) {
        newBadges.push('hangar_pro');
        showBadgeToast('hangar_pro');
      }
      return {
        ...prev,
        starCoins: prev.starCoins - plane.price,
        ownedPlanes: [...prev.ownedPlanes, plane.id],
        plane: plane.id,
        badges: newBadges,
      };
    });
  };

  const handleBuyItem = (item) => {
    setProgress((prev) => {
      if (prev.ownedItems.includes(item.id) || prev.starCoins < item.price) return prev;
      const newBadges = [...prev.badges];
      if (!newBadges.includes('hangar_pro')) {
        newBadges.push('hangar_pro');
        showBadgeToast('hangar_pro');
      }
      return {
        ...prev,
        starCoins: prev.starCoins - item.price,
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

  const handleClaimMission = (mission) => {
    setProgress((prev) => {
      if ((prev.dailyStats.claimedMissions || []).includes(mission.id)) return prev;
      return {
        ...prev,
        starCoins: prev.starCoins + mission.rewardCoins,
        xp: prev.xp + 20,
        dailyStats: {
          ...prev.dailyStats,
          claimedMissions: [...(prev.dailyStats.claimedMissions || []), mission.id],
        },
      };
    });
  };

  const zoneMeta = activeZone ? FLIGHT_ZONES.find((z) => z.id === activeZone.id) : null;
  const nextFlight = victoryModal
    ? getNextFlightTarget(victoryModal.zoneId, victoryModal.stage)
    : null;

  return (
    <div dir="rtl" className="min-h-screen relative text-right">
      {/* 120Hz Delta-Time Parallax Snowy Peaks & Sky Canvas */}
      <SnowySkyCanvas feverMode={streak >= 4} trailId={progress.equipped?.trail} />

      {/* Top Cockpit HUD */}
      <TopHud
        progress={progress}
        streak={streak}
        inZone={Boolean(activeZone)}
        showHomeButton={showHomeButton}
        onGoHome={handleGoHome}
        onGoMap={() => {
          setActiveZone(null);
          setVictoryModal(null);
        }}
        onOpenHangar={() => setHangarOpen(true)}
        onOpenMedals={() => setMedalsOpen(true)}
        onToggleMute={handleToggleMute}
      />

      {/* Main Content */}
      {!activeZone ? (
        <FlightMap progress={progress} onSelectStage={handleSelectStage} />
      ) : (
        <div key={`${activeZone.id}_${activeZone.stage}_${runNonce}`}>
          {activeZone.id === 'subitize' && (
            <SubitizePeakZone
              stage={activeZone.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeZone.id === 'tenframe' && (
            <TenFrameRunwayZone
              stage={activeZone.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeZone.id === 'bonds' && (
            <NumberBondsBridgeZone
              stage={activeZone.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeZone.id === 'balance' && (
            <BalanceFlightZone
              stage={activeZone.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeZone.id === 'radar' && (
            <RadarShapesZone
              stage={activeZone.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
          {activeZone.id === 'sky_adventure' && (
            <SkyAdventureZone
              stage={activeZone.stage}
              progress={progress}
              onAnswerCorrect={handleAnswerCorrect}
              onStageComplete={handleStageComplete}
            />
          )}
        </div>
      )}

      {/* Stage Victory Modal (Always fits cleanly on tablets & ALWAYS offers Next Stage / Next Zone!) */}
      <AnimatePresence>
        {victoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.85, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="bg-white rounded-3xl max-w-md w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-6 text-center border-4 border-sky-300 shadow-2xl space-y-3 my-auto"
            >
              <AirplaneMascot
                planeId={progress.plane}
                equipped={progress.equipped}
                mood="celebrate"
                size={118}
              />
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">כל הכבוד קפטן ליאו!! 🎉✈️</h2>
              <p className="text-slate-600 font-bold text-sm sm:text-base">
                נחתת בהצלחה ב{zoneMeta?.title} — שלב {victoryModal.stage}!
              </p>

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
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl px-3.5 py-1.5 font-black text-yellow-900 text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500 fill-amber-300" />
                  <span>+{victoryModal.bonusCoins} כוכבים להאנגר</span>
                </div>
                <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl px-3.5 py-1.5 font-black text-sky-900 text-sm">
                  +{victoryModal.bonusXp} XP
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                {nextFlight ? (
                  <button
                    onClick={() => {
                      sound.playWhoosh();
                      handleSelectStage(nextFlight.zone.id, nextFlight.stage.num);
                    }}
                    className="btn-3d w-full bg-gradient-to-l from-sky-500 to-emerald-500 text-white font-black text-lg py-3.5 px-4 rounded-2xl border-b-4 border-sky-700 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {nextFlight.isNewZone
                        ? `לתחנה הבאה! ${nextFlight.zone.emoji} ${nextFlight.zone.title}`
                        : `לשלב הבא! (שלב ${nextFlight.stage.num}: ${nextFlight.stage.label})`}
                    </span>
                    <ArrowLeft className="w-5 h-5 shrink-0" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      sound.playWhoosh();
                      handleSelectStage('sky_adventure', 4);
                    }}
                    className="btn-3d w-full bg-gradient-to-l from-amber-500 to-emerald-500 text-white font-black text-lg py-3.5 px-4 rounded-2xl border-b-4 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>🏆 טיסת טורבו נוספת!</span>
                    <ArrowLeft className="w-5 h-5 shrink-0" />
                  </button>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      sound.playClick();
                      handleSelectStage(victoryModal.zoneId, victoryModal.stage);
                    }}
                    className="btn-3d bg-amber-100 text-amber-900 font-extrabold py-2.5 rounded-2xl border-b-4 border-amber-300 flex items-center justify-center gap-1 cursor-pointer text-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>שוב!</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setVictoryModal(null);
                      setHangarOpen(true);
                    }}
                    className="btn-3d bg-rose-100 text-rose-900 font-extrabold py-2.5 rounded-2xl border-b-4 border-rose-300 flex items-center justify-center gap-1 cursor-pointer text-sm"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>האנגר</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setVictoryModal(null);
                      setActiveZone(null);
                    }}
                    className="btn-3d bg-sky-100 text-sky-900 font-extrabold py-2.5 rounded-2xl border-b-4 border-sky-300 flex items-center justify-center gap-1 cursor-pointer text-sm"
                  >
                    <Map className="w-4 h-4" />
                    <span>למפה</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <HangarModal
        open={hangarOpen}
        onClose={() => setHangarOpen(false)}
        progress={progress}
        onSelectOrBuyPlane={handleSelectOrBuyPlane}
        onBuyItem={handleBuyItem}
        onToggleEquip={handleToggleEquip}
      />
      <MedalsModal
        open={medalsOpen}
        onClose={() => setMedalsOpen(false)}
        progress={progress}
        onClaimMission={handleClaimMission}
      />

      {/* Flight Medal Unlock Toast */}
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
              <div className="text-xs font-black opacity-80">מדליית טייס חדשה!</div>
              <div className="font-black text-base">{badgeToast.title}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
