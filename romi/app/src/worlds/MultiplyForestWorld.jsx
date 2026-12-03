import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2, Sparkles } from 'lucide-react';
import { MathExpr, AreaModelSVG } from '../components/MathExpr.jsx';
import Mascot from '../components/Mascot.jsx';
import { genMultStrategyProblem, genAreaModelMultProblem } from '../engine/mathGenerators.js';
import { sound } from '../engine/sound.js';
import { triggerBurst } from '../components/ParticleCanvas.jsx';

const TOTAL_ROUNDS = 5;

export default function MultiplyForestWorld({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [problemKey, setProblemKey] = useState(0);
  const [showTrick, setShowTrick] = useState(stage === 1);
  const [areaStep, setAreaStep] = useState(0); // 0 = p1, 1 = p2, 2 = total
  const [feedback, setFeedback] = useState(null);

  const problem = useMemo(() => {
    if (stage === 2) return genAreaModelMultProblem();
    if (stage === 3 && round % 2 === 0) return genAreaModelMultProblem();
    return genMultStrategyProblem(stage === 3 ? 2 : 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, problemKey]);

  const advance = () => {
    if (round >= TOTAL_ROUNDS) {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      onStageComplete({
        worldId: 'mult',
        stage,
        stars,
        badgeUnlock: 'mult_hero',
      });
    } else {
      setRound((r) => r + 1);
      setProblemKey((k) => k + 1);
      setAreaStep(0);
      setShowTrick(stage === 1);
      setFeedback(null);
    }
  };

  const handleStrategyChoice = (val, e) => {
    if (feedback?.done) return;
    if (val === problem.answer) {
      const rect = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({ worldId: 'mult', origin: { x: rect.left + rect.width / 2, y: rect.top } });
      setFeedback({ ok: true, done: true, msg: `אלופה! ${problem.factor} × ${problem.n} = ${problem.answer}!` });
      setTimeout(advance, 950);
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowTrick(true);
      setFeedback({ ok: false, msg: 'בואי נסתכל רגע במערך הצבעוני — זה הופך את הכפל לקליל!' });
    }
  };

  const handleAreaChoice = (val, e) => {
    if (feedback?.done) return;
    const expected = areaStep === 0 ? problem.p1 : areaStep === 1 ? problem.p2 : problem.answer;
    if (val === expected) {
      const rect = e.currentTarget.getBoundingClientRect();
      if (areaStep < 2) {
        sound.playPop();
        triggerBurst('correct', { x: rect.left + rect.width / 2, y: rect.top });
        setAreaStep((s) => s + 1);
        setFeedback({
          ok: true,
          msg:
            areaStep === 0
              ? `יופי! החלק הגדול הוא ${problem.p1}. עכשיו נמצא את החלק הקטן (${problem.a} × ${problem.ones})!`
              : `מדהים! עכשיו נחבר את שני חלקי המלבן: ${problem.p1} + ${problem.p2}!`,
        });
      } else {
        onAnswerCorrect({ worldId: 'mult', origin: { x: rect.left + rect.width / 2, y: rect.top } });
        setFeedback({ ok: true, done: true, msg: `מושלם! ${problem.a} × ${problem.b} = ${problem.answer}!` });
        setTimeout(advance, 950);
      }
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowTrick(true);
      setFeedback({ ok: false, msg: 'נסי שוב — בדקי את הכפל של החלק המודגש במלבן!' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-12 pt-2">
      <div className="glass-panel rounded-3xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
            🌲 יער הכפל — שלב {stage}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-indigo-950 mt-1">
            {stage === 1
              ? 'סודות לוח הכפל (לא משננים בעיוורון!)'
              : stage === 2
                ? 'מודל השטח — כפל במלבנים חכמים'
                : 'אתגר הבוס של יער הכפל!'}
          </h2>
        </div>

        <div className="flex items-center gap-2" dir="ltr">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <div
              key={i}
              className={`w-8 h-3 rounded-full transition-all ${
                i < round - 1
                  ? 'bg-emerald-500'
                  : i === round - 1
                    ? 'bg-teal-400 ring-4 ring-teal-200'
                    : 'bg-slate-200'
              }`}
            />
          ))}
          <span className="text-xs font-extrabold text-slate-500 ml-1">
            {round}/{TOTAL_ROUNDS}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={problemKey}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -12 }}
          className="glass-panel rounded-3xl p-5 sm:p-7"
        >
          {problem.kind === 'mult_strategy' ? (
            <div className="space-y-5">
              <div className="text-center">
                <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 font-extrabold text-xs sm:text-sm px-3.5 py-1 rounded-full mb-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  {problem.strategyName}
                </div>
                <div className="text-4xl sm:text-5xl font-black text-indigo-950 my-2">
                  <MathExpr>
                    {problem.factor} × {problem.n} = ?
                  </MathExpr>
                </div>
                <p className="text-slate-600 font-bold text-sm sm:text-base">{problem.ruleHe}</p>
              </div>

              {/* Live Color-Coded Dot Array (shows the exact Greg Tang row partition!) */}
              {showTrick && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-emerald-50/80 border-2 border-emerald-200 rounded-3xl p-4 flex flex-col md:flex-row items-center justify-center gap-6"
                >
                  <div className="flex flex-col gap-1.5" dir="ltr">
                    {Array.from({ length: problem.factor === 9 ? 10 : problem.factor }).map((_, rIdx) => {
                      const isRemoved9 = problem.factor === 9 && rIdx === 9;
                      const isSecondGroup =
                        !isRemoved9 &&
                        ((problem.factor === 7 && rIdx >= 5) ||
                          (problem.factor === 6 && rIdx >= 5) ||
                          (problem.factor === 3 && rIdx >= 2) ||
                          (problem.factor === 4 && rIdx >= 2) ||
                          (problem.factor === 8 && rIdx >= 4));
                      return (
                        <div key={rIdx} className={`flex gap-1.5 ${isSecondGroup && (rIdx === 5 || rIdx === 2 || rIdx === 4) ? 'mt-1.5' : ''}`}>
                          {Array.from({ length: problem.n }).map((__, cIdx) => (
                            <div
                              key={cIdx}
                              className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full shadow-sm transition-transform ${
                                isRemoved9
                                  ? 'bg-rose-200 border-2 border-dashed border-rose-500 opacity-70'
                                  : isSecondGroup
                                    ? 'bg-amber-400 border border-amber-600'
                                    : 'bg-emerald-500 border border-emerald-700'
                              }`}
                            />
                          ))}
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-white rounded-2xl p-4 border-2 border-emerald-200 shadow-sm text-center space-y-2 max-w-xs">
                    <div className="text-xs font-extrabold text-emerald-700">{problem.steps.visualNote}</div>
                    <div className="text-2xl font-black text-indigo-900">
                      <MathExpr>{problem.steps.eqText}</MathExpr>
                    </div>
                    <div className="text-xs font-bold text-slate-600">{problem.steps.stepLabel}</div>
                  </div>
                </motion.div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {problem.choices.map((c) => (
                  <button
                    key={c}
                    onClick={(e) => handleStrategyChoice(c, e)}
                    className="btn-3d bg-white hover:bg-emerald-50 border-2 border-emerald-200 border-b-4 hover:border-emerald-400 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* AREA MODEL PARTIAL PRODUCTS */
            <div className="space-y-5">
              <div className="text-center">
                <span className="inline-block bg-teal-100 text-teal-800 font-extrabold text-xs px-3 py-1 rounded-full mb-2">
                  מודל שטח (פירוק לעשרות ויחידות)
                </span>
                <div className="text-4xl sm:text-5xl font-black text-indigo-950 my-1">
                  <MathExpr>
                    {problem.a} × {problem.b} = ?
                  </MathExpr>
                </div>
                <p className="text-indigo-700 font-bold text-base mt-1">
                  {areaStep === 0 && (
                    <>
                      שלב 1: כמה שווה החלק הסגול? <MathExpr className="text-xl text-indigo-900 mx-1">{problem.a} × {problem.tens}</MathExpr>
                    </>
                  )}
                  {areaStep === 1 && (
                    <>
                      שלב 2: כמה שווה החלק הכתום? <MathExpr className="text-xl text-amber-700 mx-1">{problem.a} × {problem.ones}</MathExpr>
                    </>
                  )}
                  {areaStep === 2 && (
                    <>
                      שלב אחרון: חברי את שני חלקי המלבן! <MathExpr className="text-xl text-emerald-700 mx-1">{problem.p1} + {problem.p2}</MathExpr>
                    </>
                  )}
                </p>
              </div>

              <div className="bg-emerald-50/60 border-2 border-emerald-100 rounded-3xl p-5">
                <AreaModelSVG
                  a={problem.a}
                  tens={problem.tens}
                  ones={problem.ones}
                  p1={problem.p1}
                  p2={problem.p2}
                  revealP1={areaStep >= 1}
                  revealP2={areaStep >= 2}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(areaStep === 0
                  ? problem.p1Choices
                  : areaStep === 1
                    ? problem.p2Choices
                    : problem.totalChoices
                ).map((c) => (
                  <button
                    key={c}
                    onClick={(e) => handleAreaChoice(c, e)}
                    className="btn-3d bg-white hover:bg-teal-50 border-2 border-teal-200 border-b-4 hover:border-teal-400 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mascot Footer */}
          <div className="mt-6 pt-4 border-t-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Mascot
                buddy={progress.buddy}
                equipped={progress.equipped}
                mood={feedback?.ok ? 'celebrate' : feedback?.ok === false ? 'thinking' : 'idle'}
                size={60}
              />
              <div className="text-sm font-bold text-slate-700">
                {feedback ? (
                  <span className={feedback.ok ? 'text-emerald-700 flex items-center gap-1' : 'text-amber-800'}>
                    {feedback.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {feedback.msg}
                  </span>
                ) : (
                  <span>ביער הכפל אנחנו תמיד מפרקות למספרים חברותיים כמו 2, 5 ו-10!</span>
                )}
              </div>
            </div>

            {problem.kind === 'mult_strategy' && (
              <button
                onClick={() => {
                  sound.playClick();
                  setShowTrick((s) => !s);
                }}
                className="btn-3d bg-emerald-100 text-emerald-900 font-extrabold text-xs px-3.5 py-2 rounded-2xl border-b-4 border-emerald-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Lightbulb className="w-4 h-4" />
                <span>{showTrick ? 'הסתירי מערך' : 'הראי לי את המערך!'}</span>
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
