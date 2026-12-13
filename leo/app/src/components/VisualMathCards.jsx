import React from 'react';
import { motion } from 'framer-motion';

/** Strictly LTR-isolated math expression inside RTL Hebrew prose */
export function MathExpr({ children, className = '' }) {
  return (
    <span dir="ltr" className={`math-ltr font-black ${className}`}>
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
        <span key={idx} dir="ltr" className="math-ltr font-black">
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/** Greg Tang 5-Frame (1×5 horizontal row — subitizing 1..5) */
export function FiveFrameSVG({ count = 0, size = 'lg', color = '#0284c7' }) {
  const cell = size === 'sm' ? 32 : 58;
  const gap = 4;
  const pad = 6;
  const W = pad * 2 + 5 * cell + 4 * gap;
  const H = pad * 2 + cell;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`${size === 'sm' ? 'h-11' : 'h-20 sm:h-24'} w-auto mx-auto`} dir="ltr">
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="12" fill="#f0f9ff" stroke="#0284c7" strokeWidth="3.5" />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = pad + i * (cell + gap);
        const y = pad;
        const filled = i < count;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={cell}
              height={cell}
              rx="8"
              fill="#ffffff"
              stroke="#bae6fd"
              strokeWidth="2"
            />
            {filled && (
              <circle
                cx={x + cell / 2}
                cy={y + cell / 2}
                r={cell * 0.34}
                fill={color}
                stroke="#ffffff"
                strokeWidth="2.5"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Greg Tang 10-Frame (Horizontal 2×5 OR Vertical 5×2 for Teen Numbers, Dual-Color, Subtraction Parachutes, or Interactive!) */
export function TenFrameSVG({
  count = 0,
  secondCount = 0,
  crossedOut = 0,
  vertical = false,
  size = 'lg', // 'sm' | 'md' | 'lg'
  primaryColor = '#0284c7',
  secondaryColor = '#f59e0b',
  highlightEmpty = false,
  interactive = false,
  onToggleSlot = null,
}) {
  const cell = size === 'sm' ? 28 : size === 'md' ? 42 : 54;
  const gap = 4;
  const pad = 6;
  const cols = vertical ? 2 : 5;
  const rows = vertical ? 5 : 2;
  const W = pad * 2 + cols * cell + (cols - 1) * gap;
  const H = pad * 2 + rows * cell + (rows - 1) * gap;

  const totalFilled = Math.min(10, count + secondCount);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`${
        vertical
          ? size === 'sm'
            ? 'h-36'
            : 'h-56 sm:h-64'
          : size === 'sm'
            ? 'h-16'
            : size === 'md'
              ? 'h-24'
              : 'h-32 sm:h-36'
      } w-auto mx-auto select-none`}
      dir="ltr"
    >
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="12" fill="#f0f9ff" stroke="#0369a1" strokeWidth="3.5" />
      {Array.from({ length: 10 }).map((_, idx) => {
        // Vertical frame fills left column bottom-up (or top-down 0..4 left, 5..9 right) so 5-anchor is crystal clear!
        const r = vertical ? 4 - (idx % 5) : Math.floor(idx / 5);
        const c = vertical ? Math.floor(idx / 5) : idx % 5;
        const x = pad + c * (cell + gap);
        const y = pad + r * (cell + gap);

        const isPrimary = idx < count;
        const isSecondary = !isPrimary && idx < totalFilled;
        const isCrossed = crossedOut > 0 && idx >= count - crossedOut && idx < count;
        const isEmpty = !isPrimary && !isSecondary;

        return (
          <g
            key={idx}
            onClick={() => interactive && onToggleSlot && onToggleSlot(idx)}
            style={{ cursor: interactive ? 'pointer' : 'default' }}
          >
            <rect
              x={x}
              y={y}
              width={cell}
              height={cell}
              rx="8"
              fill={isEmpty && highlightEmpty ? '#fef3c7' : '#ffffff'}
              stroke={isEmpty && highlightEmpty ? '#f59e0b' : '#bae6fd'}
              strokeWidth={isEmpty && highlightEmpty ? '2.5' : '2'}
              strokeDasharray={isEmpty && highlightEmpty ? '5 3' : undefined}
            />
            {(isPrimary || isSecondary) && (
              <g opacity={isCrossed ? 0.35 : 1}>
                <circle
                  cx={x + cell / 2}
                  cy={y + cell / 2}
                  r={cell * 0.35}
                  fill={isPrimary ? primaryColor : secondaryColor}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
                {/* Cute subtle snow highlight */}
                <circle
                  cx={x + cell * 0.38}
                  cy={y + cell * 0.38}
                  r={cell * 0.09}
                  fill="rgba(255,255,255,0.65)"
                />
              </g>
            )}
            {isCrossed && (
              <g stroke="#e11d48" strokeWidth="3.5" strokeLinecap="round">
                <line x1={x + 10} y1={y + 10} x2={x + cell - 10} y2={y + cell - 10} />
                <line x1={x + cell - 10} y1={y + 10} x2={x + 10} y2={y + cell - 10} />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Classic Crisp Die (1..6) for Subitizing & Representation Match */
export function DiceSVG({ value = 1, size = 'lg' }) {
  const pipCoords = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[26, 26], [50, 50], [74, 74]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
    6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
  };
  const pips = pipCoords[Math.max(1, Math.min(6, value))] || pipCoords[1];

  return (
    <svg viewBox="0 0 100 100" className={`${size === 'sm' ? 'w-14 h-14' : 'w-24 h-24'} mx-auto`} dir="ltr">
      <rect x="6" y="6" width="88" height="88" rx="18" fill="#ffffff" stroke="#0369a1" strokeWidth="4.5" />
      {pips.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="9" fill="#0f172a" />
      ))}
    </svg>
  );
}

/** Friendly Counting Hands SVG (1..10 fingers, structured 5 + more!) */
export function FingersSVG({ value = 5, size = 'lg' }) {
  const leftCount = Math.min(5, value);
  const rightCount = Math.max(0, value - 5);

  const renderHand = (raisedCount, offsetX) => {
    // Raise tall upright fingers first (1=index, 2=index+middle, 3=3 fingers, 4=4 fingers, 5=+thumb!)
    const fingerDefs = [
      { x: 16, y: 42, w: 12, h: 28, rot: -26, raiseAt: 5 }, // thumb raised on full 5!
      { x: 30, y: 14, w: 11, h: 42, rot: -4, raiseAt: 1 },  // index
      { x: 43, y: 10, w: 11, h: 46, rot: 0, raiseAt: 2 },   // middle
      { x: 56, y: 14, w: 11, h: 42, rot: 4, raiseAt: 3 },   // ring
      { x: 68, y: 22, w: 10, h: 34, rot: 10, raiseAt: 4 },  // pinky
    ];
    return (
      <g transform={`translate(${offsetX}, 0)`}>
        {fingerDefs.map((f, idx) => {
          const isUp = raisedCount >= f.raiseAt;
          return (
            <rect
              key={idx}
              x={f.x}
              y={isUp ? f.y : 48}
              width={f.w}
              height={isUp ? f.h : 12}
              rx="5.5"
              fill={isUp ? '#fbbf24' : '#e2e8f0'}
              stroke={isUp ? '#b45309' : '#94a3b8'}
              strokeWidth="2"
              transform={isUp ? `rotate(${f.rot} ${f.x + f.w / 2} ${f.y + f.h})` : undefined}
            />
          );
        })}
        {/* Palm */}
        <rect x="24" y="48" width="54" height="36" rx="14" fill="#fde68a" stroke="#b45309" strokeWidth="2.5" />
      </g>
    );
  };

  const twoHands = value > 5;
  return (
    <svg
      viewBox={twoHands ? '0 0 190 94' : '0 0 100 94'}
      className={`${size === 'sm' ? 'h-14' : 'h-24'} w-auto mx-auto`}
      dir="ltr"
    >
      {renderHand(leftCount, 0)}
      {twoHands && renderHand(rightCount, 94)}
    </svg>
  );
}

/** Universal Representation Card (for NumTanga-style matching!) */
export function RepCard({ rep, value, size = 'lg' }) {
  if (rep === 'five_frame') return <FiveFrameSVG count={value} size={size} />;
  if (rep === 'ten_frame') return <TenFrameSVG count={value} size={size} />;
  if (rep === 'dice') return <DiceSVG value={value} size={size} />;
  if (rep === 'fingers') return <FingersSVG value={value} size={size} />;
  return (
    <div
      dir="ltr"
      className={`${
        size === 'sm' ? 'text-4xl py-2' : 'text-6xl py-3'
      } font-black text-sky-900 flex items-center justify-center`}
    >
      {value}
    </div>
  );
}

/** Chunky Cloud Number Bond SVG for Preschool / 1st Grade */
export function NumberBondSVG({ whole, left, right, highlightRight = false }) {
  return (
    <svg viewBox="0 0 240 142" className="w-full max-w-[260px] mx-auto overflow-visible" dir="ltr">
      <line x1="120" y1="40" x2="58" y2="104" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
      <line x1="120" y1="40" x2="182" y2="104" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />

      {/* Top Whole */}
      <circle cx="120" cy="34" r="30" fill="#0284c7" stroke="#ffffff" strokeWidth="4" />
      <text x="120" y="43" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">
        {whole}
      </text>

      {/* Left Part */}
      <circle cx="58" cy="106" r="27" fill="#38bdf8" stroke="#ffffff" strokeWidth="4" />
      <text x="58" y="115" textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="900">
        {left}
      </text>

      {/* Right Part */}
      <circle
        cx="182"
        cy="106"
        r="27"
        fill={highlightRight ? '#10b981' : '#fef3c7'}
        stroke={highlightRight ? '#059669' : '#f59e0b'}
        strokeWidth="4"
      />
      <text
        x="182"
        y="115"
        textAnchor="middle"
        fill={highlightRight ? '#ffffff' : '#b45309'}
        fontSize="24"
        fontWeight="900"
      >
        {right}
      </text>
    </svg>
  );
}

/** Crisp Rotated 2D Shape SVG on Alpine Radar Grid */
export function ShapeRadarSVG({ shapeId, rotation = 0, color = '#0284c7', size = 'lg' }) {
  return (
    <svg
      viewBox="0 0 200 170"
      className={`${size === 'sm' ? 'h-24' : 'h-44 sm:h-52'} w-auto mx-auto bg-sky-50/80 rounded-3xl border-2 border-sky-200`}
      dir="ltr"
    >
      {/* Subtle radar rings */}
      <circle cx="100" cy="85" r="70" fill="none" stroke="rgba(2,132,199,0.12)" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="100" cy="85" r="42" fill="none" stroke="rgba(2,132,199,0.12)" strokeWidth="1.5" />
      <line x1="100" y1="10" x2="100" y2="160" stroke="rgba(2,132,199,0.1)" strokeWidth="1" />
      <line x1="20" y1="85" x2="180" y2="85" stroke="rgba(2,132,199,0.1)" strokeWidth="1" />

      <g transform={`rotate(${rotation} 100 85)`}>
        {shapeId === 'circle' && (
          <circle cx="100" cy="85" r="46" fill={`${color}30`} stroke={color} strokeWidth="5" />
        )}
        {shapeId === 'triangle' && (
          <polygon
            points="100,32 152,126 48,126"
            fill={`${color}30`}
            stroke={color}
            strokeWidth="5"
            strokeLinejoin="round"
          />
        )}
        {shapeId === 'square' && (
          <rect
            x="58"
            y="43"
            width="84"
            height="84"
            rx="4"
            fill={`${color}30`}
            stroke={color}
            strokeWidth="5"
          />
        )}
        {shapeId === 'rectangle' && (
          <rect
            x="40"
            y="55"
            width="120"
            height="60"
            rx="4"
            fill={`${color}30`}
            stroke={color}
            strokeWidth="5"
          />
        )}
        {shapeId === 'pentagon' && (
          <polygon
            points="100,34 150,70 131,128 69,128 50,70"
            fill={`${color}30`}
            stroke={color}
            strokeWidth="5"
            strokeLinejoin="round"
          />
        )}
        {shapeId === 'hexagon' && (
          <polygon
            points="100,34 145,59 145,111 100,136 55,111 55,59"
            fill={`${color}30`}
            stroke={color}
            strokeWidth="5"
            strokeLinejoin="round"
          />
        )}
      </g>
    </svg>
  );
}
