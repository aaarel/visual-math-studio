import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Eye, Volume2, CheckCircle2 } from 'lucide-react';
import AirplaneMascot from '../components/AirplaneMascot.jsx';
import { RepCard, BidiText, MathExpr } from '../components/VisualMathCards.jsx';
import { genSubitizeProblem } from '../engine/leoMathGenerators.js';
import { sound } from '../engine/sound.js';

const TOTAL_ROUNDS = 5;

const SPEED_MODES = [
  { id: 'stay', label: 'קבוע (בלי טיימר)', ms: 0 },
  { id: 'slow', label: 'פלאש 3 שניות', ms: 3000 },
  { id: 'fast', label: 'פלאש 2 שניות', ms: 2000 },
];

export default function SubitizePeakZone({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [pKey, setPKey] = useState(0);
  const [speedId, setSpeedId] = useState('stay');
  const [hidden, setHidden] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [hasHeVoice, setHasHeVoice] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const check = () => {
      const voices = window.speechSynthesis.getVoices?.() || [];
      setHasHeVoice(voices.some((v) => v.lang?.toLowerCase().startsWith('he')));
    };
    check();
    window.speechSynthesis.addEventListener?.('voiceschanged', check);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', check);
  }, []);

  const problem = useMemo(() => genSubitizeProblem(stage), [stage, pKey]);

  const speedMs = SPEED_MODES.find((s) => s.id === speedId)?.ms || 0;

  // Optional Quick-Image Flash timer (never forced on 5.5yo — default is 'stay'!)
  useEffect(() => {
    setHidden(false);
    if (speedMs <= 0 || stage === 3) return undefined;
    const t = setTimeout(() => setHidden(true), speedMs);
    return () => clearTimeout(t);
  }, [pKey, speedMs, stage]);

  const advance = () => {
    if (round >= TOTAL_ROUNDS) {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      onStageComplete({
        zoneId: 'subitize',
        stage,
        stars,
        badgeUnlock: 'eagle_eyes',
      });
    } else {
      setRound((r) => r + 1);
      setPKey((k) => k + 1);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const handlePick = (val, e) => {
    if (feedback?.done) return;
    if (val === problem.count) {
      setHidden(false);
      const r = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({
        zoneId: 'subitize',
        origin: { x: r.left + r.width / 2, y: r.top },
        isFrame: true,
      });
      setFeedback({ ok: true, done: true, msg: `עיני נשר, ליאו!! בדיוק ${problem.count}! ✈️` });
      setTimeout(advance, 950);
    } else {
      setHidden(false);
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({ ok: false, msg: 'כמעט! הצץ שוב במסגרת — שורה מלאה תמיד שווה 5!' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-12 pt-2">
      {/* Header Banner */}
      <div className="frost-panel rounded-3xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-sky-100 text-sky-900 px-3 py-1 rounded-full">
            👀 פסגת המבט המהיר — שלב {stage}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {stage === 1
              ? 'מסגרת ה-5 המהירה (בלי לספור אצבע-אצבע!)'
              : stage === 2
                ? 'מסגרת ה-10 (5 למעלה ועוד...)'
                : 'תאומים בשמיים — התאמת כמויות!'}
          </h2>
        </div>

        <div className="flex items-center gap-2" dir="ltr">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <div
              key={i}
              className={`w-8 h-3.5 rounded-full transition-all ${
                i < round - 1
                  ? 'bg-emerald-500'
                  : i === round - 1
                    ? 'bg-sky-500 ring-4 ring-sky-200'
                    : 'bg-slate-200'
              }`}
            />
          ))}
          <span className="text-xs font-black text-slate-500 ml-1">
            {round}/{TOTAL_ROUNDS}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={pKey}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -12 }}
          className="frost-panel rounded-3xl p-5 sm:p-7 space-y-5"
        >
          {/* Optional Flash Speed Controls on Stages 1 & 2 */}
          {stage !== 3 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {SPEED_MODES.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      sound.playClick();
                      setSpeedId(m.id);
                    }}
                    className={`btn-3d text-xs font-extrabold px-3 py-1.5 rounded-xl border-b-2 cursor-pointer ${
                      speedId === m.id
                        ? 'bg-sky-600 text-white border-sky-800'
                        : 'bg-sky-50 text-sky-900 border-sky-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {hasHeVoice && (
                <button
                  onClick={() => sound.speakHe(problem.promptHe)}
                  className="btn-3d bg-sky-100 text-sky-800 text-xs font-extrabold px-3 py-1.5 rounded-xl border-b-2 border-sky-300 flex items-center gap-1 cursor-pointer"
                  title="הקרא שאלה"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>הקרא</span>
                </button>
              )}
            </div>
          )}

          {/* Prompt */}
          <div className="text-center">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">{problem.promptHe}</h3>
          </div>

          {/* Visual Display Card */}
          <div className="bg-gradient-to-b from-sky-50 to-white rounded-3xl p-6 border-2 border-sky-200 shadow-inner min-h-[168px] flex flex-col items-center justify-center">
            {hidden ? (
              <div className="text-center space-y-3">
                <div className="text-5xl">☁️</div>
                <div className="font-black text-sky-900 text-lg">הענן כיסה את המסגרת! זוכר כמה ראית?</div>
                <button
                  onClick={() => {
                    sound.playPop();
                    setHidden(false);
                    if (speedMs > 0) setTimeout(() => setHidden(true), speedMs);
                  }}
                  className="btn-3d bg-sky-500 text-white font-black text-sm px-5 py-2 rounded-2xl border-b-4 border-sky-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>הצץ שוב!</span>
                </button>
              </div>
            ) : (
              <RepCard
                rep={stage === 3 ? problem.promptRep : problem.rep}
                value={problem.count}
                size="lg"
              />
            )}
          </div>

          {/* Oversized Answer Buttons */}
          {stage !== 3 ? (
            <div
              className={`grid ${
                problem.choices.length === 5 ? 'grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
              } gap-3.5`}
              dir="ltr"
            >
              {problem.choices.map((c) => (
                <motion.button
                  key={c}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={(e) => handlePick(c, e)}
                  className="btn-3d bg-white hover:bg-sky-50 border-2 border-sky-300 border-b-[5px] hover:border-sky-500 rounded-3xl py-5 text-4xl font-black text-slate-900 cursor-pointer"
                >
                  <MathExpr>{c}</MathExpr>
                </motion.button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {problem.optionCards.map((card) => (
                <motion.button
                  key={`${card.value}_${card.rep}`}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => handlePick(card.value, e)}
                  className="btn-3d bg-white hover:bg-sky-50 border-2 border-sky-300 border-b-[5px] hover:border-sky-500 rounded-3xl p-4 flex items-center justify-center min-h-[104px] cursor-pointer"
                >
                  <RepCard rep={card.rep} value={card.value} size="sm" />
                </motion.button>
              ))}
            </div>
          )}

          {/* Footer Mascot + Hint */}
          <div className="pt-4 border-t-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AirplaneMascot
                planeId={progress.plane}
                equipped={progress.equipped}
                mood={feedback?.ok ? 'celebrate' : feedback?.ok === false ? 'thinking' : 'idle'}
                size={76}
              />
              <div className="text-sm sm:text-base font-extrabold text-slate-700">
                {feedback ? (
                  <span className={feedback.ok ? 'text-emerald-700 flex items-center gap-1.5' : 'text-amber-800'}>
                    {feedback.ok && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                    {feedback.msg}
                  </span>
                ) : (
                  <span>סוד הטייסים: רואים קבוצות של 5 במבט אחד, בלי לספור 1-2-3!</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setShowHint((h) => !h);
              }}
              className="btn-3d bg-amber-100 text-amber-900 font-black text-xs px-4 py-2 rounded-2xl border-b-4 border-amber-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'הסתר רמז' : 'רמז קטן?'}</span>
            </button>
          </div>

          {showHint && (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5 text-sm font-bold text-amber-950">
              💡 <BidiText text={problem.hintHe} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
