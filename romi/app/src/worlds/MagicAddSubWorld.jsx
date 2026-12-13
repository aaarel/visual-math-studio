import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Sparkles, ArrowLeft, CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import { MathExpr, BidiText, NumberBondSVG } from '../components/MathExpr.jsx';
import Mascot from '../components/Mascot.jsx';
import {
  genMakeTensProblem,
  genFunnyNumberSubProblem,
  genSmartAddSubBossProblem,
} from '../engine/mathGenerators.js';
import { sound } from '../engine/sound.js';
import { triggerBurst } from '../components/ParticleCanvas.jsx';

const TOTAL_ROUNDS = 5;

function makeStageProblem(stage, roundNum) {
  if (stage === 1) return genMakeTensProblem();
  // Scaffold Funny Numbers gently: Rounds 1-2 are 2-digit (e.g. 62 - 38), Rounds 3-5 are 3-digit (e.g. 532 - 258)!
  if (stage === 2) return genFunnyNumberSubProblem(Math.random, roundNum <= 2 ? 2 : 3);
  return genSmartAddSubBossProblem();
}

/** Visual bank-note / coin chips for Funny Numbers so Romi SEES 100s, 10s, and 1s physically! */
function PlaceValueChips({ count, unit, bgClass, textClass, borderClass }) {
  const shown = Math.min(count, 16);
  return (
    <div className="flex flex-wrap justify-center gap-1 min-h-[40px] items-center py-1" dir="ltr">
      {Array.from({ length: shown }).map((_, idx) => (
        <motion.span
          key={`${unit}_${idx}`}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.14 }}
          className={`inline-flex items-center justify-center font-black border shadow-xs select-none ${
            unit === 1
              ? 'w-6 h-6 rounded-full text-[11px]'
              : unit === 10
                ? 'px-1.5 h-6 rounded-md text-[11px]'
                : 'px-2 h-6 rounded-md text-[11px]'
          } ${bgClass} ${textClass} ${borderClass}`}
        >
          {unit}
        </motion.span>
      ))}
    </div>
  );
}

