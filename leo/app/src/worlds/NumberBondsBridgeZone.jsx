import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';
import AirplaneMascot from '../components/AirplaneMascot.jsx';
import { NumberBondSVG, TenFrameSVG, MathExpr, BidiText } from '../components/VisualMathCards.jsx';
import { genNumberBondProblem, genFreshProblem, problemSignature } from '../engine/leoMathGenerators.js';
import { sound } from '../engine/sound.js';

const TOTAL_ROUNDS = 7;

export default function NumberBondsBridgeZone({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [pKey, setPKey] = useState(0);
  const [problem, setProblem] = useState(() => genNumberBondProblem(stage));
  const [leftWing, setLeftWing] = useState(() => (problem.kind === 'shift_bond' ? problem.startLeft : 3));
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const advance = (curRound, curMistakes, curProblem) => {
    if (curRound >= TOTAL_ROUNDS) {
      const stars = curMistakes === 0 ? 3 : curMistakes <= 2 ? 2 : 1;
      onStageComplete({
        zoneId: 'bonds',
        stage,
        stars,
        badgeUnlock: 'bond_builder',
      });
    } else {
      const nextP = genFreshProblem(() => genNumberBondProblem(stage), problemSignature(curProblem));
      setRound(curRound + 1);
      setProblem(nextP);
      if (nextP.kind === 'shift_bond') setLeftWing(nextP.startLeft);
      setPKey((k) => k + 1);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const targetVal = problem.kind === 'doubles_bond' ? problem.whole : problem.right;

  const handleAnswer = (val, e) => {
    if (feedback?.done) return;
    if (val === targetVal) {
      const r = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({
        zoneId: 'bonds',
        origin: { x: r.left + r.width / 2, y: r.top },
        isFrame: true,
      });
      setFeedback({
        ok: true,
        done: true,
        msg: (
          <span>
            מדהים, ליאו!! <MathExpr>{problem.left} + {problem.right} = {problem.whole}</MathExpr>! 🌉
          </span>
        ),
      });
      clearTimeout(timerRef.current);
      const snapRound = round;
      const snapMistakes = mistakes;
      const snapProblem = problem;
      timerRef.current = setTimeout(() => advance(snapRound, snapMistakes, snapProblem), 900);
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({
        ok: false,
        msg:
          problem.kind === 'shift_bond'
            ? `נסה להזיז את הארגזים בין הכנפיים עד שיש ${problem.left} בכחול — ותראה את התשובה בעיניים!`
            : problem.kind === 'doubles_bond'
              ? `ספור את שני צידי הכנפיים ביחד: ${problem.left} וגם ${problem.right}!`
              : `כמעט! בדוק כמה משבצות כתומות משלימות מ-${problem.left} עד ${problem.whole}!`,
      });
    }
  };

  const rightWing = problem.whole - leftWing;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-8 pt-2">
      <div className="frost-panel rounded-3xl p-3.5 sm:p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
            🌉 גשר חברי המספר — שלב {stage} מתוך 4
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {stage === 1
              ? 'חברי ה-5 — משחק הזזת הארגזים!'
              : stage === 2
                ? 'חברי ה-10 — הזז ארגזים בין הכנפיים!'
                : stage === 3
                  ? 'השלם את קשר המספרים (6 עד 10)'
                  : 'כנפיים תאומות! (כפולים וכמעט-כפולים)'}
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
                    ? 'bg-amber-500 ring-4 ring-amber-200'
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

          {/* Interactive Shift-1 Cargo Bay (Stages 1 & 2) */}
          {problem.kind === 'shift_bond' && (
            <div className="bg-gradient-to-b from-amber-50/80 to-white rounded-3xl p-4 border-2 border-amber-200 shadow-inner space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-11 gap-2.5 items-center" dir="ltr">
                <div className="sm:col-span-4 bg-sky-50 border-2 border-sky-300 rounded-2xl p-2.5 text-center space-y-1.5">
                  <div className="text-xs font-black text-sky-700" dir="rtl">
                    כנף כחולה ({leftWing})
                  </div>
                  <div className="flex flex-wrap justify-center gap-1 min-h-[34px] items-center">
                    {Array.from({ length: leftWing }).map((_, idx) => (
                      <motion.div
                        key={`l_${idx}`}
                        layout
                        className="w-6 h-6 rounded-md bg-sky-500 border-2 border-white shadow flex items-center justify-center text-white text-[11px] font-black"
                      >
                        ❄️
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-3 flex sm:flex-col items-center justify-center gap-1.5">
                  <button
                    disabled={leftWing <= 1}
                    onClick={() => {
                      sound.playPop();
                      setLeftWing((v) => Math.max(1, v - 1));
                    }}
                    className="btn-3d bg-amber-400 disabled:bg-slate-200 text-amber-950 disabled:text-slate-400 font-black text-xs px-3 py-1.5 rounded-xl border-b-4 border-amber-600 disabled:border-slate-300 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>הזז 1</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <div className="font-black text-slate-700 text-xs bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                    {leftWing} + {rightWing} = {problem.whole}
                  </div>
                  <button
                    disabled={rightWing <= 1}
                    onClick={() => {
                      sound.playPop();
                      setLeftWing((v) => Math.min(problem.whole - 1, v + 1));
                    }}
                    className="btn-3d bg-sky-500 disabled:bg-slate-200 text-white disabled:text-slate-400 font-black text-xs px-3 py-1.5 rounded-xl border-b-4 border-sky-700 disabled:border-slate-300 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>הזז 1</span>
                  </button>
                </div>

                <div className="sm:col-span-4 bg-orange-50 border-2 border-orange-300 rounded-2xl p-2.5 text-center space-y-1.5">
                  <div className="text-xs font-black text-orange-700" dir="rtl">
                    כנף כתומה ({rightWing})
                  </div>
                  <div className="flex flex-wrap justify-center gap-1 min-h-[34px] items-center">
                    {Array.from({ length: rightWing }).map((_, idx) => (
                      <motion.div
                        key={`r_${idx}`}
                        layout
                        className="w-6 h-6 rounded-md bg-orange-500 border-2 border-white shadow flex items-center justify-center text-white text-[11px] font-black"
                      >
                        ⭐
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-amber-200/70 flex flex-col sm:flex-row items-center justify-center gap-5">
                <div className="w-48">
                  <NumberBondSVG
                    whole={problem.whole}
                    left={problem.left}
                    right={feedback?.done ? problem.right : '?'}
                    highlightRight={Boolean(feedback?.done)}
                  />
                </div>
                <div className="text-center space-y-0.5">
                  <div className="text-xs font-extrabold text-slate-600">התרגיל שלנו:</div>
                  <div className="text-3xl sm:text-4xl font-black text-slate-900">
                    <MathExpr>
                      {problem.left} + {feedback?.done ? problem.right : '?'} = {problem.whole}
                    </MathExpr>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stage 3: Complete Number Bond + Dual-Color Ten-Frame Visual */}
          {problem.kind === 'complete_bond' && (
            <div className="bg-gradient-to-b from-amber-50/80 to-white rounded-3xl p-5 border-2 border-amber-200 shadow-inner flex flex-col md:flex-row items-center justify-center gap-8">
              <NumberBondSVG
                whole={problem.whole}
                left={problem.left}
                right={feedback?.done ? problem.right : '?'}
                highlightRight={Boolean(feedback?.done)}
              />
              <div className="space-y-3 text-center">
                <TenFrameSVG
                  count={problem.left}
                  secondCount={showHint || feedback?.done ? problem.right : 0}
                  size="md"
                />
                <div className="text-3xl font-black text-slate-900">
                  <MathExpr>
                    {problem.left} + {feedback?.done ? problem.right : '?'} = {problem.whole}
                  </MathExpr>
                </div>
              </div>
            </div>
          )}

          {/* Stage 4: Twin-Wing Doubles & Near-Doubles! */}
          {problem.kind === 'doubles_bond' && (
            <div className="bg-gradient-to-b from-amber-50/80 to-white rounded-3xl p-5 border-2 border-amber-200 shadow-inner space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5" dir="ltr">
                <div className="bg-sky-50 border-2 border-sky-300 rounded-2xl p-3.5 text-center min-w-[155px] space-y-2">
                  <div className="text-xs font-black text-sky-800" dir="rtl">כנף שמאל ({problem.left})</div>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {Array.from({ length: problem.left }).map((_, idx) => (
                      <div key={idx} className="w-8 h-8 rounded-lg bg-sky-500 border-2 border-white shadow flex items-center justify-center text-white font-black">
                        ❄️
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-4xl font-black text-amber-500">+</div>
                <div className="bg-orange-50 border-2 border-orange-300 rounded-2xl p-3.5 text-center min-w-[155px] space-y-2">
                  <div className="text-xs font-black text-orange-800" dir="rtl">כנף ימין ({problem.right})</div>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {Array.from({ length: problem.right }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`w-8 h-8 rounded-lg border-2 border-white shadow flex items-center justify-center text-white font-black ${
                          problem.isNearDouble && idx === problem.right - 1 ? 'bg-emerald-500 ring-2 ring-emerald-300' : 'bg-orange-500'
                        }`}
                      >
                        {problem.isNearDouble && idx === problem.right - 1 ? '✨' : '⭐'}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="text-center text-4xl font-black text-slate-900">
                <MathExpr>
                  {problem.left} + {problem.right} = {feedback?.done ? problem.whole : '?'}
                </MathExpr>
              </div>
            </div>
          )}

          {/* Answer Choices */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5" dir="ltr">
            {problem.choices.map((c) => (
              <motion.button
                key={c}
                whileTap={{ scale: 0.94 }}
                onClick={(e) => handleAnswer(c, e)}
                className="btn-3d bg-white hover:bg-amber-50 border-2 border-amber-300 border-b-[5px] hover:border-amber-500 rounded-3xl py-4 sm:py-5 text-4xl font-black text-slate-900 cursor-pointer"
              >
                <MathExpr>{c}</MathExpr>
              </motion.button>
            ))}
          </div>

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
                  <span>
                    {stage === 4
                      ? 'טריק התאומים: כשזוכרים 4+4=8 או 5+5=10, כל תרגיל הופך לסופר-מהיר!'
                      : 'כשמזיזים ארגז אחד מכנף לכנף — המספרים משתנים אבל השלם תמיד נשאר אותו דבר!'}
                  </span>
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
