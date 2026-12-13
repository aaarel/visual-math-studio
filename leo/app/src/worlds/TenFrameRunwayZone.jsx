import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2, RotateCcw, Zap, PlaneTakeoff } from 'lucide-react';
import AirplaneMascot from '../components/AirplaneMascot.jsx';
import { TenFrameSVG, MathExpr, BidiText } from '../components/VisualMathCards.jsx';
import { genTenFrameProblem, genFreshProblem, problemSignature } from '../engine/leoMathGenerators.js';
import { sound } from '../engine/sound.js';

const TOTAL_ROUNDS = 7;

export default function TenFrameRunwayZone({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [pKey, setPKey] = useState(0);
  const [problem, setProblem] = useState(() => genTenFrameProblem(stage));
  const [builtCount, setBuiltCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const advance = (curRound, curMistakes, curProblem) => {
    if (curRound >= TOTAL_ROUNDS) {
      const stars = curMistakes === 0 ? 3 : curMistakes <= 2 ? 2 : 1;
      onStageComplete({
        zoneId: 'tenframe',
        stage,
        stars,
        badgeUnlock: 'ten_captain',
      });
    } else {
      const nextP = genFreshProblem(() => genTenFrameProblem(stage), problemSignature(curProblem));
      setRound(curRound + 1);
      setProblem(nextP);
      setBuiltCount(0);
      setPKey((k) => k + 1);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const winRound = (e, msg) => {
    const r = e.currentTarget.getBoundingClientRect();
    onAnswerCorrect({
      zoneId: 'tenframe',
      origin: { x: r.left + r.width / 2, y: r.top },
      isFrame: true,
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
          <span className="text-xs font-black bg-teal-100 text-teal-900 px-3 py-1 rounded-full">
            🔟 מסלול ה-10 המושלג — שלב {stage} מתוך 4
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {stage === 1
              ? 'טען את המטוס! (השתמש בכפתור 5+ המהיר)'
              : stage === 2
                ? 'כמה חסר ל-10 כדי להמריא?'
                : stage === 3
                  ? 'מגדלי 11–19 (עשרת אחת ועוד יחידות!)'
                  : 'בנה מגדל 11–20! (השתמש בכפתור 10+ המהיר)'}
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
                    ? 'bg-teal-500 ring-4 ring-teal-200'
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
          {/* STAGE 1: Interactive Ten-Frame Builder with Quick "+5 Full Row!" */}
          {problem.kind === 'build_ten' && (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                  טען בדיוק{' '}
                  <span className="inline-block bg-teal-600 text-white px-4 py-1 rounded-2xl mx-1">
                    <MathExpr>{problem.target}</MathExpr>
                  </span>{' '}
                  ארגזי שלג למטוס!
                </h3>
              </div>

              <div className="bg-gradient-to-b from-teal-50 to-white rounded-3xl p-4 sm:p-5 border-2 border-teal-200 shadow-inner space-y-4">
                <TenFrameSVG
                  count={builtCount}
                  size="lg"
                  primaryColor="#0d9488"
                  interactive={true}
                  onToggleSlot={(idx) => {
                    if (feedback?.done) return;
                    sound.playPop();
                    setBuiltCount(idx < builtCount ? idx : idx + 1);
                  }}
                />
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      sound.playPop();
                      setBuiltCount((c) => Math.min(10, c + 5));
                    }}
                    className="btn-3d bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-base px-5 py-2.5 rounded-2xl border-b-4 border-amber-600 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-5 h-5" />
                    <span>+5 שורה מלאה!</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playPop();
                      setBuiltCount((c) => Math.min(10, c + 1));
                    }}
                    className="btn-3d bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-base px-5 py-2.5 rounded-2xl border-b-4 border-sky-300 cursor-pointer"
                  >
                    +1 ארגז
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setBuiltCount(0);
                    }}
                    className="btn-3d bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-sm px-4 py-2.5 rounded-2xl border-b-4 border-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>נקה</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="bg-teal-50 border-2 border-teal-200 px-5 py-2.5 rounded-2xl font-black text-teal-900 text-lg">
                  טענת עכשיו: <MathExpr className="text-2xl text-teal-700 mx-1">{builtCount}</MathExpr>
                </div>
                <button
                  onClick={(e) => {
                    if (feedback?.done) return;
                    if (builtCount === problem.target) {
                      winRound(e, `בול!! טענת בדיוק ${problem.target} ארגזים — מוכנים להמראה! 🛫`);
                    } else if (builtCount < problem.target) {
                      nudge(`טענת ${builtCount}, חסרים עוד ${problem.target - builtCount} ארגזים כדי להגיע ל-${problem.target}!`);
                    } else {
                      nudge(`טענת ${builtCount} — זה קצת יותר מ-${problem.target}! לחץ על ארגז כדי להוריד או לחץ "נקה".`);
                    }
                  }}
                  className="btn-3d bg-gradient-to-l from-teal-500 to-emerald-500 text-white font-black text-xl px-8 py-3.5 rounded-3xl border-b-[5px] border-teal-700 flex items-center gap-2 cursor-pointer"
                >
                  <PlaneTakeoff className="w-6 h-6" />
                  <span>המראה!</span>
                </button>
              </div>
            </div>
          )}

          {/* STAGE 2: Complements of 10 */}
          {problem.kind === 'missing_to_10' && (
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <h3 className="text-2xl font-black text-slate-900">{problem.promptHe}</h3>
                <div className="text-3xl font-black text-teal-800">
                  <MathExpr>{problem.filled} + ? = 10</MathExpr>
                </div>
              </div>

              <div className="bg-gradient-to-b from-teal-50 to-white rounded-3xl p-5 border-2 border-teal-200 shadow-inner">
                <TenFrameSVG
                  count={problem.filled}
                  secondCount={feedback?.done ? problem.missing : 0}
                  highlightEmpty={!feedback?.done}
                  size="lg"
                />
                <div className="text-center text-xs font-extrabold text-amber-700 mt-2">
                  המשבצות הצהובות המהבהבות הן הארגזים שחסרים ל-10!
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5" dir="ltr">
                {problem.choices.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (c === problem.missing) {
                        winRound(
                          e,
                          <span>
                            אלוף ה-10!! <MathExpr>{problem.filled} + {problem.missing} = 10</MathExpr> — ממריאים! ✈️
                          </span>
                        );
                      } else {
                        nudge(`ספור את המשבצות הצהובות הריקות! יש ${problem.filled} כחולים — כמה ריקות נשארו?`);
                      }
                    }}
                    className="btn-3d bg-white hover:bg-teal-50 border-2 border-teal-300 border-b-[5px] hover:border-teal-500 rounded-3xl py-4 sm:py-5 text-4xl font-black text-slate-900 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 3: Vertical Teen Ten-Frames (11..19) */}
          {problem.kind === 'teen_vertical' && (
            <div className="space-y-4">
              <div className="text-center space-y-0.5">
                <span className="inline-block bg-indigo-100 text-indigo-800 font-black text-xs px-3 py-0.5 rounded-full">
                  🚀 הכנה לכיתה א׳ — מספרי העשרה!
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">{problem.promptHe}</h3>
              </div>

              <div className="bg-gradient-to-b from-sky-50 to-white rounded-3xl p-4 border-2 border-sky-200 shadow-inner">
                <div className="flex items-end justify-center gap-6 sm:gap-10" dir="ltr">
                  <div className="text-center space-y-1.5">
                    <TenFrameSVG count={10} vertical={true} size="sm" primaryColor="#0284c7" />
                    <div className="bg-sky-600 text-white font-black text-base px-4 py-0.5 rounded-xl">10</div>
                    <div className="text-xs font-extrabold text-sky-800" dir="rtl">עשרת אחת מלאה</div>
                  </div>
                  <div className="text-4xl font-black text-slate-400 pb-12">+</div>
                  <div className="text-center space-y-1.5">
                    <TenFrameSVG count={problem.ones} vertical={true} size="sm" primaryColor="#f59e0b" />
                    <div className="bg-amber-500 text-white font-black text-base px-4 py-0.5 rounded-xl">{problem.ones}</div>
                    <div className="text-xs font-extrabold text-amber-800" dir="rtl">יחידות</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" dir="ltr">
                {problem.choices.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (c === problem.target) {
                        winRound(
                          e,
                          <span>
                            טייס כיתה א׳!! <MathExpr>10 + {problem.ones} = {problem.target}</MathExpr>! 🚀
                          </span>
                        );
                      } else {
                        nudge(`מגדל אחד מלא הוא 10, ולידו יש ${problem.ones} — חבר 10 ועוד ${problem.ones}!`);
                      }
                    }}
                    className="btn-3d bg-white hover:bg-indigo-50 border-2 border-indigo-300 border-b-[5px] hover:border-indigo-500 rounded-3xl py-4 text-4xl font-black text-slate-900 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 4: Interactive Teen Tower Builder (11..20 with +10, +5, +1!) */}
          {problem.kind === 'build_teen' && (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                  בנה מגדלים של בדיוק{' '}
                  <span className="inline-block bg-indigo-600 text-white px-4 py-1 rounded-2xl mx-1">
                    <MathExpr>{problem.target}</MathExpr>
                  </span>{' '}
                  ארגזי שלג!
                </h3>
              </div>

              <div className="bg-gradient-to-b from-indigo-50/70 to-white rounded-3xl p-4 border-2 border-indigo-200 shadow-inner space-y-3">
                <div className="flex items-end justify-center gap-6 sm:gap-10" dir="ltr">
                  <div className="text-center space-y-1">
                    <TenFrameSVG
                      count={Math.min(10, builtCount)}
                      vertical={true}
                      size="sm"
                      primaryColor="#0284c7"
                      interactive={true}
                      onToggleSlot={(idx) => {
                        if (feedback?.done) return;
                        sound.playPop();
                        setBuiltCount(idx < builtCount ? idx : idx + 1);
                      }}
                    />
                    <div className="text-xs font-black text-sky-800" dir="rtl">מגדל ראשון ({Math.min(10, builtCount)})</div>
                  </div>
                  <div className="text-3xl font-black text-slate-400 pb-10">+</div>
                  <div className="text-center space-y-1">
                    <TenFrameSVG
                      count={Math.max(0, builtCount - 10)}
                      vertical={true}
                      size="sm"
                      primaryColor="#f59e0b"
                      interactive={true}
                      onToggleSlot={(idx) => {
                        if (feedback?.done) return;
                        sound.playPop();
                        const val = 10 + idx;
                        setBuiltCount(val < builtCount ? val : val + 1);
                      }}
                    />
                    <div className="text-xs font-black text-amber-800" dir="rtl">מגדל שני ({Math.max(0, builtCount - 10)})</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    onClick={() => {
                      sound.playPop();
                      setBuiltCount((c) => Math.min(20, c + 10));
                    }}
                    className="btn-3d bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base px-4 py-2 rounded-2xl border-b-4 border-indigo-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>+10 מגדל מלא!</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playPop();
                      setBuiltCount((c) => Math.min(20, c + 5));
                    }}
                    className="btn-3d bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-base px-4 py-2 rounded-2xl border-b-4 border-amber-600 cursor-pointer"
                  >
                    +5 חצי מגדל
                  </button>
                  <button
                    onClick={() => {
                      sound.playPop();
                      setBuiltCount((c) => Math.min(20, c + 1));
                    }}
                    className="btn-3d bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-base px-4 py-2 rounded-2xl border-b-4 border-sky-300 cursor-pointer"
                  >
                    +1 ארגז
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setBuiltCount(0);
                    }}
                    className="btn-3d bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-sm px-3.5 py-2 rounded-2xl border-b-4 border-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>נקה</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="bg-indigo-50 border-2 border-indigo-200 px-5 py-2 rounded-2xl font-black text-indigo-900 text-lg">
                  בנית עכשיו: <MathExpr className="text-2xl text-indigo-700 mx-1">{builtCount}</MathExpr>
                </div>
                <button
                  onClick={(e) => {
                    if (feedback?.done) return;
                    if (builtCount === problem.target) {
                      winRound(
                        e,
                        <span>
                          מפקד המגדלים!! בנית <MathExpr>{problem.target}</MathExpr> בשנייה! 🚀
                        </span>
                      );
                    } else if (builtCount < problem.target) {
                      nudge(`בנית ${builtCount}, חסרים עוד ${problem.target - builtCount} ארגזים כדי להגיע ל-${problem.target}!`);
                    } else {
                      nudge(`בנית ${builtCount} — זה קצת יותר מ-${problem.target}! לחץ "נקה" ונסה שוב!`);
                    }
                  }}
                  className="btn-3d bg-gradient-to-l from-indigo-500 to-teal-500 text-white font-black text-xl px-8 py-3 rounded-3xl border-b-[5px] border-indigo-700 flex items-center gap-2 cursor-pointer"
                >
                  <PlaneTakeoff className="w-6 h-6" />
                  <span>המראה!</span>
                </button>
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
                  <span>מסגרת ה-10 עוזרת לנו לראות מיד כמה יש וכמה חסר!</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setShowHint((h) => !h);
              }}
              className="btn-3d bg-teal-100 text-teal-900 font-black text-xs px-4 py-2 rounded-2xl border-b-4 border-teal-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'הסתר רמז' : 'רמז קטן?'}</span>
            </button>
          </div>

          {showHint && (
            <div className="bg-teal-50 border-2 border-teal-200 rounded-2xl p-3 text-sm font-bold text-teal-950">
              💡 <BidiText text={problem.hintHe} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
