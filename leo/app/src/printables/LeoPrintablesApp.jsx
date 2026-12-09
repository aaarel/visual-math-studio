import React, { useState, useMemo } from 'react';
import { Printer, RefreshCw, Eye, EyeOff, CheckSquare, Square } from 'lucide-react';
import { generateLeoFullPack } from './leoPrintableGenerators.js';
import { TenFrameSVG, DiceSVG, FingersSVG, ShapeRadarSVG } from '../components/VisualMathCards.jsx';

const ALL_SHEETS = [
  { id: 'frames', label: '1. מסגרות ה-10 (ספירה והשלמה ל-10)' },
  { id: 'bonds', label: '2. חברי המספר (5 עד 10)' },
  { id: 'snake', label: '3. נחש הטיסה הקטן + שלישיות' },
  { id: 'teens', label: '4. מגדלי 11–19 וחיבור/חיסור בעיניים' },
  { id: 'shapes', label: '5. צורות מסתובבות, השוואות ודפוסים' },
  { id: 'deck', label: '6. קלפים לגזירה (משחק זיכרון ומלחמה!)' },
  { id: 'tabletop', label: '7. משחקי שולחן: מירוץ 10 ואיקס-עיגול' },
];

function SheetHeader({ title, subtitle, packSeed }) {
  return (
    <div className="border-b-2 border-sky-800 pb-2.5 mb-3.5 flex items-end justify-between">
      <div>
        <div className="text-xs font-extrabold text-sky-600">✈️ טייס פסגות השלג · ליאו (גן חובה / הכנה לכיתה א׳)</div>
        <h1 className="text-2xl font-black text-slate-900 leading-tight">{title}</h1>
        <p className="text-xs font-semibold text-slate-600 mt-0.5">{subtitle}</p>
      </div>
      <div className="text-left text-xs font-bold text-slate-600 space-y-1 shrink-0">
        <div>שם: ___________________</div>
        <div className="text-[11px] text-slate-400">חבילה #{packSeed}</div>
      </div>
    </div>
  );
}

function SheetFooter({ pageLabel }) {
  return (
    <div className="border-t border-slate-200 pt-2 mt-3 flex items-center justify-between text-[11px] font-semibold text-slate-400">
      <span>בהשראת שיטת החשיבה הוויזואלית — ליאו (גיל 5.5)</span>
      <span>{pageLabel}</span>
    </div>
  );
}

function PrintBondSVG({ whole, left, right, hideSide, showKey }) {
  const showLeft = hideSide !== 'left' || showKey;
  const showRight = hideSide !== 'right' || showKey;
  return (
    <svg viewBox="0 0 210 128" className="w-full h-32 mx-auto" dir="ltr">
      <line x1="105" y1="34" x2="52" y2="92" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="105" y1="34" x2="158" y2="92" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="105" cy="30" r="24" fill="#0284c7" stroke="#0369a1" strokeWidth="2.5" />
      <text x="105" y="38" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="900">
        {whole}
      </text>

      <circle cx="52" cy="94" r="23" fill={hideSide === 'left' ? '#fffbeb' : '#e0f2fe'} stroke={hideSide === 'left' ? '#d97706' : '#0284c7'} strokeWidth="2.8" />
      {showLeft && (
        <text x="52" y="102" textAnchor="middle" fill={hideSide === 'left' ? '#047857' : '#0f172a'} fontSize="21" fontWeight="900">
          {left}
        </text>
      )}

      <circle cx="158" cy="94" r="23" fill={hideSide === 'right' ? '#fffbeb' : '#e0f2fe'} stroke={hideSide === 'right' ? '#d97706' : '#0284c7'} strokeWidth="2.8" />
      {showRight && (
        <text x="158" y="102" textAnchor="middle" fill={hideSide === 'right' ? '#047857' : '#0f172a'} fontSize="21" fontWeight="900">
          {right}
        </text>
      )}
    </svg>
  );
}

function PrintDeckContent({ rep, value }) {
  if (rep === 'ten_frame') return <TenFrameSVG count={value} size="sm" primaryColor="#0284c7" />;
  if (rep === 'dice') return <DiceSVG value={value} size="sm" />;
  if (rep === 'fingers') return <FingersSVG value={value} size="sm" />;
  return (
    <div dir="ltr" className="text-5xl font-black text-sky-900">
      {value}
    </div>
  );
}

