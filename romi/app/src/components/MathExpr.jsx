import React from 'react';
import { motion } from 'framer-motion';

/** Strictly LTR-isolated math expression inside RTL Hebrew prose */
export function MathExpr({ children, className = '' }) {
  return (
    <span dir="ltr" className={`math-ltr font-bold ${className}`}>
      {children}
    </span>
  );
}

/** Renders Hebrew text containing \u2066...\u2069 math spans as bulletproof CSS LTR-isolated elements */
export function BidiText({ text }) {
  if (!text) return null;
  const parts = String(text).split(/(\u2066[^\u2069]+\u2069)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('\u2066') && part.endsWith('\u2069')) {
      return (
        <span key={idx} dir="ltr" className="math-ltr">
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/** Crisp Interactive Number Bond SVG (Whole on top -> Left & Right Parts) */
export function NumberBondSVG({
  whole,
  left,
  right,
  highlightLeft = false,
  highlightRight = false,
  accentColor = '#6366f1',
}) {
  return (
    <svg viewBox="0 0 220 132" className="w-full max-w-[230px] mx-auto overflow-visible" dir="ltr">
      <line x1="110" y1="36" x2="54" y2="96" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      <line x1="110" y1="36" x2="166" y2="96" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />

      {/* Whole circle */}
      <circle cx="110" cy="32" r="26" fill={accentColor} stroke="#ffffff" strokeWidth="3.5" className="drop-shadow" />
      <text x="110" y="40" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="800">
        {whole}
      </text>

      {/* Left part */}
      <circle
        cx="54"
        cy="98"
        r="24"
        fill={highlightLeft ? '#10b981' : '#ffffff'}
        stroke={highlightLeft ? '#059669' : accentColor}
        strokeWidth="3.5"
        className="drop-shadow-sm"
      />
      <text
        x="54"
        y="106"
        textAnchor="middle"
        fill={highlightLeft ? '#ffffff' : '#1e1b4b'}
        fontSize="20"
        fontWeight="800"
      >
        {left}
      </text>

      {/* Right part */}
      <circle
        cx="166"
        cy="98"
        r="24"
        fill={highlightRight ? '#f59e0b' : '#ffffff'}
        stroke={highlightRight ? '#d97706' : accentColor}
        strokeWidth="3.5"
        className="drop-shadow-sm"
      />
      <text
        x="166"
        y="106"
        textAnchor="middle"
        fill={highlightRight ? '#ffffff' : '#1e1b4b'}
        fontSize="20"
        fontWeight="800"
      >
        {right}
      </text>
    </svg>
  );
}

/** Proportional Area Model Rectangle for Partial Products (e.g., 6 × (10 + 4)) */
export function AreaModelSVG({ a, tens, ones, p1, p2, revealP1 = false, revealP2 = false }) {
  return (
    <div dir="ltr" className="w-full max-w-[380px] mx-auto select-none">
      <div className="flex items-center gap-3">
        <div className="text-2xl font-extrabold text-emerald-700 w-9 text-center">{a}</div>
        <div className="flex-1">
          <div className="grid grid-cols-12 mb-1 text-center font-extrabold text-lg">
            <div className="col-span-7 text-indigo-700">{tens}</div>
            <div className="col-span-5 text-amber-600">+ {ones}</div>
          </div>
          <div className="grid grid-cols-12 rounded-2xl overflow-hidden border-4 border-emerald-600 shadow-md h-24">
            <motion.div
              animate={{ scale: revealP1 ? [1, 1.03, 1] : 1 }}
              className={`col-span-7 flex flex-col items-center justify-center border-r-4 border-dashed border-emerald-600 ${
                revealP1 ? 'bg-indigo-100' : 'bg-indigo-50/70'
              }`}
            >
              <span className="text-xs font-bold text-indigo-500">
                {a} × {tens}
              </span>
              <span className="text-2xl font-black text-indigo-800">{revealP1 ? p1 : '?'}</span>
            </motion.div>
            <motion.div
              animate={{ scale: revealP2 ? [1, 1.03, 1] : 1 }}
              className={`col-span-5 flex flex-col items-center justify-center ${
                revealP2 ? 'bg-amber-100' : 'bg-amber-50/70'
              }`}
            >
              <span className="text-xs font-bold text-amber-600">
                {a} × {ones}
              </span>
              <span className="text-2xl font-black text-amber-800">{revealP2 ? p2 : '?'}</span>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Greg Tang / Singapore Bar Model Visualizer (Part-Total, Comparison, Equal Groups + Ellipsis •••) */
export function BarModelSVG({ problem, revealed = false }) {
  if (!problem) return null;

  if (problem.modelType === 'part_total') {
    return (
      <div className="w-full max-w-md mx-auto bg-white/90 rounded-2xl p-4 border-2 border-indigo-100 shadow-inner" dir="rtl">
        <div className="text-xs font-bold text-indigo-500 mb-2 text-center">מודל פסים: חלק – חלק – שלם</div>
        {/* Total bar on top */}
        <div className="rounded-xl bg-indigo-600 text-white py-2.5 px-3 text-center font-extrabold shadow-sm mb-2 flex items-center justify-between">
          <span className="text-xs opacity-90"><BidiText text={problem.totalBar.label} /></span>
          <MathExpr className="text-xl">{problem.totalBar.isUnknown && !revealed ? '?' : problem.totalBar.value}</MathExpr>
        </div>
        {/* Parts below */}
        <div className="grid grid-cols-2 gap-2">
          {problem.partBars.map((bar, idx) => (
            <div
              key={idx}
              style={{ backgroundColor: bar.color }}
              className="rounded-xl text-white py-3 px-3 text-center font-extrabold shadow-sm flex flex-col items-center justify-center"
            >
              <span className="text-xs opacity-95 mb-0.5"><BidiText text={bar.label} /></span>
              <MathExpr className="text-xl">{bar.isUnknown && !revealed ? '?' : bar.value}</MathExpr>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (problem.modelType === 'compare') {
    const maxVal = Math.max(...problem.bars.map((b) => b.value), 1);
    return (
      <div className="w-full max-w-md mx-auto bg-white/90 rounded-2xl p-4 border-2 border-purple-100 shadow-inner space-y-2.5" dir="rtl">
        <div className="text-xs font-bold text-purple-600 mb-1 text-center">מודל פסים להשוואה</div>
        {problem.bars.map((bar, idx) => {
          const widthPct = Math.max(28, Math.round((bar.value / maxVal) * 100));
          return (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span><BidiText text={bar.label} /></span>
              </div>
              <div className="w-full bg-slate-100 rounded-xl p-1">
                <div
                  style={{ width: `${widthPct}%`, backgroundColor: bar.color }}
                  className="rounded-lg text-white py-2 px-3 font-extrabold text-center shadow-sm transition-all duration-300"
                >
                  <MathExpr className="text-lg">{bar.isUnknown && !revealed ? '?' : bar.value}</MathExpr>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Equal Groups with Greg Tang's Ellipsis ••• Bar Model!
  const showEllipsis = problem.groupCount > 4;
  return (
    <div className="w-full max-w-md mx-auto bg-white/90 rounded-2xl p-4 border-2 border-teal-100 shadow-inner" dir="rtl">
      <div className="text-xs font-bold text-teal-600 mb-2 text-center">
        מודל קבוצות שוות {showEllipsis ? '(עם שלוש נקודות •••)' : ''}
      </div>
      {/* Total bracket */}
      <div className="rounded-xl bg-teal-600 text-white py-2 px-3 text-center font-extrabold mb-2 flex items-center justify-between">
        <span className="text-xs">השלם (סך הכול)</span>
        <MathExpr className="text-xl">
          {problem.unknownPart === 'total' && !revealed ? '?' : problem.total}
        </MathExpr>
      </div>
      {/* Equal boxes */}
      <div className="flex items-center justify-center gap-1.5" dir="ltr">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="flex-1 bg-amber-400 text-amber-950 font-black rounded-xl py-3 text-center text-lg shadow-sm border-2 border-amber-500"
          >
            {problem.unknownPart === 'size' && !revealed ? '?' : problem.groupSize}
          </div>
        ))}
        {showEllipsis ? (
          <div className="px-2 text-2xl font-black text-teal-700 tracking-widest">•••</div>
        ) : (
          Array.from({ length: Math.max(0, problem.groupCount - 3) }).map((_, i) => (
            <div
              key={`m_${i}`}
              className="flex-1 bg-amber-400 text-amber-950 font-black rounded-xl py-3 text-center text-lg shadow-sm border-2 border-amber-500"
            >
              {problem.unknownPart === 'size' && !revealed ? '?' : problem.groupSize}
            </div>
          ))
        )}
        <div className="flex-1 bg-amber-400 text-amber-950 font-black rounded-xl py-3 text-center text-lg shadow-sm border-2 border-amber-500">
          {problem.unknownPart === 'size' && !revealed ? '?' : problem.groupSize}
        </div>
      </div>
      <div className="text-center text-xs font-bold text-teal-700 mt-2">
        מספר קבוצות שוות:{' '}
        <MathExpr className="text-sm text-teal-900">
          {problem.unknownPart === 'count' && !revealed ? '?' : problem.groupCount}
        </MathExpr>
      </div>
    </div>
  );
}
