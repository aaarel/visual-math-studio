import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2, Sparkles, Wand2 } from 'lucide-react';
import { MathExpr, NumberBondSVG } from '../components/MathExpr.jsx';
import Mascot from '../components/Mascot.jsx';
import {
  genVisualDivisionProblem,
  genNumberBondDivisionProblem,
  genDivisionBossProblem,
} from '../engine/mathGenerators.js';
import { sound } from '../engine/sound.js';
import { triggerBurst } from '../components/ParticleCanvas.jsx';

const TOTAL_ROUNDS = 5;

export default function DivisionValleyWorld({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [problemKey, setProblemKey] = useState(0);
  const [distributed, setDistributed] = useState(false); // Stage 1 visual animation toggle
  const [bondStep, setBondStep] = useState(0); // Stage 2: 0 = pick smart split, 1 = pick final quotient
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const problem = useMemo(() => {
    if (stage === 1) return genVisualDivisionProblem();
    if (stage === 2) return genNumberBondDivisionProblem();
    return genDivisionBossProblem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, problemKey]);

  const advance = () => {
    if (round >= TOTAL_ROUNDS) {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      onStageComplete({
        worldId: 'div',
        stage,
        stars,
        badgeUnlock: stage >= 2 ? 'div_wizard' : null,
      });
    } else {
      setRound((r) => r + 1);
      setProblemKey((k) => k + 1);
      setDistributed(false);
      setBondStep(0);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const handleCorrectFinal = (e, msg) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onAnswerCorrect({ worldId: 'div', origin: { x: rect.left + rect.width / 2, y: rect.top } });
    setFeedback({ ok: true, done: true, msg });
    setTimeout(advance, 980);
  };

  const handleWrong = (msg) => {
    sound.playGentleHint();
    setMistakes((m) => m + 1);
    setShowHint(true);
    setFeedback({ ok: false, msg });
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-12 pt-2">
      <div className="glass-panel rounded-3xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-sky-100 text-sky-800 px-3 py-1 rounded-full">
            ⚡ עמק החילוק — שלב {stage}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-indigo-950 mt-1">
            {stage === 1
              ? 'חילוק בעיניים — לחלקים ולהכלה'
              : stage === 2
                ? 'פירוק חכם לחילוק עם קשרי מספרים!'
                : 'אתגר הבוס — פירוקים ושארית!'}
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
                    ? 'bg-sky-400 ring-4 ring-sky-200'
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
          {/* STAGE 1: Visual Sharing vs Grouping */}
          {problem.kind === 'div_visual' && (
            <div className="space-y-5">
              <div className="text-center">
                <span className="inline-block bg-sky-100 text-sky-900 font-extrabold text-xs px-3 py-1 rounded-full mb-2">
                  {problem.modeTitleHe}
                </span>
                <p className="text-indigo-950 font-bold text-base sm:text-lg max-w-xl mx-auto">
                  {problem.storyHe}
                </p>
                <div className="text-4xl font-black text-sky-700 mt-2">
                  <MathExpr>
                    {problem.total} ÷ {problem.divisor} = ?
                  </MathExpr>
                </div>
              </div>

              {/* Interactive Visual Grouping Box */}
              <div className="bg-sky-50/80 border-2 border-sky-200 rounded-3xl p-4 text-center">
                {!distributed ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap justify-center gap-1.5 max-w-md mx-auto">
                      {Array.from({ length: problem.total }).map((_, idx) => (
                        <span key={idx} className="text-xl">⭐</span>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        sound.playPop();
                        setDistributed(true);
                      }}
                      className="btn-3d bg-sky-500 text-white font-extrabold text-sm px-5 py-2.5 rounded-2xl border-b-4 border-sky-700 inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Wand2 className="w-4 h-4" />
                      <span>
                        {problem.mode === 'sharing'
                          ? `חלקי את הכוכבים ל-${problem.groups} סלסלות!`
                          : `סדרי בקבוצות של ${problem.perGroup} כוכבים!`}
                      </span>
                    </button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-wrap justify-center gap-3"
                  >
                    {Array.from({ length: problem.groups }).map((_, gIdx) => (
                      <motion.div
                        key={gIdx}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: gIdx * 0.08 }}
                        className="bg-white border-2 border-sky-300 rounded-2xl p-2.5 min-w-[82px] shadow-sm"
                      >
                        <div className="text-[11px] font-bold text-sky-600 mb-1">
                          {problem.mode === 'sharing' ? `סלסלה ${gIdx + 1}` : `קופסה ${gIdx + 1}`}
                        </div>
                        <div className="flex flex-wrap justify-center gap-0.5 max-w-[74px] mx-auto">
                          {Array.from({ length: problem.perGroup }).map((__, sIdx) => (
                            <span key={sIdx} className="text-base">⭐</span>
                          ))}
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {problem.choices.map((c) => (
                  <button
                    key={c}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (c === problem.answer) {
                        handleCorrectFinal(e, `בול! ${problem.total} ÷ ${problem.divisor} = ${problem.answer}!`);
                      } else {
                        handleWrong('לחצי על הכפתור הכחול כדי לראות את החילוק בעיניים!');
                      }
                    }}
                    className="btn-3d bg-white hover:bg-sky-50 border-2 border-sky-200 border-b-4 hover:border-sky-400 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 2 (and Boss half): Greg Tang's Viral Number-Bond Division! */}
          {problem.kind === 'div_bond' && (
            <div className="space-y-5">
              <div className="text-center">
                <span className="inline-flex items-center gap-1 bg-indigo-100 text-indigo-800 font-extrabold text-xs px-3 py-1 rounded-full mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  שיטת הפירוק החכם לחילוק (בלי חילוק ארוך!)
                </span>
                <div className="text-4xl sm:text-5xl font-black text-indigo-950 my-2">
                  <MathExpr>
                    {problem.total} ÷ {problem.divisor} = ?
                  </MathExpr>
                </div>
                <p className="text-indigo-700 font-bold text-base">
                  {bondStep === 0
                    ? `איזה פירוק של ${problem.total} נותן שני מספרים שמתחלקים בקלות ב-${problem.divisor}?`
                    : `עכשיו חלקי כל חלק ב-${problem.divisor} וחברי את התוצאות!`}
                </p>
              </div>

              <div className="bg-indigo-50/70 border-2 border-indigo-100 rounded-3xl p-4 flex flex-col sm:flex-row items-center justify-center gap-6">
                <NumberBondSVG
                  whole={problem.total}
                  left={bondStep === 0 ? '?' : problem.p1}
                  right={bondStep === 0 ? '?' : problem.p2}
                  highlightLeft={bondStep === 1}
                  highlightRight={bondStep === 1}
                  accentColor="#0284c7"
                />

                {bondStep === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white rounded-2xl p-4 border-2 border-emerald-300 shadow-sm space-y-2 text-center"
                  >
                    <div className="text-xs font-extrabold text-emerald-600">שני החלקים מתחלקים בדיוק! ✓</div>
                    <div className="text-xl font-black text-emerald-700">
                      <MathExpr>
                        {problem.p1} ÷ {problem.divisor} = {problem.q1}
                      </MathExpr>
                    </div>
                    <div className="text-xl font-black text-amber-600">
                      <MathExpr>
                        {problem.p2} ÷ {problem.divisor} = {problem.q2}
                      </MathExpr>
                    </div>
                    <div className="text-base font-extrabold text-indigo-950 pt-1 border-t border-slate-100">
                      ביחד: <MathExpr>{problem.q1} + {problem.q2} = ?</MathExpr>
                    </div>
                  </motion.div>
                )}
              </div>

              {bondStep === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {problem.splitOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        if (opt.isCorrect) {
                          sound.playPop();
                          const r = e.currentTarget.getBoundingClientRect();
                          triggerBurst('correct', { x: r.left + r.width / 2, y: r.top });
                          setBondStep(1);
                          setFeedback({
                            ok: true,
                            msg: `גאונה! גם ${opt.p1} וגם ${opt.p2} מתחלקים בדיוק ב-${problem.divisor}!`,
                          });
                        } else {
                          handleWrong(
                            `שימי לב: ${opt.p1} לא מתחלק בדיוק ב-${problem.divisor}! חפשי פירוק ששני החלקים שלו הם כפולות של ${problem.divisor}.`
                          );
                        }
                      }}
                      className="btn-3d bg-white hover:bg-sky-50 border-2 border-sky-200 border-b-4 hover:border-sky-400 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                    >
                      <MathExpr>
                        {opt.p1} + {opt.p2}
                      </MathExpr>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {problem.answerChoices.map((c) => (
                    <button
                      key={c}
                      onClick={(e) => {
                        if (feedback?.done) return;
                        if (c === problem.answer) {
                          handleCorrectFinal(
                            e,
                            `וואו!! ${problem.total} ÷ ${problem.divisor} = ${problem.q1} + ${problem.q2} = ${problem.answer}!`
                          );
                        } else {
                          handleWrong(`חברי בזהירות: ${problem.q1} + ${problem.q2}!`);
                        }
                      }}
                      className="btn-3d bg-white hover:bg-emerald-50 border-2 border-emerald-300 border-b-4 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                    >
                      <MathExpr>{c}</MathExpr>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STAGE 3: Division with Remainder */}
          {problem.kind === 'div_remainder' && (
            <div className="space-y-5">
              <div className="text-center">
                <span className="inline-block bg-rose-100 text-rose-800 font-black text-xs px-3 py-1 rounded-full mb-2">
                  👑 אתגר השארית!
                </span>
                <div className="text-4xl sm:text-5xl font-black text-indigo-950 my-2">
                  <MathExpr>
                    {problem.total} ÷ {problem.divisor} = ?
                  </MathExpr>
                </div>
                <p className="text-slate-600 font-bold">
                  מצאי את הכפולה הכי קרובה של <MathExpr>{problem.divisor}</MathExpr> מתחת ל-<MathExpr>{problem.total}</MathExpr>, וכמה נשאר כשארית!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {problem.choices.map((c) => (
                  <button
                    key={c}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (c === problem.correctStr) {
                        handleCorrectFinal(
                          e,
                          `מדויק! ${problem.divisor} × ${problem.quotient} = ${problem.nearestMultiple}, ונשארת שארית ${problem.remainder}!`
                        );
                      } else {
                        handleWrong('חפשי כפולה של המחלק שקרובה אבל לא עוברת את המספר!');
                      }
                    }}
                    className="btn-3d bg-white hover:bg-indigo-50 border-2 border-indigo-200 border-b-4 rounded-2xl py-4 px-4 text-xl font-black text-indigo-950 cursor-pointer"
                  >
                    {c}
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
                  <span>חילוק הוא פשוט כפל הפוך + פירוק לחלקים נוחים!</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setShowHint((h) => !h);
              }}
              className="btn-3d bg-sky-100 text-sky-900 font-extrabold text-xs px-3.5 py-2 rounded-2xl border-b-4 border-sky-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'הסתירי רמז' : 'צריכה רמז?'}</span>
            </button>
          </div>

          {showHint && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 bg-sky-50 border-2 border-sky-200 rounded-2xl p-3.5 text-sm font-bold text-sky-950"
            >
              💡 {problem.hintHe}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
