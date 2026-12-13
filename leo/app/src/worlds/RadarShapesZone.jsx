import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2 } from 'lucide-react';
import AirplaneMascot from '../components/AirplaneMascot.jsx';
import { ShapeRadarSVG, TenFrameSVG, MathExpr, BidiText } from '../components/VisualMathCards.jsx';
import { genShapesPatternsProblem, genFreshProblem, problemSignature } from '../engine/leoMathGenerators.js';
import { sound } from '../engine/sound.js';

const TOTAL_ROUNDS = 7;

function ShapeMiniIcon({ id }) {
  return (
    <svg viewBox="0 0 44 44" className="w-10 h-10 mx-auto mb-1.5" dir="ltr">
      {id === 'circle' && <circle cx="22" cy="22" r="15" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3.5" />}
      {id === 'triangle' && <polygon points="22,6 38,36 6,36" fill="#ffe4e6" stroke="#e11d48" strokeWidth="3.5" strokeLinejoin="round" />}
      {id === 'square' && <rect x="8" y="8" width="28" height="28" rx="3" fill="#dbeafe" stroke="#2563eb" strokeWidth="3.5" />}
      {id === 'rectangle' && <rect x="4" y="12" width="36" height="20" rx="3" fill="#fef3c7" stroke="#d97706" strokeWidth="3.5" />}
    </svg>
  );
}

export default function RadarShapesZone({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [pKey, setPKey] = useState(0);
  const [problem, setProblem] = useState(() => genShapesPatternsProblem(stage));
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const advance = (curRound, curMistakes, curProblem) => {
    if (curRound >= TOTAL_ROUNDS) {
      const stars = curMistakes === 0 ? 3 : curMistakes <= 2 ? 2 : 1;
      onStageComplete({
        zoneId: 'radar',
        stage,
        stars,
        badgeUnlock: 'radar_hero',
      });
    } else {
      const nextP = genFreshProblem(() => genShapesPatternsProblem(stage), problemSignature(curProblem));
      setRound(curRound + 1);
      setProblem(nextP);
      setPKey((k) => k + 1);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const winRound = (e, msg) => {
    const r = e.currentTarget.getBoundingClientRect();
    onAnswerCorrect({
      zoneId: 'radar',
      origin: { x: r.left + r.width / 2, y: r.top },
      isShape: true,
    });
    setFeedback({ ok: true, done: true, msg });
    clearTimeout(timerRef.current);
    const snapRound = round;
    const snapMistakes = mistakes;
    const snapProblem = problem;
    timerRef.current = setTimeout(() => advance(snapRound, snapMistakes, snapProblem), 900);
  };

  const nudge = (msg) => {
    sound.playGentleHint();
    setMistakes((m) => m + 1);
    setShowHint(true);
    setFeedback({ ok: false, msg });
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-8 pt-2">
      <div className="frost-panel rounded-3xl p-3.5 sm:p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-rose-100 text-rose-900 px-3 py-1 rounded-full">
            🧭 מכ"ם צורות ודפוסים — שלב {stage} מתוך 4
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {stage === 1
              ? 'צורות מסתובבות על מכ"ם המטוס!'
              : stage === 2
                ? 'איזה מטוס סוחב יותר ארגזי שלג?'
                : stage === 3
                  ? 'השלם את הדפוס על מסלול ההמראה!'
                  : 'בלש הפינות וספירה בקפיצות (+2 / +5 / +10)!'}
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
                    ? 'bg-rose-500 ring-4 ring-rose-200'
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
          <div className="text-center">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">{problem.promptHe}</h3>
          </div>

          {/* STAGE 1: Rotated 2D Shape Detective */}
          {problem.kind === 'rotated_shape' && (
            <div className="space-y-4">
              <ShapeRadarSVG
                shapeId={problem.shapeId}
                rotation={problem.rotation}
                color={problem.color}
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {problem.options.map((opt) => (
                  <motion.button
                    key={opt.id}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (opt.id === problem.shapeId) {
                        winRound(e, `כל הכבוד!! זה ${opt.nameHe} — גם כשהוא מסובב! 🧭`);
                      } else {
                        nudge(problem.hintHe);
                      }
                    }}
                    className="btn-3d bg-white hover:bg-rose-50 border-2 border-rose-200 border-b-[5px] hover:border-rose-400 rounded-3xl py-4 px-3 text-center cursor-pointer"
                  >
                    <ShapeMiniIcon id={opt.id} />
                    <div className="text-xl font-black text-slate-900">{opt.nameHe}</div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 2: Visual Comparison */}
          {problem.kind === 'visual_compare' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" dir="ltr">
                <div className="bg-sky-50 border-2 border-sky-300 rounded-3xl p-4 text-center space-y-2">
                  <div className="text-sm font-black text-sky-800" dir="rtl">✈️ המטוס הכחול</div>
                  <TenFrameSVG count={problem.leftVal} size="md" primaryColor="#0284c7" />
                </div>
                <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-4 text-center space-y-2">
                  <div className="text-sm font-black text-amber-800" dir="rtl">✈️ המטוס הכתום</div>
                  <TenFrameSVG count={problem.rightVal} size="md" primaryColor="#f59e0b" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[
                  { id: 'left', label: 'במטוס הכחול יש יותר!', bg: 'hover:bg-sky-50 border-sky-300 text-sky-900' },
                  { id: 'equal', label: 'שווים בדיוק! (=)', bg: 'hover:bg-emerald-50 border-emerald-300 text-emerald-900' },
                  { id: 'right', label: 'במטוס הכתום יש יותר!', bg: 'hover:bg-amber-50 border-amber-300 text-amber-900' },
                ].map((opt) => (
                  <motion.button
                    key={opt.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (opt.id === problem.correctRelation) {
                        winRound(
                          e,
                          `עיני טייס חדות!! (${problem.leftVal} מול ${problem.rightVal}) ✈️`
                        );
                      } else {
                        nudge(problem.hintHe);
                      }
                    }}
                    className={`btn-3d bg-white border-2 border-b-[5px] rounded-3xl py-4 px-3 font-black text-lg cursor-pointer ${opt.bg}`}
                  >
                    {opt.label}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 3: Pattern Completion */}
          {(problem.kind === 'pattern_icon' || problem.kind === 'pattern_num') && (
            <div className="space-y-4">
              <div
                dir="ltr"
                className="bg-gradient-to-b from-sky-50 to-white border-2 border-sky-200 rounded-3xl p-5 flex flex-wrap items-center justify-center gap-3 shadow-inner"
              >
                {problem.seq.map((item, idx) => (
                  <div
                    key={idx}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border-2 border-sky-300 shadow-sm flex items-center justify-center text-3xl sm:text-4xl font-black text-slate-900"
                  >
                    {item}
                  </div>
                ))}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-amber-100 border-[3px] border-dashed border-amber-500 flex items-center justify-center text-3xl sm:text-4xl font-black text-amber-700">
                  {feedback?.done ? problem.answer : '?'}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5" dir="ltr">
                {problem.choices.map((c, idx) => (
                  <motion.button
                    key={idx}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (c === problem.answer) {
                        winRound(e, `פיצחת את הדפוס, ליאו!! המסלול פתוח להמראה! 🛫`);
                      } else {
                        nudge(problem.hintHe);
                      }
                    }}
                    className="btn-3d bg-white hover:bg-rose-50 border-2 border-rose-200 border-b-[5px] hover:border-rose-400 rounded-3xl py-4 sm:py-5 text-4xl font-black text-slate-900 cursor-pointer"
                  >
                    {typeof c === 'number' ? <MathExpr>{c}</MathExpr> : c}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 4A: Polygon Corners / Sides Detective (3, 4, 5, 6 sides!) */}
          {problem.kind === 'shape_sides' && (
            <div className="space-y-4">
              <ShapeRadarSVG
                shapeId={problem.shapeId}
                rotation={problem.rotation}
                color={problem.color}
              />

              <div className="grid grid-cols-4 gap-3.5" dir="ltr">
                {problem.choices.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (c === problem.answer) {
                        winRound(e, `בלש על!! ל${problem.nameHe} יש בדיוק ${problem.answer} צלעות ופינות! 🧭`);
                      } else {
                        nudge(problem.hintHe);
                      }
                    }}
                    className="btn-3d bg-white hover:bg-rose-50 border-2 border-rose-200 border-b-[5px] hover:border-rose-400 rounded-3xl py-4 sm:py-5 text-4xl font-black text-slate-900 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 4B: Visual Skip-Counting Cargo Boxes (+2, +5, +10!) */}
          {problem.kind === 'skip_count_cargo' && (
            <div className="space-y-4">
              <div
                dir="ltr"
                className="bg-gradient-to-b from-rose-50/70 to-white border-2 border-rose-200 rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-center gap-3 shadow-inner"
              >
                {Array.from({ length: problem.groups }).map((_, gIdx) => (
                  <div
                    key={gIdx}
                    className="bg-white border-2 border-sky-300 rounded-2xl p-3 shadow-sm text-center min-w-[96px]"
                  >
                    {problem.groupSize === 10 ? (
                      <TenFrameSVG count={10} size="sm" primaryColor="#0284c7" />
                    ) : (
                      <div className="flex flex-wrap justify-center gap-1 max-w-[84px] mx-auto py-1">
                        {Array.from({ length: problem.groupSize }).map((_, dIdx) => (
                          <span
                            key={dIdx}
                            className="w-5 h-5 rounded-full bg-amber-400 border border-amber-600 inline-block"
                          />
                        ))}
                      </div>
                    )}
                    <div className="text-sm font-black text-sky-900 mt-1">
                      <MathExpr>+{problem.groupSize}</MathExpr>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5" dir="ltr">
                {problem.choices.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (c === problem.answer) {
                        winRound(
                          e,
                          `אלוף הקפיצות!! ${problem.groups} קבוצות של ${problem.groupSize} זה ${problem.answer}! 🚀`
                        );
                      } else {
                        nudge(problem.hintHe);
                      }
                    }}
                    className="btn-3d bg-white hover:bg-rose-50 border-2 border-rose-200 border-b-[5px] hover:border-rose-400 rounded-3xl py-4 sm:py-5 text-4xl font-black text-slate-900 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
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
                  <span>צורה נשארת אותה צורה גם כשהמטוס עושה לופ באוויר!</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setShowHint((h) => !h);
              }}
              className="btn-3d bg-rose-100 text-rose-900 font-black text-xs px-4 py-2 rounded-2xl border-b-4 border-rose-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'הסתר רמז' : 'רמז קטן?'}</span>
            </button>
          </div>

          {showHint && (
            <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3 text-sm font-bold text-rose-950">
              💡 <BidiText text={problem.hintHe} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
