import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Eye, Volume2, CheckCircle2 } from 'lucide-react';
import AirplaneMascot from '../components/AirplaneMascot.jsx';
import { RepCard, TenFrameSVG, BidiText, MathExpr } from '../components/VisualMathCards.jsx';
import { genSubitizeProblem, genFreshProblem, problemSignature } from '../engine/leoMathGenerators.js';
import { sound } from '../engine/sound.js';

const TOTAL_ROUNDS = 7;

const SPEED_MODES = [
  { id: 'stay', label: 'קבוע (בלי טיימר)', ms: 0 },
  { id: 'slow', label: 'פלאש 3 שניות', ms: 3000 },
  { id: 'fast', label: 'פלאש 2 שניות', ms: 2000 },
];

export default function SubitizePeakZone({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [pKey, setPKey] = useState(0);
  const [problem, setProblem] = useState(() => genSubitizeProblem(stage));
  const [speedId, setSpeedId] = useState('stay');
  const [hidden, setHidden] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [hasHeVoice, setHasHeVoice] = useState(false);

  const timerRef = useRef(null);
  const flashRef = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      clearTimeout(flashRef.current);
    };
  }, []);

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

  const speedMs = SPEED_MODES.find((s) => s.id === speedId)?.ms || 0;

  // Optional Quick-Image Flash timer (never forced on 5.5yo — default is 'stay'!)
  useEffect(() => {
    setHidden(false);
    clearTimeout(flashRef.current);
    if (speedMs <= 0 || stage === 3) return undefined;
    flashRef.current = setTimeout(() => setHidden(true), speedMs);
    return () => clearTimeout(flashRef.current);
  }, [pKey, speedMs, stage]);

  const advance = (curRound, curMistakes, curProblem) => {
    if (curRound >= TOTAL_ROUNDS) {
      const stars = curMistakes === 0 ? 3 : curMistakes <= 2 ? 2 : 1;
      onStageComplete({
        zoneId: 'subitize',
        stage,
        stars,
        badgeUnlock: 'eagle_eyes',
      });
    } else {
      const nextP = genFreshProblem(() => genSubitizeProblem(stage), problemSignature(curProblem));
      setRound(curRound + 1);
      setProblem(nextP);
      setPKey((k) => k + 1);
      setShowHint(false);
      setFeedback(null);
      setHidden(false);
    }
  };

  const handlePick = (val, e) => {
    if (feedback?.done) return;
    if (val === problem.count) {
      setHidden(false);
      clearTimeout(flashRef.current);
      const r = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({
        zoneId: 'subitize',
        origin: { x: r.left + r.width / 2, y: r.top },
        isFrame: true,
      });
      setFeedback({ ok: true, done: true, msg: `עיני נשר, ליאו!! בדיוק ${problem.count}! ✈️` });
      clearTimeout(timerRef.current);
      const snapRound = round;
      const snapMistakes = mistakes;
      const snapProblem = problem;
      timerRef.current = setTimeout(() => advance(snapRound, snapMistakes, snapProblem), 850);
    } else {
      setHidden(false);
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({ ok: false, msg: 'כמעט! הצץ שוב במסגרת — שורה מלאה תמיד שווה 5!' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-8 pt-2">
      {/* Header Banner */}
      <div className="frost-panel rounded-3xl p-3.5 sm:p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-sky-100 text-sky-900 px-3 py-1 rounded-full">
            👀 פסגת המבט המהיר — שלב {stage} מתוך 4
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {stage === 1
              ? 'מסגרת ה-5 המהירה (בלי לספור אצבע-אצבע!)'
              : stage === 2
                ? 'מסגרת ה-10 (5 למעלה ועוד...)'
                : stage === 3
                  ? 'תאומים בשמיים — התאמת כמויות!'
                  : 'מבט כפול עד 18! (10 מלא ועוד...)'}
          </h2>
        </div>

        <div className="flex items-center gap-1.5" dir="ltr">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <div
              key={i}
              className={`w-6 sm:w-7 h-3 rounded-full transition-all ${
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
          initial={{ opacity: 0, scale: 0.97, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -8 }}
          transition={{ duration: 0.16 }}
          className={`frost-panel rounded-3xl p-5 sm:p-6 space-y-4 ${feedback?.done ? 'pointer-events-none' : ''}`}
        >
          {/* Optional Flash Speed Controls on Stages 1, 2, 4 */}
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
          <div className="bg-gradient-to-b from-sky-50 to-white rounded-3xl p-5 border-2 border-sky-200 shadow-inner min-h-[152px] flex flex-col items-center justify-center">
            {hidden ? (
              <div className="text-center space-y-3">
                <div className="text-5xl">☁️</div>
                <div className="font-black text-sky-900 text-lg">הענן כיסה את המסגרת! זוכר כמה ראית?</div>
                <button
                  onClick={() => {
                    sound.playPop();
                    setHidden(false);
                    clearTimeout(flashRef.current);
                    if (speedMs > 0) flashRef.current = setTimeout(() => setHidden(true), speedMs);
                  }}
                  className="btn-3d bg-sky-500 text-white font-black text-sm px-5 py-2 rounded-2xl border-b-4 border-sky-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>הצץ שוב!</span>
                </button>
              </div>
            ) : problem.kind === 'double_ten_glance' ? (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4" dir="ltr">
                <div className="text-center space-y-1">
                  <TenFrameSVG count={10} size="md" primaryColor="#0284c7" />
                  <div className="text-xs font-black text-sky-700" dir="rtl">מסגרת מלאה = 10</div>
                </div>
                <div className="text-3xl font-black text-sky-400">+</div>
                <div className="text-center space-y-1">
                  <TenFrameSVG count={problem.extra} size="md" primaryColor="#f59e0b" />
                  <div className="text-xs font-black text-amber-700" dir="rtl">עוד כוכבים!</div>
                </div>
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
                  whileTap={{ scale: 0.94 }}
                  onClick={(e) => handlePick(c, e)}
                  className="btn-3d bg-white hover:bg-sky-50 border-2 border-sky-300 border-b-[5px] hover:border-sky-500 rounded-3xl py-4 sm:py-5 text-4xl font-black text-slate-900 cursor-pointer"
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
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => handlePick(card.value, e)}
                  className="btn-3d bg-white hover:bg-sky-50 border-2 border-sky-300 border-b-[5px] hover:border-sky-500 rounded-3xl p-4 flex items-center justify-center min-h-[100px] cursor-pointer"
                >
                  <RepCard rep={card.rep} value={card.value} size="sm" />
                </motion.button>
              ))}
            </div>
          )}

          {/* Footer Mascot + Hint */}
          <div className="pt-3 border-t-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AirplaneMascot
                planeId={progress.plane}
                equipped={progress.equipped}
                mood={feedback?.ok ? 'celebrate' : feedback?.ok === false ? 'thinking' : 'idle'}
                size={72}
              />
              <div className="text-sm sm:text-base font-extrabold text-slate-700">
                {feedback ? (
                  <span className={feedback.ok ? 'text-emerald-700 flex items-center gap-1.5' : 'text-amber-800'}>
                    {feedback.ok && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                    {feedback.msg}
                  </span>
                ) : (
                  <span>סוד הטייסים: רואים קבוצות של 5 ו-10 במבט אחד, בלי לספור 1-2-3!</span>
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
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 text-sm font-bold text-amber-950">
              💡 <BidiText text={problem.hintHe} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
