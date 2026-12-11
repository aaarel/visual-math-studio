import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2, BookOpen } from 'lucide-react';
import { MathExpr, BidiText, BarModelSVG } from '../components/MathExpr.jsx';
import Mascot from '../components/Mascot.jsx';
import {
  WORD_PROBLEMS_STAGE_1,
  WORD_PROBLEMS_STAGE_2,
  WORD_PROBLEMS_STAGE_3,
} from '../engine/wordProblemsHe.js';
import { shuffle } from '../engine/mathGenerators.js';
import { sound } from '../engine/sound.js';
import { triggerBurst } from '../components/ParticleCanvas.jsx';

export default function WordProblemsWorld({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const deck = useMemo(() => {
    const raw =
      stage === 1
        ? WORD_PROBLEMS_STAGE_1
        : stage === 2
          ? WORD_PROBLEMS_STAGE_2
          : WORD_PROBLEMS_STAGE_3;
    return raw.map((p) => ({
      ...p,
      shuffledModelOpts: shuffle(p.modelOptions),
      shuffledChoices: shuffle(p.choices),
    }));
  }, [stage]);

  const [idx, setIdx] = useState(0);
  const [step, setStep] = useState(0); // 0 = understand Bar Model, 1 = solve number
  const [mistakes, setMistakes] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const problem = deck[idx];

  const advance = () => {
    if (idx + 1 >= deck.length) {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      onStageComplete({
        worldId: 'words',
        stage,
        stars,
        badgeUnlock: 'bar_detective',
      });
    } else {
      setIdx((i) => i + 1);
      setStep(0);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const handleModelChoice = (opt, e) => {
    if (opt.correct) {
      sound.playPop();
      const r = e.currentTarget.getBoundingClientRect();
      triggerBurst('correct', { x: r.left + r.width / 2, y: r.top });
      setStep(1);
      setFeedback({ ok: true, msg: 'בלשית אלופה! הבנת בדיוק את הסיפור — עכשיו בחרי את התשובה!' });
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({ ok: false, msg: 'עצרי רגע! אל תנחשי לפי מילת מפתח — הציצי במודל הפסים וקראי שוב!' });
    }
  };

  const handleSolveChoice = (val, e) => {
    if (feedback?.done) return;
    if (val === problem.answer) {
      const r = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({
        worldId: 'words',
        origin: { x: r.left + r.width / 2, y: r.top },
        isWordProblem: true,
      });
      setFeedback({
        ok: true,
        done: true,
        msg: (
          <span>
            מושלם!! (<MathExpr>{problem.equationDisplay}</MathExpr>)
          </span>
        ),
      });
      setTimeout(advance, 1100);
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setShowHint(true);
      setFeedback({ ok: false, msg: 'כמעט! בדקי את החישוב לפי מודל הפסים.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-12 pt-2">
      <div className="glass-panel rounded-3xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
            🏰 מגדל החידות — שלב {stage}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-indigo-950 mt-1">
            {stage === 1
              ? 'בעיות השוואה ומלכודות "פחות/יותר"'
              : stage === 2
                ? 'בעיות קבוצות שוות (כפל וחילוק)'
                : 'אתגר הבוס — בעיות דו-שלביות!'}
          </h2>
        </div>

        <div className="flex items-center gap-2" dir="ltr">
          {deck.map((_, i) => (
            <div
              key={i}
              className={`w-8 h-3 rounded-full transition-all ${
                i < idx
                  ? 'bg-emerald-500'
                  : i === idx
                    ? 'bg-purple-500 ring-4 ring-purple-200'
                    : 'bg-slate-200'
              }`}
            />
          ))}
          <span className="text-xs font-extrabold text-slate-500 ml-1">
            {idx + 1}/{deck.length}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={problem.id}
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -12 }}
          className="glass-panel rounded-3xl p-4 sm:p-6 space-y-4"
        >
          {/* Side-by-side Story + Bar Model on landscape tablets so everything fits in 1 screen! */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Story Card (strictly RTL right-aligned!) */}
            <div className="lg:col-span-6 bg-gradient-to-l from-purple-50 to-fuchsia-50 border-2 border-purple-200 rounded-3xl p-4 sm:p-5 text-right h-full flex flex-col justify-center">
              <div className="inline-flex items-center gap-1.5 bg-purple-200/70 text-purple-900 font-extrabold text-xs px-3 py-1 rounded-full mb-2 w-fit">
                <BookOpen className="w-3.5 h-3.5" />
                {problem.categoryHe}
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-indigo-950 leading-relaxed">
                {problem.storyHe}
              </p>
            </div>

            {/* Visual Bar Model */}
            <div className="lg:col-span-6">
              <BarModelSVG problem={problem} revealed={Boolean(feedback?.done)} />
            </div>
          </div>

          {/* Step 0: Understand the Bar Model -> Step 1: Solve */}
          {step === 0 ? (
            <div className="space-y-3">
              <div className="font-black text-indigo-900 text-base sm:text-lg text-center">
                שלב 1 — בודקות את מודל הפסים: <BidiText text={problem.modelQuestionHe} />
              </div>
              <div className="grid grid-cols-1 gap-3">
                {problem.shuffledModelOpts.map((opt, i) => (
                  <button
                    key={i}
                    onClick={(e) => handleModelChoice(opt, e)}
                    className="btn-3d bg-white hover:bg-purple-50 border-2 border-purple-200 border-b-4 hover:border-purple-400 rounded-2xl p-4 text-right font-extrabold text-indigo-950 text-base cursor-pointer"
                  >
                    <BidiText text={opt.label} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <div className="font-black text-emerald-800 text-base sm:text-lg text-center">
                שלב 2 — עכשיו פתרי ובחרי את התשובה הנכונה!
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {problem.shuffledChoices.map((c) => (
                  <button
                    key={c}
                    onClick={(e) => handleSolveChoice(c, e)}
                    className="btn-3d bg-white hover:bg-emerald-50 border-2 border-emerald-300 border-b-4 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Footer */}
          <div className="pt-4 border-t-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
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
                  <span>מודל הפסים מגלה תמיד מי הגדול, מי הקטן ואיזו פעולה לבחור!</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setShowHint((h) => !h);
              }}
              className="btn-3d bg-purple-100 text-purple-900 font-extrabold text-xs px-3.5 py-2 rounded-2xl border-b-4 border-purple-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'הסתירי רמז' : 'צריכה רמז?'}</span>
            </button>
          </div>

          {showHint && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-3.5 text-sm font-bold text-purple-950"
            >
              💡 <BidiText text={problem.hintHe} />
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
