import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Sparkles, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { MathExpr, NumberBondSVG } from '../components/MathExpr.jsx';
import Mascot from '../components/Mascot.jsx';
import {
  genMakeTensProblem,
  genFunnyNumberSubProblem,
  genSmartAddSubBossProblem,
} from '../engine/mathGenerators.js';
import { sound } from '../engine/sound.js';
import { triggerBurst } from '../components/ParticleCanvas.jsx';

const TOTAL_ROUNDS = 5;

export default function MagicAddSubWorld({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [problemKey, setProblemKey] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null); // { ok, msg }

  // Generate current problem
  const problem = useMemo(() => {
    if (stage === 1) return genMakeTensProblem();
    if (stage === 2) return genFunnyNumberSubProblem();
    return genSmartAddSubBossProblem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, problemKey]);

  // Stage 1 sub-step: 0 = pick part1 to make anchor, 1 = pick final answer
  const [step, setStep] = useState(0);

  // Stage 2 Funny Numbers interactive place-value discs state
  const [shiftedH, setShiftedH] = useState(false);
  const [shiftedT, setShiftedT] = useState(false);

  const curH = problem.kind === 'funny_sub' ? problem.aHundreds - (shiftedH ? 1 : 0) : 0;
  const curT =
    problem.kind === 'funny_sub'
      ? problem.aTens + (shiftedH ? 10 : 0) - (shiftedT ? 1 : 0)
      : 0;
  const curO = problem.kind === 'funny_sub' ? problem.aOnes + (shiftedT ? 10 : 0) : 0;
  const funnyReady =
    problem.kind === 'funny_sub' &&
    curO >= problem.bOnes &&
    curT >= problem.bTens &&
    curH >= problem.bHundreds;

  const advanceRound = () => {
    if (round >= TOTAL_ROUNDS) {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      onStageComplete({
        worldId: 'addsub',
        stage,
        stars,
        badgeUnlock: stage === 2 ? 'funny_master' : null,
      });
    } else {
      setRound((r) => r + 1);
      setProblemKey((k) => k + 1);
      setStep(0);
      setShiftedH(false);
      setShiftedT(false);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const handleStep1Pick = (val, e) => {
    if (val === problem.part1) {
      sound.playPop();
      const rect = e.currentTarget.getBoundingClientRect();
      triggerBurst('correct', { x: rect.left + rect.width / 2, y: rect.top });
      setStep(1);
      setFeedback({ ok: true, msg: `מצוין! פירקנו את ${problem.splitTarget} ל-${problem.part1} ו-${problem.part2} והגענו בדיוק ל-${problem.friendlyAnchor}!` });
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({ ok: false, msg: `כמעט! בדקי כמה בדיוק צריך כדי להגיע ל-${problem.friendlyAnchor}.` });
    }
  };

  const handleFinalAnswer = (val, e) => {
    if (feedback?.done) return;
    if (val === problem.answer) {
      const rect = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({ worldId: 'addsub', origin: { x: rect.left + rect.width / 2, y: rect.top } });
      setFeedback({ ok: true, done: true, msg: 'בול פגיעה! פתרון חכם ומהיר!' });
      setTimeout(advanceRound, 950);
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({ ok: false, msg: 'לא נורא! בואי נציץ ברמז הוויזואלי וננסה שוב.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-12 pt-2">
      {/* Progress Header */}
      <div className="glass-panel rounded-3xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
            🪄 אי הקסם — שלב {stage}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-indigo-950 mt-1">
            {stage === 1
              ? 'השלמה לעשרת ומאה שלמה'
              : stage === 2
                ? 'מספרים מצחיקים — העברת עשרת ומאה!'
                : 'אתגר הבוס — טריקים של גרג טנג!'}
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
                    ? 'bg-amber-400 ring-4 ring-amber-200'
                    : 'bg-slate-200'
              }`}
            />
          ))}
          <span className="text-xs font-extrabold text-slate-500 ml-1">
            {round}/{TOTAL_ROUNDS}
          </span>
        </div>
      </div>

      {/* Main Interactive Arena Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={problemKey}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -12 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          className="glass-panel rounded-3xl p-5 sm:p-7"
        >
          {/* STAGE 1: Make 10 / 10s / 100s Guided Number Bond */}
          {stage === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-block bg-amber-100 text-amber-900 font-bold text-xs px-3 py-1 rounded-full mb-3">
                  {problem.strategyLabel}
                </div>
                <div className="text-4xl sm:text-5xl font-black text-indigo-950 mb-2">
                  <MathExpr>
                    {problem.a} {problem.op} {problem.b} = ?
                  </MathExpr>
                </div>
                <p className="text-indigo-700 font-bold text-base sm:text-lg">
                  {step === 0
                    ? problem.promptHe
                    : `עכשיו חשבי בקלות: `}
                  {step === 1 && (
                    <MathExpr className="text-2xl text-emerald-700 mx-1">
                      {problem.friendlyAnchor} {problem.op} {problem.part2} = ?
                    </MathExpr>
                  )}
                </p>
              </div>

              {/* Visual Number Bond */}
              <div className="bg-indigo-50/70 rounded-3xl p-4 border-2 border-indigo-100 flex flex-col sm:flex-row items-center justify-center gap-6">
                <div className="text-center">
                  <div className="text-xs font-bold text-slate-500 mb-1">פירוק המספר {problem.splitTarget}</div>
                  <NumberBondSVG
                    whole={problem.splitTarget}
                    left={step === 0 ? '?' : problem.part1}
                    right={step === 0 ? '?' : problem.part2}
                    highlightLeft={step === 1}
                    highlightRight={step === 1}
                    accentColor="#f97316"
                  />
                </div>
                {step === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white rounded-2xl p-4 border-2 border-emerald-300 shadow-sm text-center space-y-1.5"
                  >
                    <div className="text-xs font-extrabold text-emerald-600">שלב ראשון הושלם ✓</div>
                    <div className="text-xl font-black text-indigo-900">
                      <MathExpr>
                        {problem.a} {problem.op} {problem.part1} = {problem.friendlyAnchor}
                      </MathExpr>
                    </div>
                    <div className="text-lg font-extrabold text-amber-600">
                      <MathExpr>
                        {problem.friendlyAnchor} {problem.op} {problem.part2} = ?
                      </MathExpr>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Choice Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(step === 0 ? problem.step1Choices : problem.answerChoices).map((choice) => (
                  <button
                    key={choice}
                    onClick={(e) => (step === 0 ? handleStep1Pick(choice, e) : handleFinalAnswer(choice, e))}
                    className="btn-3d bg-white hover:bg-amber-50 border-2 border-indigo-200 border-b-4 hover:border-amber-400 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                  >
                    <MathExpr>{choice}</MathExpr>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 2: Interactive Funny Numbers (Click Base-10 Discs to Explode & Shift!) */}
          {stage === 2 && (
            <div className="space-y-5">
              <div className="text-center">
                <span className="inline-block bg-purple-100 text-purple-800 font-bold text-xs px-3 py-1 rounded-full mb-2">
                  🎩 {problem.strategyLabel}
                </span>
                <div className="text-4xl sm:text-5xl font-black text-indigo-950">
                  <MathExpr>
                    {problem.a} − {problem.b} = ?
                  </MathExpr>
                </div>
                <p className="text-slate-600 font-bold mt-1.5 text-sm sm:text-base">
                  {!funnyReady
                    ? 'לחצי על העיגולים הזוהרים כדי להמיר מאה ל-10 עשרות או עשרת ל-10 יחידות!'
                    : 'מעולה!! עכשיו יש מספיק בכל טור — חשבי את ההפרש בקלות!'}
                </p>
              </div>

              {/* Interactive Place Value Columns (LTR for Hundreds -> Tens -> Ones!) */}
              <div dir="ltr" className={`grid ${problem.digits === 3 ? 'grid-cols-3' : 'grid-cols-2'} gap-3 bg-gradient-to-b from-slate-50 to-indigo-50/70 p-4 rounded-3xl border-2 border-indigo-100`}>
                {problem.digits === 3 && (
                  <div className="bg-white rounded-2xl p-3 border-2 border-violet-200 text-center flex flex-col justify-between">
                    <div className="text-xs font-extrabold text-violet-600" dir="rtl">מאות (100)</div>
                    <div className="text-3xl font-black text-violet-900 my-1">{curH}</div>
                    <div className="text-xs font-bold text-slate-500 mb-2">
                      − {problem.bHundreds} {funnyReady && <span className="text-emerald-600 font-black">= {curH - problem.bHundreds}</span>}
                    </div>
                    <button
                      disabled={shiftedH || curH <= problem.bHundreds}
                      onClick={() => {
                        sound.playPop();
                        setShiftedH(true);
                      }}
                      className={`btn-3d text-xs font-extrabold py-2 px-2 rounded-xl border-b-4 ${
                        !shiftedH && problem.needsHundredShift
                          ? 'bg-violet-500 text-white border-violet-700 animate-pulse-glow cursor-pointer'
                          : 'bg-slate-100 text-slate-400 border-slate-200 cursor-default'
                      }`}
                      dir="rtl"
                    >
                      {shiftedH ? 'הועברה מאה ✓' : 'העבירי מאה →'}
                    </button>
                  </div>
                )}

                <div className="bg-white rounded-2xl p-3 border-2 border-sky-200 text-center flex flex-col justify-between">
                  <div className="text-xs font-extrabold text-sky-600" dir="rtl">עשרות (10)</div>
                  <motion.div
                    key={curT}
                    initial={{ scale: 1.25 }}
                    animate={{ scale: 1 }}
                    className={`text-3xl font-black my-1 ${curT < problem.bTens ? 'text-rose-500' : 'text-sky-900'}`}
                  >
                    {curT}
                  </motion.div>
                  <div className="text-xs font-bold text-slate-500 mb-2">
                    − {problem.bTens} {funnyReady && <span className="text-emerald-600 font-black">= {curT - problem.bTens}</span>}
                  </div>
                  <button
                    disabled={shiftedT}
                    onClick={() => {
                      sound.playPop();
                      setShiftedT(true);
                    }}
                    className={`btn-3d text-xs font-extrabold py-2 px-2 rounded-xl border-b-4 ${
                      !shiftedT
                        ? 'bg-sky-500 text-white border-sky-700 animate-pulse-glow cursor-pointer'
                        : 'bg-slate-100 text-slate-400 border-slate-200 cursor-default'
                    }`}
                    dir="rtl"
                  >
                    {shiftedT ? 'הועברה עשרת ✓' : 'העבירי עשרת →'}
                  </button>
                </div>

                <div className="bg-white rounded-2xl p-3 border-2 border-amber-200 text-center flex flex-col justify-between">
                  <div className="text-xs font-extrabold text-amber-600" dir="rtl">יחידות (1)</div>
                  <motion.div
                    key={curO}
                    initial={{ scale: 1.25 }}
                    animate={{ scale: 1 }}
                    className={`text-3xl font-black my-1 ${curO < problem.bOnes ? 'text-rose-500' : 'text-amber-900'}`}
                  >
                    {curO}
                  </motion.div>
                  <div className="text-xs font-bold text-slate-500 mb-2">
                    − {problem.bOnes} {funnyReady && <span className="text-emerald-600 font-black">= {curO - problem.bOnes}</span>}
                  </div>
                  <div className="text-xs font-bold py-2 rounded-xl bg-amber-50 text-amber-700" dir="rtl">
                    {curO >= problem.bOnes ? 'יש מספיק! ✓' : 'חסרות יחידות!'}
                  </div>
                </div>
              </div>

              {/* Funny Number Summary Banner once shifted */}
              {funnyReady && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3.5 text-center font-bold text-emerald-900 text-sm sm:text-base">
                    <Sparkles className="w-4 h-4 inline ml-1 text-emerald-600" />
                    המספר המצחיק של <MathExpr>{problem.a}</MathExpr> הוא:{' '}
                    {problem.digits === 3 && (
                      <>
                        <MathExpr className="text-violet-700">{curH * 100}</MathExpr> +{' '}
                      </>
                    )}
                    <MathExpr className="text-sky-700">{curT * 10}</MathExpr> +{' '}
                    <MathExpr className="text-amber-700">{curO}</MathExpr> — עכשיו בחרי את התשובה!
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {problem.answerChoices.map((choice) => (
                      <button
                        key={choice}
                        onClick={(e) => handleFinalAnswer(choice, e)}
                        className="btn-3d bg-white hover:bg-emerald-50 border-2 border-emerald-300 border-b-4 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                      >
                        <MathExpr>{choice}</MathExpr>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* STAGE 3: Boss Mental Math Tricks */}
          {stage === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <span className="inline-block bg-rose-100 text-rose-800 font-black text-xs px-3 py-1 rounded-full mb-2">
                  👑 {problem.badgeHe}
                </span>
                <div className="text-4xl sm:text-5xl font-black text-indigo-950 my-2">
                  <MathExpr>{problem.expr} = ?</MathExpr>
                </div>
                <p className="text-indigo-800 font-bold text-base max-w-xl mx-auto">
                  {problem.questionHe}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {problem.choices.map((choice) => (
                  <button
                    key={choice}
                    onClick={(e) => handleFinalAnswer(choice, e)}
                    className="btn-3d bg-white hover:bg-rose-50 border-2 border-rose-200 border-b-4 hover:border-rose-400 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                  >
                    <MathExpr>{choice}</MathExpr>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mascot Feedback & Hint Drawer */}
          <div className="mt-6 pt-4 border-t-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Mascot
                buddy={progress.buddy}
                equipped={progress.equipped}
                mood={feedback?.ok ? 'celebrate' : feedback?.ok === false ? 'thinking' : 'idle'}
                size={62}
              />
              <div className="text-sm font-bold text-slate-700 max-w-lg">
                {feedback ? (
                  <span className={feedback.ok ? 'text-emerald-700 flex items-center gap-1' : 'text-amber-800'}>
                    {feedback.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {feedback.msg}
                  </span>
                ) : (
                  <span>חשבי חכם, בלי למהר — העיניים רואות את הדרך הקלה!</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setShowHint((h) => !h);
              }}
              className="btn-3d shrink-0 bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-xs px-3.5 py-2 rounded-2xl border-b-4 border-amber-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'הסתירי רמז' : 'צריכה רמז?'}</span>
            </button>
          </div>

          {showHint && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5 text-sm font-bold text-amber-950 flex items-start gap-2"
            >
              <ArrowLeft className="w-4 h-4 mt-0.5 text-amber-600 shrink-0" />
              <span>{problem.hintHe}</span>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
