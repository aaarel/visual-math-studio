import React, { useState, useMemo } from 'react';
import { Printer, RefreshCw, Eye, EyeOff, CheckSquare, Square } from 'lucide-react';
import { generateFullPack } from './printableGenerators.js';
import { BidiText } from '../components/MathExpr.jsx';

const ALL_SHEETS = [
  { id: 'snake', label: '1. נחש חישובים (+ − × ÷)' },
  { id: 'triples', label: '2. שלישיות סכום ומכפלה' },
  { id: 'pictarithm', label: '3. עץ הקשרים (Pictarithms)' },
  { id: 'diamonds', label: '4. יהלום החשיבה (סכום והפרש)' },
  { id: 'words', label: '5. בעיות מילוליות + מודל פסים' },
  { id: 'geometry', label: '6. הנדסה כיתה ג׳ — זוויות ומשולשים' },
  { id: 'tabletop', label: '7. משחקי שולחן להדפסה (קוביות וקלפים)' },
];

function SheetHeader({ title, subtitle, packSeed }) {
  return (
    <div className="border-b-2 border-indigo-900 pb-3 mb-4 flex items-end justify-between">
      <div>
        <div className="text-xs font-extrabold text-indigo-600">ממלכת המספרים של רומי · כיתה ג׳</div>
        <h1 className="text-2xl font-black text-indigo-950 leading-tight">{title}</h1>
        <p className="text-xs font-semibold text-slate-600 mt-0.5">{subtitle}</p>
      </div>
      <div className="text-left text-xs font-bold text-slate-600 space-y-1">
        <div>שם: ___________________</div>
        <div className="text-[11px] text-slate-400">חבילה #{packSeed}</div>
      </div>
    </div>
  );
}

function SheetFooter({ pageLabel }) {
  return (
    <div className="border-t border-slate-200 pt-2 mt-4 flex items-center justify-between text-[11px] font-semibold text-slate-400">
      <span>בהשראת שיטת החשיבה הוויזואלית — לשימוש ביתי</span>
      <span>{pageLabel}</span>
    </div>
  );
}

function AngleSVG({ deg, rot }) {
  const cx = 75;
  const cy = 62;
  const r = 46;
  const bRad = (-rot * Math.PI) / 180;
  const sRad = (-(rot + deg) * Math.PI) / 180;
  const x1 = cx + Math.cos(bRad) * r;
  const y1 = cy + Math.sin(bRad) * r;
  const x2 = cx + Math.cos(sRad) * r;
  const y2 = cy + Math.sin(sRad) * r;

  const arcR = 17;
  const ax1 = cx + Math.cos(bRad) * arcR;
  const ay1 = cy + Math.sin(bRad) * arcR;
  const ax2 = cx + Math.cos(sRad) * arcR;
  const ay2 = cy + Math.sin(sRad) * arcR;
  const largeArc = deg > 180 ? 1 : 0;

  return (
    <svg viewBox="0 0 150 124" className="w-full h-28 mx-auto">
      <path
        d={`M ${ax1} ${ay1} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax2} ${ay2}`}
        fill="none"
        stroke="#0284c7"
        strokeWidth="2.5"
      />
      <line x1={cx} y1={cy} x2={x1} y2={y1} stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="4" fill="#0284c7" />
    </svg>
  );
}

