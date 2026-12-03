import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2, Zap, RefreshCw } from 'lucide-react';
import { MathExpr } from '../components/MathExpr.jsx';
import Mascot from '../components/Mascot.jsx';
import { genTripleCard, genFactPack } from '../engine/mathGenerators.js';
import { sound } from '../engine/sound.js';

const TRIPLE_ROUNDS = 6;

const PACK_TOPICS = [
  { id: 'mixed', label: 'הכול מעורב' },
  { id: 'addsub', label: 'חיבור וחיסור' },
  { id: 'mult_low', label: 'כפל 2–5' },
  { id: 'mult_high', label: 'כפל 6–9' },
  { id: 'div', label: 'חילוק' },
];

export default function ChampionsArena({ stage, progress, onAnswerCorrect, onStageComplete }) {
  // Stages 1 & 2: Kakooma-style Sum / Product Triple Scanner!
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [cardKey, setCardKey] = useState(0);
  const [foundTriple, setFoundTriple] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const op = stage === 1 ? '+' : '×';
  const tileCount = round <= 3 ? 6 : 9;

  const tripleCard = useMemo(() => {
    if (stage === 3) return null;
    return genTripleCard(op, tileCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, cardKey]);

  // Stage 3: Smart-Recycling Adaptive 10-Fact Pack!
  const [packTopic, setPackTopic] = useState('mixed');
  const [queue, setQueue] = useState(() => genFactPack('mixed'));
  const [masteredCount, setMasteredCount] = useState(0);
  const [recycledIds, setRecycledIds] = useState([]);
  const [packTip, setPackTip] = useState(null);

  const startPackTopic = (topicId) => {
    sound.playClick();
    setPackTopic(topicId);
    setQueue(genFactPack(topicId));
    setMasteredCount(0);
    setRecycledIds([]);
    setPackTip(null);
    setMistakes(0);
    setFeedback(null);
  };

  const handleTripleTap = (num, e) => {
    if (foundTriple) return;
    if (num === tripleCard.target) {
      setFoundTriple(true);
      const r = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({ worldId: 'arena', origin: { x: r.left + r.width / 2, y: r.top } });
      setFeedback({
        ok: true,
        msg: (
          <span>
            בינגו!! <MathExpr>{tripleCard.a} {op} {tripleCard.b} = {tripleCard.target}</MathExpr>
          </span>
        ),
      });
      setTimeout(() => {
        if (round >= TRIPLE_ROUNDS) {
          const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
          onStageComplete({
            worldId: 'arena',
            stage,
            stars,
            badgeUnlock: 'arena_champ',
          });
        } else {
          setRound((x) => x + 1);
          setCardKey((k) => k + 1);
          setFoundTriple(false);
          setShowHint(false);
          setFeedback(null);
        }
      }, 1150);
    } else {
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setFeedback({
        ok: false,
        msg: `המספר ${num} הוא לא ${op === '+' ? 'הסכום' : 'המכפלה'} של שניים אחרים על הלוח — המשיכי לסרוק!`,
      });
    }
  };

  const handleFactAnswer = (val, e) => {
    if (queue.length === 0) return;
    const current = queue[0];
    if (val === current.answer) {
      const r = e.currentTarget.getBoundingClientRect();
      onAnswerCorrect({ worldId: 'arena', origin: { x: r.left + r.width / 2, y: r.top } });
      const nextQueue = queue.slice(1);
      const nextMastered = masteredCount + 1;
      setMasteredCount(nextMastered);
      setPackTip(null);
      setFeedback({
        ok: true,
        msg: (
          <span>
            מעולה! <MathExpr>{current.expr} = {current.answer}</MathExpr>
          </span>
        ),
      });
      setQueue(nextQueue);
      if (nextQueue.length === 0) {
        const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
        setTimeout(() => {
          onStageComplete({
            worldId: 'arena',
            stage: 3,
            stars,
            badgeUnlock: 'arena_champ',
          });
        }, 700);
      }
    } else {
      // SMART RECYCLING: show strategy tip and cycle this fact to the end of the 10-card queue!
      sound.playGentleHint();
      setMistakes((m) => m + 1);
      setPackTip(`טריק לזכור: ${current.strategyTipHe}`);
      setFeedback({
        ok: false,
        msg: 'לא נורא! העברנו את התרגיל לסוף החבילה כדי שנכבוש אותו עוד רגע!',
      });
      if (!recycledIds.includes(current.id)) {
        setRecycledIds((ids) => [...ids, current.id]);
      }
      setQueue((q) => [...q.slice(1), current]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-12 pt-2">
      <div className="glass-panel rounded-3xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-pink-100 text-pink-800 px-3 py-1 rounded-full">
            🏆 זירת האלופים — שלב {stage}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-indigo-950 mt-1">
            {stage === 1
              ? 'שלישיות חיבור מהירות!'
              : stage === 2
                ? 'שלישיות כפל מהירות!'
                : 'חבילות שטף חכמות (חזרה אדפטיבית בלי לחץ!)'}
          </h2>
        </div>

        {stage !== 3 ? (
          <div className="flex items-center gap-2" dir="ltr">
            {Array.from({ length: TRIPLE_ROUNDS }).map((_, i) => (
              <div
                key={i}
                className={`w-7 h-3 rounded-full transition-all ${
                  i < round - 1
                    ? 'bg-emerald-500'
                    : i === round - 1
                      ? 'bg-pink-500 ring-4 ring-pink-200'
                      : 'bg-slate-200'
                }`}
              />
            ))}
            <span className="text-xs font-extrabold text-slate-500 ml-1">
              {round}/{TRIPLE_ROUNDS}
            </span>
          </div>
        ) : (
          <div className="text-sm font-black text-emerald-700 bg-emerald-100 px-4 py-1.5 rounded-2xl">
            הושלמו: <span dir="ltr">{masteredCount}/10</span>
          </div>
        )}
      </div>

      {/* STAGES 1 & 2: TRIPLE SCANNER */}
      {stage !== 3 && tripleCard && (
        <AnimatePresence mode="wait">
          <motion.div
            key={cardKey}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5"
          >
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 bg-rose-100 text-rose-800 font-extrabold text-xs sm:text-sm px-3.5 py-1 rounded-full mb-2">
                <Zap className="w-4 h-4" />
                {op === '+'
                  ? 'מצאי את המספר האחד שהוא הסכום (+) של שני מספרים אחרים!'
                  : 'מצאי את המספר האחד שהוא המכפלה (×) של שני מספרים אחרים!'}
              </div>
              <p className="text-sm font-bold text-slate-600">
                יש על הלוח בדיוק שלישייה נכונה אחת — לחצי על{' '}
                <strong className="text-indigo-900">{op === '+' ? 'התוצאה (הסכום)' : 'התוצאה (המכפלה)'}</strong>!
              </p>
            </div>

            <div
              dir="ltr"
              className={`grid ${tileCount === 6 ? 'grid-cols-3 max-w-md' : 'grid-cols-3 max-w-md'} gap-3.5 mx-auto bg-gradient-to-br from-pink-50 to-amber-50 p-5 rounded-3xl border-2 border-pink-200 shadow-inner`}
            >
              {tripleCard.numbers.map((num, idx) => {
                const isTarget = foundTriple && num === tripleCard.target;
                const isPart = foundTriple && (num === tripleCard.a || num === tripleCard.b);
                return (
                  <motion.button
                    key={`${num}_${idx}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={(e) => handleTripleTap(num, e)}
                    className={`btn-3d aspect-square rounded-3xl border-[3px] border-b-[6px] text-3xl sm:text-4xl font-black flex items-center justify-center cursor-pointer transition-colors ${
                      isTarget
                        ? 'bg-emerald-500 text-white border-emerald-700 ring-4 ring-emerald-300'
                        : isPart
                          ? 'bg-amber-400 text-amber-950 border-amber-600'
                          : 'bg-white hover:bg-pink-50 text-indigo-950 border-pink-200 hover:border-pink-400'
                    }`}
                  >
                    {num}
                  </motion.button>
                );
              })}
            </div>

            <div className="pt-4 border-t-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Mascot
                  buddy={progress.buddy}
                  equipped={progress.equipped}
                  mood={feedback?.ok ? 'celebrate' : feedback?.ok === false ? 'thinking' : 'idle'}
                  size={58}
                />
                <div className="text-sm font-bold text-slate-700">
                  {feedback ? (
                    <span className={feedback.ok ? 'text-emerald-700 flex items-center gap-1' : 'text-amber-800'}>
                      {feedback.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {feedback.msg}
                    </span>
                  ) : (
                    <span>טיפ של אלופות: בדקי קודם את המספרים הגדולים יותר — הם לרוב התוצאה!</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => {
                  sound.playClick();
                  setShowHint((h) => !h);
                }}
                className="btn-3d bg-pink-100 text-pink-900 font-extrabold text-xs px-3.5 py-2 rounded-2xl border-b-4 border-pink-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Lightbulb className="w-4 h-4" />
                <span>{showHint ? 'הסתירי רמז' : 'רמז קטן?'}</span>
              </button>
            </div>

            {showHint && (
              <div className="bg-pink-50 border-2 border-pink-200 rounded-2xl p-3 text-sm font-bold text-pink-950">
                💡 {tripleCard.hintHe}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* STAGE 3: ADAPTIVE SMART-RECYCLING FACT PACK */}
      {stage === 3 && (
        <div className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
          {/* Topic Selector Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {PACK_TOPICS.map((t) => (
              <button
                key={t.id}
                onClick={() => startPackTopic(t.id)}
                className={`btn-3d px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-extrabold border-b-4 cursor-pointer ${
                  packTopic === t.id
                    ? 'bg-indigo-600 text-white border-indigo-800'
                    : 'bg-white text-indigo-900 border-slate-200 hover:bg-indigo-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {queue.length > 0 && (
            <motion.div
              key={queue[0].id + '_' + masteredCount}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-5"
            >
              <div className="text-center bg-gradient-to-b from-indigo-50 to-white rounded-3xl p-6 border-2 border-indigo-100">
                {recycledIds.includes(queue[0].id) && (
                  <div className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 text-xs font-extrabold px-3 py-1 rounded-full mb-2">
                    <RefreshCw className="w-3.5 h-3.5" />
                    חזרה חכמה — הפעם את מפצחת את זה!
                  </div>
                )}
                <div className="text-5xl font-black text-indigo-950">
                  <MathExpr>{queue[0].expr} = ?</MathExpr>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {queue[0].choices.map((c) => (
                  <button
                    key={c}
                    onClick={(e) => handleFactAnswer(c, e)}
                    className="btn-3d bg-white hover:bg-indigo-50 border-2 border-indigo-200 border-b-4 hover:border-indigo-400 rounded-2xl py-4 text-2xl font-black text-indigo-950 cursor-pointer"
                  >
                    <MathExpr>{c}</MathExpr>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {packTip && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 text-sm font-extrabold text-amber-950"
            >
              💡 {packTip}
            </motion.div>
          )}

          <div className="pt-3 border-t-2 border-slate-100 flex items-center gap-3">
            <Mascot
              buddy={progress.buddy}
              equipped={progress.equipped}
              mood={feedback?.ok ? 'happy' : feedback?.ok === false ? 'thinking' : 'idle'}
              size={58}
            />
            <div className="text-sm font-bold text-slate-700">
              {feedback ? feedback.msg : 'אם מתבלבלים בתרגיל, הוא חוזר בעדינות לסוף החבילה עם טריק חכם — בלי לחץ ובלי טיימר!'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