export default function MagicAddSubWorld({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [problemKey, setProblemKey] = useState(0);
  const [problem, setProblem] = useState(() => makeStageProblem(stage, 1));
  const [showHint, setShowHint] = useState(false);
  const [showLesson, setShowLesson] = useState(stage === 2); // Auto-open crystal-clear 10s mini-guide on Funny Numbers Round 1!
  const [feedback, setFeedback] = useState(null); // { ok, msg, done }

  // Stage 1 sub-step: 0 = pick part1 to make anchor, 1 = pick final answer
  const [step, setStep] = useState(0);

  // Stage 2 Funny Numbers interactive bill-breaking state
  const [shiftedH, setShiftedH] = useState(false);
  const [shiftedT, setShiftedT] = useState(false);

  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const curH = problem.kind === 'funny_sub' ? problem.aHundreds - (shiftedH ? 1 : 0) : 0;
  const curT =
    problem.kind === 'funny_sub'
      ? problem.aTens + (shiftedH ? 10 : 0) - (shiftedT ? 1 : 0)
      : 0;
  const curO = problem.kind === 'funny_sub' ? problem.aOnes + (shiftedT ? 10 : 0) : 0;

  const hVal = curH * 100;
  const tVal = curT * 10;
  const oVal = curO;
  const bHVal = (problem.bHundreds || 0) * 100;
  const bTVal = (problem.bTens || 0) * 10;
  const bOVal = problem.bOnes || 0;

  const onesEnough = problem.kind === 'funny_sub' && curO >= problem.bOnes;
  const tensEnough = problem.kind === 'funny_sub' && curT >= problem.bTens;
  const hundredsEnough = problem.kind === 'funny_sub' && curH >= problem.bHundreds;
  const funnyReady = problem.kind === 'funny_sub' && onesEnough && tensEnough && hundredsEnough;

  // Next guided action cue for Stage 2
  const funnyGuideText = (() => {
    if (problem.kind !== 'funny_sub') return '';
    if (funnyReady) {
      return 'מצוין!! עכשיו בכל עמודה המספר למעלה גדול מספיק — חסרי כל עמודה בנפרד וחברי את התוצאות!';
    }
    if (!onesEnough && !tensEnough && problem.digits === 3) {
      return `שימי לב! ב-${problem.a} יש רק ${tVal} בעשרות ו-${oVal} ביחידות — קטן מדי בשביל להוריד ${bTVal} ו-${bOVal}! פרטי שטר של 100 ושטר של 10!`;
    }
    if (!tensEnough && problem.digits === 3) {
      return `בעשרות יש רק ${tVal}, אבל צריך להוריד ${bTVal}! לחצי על הכפתור הסגול כדי לפרוט שטר של 100 ל-10 שטרות של 10!`;
    }
    return `ביחידות יש רק ${oVal}, אבל צריך להוריד ${bOVal}! לחצי על הכפתור הכחול כדי לפרוט שטר אחד של 10 ל-10 מטבעות של 1!`;
  })();

  const advanceRound = (curRound, curMistakes) => {
    if (curRound >= TOTAL_ROUNDS) {
      const stars = curMistakes === 0 ? 3 : curMistakes <= 2 ? 2 : 1;
      onStageComplete({
        worldId: 'addsub',
        stage,
        stars,
        badgeUnlock: stage === 2 ? 'funny_master' : null,
      });
    } else {
      const nextRound = curRound + 1;
      setRound(nextRound);
      setProblem(makeStageProblem(stage, nextRound));
      setProblemKey((k) => k + 1);
      setStep(0);
      setShiftedH(false);
      setShiftedT(false);
      setShowHint(false);
      setShowLesson(false); // Collapse mini-lesson automatically after Round 1 (still toggleable!)
      setFeedback(null);
    }
  };

  const handleStep1Pick = (val, e) => {
    if (val === problem.part1) {
      sound.playPop();
      const rect = e.currentTarget.getBoundingClientRect();
      triggerBurst('correct', { x: rect.left + rect.width / 2, y: rect.top });
      setStep(1);
      setFeedback({
        ok: true,
        msg: `מצוין! פירקנו את ${problem.splitTarget} ל-${problem.part1} ו-${problem.part2} והגענו בדיוק ל-${problem.friendlyAnchor}!`,
      });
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
      setFeedback({
        ok: true,
        done: true,
        msg:
          problem.kind === 'funny_sub'
            ? (
              <span>
                אלופת המספרים המצחיקים!! <MathExpr>{problem.a} − {problem.b} = {problem.answer}</MathExpr>! 🎩✨
              </span>
            )
            : 'בול פגיעה! פתרון חכם ומהיר!',
      });
      clearTimeout(timerRef.current);
      const snapRound = round;
      const snapMistakes = mistakes;
      timerRef.current = setTimeout(() => advanceRound(snapRound, snapMistakes), 950);
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({ ok: false, msg: 'לא נורא! בואי נציץ ברמז המפורט למטה ונראה שלב-אחרי-שלב.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-10 pt-2">
      {/* Progress Header */}
      <div className="glass-panel rounded-3xl p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
            🪄 אי הקסם — שלב {stage}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-indigo-950 mt-1">
            {stage === 1
              ? 'השלמה לעשרת ומאה שלמה'
              : stage === 2
                ? 'מספרים מצחיקים — פורטים שטרות ומחסרים בקלות!'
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
          initial={{ opacity: 0, scale: 0.97, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -8 }}
          transition={{ duration: 0.16 }}
          className={`glass-panel rounded-3xl p-5 sm:p-6 ${feedback?.done ? 'pointer-events-none' : ''}`}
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
                  {step === 0 ? problem.promptHe : 'עכשיו חשבי בקלות: '}
                  {step === 1 && (
                    <MathExpr className="text-2xl text-emerald-700 mx-1">
                      {problem.friendlyAnchor} {problem.op} {problem.part2} = ?
                    </MathExpr>
                  )}
                </p>
              </div>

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

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" dir="ltr">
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

          {/* STAGE 2: Crystal-Clear Funny Numbers (Visual Bills & Coins + Live Equality Proof!) */}
          {stage === 2 && (
            <div className="space-y-4">
              {/* Top Row: Badge + Mini-Lesson Toggle + Problem Equation */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-block bg-purple-100 text-purple-900 font-black text-xs px-3 py-1 rounded-full">
                  🎩 {problem.strategyLabel}
                </span>
                <button
                  onClick={() => {
                    sound.playClick();
                    setShowLesson((v) => !v);
                  }}
                  className="btn-3d bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-extrabold text-xs px-3 py-1.5 rounded-xl border-b-2 border-indigo-300 flex items-center gap-1 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{showLesson ? 'הסתירי הסבר' : 'איך עובד "מספר מצחיק"?'}</span>
                </button>
              </div>

              {/* Crystal-Clear 10-Second Visual Mini-Lesson (auto-open on Round 1!) */}
              {showLesson && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-l from-indigo-50 via-purple-50 to-amber-50 border-2 border-indigo-200 rounded-2xl p-3 text-right space-y-1.5"
                >
                  <div className="font-black text-indigo-950 text-sm flex items-center gap-1.5">
                    <span>💡</span>
                    <span>איך עובד "מספר מצחיק"? (דוגמה מהירה: <MathExpr>62 − 38</MathExpr>)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold text-slate-800">
                    <div className="bg-white/90 rounded-xl p-2 border border-rose-200">
                      <span className="text-rose-700 font-black">1. הבעיה:</span>{' '}
                      <MathExpr>62</MathExpr> הוא <MathExpr>60 + 2</MathExpr>, אבל אי אפשר להוריד <MathExpr>8</MathExpr> מ-<MathExpr>2</MathExpr>!
                    </div>
                    <div className="bg-white/90 rounded-xl p-2 border border-sky-200">
                      <span className="text-sky-700 font-black">2. פורטים שטר של 10:</span>{' '}
                      מחליפים שטר של <MathExpr>10</MathExpr> ב-10 מטבעות של <MathExpr>1</MathExpr>! אז <MathExpr>62</MathExpr> הופך ל-<MathExpr className="text-indigo-700">50 + 12</MathExpr> (אותו סכום!)
                    </div>
                    <div className="bg-white/90 rounded-xl p-2 border border-emerald-200">
                      <span className="text-emerald-700 font-black">3. מחסרים בקלות:</span>{' '}
                      <MathExpr>50 − 30 = 20</MathExpr>, וגם <MathExpr>12 − 8 = 4</MathExpr> ← ביחד <MathExpr className="text-emerald-700">24</MathExpr>!
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Big Equation + Plain-Hebrew Next Action Cue */}
              <div className="text-center space-y-1">
                <div className="text-4xl sm:text-5xl font-black text-indigo-950">
                  <MathExpr>
                    {problem.a} − {problem.b} = ?
                  </MathExpr>
                </div>
                <p className={`font-extrabold text-sm sm:text-base ${funnyReady ? 'text-emerald-700' : 'text-indigo-800'}`}>
                  {funnyGuideText}
                </p>
              </div>

              {/* LIVE INVARIANT BAR: Proves to Romi & Parent that breaking a bill NEVER changes the total! */}
              <div className="bg-white border-2 border-indigo-200 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                <div className="font-black text-sm sm:text-base text-slate-800 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                    {shiftedH || shiftedT ? '🎭 המספר המצחיק עכשיו:' : 'פירוק רגיל:'}
                  </span>
                  <MathExpr className="text-lg sm:text-xl text-indigo-950">
                    {problem.a} ={' '}
                    {problem.digits === 3 ? `${hVal} + ` : ''}
                    {tVal} + {oVal}
                  </MathExpr>
                  {(shiftedH || shiftedT) && (
                    <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      אותו סכום בדיוק! ✓
                    </span>
                  )}
                </div>

                {(shiftedH || shiftedT) && (
                  <button
                    onClick={() => {
                      sound.playClick();
                      setShiftedH(false);
                      setShiftedT(false);
                    }}
                    className="btn-3d bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-2.5 py-1 rounded-xl border-b-2 border-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>אפסי</span>
                  </button>
                )}
              </div>

              {/* Interactive Base-10 Bills & Coins Columns (LTR: Hundreds | Tens | Ones) */}
              <div
                dir="ltr"
                className={`grid ${problem.digits === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'} gap-3 bg-gradient-to-b from-slate-50 to-indigo-50/70 p-3.5 rounded-3xl border-2 border-indigo-100`}
              >
                {/* HUNDREDS COLUMN (3-digit only) */}
                {problem.digits === 3 && (
                  <div className="bg-white rounded-2xl p-3 border-2 border-violet-200 text-center flex flex-col justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-violet-700" dir="rtl">מאות (שטרות של 100)</div>
                      <div className="text-3xl font-black text-violet-950 leading-tight mt-0.5">{hVal}</div>
                      <div className="text-[11px] font-bold text-slate-500" dir="rtl">({curH} שטרות של 100)</div>
                      <PlaceValueChips
                        count={curH}
                        unit={100}
                        bgClass="bg-violet-100"
                        textClass="text-violet-900"
                        borderClass="border-violet-300"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div
                        dir="rtl"
                        className="text-xs font-black py-1 px-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200"
                      >
                        צריך להוריד: <MathExpr>{bHVal}</MathExpr> ✓
                      </div>
                      <button
                        disabled={shiftedH || curH <= problem.bHundreds}
                        onClick={() => {
                          sound.playPop();
                          setShiftedH(true);
                        }}
                        className={`btn-3d w-full text-xs font-black py-2.5 px-2 rounded-xl border-b-4 ${
                          !shiftedH && (!tensEnough || curT - (shiftedT ? 0 : 1) < problem.bTens)
                            ? 'bg-violet-600 text-white border-violet-800 animate-pulse-glow cursor-pointer'
                            : 'bg-slate-100 text-slate-400 border-slate-200 cursor-default'
                        }`}
                        dir="rtl"
                      >
                        {shiftedH ? 'פרטת שטר 100 ✓' : '💸 פרטי שטר 100 (+100 לעשרות)'}
                      </button>
                    </div>
                  </div>
                )}

                {/* TENS COLUMN */}
                <div
                  className={`bg-white rounded-2xl p-3 border-2 text-center flex flex-col justify-between gap-2 ${
                    !tensEnough ? 'border-rose-300 ring-2 ring-rose-100' : 'border-sky-200'
                  }`}
                >
                  <div>
                    <div className="text-xs font-black text-sky-700" dir="rtl">עשרות (שטרות של 10)</div>
                    <motion.div
                      key={tVal}
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                      className={`text-3xl font-black leading-tight mt-0.5 ${!tensEnough ? 'text-rose-600' : 'text-sky-950'}`}
                    >
                      {tVal}
                    </motion.div>
                    <div className="text-[11px] font-bold text-slate-500" dir="rtl">({curT} שטרות של 10)</div>
                    <PlaceValueChips
                      count={curT}
                      unit={10}
                      bgClass="bg-sky-100"
                      textClass="text-sky-900"
                      borderClass="border-sky-300"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div
                      dir="rtl"
                      className={`text-xs font-black py-1 px-2 rounded-xl border ${
                        tensEnough
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {tensEnough ? (
                        <>צריך להוריד: <MathExpr>{bTVal}</MathExpr> ✓</>
                      ) : (
                        <>❌ קטן מדי! אי אפשר <MathExpr>{tVal} − {bTVal}</MathExpr></>
                      )}
                    </div>
                    <button
                      disabled={shiftedT || curT <= 0}
                      onClick={() => {
                        sound.playPop();
                        setShiftedT(true);
                      }}
                      className={`btn-3d w-full text-xs font-black py-2.5 px-2 rounded-xl border-b-4 ${
                        !shiftedT && !onesEnough
                          ? 'bg-sky-500 text-white border-sky-700 animate-pulse-glow cursor-pointer'
                          : 'bg-slate-100 text-slate-400 border-slate-200 cursor-default'
                      }`}
                      dir="rtl"
                    >
                      {shiftedT ? 'פרטת שטר 10 ✓' : '🪙 פרטי שטר 10 (+10 ליחידות)'}
                    </button>
                  </div>
                </div>

                {/* ONES COLUMN */}
                <div
                  className={`bg-white rounded-2xl p-3 border-2 text-center flex flex-col justify-between gap-2 ${
                    !onesEnough ? 'border-rose-300 ring-2 ring-rose-100' : 'border-amber-200'
                  }`}
                >
                  <div>
                    <div className="text-xs font-black text-amber-700" dir="rtl">יחידות (מטבעות של 1)</div>
                    <motion.div
                      key={oVal}
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                      className={`text-3xl font-black leading-tight mt-0.5 ${!onesEnough ? 'text-rose-600' : 'text-amber-950'}`}
                    >
                      {oVal}
                    </motion.div>
                    <div className="text-[11px] font-bold text-slate-500" dir="rtl">({curO} מטבעות של 1)</div>
                    <PlaceValueChips
                      count={curO}
                      unit={1}
                      bgClass="bg-amber-100"
                      textClass="text-amber-900"
                      borderClass="border-amber-400"
                    />
                  </div>

                  <div
                    dir="rtl"
                    className={`text-xs font-black py-2 px-2 rounded-xl border ${
                      onesEnough
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {onesEnough ? (
                      <>✓ מעולה! אפשר <MathExpr>{oVal} − {bOVal}</MathExpr></>
                    ) : (
                      <>❌ קטן מדי! אי אפשר <MathExpr>{oVal} − {bOVal}</MathExpr></>
                    )}
                  </div>
                </div>
              </div>

              {/* Mental Subtraction Step Cards once Funny Number is Ready! (No answer spoilers!) */}
              {funnyReady && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3.5"
                >
                  <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3.5 text-center space-y-2">
                    <div className="font-black text-emerald-900 text-sm sm:text-base flex items-center justify-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <span>עכשיו החיסור סופר-קל! חסרי כל חלק בנפרד וחברי:</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3" dir="ltr">
                      {problem.digits === 3 && (
                        <>
                          <span className="bg-white border-2 border-violet-300 rounded-xl px-3 py-1.5 font-black text-violet-900 text-lg">
                            {hVal} − {bHVal}
                          </span>
                          <span className="font-black text-emerald-600 text-xl">+</span>
                        </>
                      )}
                      <span className="bg-white border-2 border-sky-300 rounded-xl px-3 py-1.5 font-black text-sky-900 text-lg">
                        {tVal} − {bTVal}
                      </span>
                      <span className="font-black text-emerald-600 text-xl">+</span>
                      <span className="bg-white border-2 border-amber-300 rounded-xl px-3 py-1.5 font-black text-amber-900 text-lg">
                        {oVal} − {bOVal}
                      </span>
                      <span className="font-black text-emerald-700 text-xl">= ?</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" dir="ltr">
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
                  <BidiText text={problem.questionHe} />
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" dir="ltr">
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
          <div className="mt-5 pt-4 border-t-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Mascot
                buddy={progress.buddy}
                equipped={progress.equipped}
                mood={feedback?.ok ? 'celebrate' : feedback?.ok === false ? 'thinking' : 'idle'}
                size={60}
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
              <span><BidiText text={problem.hintHe} /></span>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
