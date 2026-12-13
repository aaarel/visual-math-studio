import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2, ArrowRight, Volume2 } from 'lucide-react';
import AirplaneMascot from '../components/AirplaneMascot.jsx';
import { TenFrameSVG, MathExpr, BidiText } from '../components/VisualMathCards.jsx';
import { genSkyAdventureProblem, genFreshProblem, problemSignature } from '../engine/leoMathGenerators.js';
import { sound } from '../engine/sound.js';

export default function SkyAdventureZone({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const totalRounds = stage === 4 ? 10 : 7;
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [pKey, setPKey] = useState(0);
  const [problem, setProblem] = useState(() => genSkyAdventureProblem(stage));
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [hasHeVoice, setHasHeVoice] = useState(false);

  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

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

  const advance = (curRound, curMistakes, curProblem) => {
    if (curRound >= totalRounds) {
      const stars = curMistakes === 0 ? 3 : curMistakes <= 2 ? 2 : 1;
      onStageComplete({
        zoneId: 'sky_adventure',
        stage,
        stars,
        badgeUnlock: 'sky_captain',
      });
    } else {
      const nextP = genFreshProblem(() => genSkyAdventureProblem(stage), problemSignature(curProblem));
      setRound(curRound + 1);
      setProblem(nextP);
      setPKey((k) => k + 1);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const handlePick = (val, e) => {
    if (feedback?.done) return;
    if (val === problem.answer) {
      const r = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({
        zoneId: 'sky_adventure',
        origin: { x: r.left + r.width / 2, y: r.top },
        isShape: problem.kind === 'mini_kakooma',
        isFrame: problem.kind !== 'mini_kakooma',
      });
      setFeedback({
        ok: true,
        done: true,
        msg:
          problem.kind === 'mini_kakooma'
            ? (
              <span>
                צייד שלישיות אלוף!! <MathExpr>{problem.a} + {problem.b} = {problem.answer}</MathExpr>! 🏆
              </span>
            )
            : problem.kind === 'flight_snake'
              ? `ניווט מושלם בעננים!! נחתת בול על ${problem.answer}! ✈️`
              : (
                <span>
                  קפטן הסיפורים!! <MathExpr>{problem.a} {problem.op} {problem.b} = {problem.answer}</MathExpr>! 🌟
                </span>
              ),
      });
      clearTimeout(timerRef.current);
      const snapRound = round;
      const snapMistakes = mistakes;
      const snapProblem = problem;
      timerRef.current = setTimeout(() => advance(snapRound, snapMistakes, snapProblem), 950);
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({
        ok: false,
        msg:
          problem.kind === 'mini_kakooma'
            ? 'כמעט! חפש את המספר הכי גדול ששני המספרים הקטנים מתחברים אליו!'
            : 'כמעט! הצץ ברמז למטה ונסה שוב — אתה כמעט שם!',
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-8 pt-2">
      <div className="frost-panel rounded-3xl p-3.5 sm:p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full">
            🏆 הרפתקת קפטן השמיים — שלב {stage} מתוך 4
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {stage === 1
              ? (
                <span>
                  נחש הטיסה! (עננים של <MathExpr>+1 / +2 / −1 / −2</MathExpr>)
                </span>
              )
              : stage === 2
                ? 'ציד השלישיות! (מצא את הענן שהוא הסכום!)'
                : stage === 3
                  ? 'טייס הסיפורים! (חידות מטוסים בעיניים)'
                  : 'טיסת טורבו של הקפטן! (10 אתגרים מעורבים!)'}
          </h2>
        </div>

        <div className="flex items-center gap-1" dir="ltr">
          {Array.from({ length: totalRounds }).map((_, i) => (
            <div
              key={i}
              className={`${totalRounds > 7 ? 'w-4 sm:w-5' : 'w-6 sm:w-7'} h-3 rounded-full transition-all ${
                i < round - 1
                  ? 'bg-emerald-500'
                  : i === round - 1
                    ? 'bg-emerald-600 ring-4 ring-emerald-200'
                    : 'bg-slate-200'
              }`}
            />
          ))}
          <span className="text-xs font-black text-slate-500 ml-1">
            {round}/{totalRounds}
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

          {/* STAGE 1: Flight Snake (±1 / ±2 Cloud Hops!) */}
          {problem.kind === 'flight_snake' && (
            <div className="space-y-4">
              <div
                dir="ltr"
                className="bg-gradient-to-b from-sky-50 to-white border-2 border-sky-200 rounded-3xl p-5 shadow-inner flex flex-wrap items-center justify-center gap-2 sm:gap-3"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-sky-600 text-white border-4 border-white shadow-md flex flex-col items-center justify-center">
                  <span className="text-[10px] font-bold opacity-85">START</span>
                  <span className="text-3xl font-black leading-none">{problem.start}</span>
                </div>

                {problem.steps.map((st, idx) => (
                  <React.Fragment key={idx}>
                    <div className="flex flex-col items-center">
                      <span
                        className={`px-3 py-1 rounded-full font-black text-base shadow-sm border-2 ${
                          st.delta > 0
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                            : 'bg-rose-100 text-rose-900 border-rose-300'
                        }`}
                      >
                        {st.opText}
                      </span>
                      <ArrowRight className="w-5 h-5 text-sky-400 mt-0.5" />
                    </div>
                    {idx < problem.steps.length - 1 ? (
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white border-2 border-dashed border-sky-300 flex items-center justify-center text-xl font-black text-sky-400">
                        {showHint || feedback?.done ? st.result : '☁️'}
                      </div>
                    ) : (
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-100 border-4 border-dashed border-amber-500 shadow flex items-center justify-center text-3xl font-black text-amber-800">
                        {feedback?.done ? problem.answer : '?'}
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5" dir="ltr">
                {problem.choices.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => handlePick(c, e)}
                    className="btn-3d bg-white hover:bg-emerald-50 border-2 border-emerald-300 border-b-[5px] hover:border-emerald-500 rounded-3xl py-4 sm:py-5 text-4xl font-black text-slate-900 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 2: Mini-Kakooma Triples Hunt! */}
          {problem.kind === 'mini_kakooma' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-b from-emerald-50/70 to-sky-50/50 border-2 border-emerald-200 rounded-3xl p-5 shadow-inner">
                <div className="text-center text-xs font-black text-emerald-800 mb-3">
                  ✨ שני עננים מתחברים יחד לענן שלישי — לחץ על ענן התוצאה!
                </div>
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto" dir="ltr">
                  {problem.clouds.map((num, idx) => {
                    const isPart = feedback?.done && (num === problem.a || num === problem.b);
                    const isSum = feedback?.done && num === problem.answer;
                    return (
                      <motion.button
                        key={`${num}_${idx}`}
                        whileTap={{ scale: 0.93 }}
                        onClick={(e) => handlePick(num, e)}
                        className={`btn-3d rounded-[2rem] py-6 border-4 border-b-[6px] text-5xl font-black shadow-md cursor-pointer transition-colors ${
                          isSum
                            ? 'bg-emerald-500 text-white border-emerald-700'
                            : isPart
                              ? 'bg-amber-200 text-amber-950 border-amber-400'
                              : 'bg-white hover:bg-sky-50 text-sky-950 border-sky-300 hover:border-emerald-400'
                        }`}
                      >
                        <div className="text-xs font-extrabold opacity-60 mb-0.5">☁️</div>
                        <MathExpr>{num}</MathExpr>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: Visual Mini Word Stories */}
          {problem.kind === 'mini_story' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-b from-amber-50/80 to-white border-2 border-amber-200 rounded-3xl p-4 sm:p-5 shadow-inner space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xl sm:text-2xl font-black text-slate-900 leading-snug text-right">
                    ✈️ {problem.textHe}
                  </p>
                  {hasHeVoice && (
                    <button
                      onClick={() => sound.speakHe(problem.textHe)}
                      className="btn-3d shrink-0 bg-amber-100 text-amber-900 font-extrabold text-xs px-3 py-2 rounded-xl border-b-2 border-amber-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>הקרא</span>
                    </button>
                  )}
                </div>

                {/* Live Ten-Frame Visual Model! */}
                {problem.op === '+' ? (
                  problem.a + problem.b <= 10 ? (
                    <TenFrameSVG
                      count={problem.a}
                      secondCount={problem.b}
                      size="md"
                      primaryColor="#0284c7"
                      secondaryColor="#f59e0b"
                    />
                  ) : (
                    <div className="flex items-center justify-center gap-4" dir="ltr">
                      <TenFrameSVG count={problem.a} size="sm" primaryColor="#0284c7" />
                      <span className="text-2xl font-black text-amber-500">+</span>
                      <TenFrameSVG count={problem.b} size="sm" primaryColor="#f59e0b" />
                    </div>
                  )
                ) : (
                  <TenFrameSVG
                    count={problem.a}
                    crossedOut={problem.b}
                    size="md"
                    primaryColor="#0284c7"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5" dir="ltr">
                {problem.choices.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => handlePick(c, e)}
                    className="btn-3d bg-white hover:bg-emerald-50 border-2 border-emerald-300 border-b-[5px] hover:border-emerald-500 rounded-3xl py-4 sm:py-5 text-4xl font-black text-slate-900 cursor-pointer"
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
                  <span>אתה כבר טס כמו קפטן כיתה א׳ אמיתי, ליאו!</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setShowHint((h) => !h);
              }}
              className="btn-3d bg-emerald-100 text-emerald-900 font-black text-xs px-4 py-2 rounded-2xl border-b-4 border-emerald-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'הסתר רמז' : 'רמז קטן?'}</span>
            </button>
          </div>

          {showHint && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3 text-sm font-bold text-emerald-950">
              💡 <BidiText text={problem.hintHe} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