function TrianglePrintSVG({ pts, unitSides }) {
  // Normalize 400x290 coords into 200x145 viewBox
  const s = (v) => v * 0.5;
  const pairs = [
    [pts[1], pts[2], unitSides[0]],
    [pts[0], pts[2], unitSides[1]],
    [pts[0], pts[1], unitSides[2]],
  ];
  return (
    <svg viewBox="0 0 200 145" className="w-full h-32 mx-auto">
      <polygon
        points={pts.map((p) => `${s(p.x)},${s(p.y)}`).join(' ')}
        fill="#f0fdfa"
        stroke="#0f766e"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {pairs.map(([a, b, len], idx) => (
        <g key={idx}>
          <rect
            x={(s(a.x) + s(b.x)) / 2 - 14}
            y={(s(a.y) + s(b.y)) / 2 - 8}
            width="28"
            height="15"
            rx="4"
            fill="#ffffff"
            stroke="#0d9488"
            strokeWidth="1"
          />
          <text
            x={(s(a.x) + s(b.x)) / 2}
            y={(s(a.y) + s(b.y)) / 2 + 3}
            textAnchor="middle"
            fontSize="9"
            fontWeight="800"
            fill="#134e4a"
          >
            {len}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function PrintablesApp() {
  const [seed, setSeed] = useState(101);
  const [showKey, setShowKey] = useState(false);
  const [enabled, setEnabled] = useState(() => ALL_SHEETS.map((s) => s.id));

  const pack = useMemo(() => generateFullPack(seed), [seed]);

  const toggleSheet = (id) => {
    setEnabled((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div dir="rtl" className="pb-12">
      {/* Control Toolbar (hidden when printing!) */}
      <div className="no-print bg-white/95 backdrop-blur border-b-2 border-indigo-200 shadow-sm px-4 py-3">
        <div className="max-w-5xl mx-auto space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-black text-indigo-950">
                מחולל דפי עבודה ומשחקים להדפסה — רומי (כיתה ג׳)
              </h1>
              <p className="text-xs font-semibold text-slate-600">
                עובד 100% אופליין! לחצי "חבילה חדשה" לתרגילים טריים, ואז "הדפסה / שמירה כ-PDF" בגודל A4.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSeed((s) => s + 1)}
                className="bg-amber-400 hover:bg-amber-500 text-amber-950 font-extrabold text-sm px-4 py-2 rounded-xl border-b-4 border-amber-600 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>חבילה חדשה! (#{seed})</span>
              </button>
              <button
                onClick={() => setShowKey((k) => !k)}
                className={`font-extrabold text-sm px-4 py-2 rounded-xl border-b-4 flex items-center gap-1.5 cursor-pointer ${
                  showKey
                    ? 'bg-emerald-600 text-white border-emerald-800'
                    : 'bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{showKey ? 'הסתר דף תשובות' : 'הצג תשובות להורים'}</span>
              </button>
              <button
                onClick={() => window.print()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm px-5 py-2 rounded-xl border-b-4 border-indigo-900 flex items-center gap-1.5 cursor-pointer"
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
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-900'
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

      {/* SHEET 1: MULTI-OP SNAKE */}
      {enabled.includes('snake') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="נחש חישובים (+ − × ÷)"
              subtitle="התחילי מהמספר הראשון והתקדמי לפי החצים. המספר האחרון בודק לבד אם פתרת נכון!"
              packSeed={pack.seed}
            />
            <div className="space-y-8 mt-4">
              {pack.snakes.map((sn, sIdx) => (
                <div key={sIdx} className="border-2 border-indigo-200 rounded-2xl p-5 bg-slate-50/40">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-extrabold text-indigo-900 text-sm">נחש #{sIdx + 1}:</div>
                    <div className="text-[11px] font-bold text-slate-500">שורה 1: משמאל לימין → | שורה 2: מימין לשמאל ←</div>
                  </div>
                  {/* Row 1: Start + first 5 steps (LTR flow) */}
                  <div dir="ltr" className="grid grid-cols-11 gap-1.5 items-center text-center">
                    <div className="bg-indigo-600 text-white font-black text-xl rounded-xl py-2.5 border-2 border-indigo-800 relative">
                      <span className="block text-[9px] font-bold opacity-85 leading-none mb-0.5">התחלה</span>
                      {sn.start}
                    </div>
                    {sn.steps.slice(0, 5).map((st, i) => (
                      <React.Fragment key={i}>
                        <div className="bg-amber-100 text-amber-950 font-black text-sm rounded-lg py-2 border border-amber-300">
                          {st.opText}
                        </div>
                        <div className="bg-white font-black text-lg rounded-xl py-3 border-2 border-indigo-400 min-h-[50px] flex items-center justify-center">
                          {showKey ? <span className="text-emerald-700">{st.result}</span> : ''}
                        </div>
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Connector arrow on right */}
                  <div dir="ltr" className="flex justify-end pr-4 my-1.5 text-indigo-500 font-black text-xl">
                    ↓
                  </div>

                  {/* Row 2: Next 5 steps reversed so it snakes smoothly right-to-left! */}
                  <div dir="ltr" className="grid grid-cols-11 gap-1.5 items-center text-center">
                    {sn.steps
                      .slice(5, 10)
                      .reverse()
                      .map((st, revIdx) => {
                        const isTail = revIdx === 0;
                        return (
                          <React.Fragment key={revIdx}>
                            <div
                              className={`font-black text-lg rounded-xl py-2.5 border-2 min-h-[50px] flex flex-col items-center justify-center ${
                                isTail
                                  ? 'bg-emerald-600 text-white border-emerald-800'
                                  : 'bg-white border-indigo-400'
                              }`}
                            >
                              {isTail && <span className="text-[9px] font-bold opacity-90 leading-none mb-0.5">סוף ✓</span>}
                              {isTail ? sn.finalTarget : showKey ? <span className="text-emerald-700">{st.result}</span> : ''}
                            </div>
                            <div className="bg-amber-100 text-amber-950 font-black text-sm rounded-lg py-2 border border-amber-300">
                              {st.opText}
                            </div>
                          </React.Fragment>
                        );
                      })}
                    <div className="text-indigo-500 font-black text-lg">←</div>
                  </div>
                  <div className="text-xs font-bold text-emerald-700 mt-3">
                    בדיקה עצמית: אם הגעת בדיוק ל-<span className="math-ltr">{sn.finalTarget}</span> — פיצחת את כל הנחש!
                  </div>
                </div>
              ))}
            </div>
          </div>
          <SheetFooter pageLabel="דף 1 — נחש חישובים" />
        </section>
      )}

      {/* SHEET 2: PUZZLE-WITHIN-A-PUZZLE TRIPLES */}
      {enabled.includes('triples') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="שלישיות חכמות — פאזל בתוך פאזל!"
              subtitle="בכל קבוצה הקיפי את המספר האחד שהוא הסכום (+) או המכפלה (×) של שניים אחרים. העתיקי את 4 המספרים ללוח הגמר ומצאי את התשובה הסופית!"
              packSeed={pack.seed}
            />
            <div className="space-y-6">
              {[
                { title: 'אתגר א׳ — שלישיות חיבור (+)', data: pack.tripleAdd, badge: '+' },
                { title: 'אתגר ב׳ — שלישיות כפל (×)', data: pack.tripleMult, badge: '×' },
              ].map((sec, idx) => (
                <div key={idx} className="border-2 border-pink-200 rounded-2xl p-4 bg-pink-50/20">
                  <div className="font-black text-pink-900 text-base mb-3">{sec.title}</div>
                  <div className="grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-8 grid grid-cols-2 gap-3" dir="ltr">
                      {sec.data.cards.map((card, cIdx) => (
                        <div key={cIdx} className="bg-white border-2 border-indigo-300 rounded-xl p-2">
                          <div className="grid grid-cols-3 gap-1.5 text-center">
                            {card.numbers.map((n, ni) => (
                              <div
                                key={ni}
                                className={`py-2 rounded-lg font-black text-base border ${
                                  showKey && n === card.target
                                    ? 'bg-emerald-500 text-white border-emerald-700'
                                    : 'bg-slate-50 border-slate-200 text-indigo-950'
                                }`}
                              >
                                {n}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Final Puzzle */}
                    <div className="col-span-4 bg-white border-2 border-amber-400 rounded-2xl p-3 text-center space-y-2">
                      <div className="text-xs font-black text-amber-800">לוח הגמר (חיבור +)</div>
                      <div className="grid grid-cols-2 gap-1.5" dir="ltr">
                        {sec.data.finalNumbers.map((fn, fi) => (
                          <div
                            key={fi}
                            className="h-10 rounded-lg border-2 border-dashed border-amber-400 flex items-center justify-center font-black text-emerald-700"
                          >
                            {showKey ? fn : ''}
                          </div>
                        ))}
                      </div>
                      <div className="pt-1 border-t border-amber-200">
                        <div className="text-[11px] font-bold text-slate-600">תשובה סופית:</div>
                        <div className="h-10 mt-1 rounded-xl border-2 border-indigo-600 flex items-center justify-center font-black text-xl text-emerald-700">
                          {showKey ? sec.data.finalAnswer : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <SheetFooter pageLabel="דף 2 — שלישיות סכום ומכפלה" />
        </section>
      )}

      {/* SHEET 3: PICTARITHMS NUMBER-BOND TREE */}
      {enabled.includes('pictarithm') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="עץ הקשרים (Pictarithms)"
              subtitle="כל עיגול עליון שווה לסכום שני העיגולים שמתחתיו! גלי כמה שווה כל צורה ופתרי את התרגיל למטה."
              packSeed={pack.seed}
            />
            <div className="space-y-6">
              {pack.pictarithms.map((tree, tIdx) => (
                <div key={tIdx} className="border-2 border-purple-200 rounded-2xl p-4 bg-white">
                  <div className="text-xs font-extrabold text-purple-700 mb-1">עץ #{tIdx + 1}</div>
                  <svg viewBox="0 0 560 220" className="w-full h-48 mx-auto" dir="ltr">
                    {/* Lines Root -> Upper */}
                    <line x1="280" y1="30" x2="155" y2="82" stroke="#94a3b8" strokeWidth="2.5" />
                    <line x1="280" y1="30" x2="405" y2="82" stroke="#94a3b8" strokeWidth="2.5" />
                    {/* Lines Upper -> Mid */}
                    <line x1="155" y1="82" x2="88" y2="136" stroke="#94a3b8" strokeWidth="2.5" />
                    <line x1="155" y1="82" x2="222" y2="136" stroke="#94a3b8" strokeWidth="2.5" />
                    <line x1="405" y1="82" x2="338" y2="136" stroke="#94a3b8" strokeWidth="2.5" />
                    <line x1="405" y1="82" x2="472" y2="136" stroke="#94a3b8" strokeWidth="2.5" />
                    {/* Lines Mid -> Leaves */}
                    {[88, 222, 338, 472].map((mx, i) => (
                      <g key={i}>
                        <line x1={mx} y1="136" x2={mx - 32} y2="192" stroke="#94a3b8" strokeWidth="2.2" />
                        <line x1={mx} y1="136" x2={mx + 32} y2="192" stroke="#94a3b8" strokeWidth="2.2" />
                      </g>
                    ))}

                    {/* ROOT = SQUARE */}
                    <rect x="256" y="8" width="48" height="44" rx="4" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
                    {showKey && (
                      <text x="280" y="36" textAnchor="middle" fontSize="16" fontWeight="900" fill="#047857">
                        {tree.root}
                      </text>
                    )}

                    {/* UPPER: left known, right HEXAGON */}
                    <circle cx="155" cy="82" r="22" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="155" y="88" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e1b4b">
                      {tree.upper[0]}
                    </text>
                    <polygon
                      points="405,58 427,70 427,94 405,106 383,94 383,70"
                      fill="#e0f2fe"
                      stroke="#0369a1"
                      strokeWidth="3"
                    />
                    {showKey && (
                      <text x="405" y="88" textAnchor="middle" fontSize="16" fontWeight="900" fill="#047857">
                        {tree.upper[1]}
                      </text>
                    )}

                    {/* MID: 0 blank, 1 PENTAGON, 2 known, 3 blank */}
                    <circle cx="88" cy="136" r="20" fill="#ffffff" stroke="#64748b" strokeWidth="2.5" />
                    {showKey && <text x="88" y="142" textAnchor="middle" fontSize="15" fontWeight="800" fill="#047857">{tree.mid[0]}</text>}

                    <polygon
                      points="222,113 244,129 236,154 208,154 200,129"
                      fill="#fce7f3"
                      stroke="#be185d"
                      strokeWidth="3"
                    />
                    {showKey && <text x="222" y="142" textAnchor="middle" fontSize="15" fontWeight="900" fill="#047857">{tree.mid[1]}</text>}

                    <circle cx="338" cy="136" r="20" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="338" y="142" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1e1b4b">{tree.mid[2]}</text>

                    <circle cx="472" cy="136" r="20" fill="#ffffff" stroke="#64748b" strokeWidth="2.5" />
                    {showKey && <text x="472" y="142" textAnchor="middle" fontSize="15" fontWeight="800" fill="#047857">{tree.mid[3]}</text>}

                    {/* LEAVES (indices 2 and 5 are blank for deduction!) */}
                    {[56, 120, 190, 254, 306, 370, 440, 504].map((lx, li) => {
                      const isBlank = li === 2 || li === 5;
                      return (
                        <g key={li}>
                          <circle cx={lx} cy="192" r="18" fill="#ffffff" stroke={isBlank ? '#64748b' : '#4f46e5'} strokeWidth="2.2" />
                          {(!isBlank || showKey) && (
                            <text
                              x={lx}
                              y="198"
                              textAnchor="middle"
                              fontSize="14"
                              fontWeight="800"
                              fill={isBlank ? '#047857' : '#1e1b4b'}
                            >
                              {tree.leaves[li]}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  {/* Bottom Symbolic Equation (crisp inline SVGs matching tree shapes!) */}
                  <div dir="ltr" className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-center gap-3 text-xl font-black">
                    <svg viewBox="0 0 44 44" className="w-11 h-11">
                      <rect x="4" y="4" width="36" height="36" rx="4" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
                      {showKey && (
                        <text x="22" y="28" textAnchor="middle" fontSize="15" fontWeight="900" fill="#047857">
                          {tree.shapes.square}
                        </text>
                      )}
                    </svg>
                    <span>−</span>
                    <svg viewBox="0 0 44 44" className="w-11 h-11">
                      <polygon points="22,3 41,17 34,40 10,40 3,17" fill="#fce7f3" stroke="#be185d" strokeWidth="3" />
                      {showKey && (
                        <text x="22" y="29" textAnchor="middle" fontSize="14" fontWeight="900" fill="#047857">
                          {tree.shapes.pentagon}
                        </text>
                      )}
                    </svg>
                    <span>+</span>
                    <svg viewBox="0 0 44 44" className="w-11 h-11">
                      <polygon points="22,3 40,12 40,32 22,41 4,32 4,12" fill="#e0f2fe" stroke="#0369a1" strokeWidth="3" />
                      {showKey && (
                        <text x="22" y="28" textAnchor="middle" fontSize="14" fontWeight="900" fill="#047857">
                          {tree.shapes.hexagon}
                        </text>
                      )}
                    </svg>
                    <span>=</span>
                    <span className="inline-flex items-center justify-center w-16 h-10 border-b-[3px] border-indigo-900 text-emerald-700">
                      {showKey ? tree.finalResult : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <SheetFooter pageLabel="דף 3 — עץ הקשרים" />
        </section>
      )}

      {/* SHEET 4: SHAPE-UP DIAMONDS */}
      {enabled.includes('diamonds') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="יהלום החשיבה (סכום והפרש)"
              subtitle="בכל יהלום: המספר העליון הוא הסכום (+) של צד שמאל וצד ימין, והמספר התחתון הוא ההפרש (−). תמיד שמאל גדול מימין!"
              packSeed={pack.seed}
            />
            <div className="grid grid-cols-2 gap-6 mt-4">
              {pack.diamonds.map((d, i) => (
                <div key={i} className="border-2 border-indigo-200 rounded-2xl p-4 bg-slate-50/40 text-center">
                  <div className="text-xs font-extrabold text-indigo-700 mb-2">{d.label}</div>
                  <svg viewBox="0 0 220 210" className="w-full h-48 mx-auto" dir="ltr">
                    <polygon points="110,32 186,105 110,178 34,105" fill="#ffffff" stroke="#4f46e5" strokeWidth="3" />
                    <text x="110" y="76" textAnchor="middle" fontSize="18" fontWeight="900" fill="#10b981">+</text>
                    {/* Explicit geometric > chevron so SVG BiDi can NEVER mirror it! */}
                    <polyline
                      points="103,97 118,105 103,113"
                      fill="none"
                      stroke="#64748b"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <text x="110" y="148" textAnchor="middle" fontSize="20" fontWeight="900" fill="#f97316">−</text>

                    {/* TOP: SUM */}
                    <circle cx="110" cy="30" r="24" fill="#ecfdf5" stroke="#059669" strokeWidth="2.8" />
                    {(d.given.includes('sum') || showKey) && (
                      <text x="110" y="37" textAnchor="middle" fontSize="17" fontWeight="900" fill={d.given.includes('sum') ? '#1e1b4b' : '#047857'}>
                        {d.sum}
                      </text>
                    )}

                    {/* BOTTOM: DIFF */}
                    <circle cx="110" cy="180" r="24" fill="#fff7ed" stroke="#ea580c" strokeWidth="2.8" />
                    {(d.given.includes('diff') || showKey) && (
                      <text x="110" y="187" textAnchor="middle" fontSize="17" fontWeight="900" fill={d.given.includes('diff') ? '#1e1b4b' : '#047857'}>
                        {d.diff}
                      </text>
                    )}

                    {/* LEFT */}
                    <circle cx="34" cy="105" r="24" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.8" />
                    {(d.given.includes('left') || showKey) && (
                      <text x="34" y="112" textAnchor="middle" fontSize="17" fontWeight="900" fill={d.given.includes('left') ? '#1e1b4b' : '#047857'}>
                        {d.left}
                      </text>
                    )}

                    {/* RIGHT */}
                    <circle cx="186" cy="105" r="24" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.8" />
                    {(d.given.includes('right') || showKey) && (
                      <text x="186" y="112" textAnchor="middle" fontSize="17" fontWeight="900" fill={d.given.includes('right') ? '#1e1b4b' : '#047857'}>
                        {d.right}
                      </text>
                    )}
                  </svg>
                  <div className="text-[11px] font-bold text-slate-500">למעלה: סכום (+) · למטה: הפרש (−)</div>
                </div>
              ))}
            </div>
          </div>
          <SheetFooter pageLabel="דף 4 — יהלום החשיבה" />
        </section>
      )}

      {/* SHEET 5: HEBREW WORD PROBLEMS + BAR MODELS */}
      {enabled.includes('words') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="בעיות מילוליות בעברית + מודל פסים"
              subtitle="קראי בעיון, ציירי את המספרים בתוך מודל הפסים (בלי ליפול במלכודות מילות מפתח!), ואז כתבי תרגיל ותשובה."
              packSeed={pack.seed}
            />
            <div className="space-y-4">
              {pack.wordProblems.map((wp, idx) => (
                <div key={wp.id} className="border-2 border-purple-200 rounded-2xl p-4 bg-white">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-black bg-purple-100 text-purple-900 px-2.5 py-0.5 rounded-full">
                      שאלה {idx + 1} · {wp.categoryHe}
                    </span>
                  </div>
                  <p className="text-base font-extrabold text-indigo-950 leading-relaxed mb-3">
                    {wp.storyHe}
                  </p>
                  <div className="grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-7 border-2 border-dashed border-slate-300 rounded-xl p-2.5 min-h-[72px] bg-slate-50/60">
                      <div className="text-[10px] font-bold text-slate-400 mb-1">מקום למודל פסים:</div>
                      {showKey && (
                        <div className="text-xs font-bold text-emerald-700">
                          <BidiText text={wp.hintHe} />
                        </div>
                      )}
                    </div>
                    <div className="col-span-5 space-y-2 text-xs font-bold text-slate-700">
                      <div>
                        תרגיל:{' '}
                        <span className="math-ltr border-b border-slate-400 px-2 font-black text-emerald-700">
                          {showKey ? wp.equationDisplay : '________________'}
                        </span>
                      </div>
                      <div>
                        תשובה:{' '}
                        <span className="math-ltr border-b border-slate-400 px-2 font-black text-emerald-700">
                          {showKey ? wp.answer : '________'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <SheetFooter pageLabel="דף 5 — בעיות מילוליות" />
        </section>
      )}

      {/* SHEET 6: 3RD-GRADE GEOMETRY (ANGLES & TRIANGLES) */}
      {enabled.includes('geometry') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="הנדסה לכיתה ג׳ — זוויות ומשולשים"
              subtitle='בדקי את הזוויות בעזרת פינה של דף נייר (90°)! כתבי לכל זווית: חדה / ישרה / קהה / שטוחה.'
              packSeed={pack.seed}
            />

            {/* Part A: 6 Rotated Angles */}
            <div className="mb-4">
              <div className="font-black text-teal-900 text-sm mb-2">חלק א׳ — זהי כל זווית (שימי לב לסיבוב!):</div>
              <div className="grid grid-cols-3 gap-2.5">
                {pack.geometry.angles.map((ang, i) => (
                  <div key={i} className="border-2 border-teal-200 rounded-xl p-2 text-center bg-white">
                    <AngleSVG deg={ang.deg} rot={ang.rot} />
                    <div className="text-xs font-bold border-t border-slate-100 pt-1.5 mt-1">
                      סוג הזווית:{' '}
                      <span className="font-black text-emerald-700">
                        {showKey ? ang.labelHe : '___________'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Part B: 4 Triangles (Classify by Angles AND by Sides) */}
            <div>
              <div className="font-black text-teal-900 text-sm mb-2">חלק ב׳ — מייני כל משולש לפי זוויות וגם לפי צלעות:</div>
              <div className="grid grid-cols-2 gap-3">
                {pack.geometry.triangles.map((tri, i) => (
                  <div key={i} className="border-2 border-teal-200 rounded-xl p-2.5 bg-white">
                    <TrianglePrintSVG pts={tri.pts} unitSides={tri.analysis.unitSides} />
                    <div className="text-xs font-bold space-y-1 border-t border-slate-100 pt-1.5">
                      <div>
                        לפי זוויות:{' '}
                        <span className="font-black text-emerald-700">
                          {showKey ? tri.analysis.byAngleHe : '__________________'}
                        </span>
                      </div>
                      <div>
                        לפי צלעות:{' '}
                        <span className="font-black text-emerald-700">
                          {showKey ? tri.analysis.bySideHe : '__________________'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <SheetFooter pageLabel="דף 6 — הנדסה לכיתה ג׳" />
        </section>
      )}

      {/* SHEET 7: PRINT-AND-PLAY TABLETOP GAMES */}
      {enabled.includes('tabletop') && (
        <section className="a4-sheet">
          <div>
            <SheetHeader
              title="משחקי שולחן להדפסה (קובייה ועיפרון!)"
              subtitle="משחקים לרומי ולהורים על שולחן האוכל — 30 שניות להסביר, המון חישובים בראש!"
              packSeed={pack.seed}
            />

            {/* Game 1: Math Limbo 1-10 Bowling Triangle (2 Players) */}
            <div className="border-2 border-indigo-200 rounded-2xl p-4 mb-5 bg-indigo-50/20">
              <div className="font-black text-indigo-950 text-base mb-1">
                🎳 משחק 1: מרוץ עשרת הפינים (2 שחקנים + 2 קוביות)
              </div>
              <p className="text-xs font-semibold text-slate-700 mb-3">
                <strong>חוקים:</strong> בתורך זרקי 2 קוביות (או קובייה 1–10) וחברי אותן. סמני X על <strong>מספר אחד או שניים</strong> במשולש שלך שהסכום <strong>או ההפרש</strong> שלהם שווה לתוצאה! (לדוגמה, אם יצא 8: אפשר למחוק 8, או 6 ו-2, או 10 ו-2 כי <span className="math-ltr font-extrabold">10 − 2 = 8</span>!). ממשיכים לזרוק עד שאין מה למחוק. הראשונה שמוחקת את כל 10 הפינים מנצחת!
              </p>
              <div className="grid grid-cols-2 gap-6" dir="ltr">
                {['לוח שחקנית א׳ (רומי)', 'לוח שחקן/ית ב׳'].map((lbl, idx) => (
                  <div key={idx} className="bg-white rounded-xl border-2 border-indigo-300 p-3 text-center">
                    <div className="text-xs font-black text-indigo-800 mb-2" dir="rtl">{lbl}</div>
                    {[
                      [7, 8, 9, 10],
                      [4, 5, 6],
                      [2, 3],
                      [1],
                    ].map((row, rIdx) => (
                      <div key={rIdx} className="flex justify-center gap-2.5 my-1.5">
                        {row.map((num) => (
                          <div
                            key={num}
                            className="w-9 h-9 rounded-full border-2 border-indigo-700 font-black text-base flex items-center justify-center text-indigo-950"
                          >
                            {num}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Game 2: Expresso-Style Target Cards (Cut & Play!) */}
            <div className="border-2 border-amber-300 rounded-2xl p-4 bg-amber-50/30">
              <div className="font-black text-amber-950 text-base mb-1">
                🎯 משחק 2: כרטיסי רביעיית המטרה (גזרו ושחקו!)
              </div>
              <p className="text-xs font-semibold text-slate-700 mb-3">
                <strong>חוקים:</strong> שלפו כרטיס! נסו להגיע למספר המטרה בעזרת 3 או כל 4 המספרים על הכרטיס עם +, −, ×, ÷ (כל מספר פעם אחת בלבד). הראשונה שמוצאת תרגיל חוקי זוכה בכרטיס!
              </p>
              <div className="grid grid-cols-3 gap-3" dir="ltr">
                {pack.targetCards.map((c, idx) => (
                  <div key={idx} className="bg-white border-2 border-dashed border-amber-500 rounded-xl p-3 text-center">
                    <div className="text-xs font-black text-rose-600 mb-1.5" dir="rtl">
                      מטרה: <span className="text-lg">{c.target}</span>
                    </div>
                    <div className="flex justify-center gap-2">
                      {c.nums.map((n, ni) => (
                        <span
                          key={ni}
                          className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-950 font-black text-base flex items-center justify-center border border-indigo-300"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                    {showKey && c.sampleEq && (
                      <div className="text-[11px] font-extrabold text-emerald-700 mt-1.5">{c.sampleEq}</div>
                    )}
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
