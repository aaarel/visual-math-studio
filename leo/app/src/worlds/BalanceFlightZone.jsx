import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2, Sparkles } from 'lucide-react';
import AirplaneMascot from '../components/AirplaneMascot.jsx';
import { TenFrameSVG, MathExpr, BidiText } from '../components/VisualMathCards.jsx';
import { genBalanceAddSubProblem } from '../engine/leoMathGenerators.js';
import { sound } from '../engine/sound.js';

const TOTAL_ROUNDS = 5;

export default function BalanceFlightZone({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [pKey, setPKey] = useState(0);
  const [bridged, setBridged] = useState(false); // Stage 3: moved gems to make 10!
  const [balanced, setBalanced] = useState(false); // Stage 2: wings leveled!
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const problem = useMemo(() => genBalanceAddSubProblem(stage), [stage, pKey]);

  useEffect(() => {
    setBridged(false);
    setBalanced(false);
  }, [problem]);

  const advance = () => {
    if (round >= TOTAL_ROUNDS) {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      onStageComplete({
        zoneId: 'balance',
        stage,
        stars,
        badgeUnlock: 'balance_ace',
      });
    } else {
      setRound((r) => r + 1);
      setPKey((k) => k + 1);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const targetAnswer =
    problem.kind === 'balance_scale' ? problem.missing : problem.answer;

  const handlePick = (val, e) => {
    if (feedback?.done) return;
    if (val === targetAnswer) {
      if (problem.kind === 'balance_scale') setBalanced(true);
      if (problem.kind === 'bridge_ten') setBridged(true);
      const r = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({
        zoneId: 'balance',
        origin: { x: r.left + r.width / 2, y: r.top },
        isFrame: true,
      });
      setFeedback({
        ok: true,
        done: true,
        msg:
          problem.kind === 'balance_scale'
            ? (
              <span>
                הכנפיים מאוזנות!! <MathExpr>{problem.a} + {problem.b} = {problem.c} + {problem.missing}</MathExpr>! ⚖️
              </span>
            )
            : problem.kind === 'bridge_ten'
              ? (
                <span>
                  טייס כיתה א׳!! <MathExpr>{problem.a} + {problem.b} = 10 + {problem.leftover} = {problem.answer}</MathExpr>! 🚀
                </span>
              )
              : (
                <span>
                  פצצה, ליאו!! <MathExpr>{problem.a} {problem.op} {problem.b} = {problem.answer}</MathExpr>! ✈️
                </span>
              ),
      });
      setTimeout(advance, 1150);
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({ ok: false, msg: 'כמעט! הצץ בציור למעלה ונסה שוב!' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-12 pt-2">
      <div className="frost-panel rounded-3xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-purple-100 text-purple-900 px-3 py-1 rounded-full">
            ⚖️ מאזני השלג והחיבור — שלב {stage}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {stage === 1
              ? 'חיבור וחיסור בעיניים (עד 10)'
              : stage === 2
                ? 'מאזני המטוס — סימן שווה (=) אומר איזון!'
                : 'קפיצה מעל 10 — קסם ההשלמה ל-10 (כיתה א׳!)'}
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
                    ? 'bg-purple-500 ring-4 ring-purple-200'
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
          {/* STAGE 1: Visual Add & Sub within 10 */}
          {problem.kind === 'visual_addsub' && (
            <div className="space-y-5">
              <div className="text-center space-y-1">
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-700">{problem.promptHe}</h3>
                <div className="text-5xl font-black text-slate-900">
                  <MathExpr>
                    {problem.a} {problem.op} {problem.b} = ?
                  </MathExpr>
                </div>
              </div>

              <div className="bg-gradient-to-b from-purple-50/70 to-white rounded-3xl p-6 border-2 border-purple-200 shadow-inner">
                {problem.op === '+' ? (
                  <TenFrameSVG
                    count={problem.a}
                    secondCount={problem.b}
                    size="lg"
                    primaryColor="#0284c7"
                    secondaryColor="#f59e0b"
                  />
                ) : (
                  <TenFrameSVG
                    count={problem.a}
                    crossedOut={problem.b}
                    size="lg"
                    primaryColor="#0284c7"
                  />
                )}
              </div>
            </div>
          )}

          {/* STAGE 2: Live Tilting Airplane Balance Scale (=) */}
          {problem.kind === 'balance_scale' && (
            <div className="space-y-5">
              <div className="text-center space-y-1">
                <h3 className="text-lg sm:text-xl font-black text-slate-900">{problem.promptHe}</h3>
                <div className="text-4xl sm:text-5xl font-black text-purple-950">
                  <MathExpr>
                    {problem.a} + {problem.b} = {problem.c} + {balanced ? problem.missing : '?'}
                  </MathExpr>
                </div>
              </div>

              <div className="bg-gradient-to-b from-sky-50 to-white rounded-3xl p-6 border-2 border-purple-200 shadow-inner overflow-hidden">
                <motion.div
                  animate={{ rotate: balanced ? 0 : -7 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 14 }}
                  className="max-w-lg mx-auto"
                >
                  {/* Wing cargo trays */}
                  <div className="grid grid-cols-2 gap-6 items-end mb-2" dir="ltr">
                    <div className="bg-white border-2 border-sky-300 rounded-2xl p-3 text-center shadow-sm">
                      <div className="flex flex-wrap justify-center gap-1 mb-1.5">
                        {Array.from({ length: problem.a }).map((_, i) => (
                          <span key={`a_${i}`} className="w-5 h-5 rounded-md bg-sky-500 inline-block" />
                        ))}
                        {Array.from({ length: problem.b }).map((_, i) => (
                          <span key={`b_${i}`} className="w-5 h-5 rounded-md bg-indigo-500 inline-block" />
                        ))}
                      </div>
                      <div className="font-black text-sky-900 text-xl">
                        {problem.a} + {problem.b}
                      </div>
                    </div>

                    <div className="bg-white border-2 border-amber-300 rounded-2xl p-3 text-center shadow-sm">
                      <div className="flex flex-wrap justify-center gap-1 mb-1.5">
                        {Array.from({ length: problem.c }).map((_, i) => (
                          <span key={`c_${i}`} className="w-5 h-5 rounded-md bg-amber-500 inline-block" />
                        ))}
                        {balanced ? (
                          Array.from({ length: problem.missing }).map((_, i) => (
                            <span key={`m_${i}`} className="w-5 h-5 rounded-md bg-emerald-500 inline-block" />
                          ))
                        ) : (
                          <span className="px-2.5 h-5 rounded-md bg-amber-100 border border-dashed border-amber-500 text-amber-800 text-xs font-black inline-flex items-center">
                            +?
                          </span>
                        )}
                      </div>
                      <div className="font-black text-amber-900 text-xl">
                        {problem.c} + {balanced ? problem.missing : '?'}
                      </div>
                    </div>
                  </div>

                  {/* Balance Beam */}
                  <div className={`h-4 rounded-full shadow transition-colors ${balanced ? 'bg-emerald-500' : 'bg-purple-500'}`} />
                </motion.div>

                {/* Center Equal Fulcrum */}
                <div className="flex justify-center mt-1">
                  <div
                    className={`w-14 h-12 rounded-b-2xl rounded-t-lg font-black text-3xl flex items-center justify-center text-white shadow ${
                      balanced ? 'bg-emerald-600' : 'bg-slate-700'
                    }`}
                  >
                    =
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: Make 10 Bridge (Grade 1 Readiness — Two Ten-Frames!) */}
          {problem.kind === 'bridge_ten' && (
            <div className="space-y-5">
              <div className="text-center space-y-1">
                <span className="inline-block bg-purple-100 text-purple-900 font-black text-xs px-3 py-1 rounded-full">
                  🚀 טריק כיתה א׳ — משלימים ל-10!
                </span>
                <div className="text-5xl font-black text-slate-900">
                  <MathExpr>
                    {problem.a} + {problem.b} = ?
                  </MathExpr>
                </div>
              </div>

              <div className="bg-gradient-to-b from-purple-50/70 to-white rounded-3xl p-5 border-2 border-purple-200 shadow-inner space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-5" dir="ltr">
                  <div className="text-center space-y-1.5">
                    <TenFrameSVG
                      count={problem.a}
                      secondCount={bridged ? problem.needTo10 : 0}
                      highlightEmpty={!bridged}
                      size="md"
                      primaryColor="#0284c7"
                      secondaryColor="#f59e0b"
                    />
                    <div dir="rtl" className="font-black text-xl text-sky-900">
                      {bridged ? '10 (מלא!)' : problem.a}
                    </div>
                  </div>
                  <div className="text-3xl font-black text-purple-400">+</div>
                  <div className="text-center space-y-1.5">
                    <TenFrameSVG
                      count={bridged ? problem.leftover : problem.b}
                      size="md"
                      primaryColor="#f59e0b"
                    />
                    <div className="font-black text-xl text-amber-800">
                      {bridged ? problem.leftover : problem.b}
                    </div>
                  </div>
                </div>

                {!bridged ? (
                  <div className="text-center">
                    <button
                      onClick={() => {
                        sound.playPop();
                        setBridged(true);
                      }}
                      className="btn-3d bg-gradient-to-l from-amber-400 to-orange-500 text-white font-black text-base px-6 py-3 rounded-2xl border-b-4 border-orange-700 inline-flex items-center gap-2 animate-pulse-sky cursor-pointer"
                    >
                      <Sparkles className="w-5 h-5" />
                      <span>העבר {problem.needTo10} להשלמת 10!</span>
                    </button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3 text-center font-black text-emerald-900 text-xl"
                  >
                    עכשיו זה קל!! <MathExpr className="text-2xl text-emerald-700 mx-1">10 + {problem.leftover} = ?</MathExpr>
                  </motion.div>
                )}
              </div>
            </div>
          )}

          {/* Oversized Choices */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5" dir="ltr">
            {problem.choices.map((c) => (
              <motion.button
                key={c}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                onClick={(e) => handlePick(c, e)}
                className="btn-3d bg-white hover:bg-purple-50 border-2 border-purple-300 border-b-[5px] hover:border-purple-500 rounded-3xl py-5 text-4xl font-black text-slate-900 cursor-pointer"
              >
                <MathExpr>{c}</MathExpr>
              </motion.button>
            ))}
          </div>

          {/* Footer */}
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
                  <span>סימן שווה (=) אומר ששתי כנפי המטוס מאוזנות בדיוק!</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setShowHint((h) => !h);
              }}
              className="btn-3d bg-purple-100 text-purple-900 font-black text-xs px-4 py-2 rounded-2xl border-b-4 border-purple-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'הסתר רמז' : 'רמז קטן?'}</span>
            </button>
          </div>

          {showHint && (
            <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-3.5 text-sm font-bold text-purple-950">
              💡 <BidiText text={problem.hintHe} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