export default function LeoPrintablesApp() {
  const [seed, setSeed] = useState(201);
  const [showKey, setShowKey] = useState(false);
  const [enabled, setEnabled] = useState(() => ALL_SHEETS.map((s) => s.id));

  const pack = useMemo(() => generateLeoFullPack(seed), [seed]);

  const toggleSheet = (id) => {
    setEnabled((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div dir="rtl" className="pb-12">
      {/* Non-overlapping Control Toolbar (hidden automatically when printing!) */}
      <div className="no-print bg-white/95 border-b-2 border-sky-200 shadow-sm px-4 py-3">
        <div className="max-w-5xl mx-auto space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-black text-slate-900">
                ✈️ מחולל דפי עבודה A4 — ליאו (גיל 5.5 · גן חובה והכנה לכיתה א׳)
              </h1>
              <p className="text-xs font-semibold text-slate-600">
                עובד 100% אופליין! לחץ "חבילה חדשה!" לדפים טריים, ואז "הדפסה / PDF (A4)".
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSeed((s) => s + 1)}
                className="bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-sm px-4 py-2 rounded-xl border-b-4 border-amber-600 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>חבילה חדשה! (#{seed})</span>
              </button>
              <button
                onClick={() => setShowKey((k) => !k)}
                className={`font-black text-sm px-4 py-2 rounded-xl border-b-4 flex items-center gap-1.5 cursor-pointer ${
                  showKey
                    ? 'bg-emerald-600 text-white border-emerald-800'
                    : 'bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{showKey ? 'הסתר תשובות' : 'הצג תשובות להורים'}</span>
              </button>
              <button
                onClick={() => window.print()}
                className="bg-sky-600 hover:bg-sky-700 text-white font-black text-sm px-5 py-2 rounded-xl border-b-4 border-sky-900 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>הדפסה / PDF (A4)</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ALL_SHEETS.map((s) => {
              const on = enabled.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggleSheet(s.id)}
                  className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border flex items-center gap-1 cursor-pointer ${
                    on
                      ? 'bg-sky-50 border-sky-400 text-sky-900'
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  {on ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SHEET 1: TEN-FRAMES (COUNT & DRAW TO MAKE 10) */}
      {enabled.includes('frames') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="מסגרות ה-10 של הטייסים!"
              subtitle="חלק א׳: הסתכל במבט אחד (זכור: שורה מלאה = 5!) וכתוב כמה יש. חלק ב׳: צייר את הנקודות שחסרות כדי למלא 10!"
              packSeed={pack.seed}
            />

            <div className="mb-4">
              <div className="font-black text-sky-900 text-sm mb-2">חלק א׳ — כמה כוכבי שלג יש בכל מסגרת?</div>
              <div className="grid grid-cols-3 gap-3">
                {pack.frames.countValues.map((val, i) => (
                  <div key={i} className="border-2 border-sky-200 rounded-2xl p-2.5 bg-sky-50/20 text-center space-y-2">
                    <TenFrameSVG count={val} size="sm" primaryColor="#0284c7" />
                    <div className="flex items-center justify-center gap-2 text-sm font-black text-slate-700">
                      <span>כמה יש?</span>
                      <span className="math-ltr w-12 h-9 rounded-xl border-2 border-sky-500 bg-white text-xl text-emerald-700">
                        {showKey ? val : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="font-black text-amber-900 text-sm mb-2">חלק ב׳ — צייר נקודות חסרות כדי להשלים ל-10 וכתוב את המספר!</div>
              <div className="grid grid-cols-3 gap-3">
                {pack.frames.make10Values.map((item, i) => (
                  <div key={i} className="border-2 border-amber-300 rounded-2xl p-2.5 bg-amber-50/20 text-center space-y-2">
                    <TenFrameSVG
                      count={item.filled}
                      secondCount={showKey ? item.missing : 0}
                      highlightEmpty={!showKey}
                      size="sm"
                      primaryColor="#0284c7"
                      secondaryColor="#f59e0b"
                    />
                    <div dir="ltr" className="text-lg font-black text-slate-900 flex items-center justify-center gap-1.5">
                      <span>{item.filled} +</span>
                      <span className="w-10 h-8 rounded-lg border-2 border-amber-500 bg-white inline-flex items-center justify-center text-emerald-700">
                        {showKey ? item.missing : ''}
                      </span>
                      <span>= 10</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <SheetFooter pageLabel="דף 1 — מסגרות ה-10" />
        </section>
      )}

      {/* SHEET 2: NUMBER BONDS TO 5..10 */}
      {enabled.includes('bonds') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="חברי המספר בשמיים (5 עד 10)"
              subtitle="המספר בעיגול העליון הוא השלם! מצא איזה מספר חסר בעיגול הצהוב כדי ששני החלקים יתחברו לשלם."
              packSeed={pack.seed}
            />

            <div className="grid grid-cols-2 gap-4 mt-3">
              {pack.bonds.map((b, i) => (
                <div key={i} className="border-2 border-sky-200 rounded-2xl p-3.5 bg-slate-50/40 text-center space-y-2">
                  <div className="text-xs font-extrabold text-sky-800">
                    קשר #{i + 1} — חברים של <span className="math-ltr">{b.whole}</span>
                  </div>
                  <PrintBondSVG
                    whole={b.whole}
                    left={b.left}
                    right={b.right}
                    hideSide={b.hideSide}
                    showKey={showKey}
                  />
                  <div dir="ltr" className="text-base font-black text-slate-800 pt-1 border-t border-slate-200">
                    {b.hideSide === 'left' ? (showKey ? b.left : '___') : b.left} +{' '}
                    {b.hideSide === 'right' ? (showKey ? b.right : '___') : b.right} = {b.whole}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <SheetFooter pageLabel="דף 2 — חברי המספר" />
        </section>
      )}

      {/* SHEET 3: MINI FLIGHT SNAKE (±1, ±2 within 10) + 4-NUMBER MINI-SUM TRIPLES */}
      {enabled.includes('snake') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="נחש הטיסה הקטן + שלישיות חיבור"
              subtitle="חלק א׳: המרא מהענן הכחול והתקדם משמאל לימין לפי החצים (+1, +2, −1, −2). הענן הירוק בודק לבד אם צדקת!"
              packSeed={pack.seed}
            />

            {/* Part A: Two 6-Step Mini Snakes */}
            <div className="space-y-4 mb-5">
              {pack.snakes.map((sn, idx) => (
                <div key={idx} className="border-2 border-sky-200 rounded-2xl p-3.5 bg-sky-50/25">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-black text-sky-900 text-sm">✈️ מסלול טיסה #{idx + 1}:</span>
                    <span className="text-[11px] font-bold text-slate-500">משמאל לימין →</span>
                  </div>
                  <div dir="ltr" className="grid grid-cols-13 gap-1 items-center text-center">
                    <div className="bg-sky-600 text-white font-black text-lg rounded-xl py-2.5 border-2 border-sky-800">
                      {sn.start}
                    </div>
                    {sn.steps.map((st, si) => {
                      const isLast = si === sn.steps.length - 1;
                      return (
                        <React.Fragment key={si}>
                          <div className="bg-amber-100 text-amber-950 font-black text-xs rounded-lg py-2 border border-amber-300">
                            {st.opText}
                          </div>
                          <div
                            className={`font-black text-lg rounded-xl py-2.5 border-2 min-h-[46px] flex items-center justify-center ${
                              isLast
                                ? 'bg-emerald-600 text-white border-emerald-800'
                                : 'bg-white border-sky-400 text-emerald-700'
                            }`}
                          >
                            {isLast ? sn.finalTarget : showKey ? st.result : ''}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Part B: 4 Kindergarten Mini-Sum Triples (within 10!) */}
            <div>
              <div className="font-black text-rose-900 text-sm mb-2">
                חלק ב׳ — בלש השלישיות! בכל כרטיס הקף את המספר האחד שהוא הסכום (+) של שני מספרים אחרים:
              </div>
              <div className="grid grid-cols-2 gap-4">
                {pack.miniTriples.map((card, cIdx) => (
                  <div key={cIdx} className="border-2 border-rose-200 rounded-2xl p-3.5 bg-rose-50/20 text-center space-y-2">
                    <div className="text-xs font-extrabold text-rose-800">כרטיס #{cIdx + 1}</div>
                    <div dir="ltr" className="grid grid-cols-4 gap-2">
                      {card.numbers.map((n, ni) => (
                        <div
                          key={ni}
                          className={`py-3 rounded-xl font-black text-2xl border-2 ${
                            showKey && n === card.target
                              ? 'bg-emerald-500 text-white border-emerald-700'
                              : 'bg-white border-rose-300 text-slate-900'
                          }`}
                        >
                          {n}
                        </div>
                      ))}
                    </div>
                    <div dir="ltr" className="text-sm font-black text-slate-600 pt-1">
                      {showKey ? (
                        <span className="text-emerald-700">
                          {card.a} + {card.b} = {card.target}
                        </span>
                      ) : (
                        '____ + ____ = ____'
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <SheetFooter pageLabel="דף 3 — נחש הטיסה ושלישיות חיבור" />
        </section>
      )}

      {/* SHEET 4: TEEN VERTICAL TEN-FRAMES (11..19) + VISUAL ADD/SUB WITHIN 10 */}
      {enabled.includes('teens') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="מגדלי העשרה (11–19) וחיבור/חיסור בעיניים"
              subtitle="הכנה לכיתה א׳! למעלה: כל מגדל מלא שווה 10 — חבר אותו ליחידות. למטה: פתור בעזרת מסגרת ה-10!"
              packSeed={pack.seed}
            />

            {/* Top: 4 Vertical Teen Ten-Frames */}
            <div className="mb-5">
              <div className="font-black text-indigo-900 text-sm mb-2">חלק א׳ — איזה מספר בונים המגדלים? (עשרת אחת + יחידות)</div>
              <div className="grid grid-cols-2 gap-3.5">
                {pack.teensAndOps.teens.map((t, idx) => (
                  <div key={idx} className="border-2 border-indigo-200 rounded-2xl p-3 bg-indigo-50/20 flex items-center justify-between gap-3">
                    <div dir="ltr" className="flex items-center gap-2">
                      <TenFrameSVG count={10} vertical={true} size="sm" primaryColor="#0284c7" />
                      <span className="font-black text-indigo-400 text-xl">+</span>
                      <TenFrameSVG count={t.ones} vertical={true} size="sm" primaryColor="#f59e0b" />
                    </div>
                    <div className="text-center flex-1 space-y-1.5">
                      <div dir="ltr" className="text-base font-black text-indigo-900">
                        10 + {t.ones} =
                      </div>
                      <div className="math-ltr w-16 h-12 mx-auto rounded-xl border-2 border-indigo-500 bg-white text-2xl font-black text-emerald-700">
                        {showKey ? t.total : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom: 4 Visual Add/Sub within 10 */}
            <div>
              <div className="font-black text-teal-900 text-sm mb-2">חלק ב׳ — חיבור (+) וחיסור (−) עם מסגרת ה-10:</div>
              <div className="grid grid-cols-2 gap-3.5">
                {pack.teensAndOps.equations.map((eq, idx) => (
                  <div key={idx} className="border-2 border-teal-200 rounded-2xl p-3 bg-white text-center space-y-2">
                    {eq.op === '+' ? (
                      <TenFrameSVG count={eq.a} secondCount={eq.b} size="sm" primaryColor="#0284c7" secondaryColor="#f59e0b" />
                    ) : (
                      <TenFrameSVG count={eq.a} crossedOut={eq.b} size="sm" primaryColor="#0284c7" />
                    )}
                    <div dir="ltr" className="text-xl font-black text-slate-900 flex items-center justify-center gap-2">
                      <span>
                        {eq.a} {eq.op} {eq.b} =
                      </span>
                      <span className="w-12 h-9 rounded-xl border-2 border-teal-500 bg-teal-50/40 inline-flex items-center justify-center text-emerald-700">
                        {showKey ? eq.answer : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <SheetFooter pageLabel="דף 4 — מספרי עשרה וחיבור/חיסור" />
        </section>
      )}

      {/* SHEET 5: ROTATED 2D SHAPES, COMPARISONS & PATTERNS */}
      {enabled.includes('shapes') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title='מכ"ם צורות, השוואות ודפוסים'
              subtitle="הקף את שם הצורה הנכונה (גם כשהיא מסובבת!), סמן למי יש יותר, והשלם מה מגיע הבא ברצף!"
              packSeed={pack.seed}
            />

            {/* Part A: 4 Rotated Shapes */}
            <div className="mb-4">
              <div className="font-black text-rose-900 text-sm mb-2">חלק א׳ — הקף את השם הנכון של כל צורה:</div>
              <div className="grid grid-cols-4 gap-2.5">
                {pack.shapesPatterns.shapes.map((sh, i) => (
                  <div key={i} className="border-2 border-rose-200 rounded-xl p-2 bg-white text-center space-y-1.5">
                    <ShapeRadarSVG shapeId={sh.id} rotation={sh.rotation} color={sh.color} size="sm" />
                    <div className="grid grid-cols-2 gap-1 text-[11px] font-extrabold">
                      {['עיגול', 'משולש', 'ריבוע', 'מלבן'].map((lbl) => (
                        <span
                          key={lbl}
                          className={`py-0.5 rounded border ${
                            showKey && lbl === sh.nameHe
                              ? 'bg-emerald-500 text-white border-emerald-700'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          {lbl}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Part B: 3 Visual Comparisons */}
            <div className="mb-4">
              <div className="font-black text-sky-900 text-sm mb-2">חלק ב׳ — הקף איזה צד גדול יותר (או אם הם שווים =):</div>
              <div className="space-y-2.5">
                {pack.shapesPatterns.comparisons.map((cmp, i) => (
                  <div key={i} dir="ltr" className="border-2 border-sky-200 rounded-2xl p-2.5 bg-sky-50/20 flex items-center justify-around gap-2">
                    <TenFrameSVG count={cmp.left} size="sm" primaryColor="#0284c7" />
                    <div className="flex flex-col items-center">
                      <div className="w-11 h-11 rounded-full border-2 border-sky-500 bg-white flex items-center justify-center">
                        {showKey ? (
                          cmp.rel === 'equal' ? (
                            <span className="font-black text-2xl text-emerald-700">=</span>
                          ) : (
                            <svg viewBox="0 0 24 24" className="w-6 h-6">
                              <polyline
                                points={cmp.rel === 'left' ? '7,5 18,12 7,19' : '17,5 6,12 17,19'}
                                fill="none"
                                stroke="#047857"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )
                        ) : null}
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 mt-0.5" dir="rtl">גדול / קטן / שווה</span>
                    </div>
                    <TenFrameSVG count={cmp.right} size="sm" primaryColor="#f59e0b" />
                  </div>
                ))}
              </div>
            </div>

            {/* Part C: 3 Runway Patterns */}
            <div>
              <div className="font-black text-purple-900 text-sm mb-2">חלק ג׳ — מה מגיע הבא ברצף? צייר או כתוב במשבצת!</div>
              <div className="space-y-2">
                {pack.shapesPatterns.patterns.map((pat, i) => (
                  <div key={i} dir="ltr" className="border-2 border-purple-200 rounded-xl p-2 bg-purple-50/20 flex items-center justify-center gap-2.5">
                    {pat.seq.map((item, j) => (
                      <div key={j} className="w-11 h-11 rounded-xl bg-white border border-purple-300 flex items-center justify-center text-2xl font-black text-slate-900">
                        {item}
                      </div>
                    ))}
                    <div className="w-12 h-11 rounded-xl bg-amber-50 border-2 border-dashed border-amber-500 flex items-center justify-center text-2xl font-black text-emerald-700">
                      {showKey ? pat.answer : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <SheetFooter pageLabel='דף 5 — צורות, השוואות ודפוסים' />
        </section>
      )}

      {/* SHEET 6: DIY 4-SUIT CUT-AND-PLAY VISUAL DECK (12 CARDS = 6 MATCHED PAIRS!) */}
      {enabled.includes('deck') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="קלפי טיסה לגזירה — זיכרון ומלחמה!"
              subtitle="גזרו לאורך הקווים המקווקווים! יש כאן 6 זוגות תואמים (1–10) בייצוגים שונים (מסגרת 10, אצבעות, קובייה וספרה). הדפיסו 2–3 חבילות לחפיסה גדולה!"
              packSeed={pack.seed}
            />

            <div className="grid grid-cols-3 gap-3 mt-2" dir="ltr">
              {pack.deckCards.map((card, idx) => (
                <div
                  key={idx}
                  className="border-2 border-dashed border-sky-500 rounded-2xl p-3 bg-sky-50/15 h-[182px] flex flex-col items-center justify-between"
                >
                  <div className="w-full flex items-center justify-between text-[10px] font-extrabold text-sky-600" dir="rtl">
                    <span>✈️ קלף טיסה</span>
                    {showKey && <span className="text-emerald-700 font-black">ערך: {card.value}</span>}
                  </div>
                  <div className="flex-1 flex items-center justify-center w-full">
                    <PrintDeckContent rep={card.rep} value={card.value} />
                  </div>
                  <div className="text-[10px] font-bold text-slate-400">★ פסגות השלג ★</div>
                </div>
              ))}
            </div>
          </div>
          <SheetFooter pageLabel="דף 6 — קלפי משחק לגזירה" />
        </section>
      )}

      {/* SHEET 7: PRINT-AND-PLAY TABLETOP GAMES FOR LEO & PARENTS */}
      {enabled.includes('tabletop') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="משחקי שולחן להדפסה (קובייה וטושים!)"
              subtitle="משחקים לליאו ולאבא/אמא על שולחן האוכל — 20 שניות להסביר, אפס מסך, המון שמחה!"
              packSeed={pack.seed}
            />

            {/* Game 1: Ten-Frame Runway Race (2 Players + 1 Die) */}
            <div className="border-2 border-sky-300 rounded-2xl p-4 mb-4 bg-sky-50/25">
              <div className="font-black text-sky-950 text-base mb-1">
                ✈️ משחק 1: מירוץ מסלולי ה-10 (2 שחקנים + קובייה אחת)
              </div>
              <p className="text-xs font-semibold text-slate-700 mb-3">
                <strong>חוקים:</strong> בתורך הטל קובייה וצבע את מספר העיגולים שיצא במסגרת שלך! אם חסרים למשל רק 2 כדי למלא 10 ויצא 4 — צבע 2 במסלול הראשון ו-2 במסלול השני! הראשון שממלא את שתי מסגרות ה-10 שלו (סך הכול 20) ממריא ומנצח!
              </p>
              <div className="grid grid-cols-2 gap-4">
                {['מסלולי ההמראה של ליאו ✈️', 'מסלולי ההמראה של אבא / אמא 🏔️'].map((lbl, idx) => (
                  <div key={idx} className="bg-white rounded-xl border-2 border-sky-300 p-3 space-y-2.5 text-center">
                    <div className="text-xs font-black text-sky-900">{lbl}</div>
                    <TenFrameSVG count={0} size="sm" />
                    <TenFrameSVG count={0} size="sm" />
                  </div>
                ))}
              </div>
            </div>

            {/* Game 2: Make-10 Tic-Tac-Toe (2 Boards!) */}
            <div className="border-2 border-amber-300 rounded-2xl p-4 bg-amber-50/25">
              <div className="font-black text-amber-950 text-base mb-1">
                ⭕ משחק 2: איקס-עיגול חברי ה-10! (2 לוחות משחק)
              </div>
              <p className="text-xs font-semibold text-slate-700 mb-3">
                <strong>חוקים:</strong> בחר משבצת על הלוח ואמור בקול רם מי <strong>חבר ה-10</strong> של המספר שבתוכה (לדוגמה: על <span className="math-ltr font-black">7</span> אומרים <span className="math-ltr font-black">"3!"</span> כי <span className="math-ltr font-black">7 + 3 = 10</span>). אם צדקת — סמן X או O! הראשון שמשלים 3 בשורה מנצח!
              </p>
              <div className="grid grid-cols-2 gap-6" dir="ltr">
                {[pack.tabletop.tttBoard1, pack.tabletop.tttBoard2].map((board, bIdx) => (
                  <div key={bIdx} className="bg-white rounded-xl border-2 border-amber-400 p-3">
                    <div className="text-xs font-black text-amber-900 text-center mb-2" dir="rtl">
                      לוח משחק #{bIdx + 1}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {board.map((num, ni) => (
                        <div
                          key={ni}
                          className="h-16 rounded-xl border-2 border-amber-400 bg-amber-50/30 flex flex-col items-center justify-center"
                        >
                          <span className="text-2xl font-black text-slate-900 leading-none">{num}</span>
                          {showKey && (
                            <span className="text-[10px] font-black text-emerald-700 mt-0.5">
                              +{10 - num}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <SheetFooter pageLabel="דף 7 — משחקי שולחן להדפסה" />
        </section>
      )}
    </div>
  );
}
