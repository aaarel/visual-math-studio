import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle2, Ruler, RotateCw, Sparkles } from 'lucide-react';
import Mascot from '../components/Mascot.jsx';
import {
  classifyAngle,
  genAngleIdentifyProblem,
  genAngleBuildChallenge,
  analyzeTriangle,
  CURATED_TRIANGLES,
  GEO_BOSS_RIDDLES,
  shuffle,
} from '../engine/mathGenerators.js';
import { sound } from '../engine/sound.js';
import { triggerBurst } from '../components/ParticleCanvas.jsx';

const TOTAL_ROUNDS = 6;

const ANGLE_OPTIONS = [
  { type: 'acute', label: 'זווית חדה', sub: 'קטנה מ-90°', color: 'border-sky-300 hover:bg-sky-50 text-sky-900' },
  { type: 'right', label: 'זווית ישרה', sub: 'בדיוק פינת נייר (90°)', color: 'border-emerald-300 hover:bg-emerald-50 text-emerald-900' },
  { type: 'obtuse', label: 'זווית קהה', sub: 'גדולה מ-90°', color: 'border-orange-300 hover:bg-orange-50 text-orange-900' },
  { type: 'straight', label: 'זווית שטוחה', sub: 'קו ישר (180°)', color: 'border-purple-300 hover:bg-purple-50 text-purple-900' },
];

const TRI_ANGLE_OPTS = [
  { type: 'acute', label: 'משולש חד-זווית', sub: 'כל 3 הזוויות חדות (קטנות מ-90°)' },
  { type: 'right', label: 'משולש ישר-זווית', sub: 'יש לו זווית ישרה אחת (90°)' },
  { type: 'obtuse', label: 'משולש קהה-זווית', sub: 'יש לו זווית קהה אחת (גדולה מ-90°)' },
];

const TRI_SIDE_OPTS = [
  { type: 'equilateral', label: 'משולש שווה-צלעות', sub: 'כל 3 הצלעות שוות' },
  { type: 'isosceles', label: 'משולש שווה-שוקיים', sub: '2 צלעות שוות' },
  { type: 'scalene', label: 'משולש שונה-צלעות', sub: 'כל הצלעות באורך שונה' },
];

/** 60fps HiDPI Interactive Angle Canvas with translucent "פינת נייר" (90° Paper-Corner Checker) */
function InteractiveAngleCanvas({
  mode, // 'identify' | 'build'
  angleDeg,
  baseRotation = 0,
  showPaperCorner,
  onAngleChange,
}) {
  const canvasRef = useRef(null);
  const draggingRef = useRef(false);
  const lastSnapRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 400;
    const H = 290;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = '100%';
    canvas.style.maxWidth = `${W}px`;
    canvas.style.height = 'auto';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = W / 2;
    const cy = mode === 'build' ? 210 : H / 2 + 12;
    const rayLen = 115;

    ctx.clearRect(0, 0, W, H);

    // Subtle crisp blueprint grid
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 20; x < W; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 20; y < H; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    const baseRad = (-baseRotation * Math.PI) / 180;
    const secondRad = (-(baseRotation + angleDeg) * Math.PI) / 180;
    const info = classifyAngle(angleDeg);

    // Translucent 90° Paper Corner Tool ("פינת נייר") aligned with base ray!
    if (showPaperCorner) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(baseRad);
      // Draw translucent yellow square corner extending along 0 and -90 deg
      ctx.fillStyle = 'rgba(253, 224, 71, 0.34)';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.rect(0, -86, 86, 86);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      // Inner 90-degree mini square symbol
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, -22, 22, 22);
      // Keep 90° text upright regardless of base ray rotation
      ctx.save();
      ctx.translate(46, -46);
      ctx.rotate(-baseRad);
      ctx.fillStyle = '#854d0e';
      ctx.font = 'bold 13px Rubik, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('90°', 0, 0);
      ctx.restore();
      ctx.restore();
    }

    // Angle wedge fill & arc
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 46, secondRad, baseRad, false);
    ctx.closePath();
    ctx.fillStyle = `${info.color}28`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 46, secondRad, baseRad, false);
    ctx.strokeStyle = info.color;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Right angle square marker when exact right angle in build mode
    if (mode === 'build' && info.type === 'right') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(baseRad);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, -22, 22, 22);
      ctx.restore();
    }
    ctx.restore();

    // Draw Ray 1 (Base Ray)
    const drawRay = (rad, color, isHandle = false) => {
      const ex = cx + Math.cos(rad) * rayLen;
      const ey = cy + Math.sin(rad) * rayLen;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Arrowhead
      const headLen = 13;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - headLen * Math.cos(rad - 0.42), ey - headLen * Math.sin(rad - 0.42));
      ctx.lineTo(ex - headLen * Math.cos(rad + 0.42), ey - headLen * Math.sin(rad + 0.42));
      ctx.closePath();
      ctx.fill();

      if (isHandle) {
        // Fat-finger & Lenovo Precision Pen friendly glowing draggable knob
        ctx.beginPath();
        ctx.arc(ex, ey, 22, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.34)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex, ey, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };

    drawRay(baseRad, '#312e81', false);
    drawRay(secondRad, mode === 'build' ? '#f59e0b' : '#0284c7', mode === 'build');

    // Vertex dot
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();

    // Degree readout in build mode so Romi connects visual feel + degrees
    if (mode === 'build') {
      ctx.fillStyle = info.color;
      ctx.font = '900 18px Rubik, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(angleDeg)}°`, cx, cy + 44);
    }
  }, [mode, angleDeg, baseRotation, showPaperCorner]);

  const updatePointerAngle = (clientX, clientY) => {
    if (mode !== 'build' || !onAngleChange) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = 400 / rect.width;
    const scaleY = 290 / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    const cx = 200;
    const cy = 210;

    let deg = (-Math.atan2(y - cy, x - cx) * 180) / Math.PI;
    if (deg < 0) deg = deg < -90 ? 180 : 12;
    deg = Math.max(12, Math.min(180, deg));

    // Gentle magnetic snap at 90° and 180°
    if (Math.abs(deg - 90) <= 4.5) {
      deg = 90;
      if (lastSnapRef.current !== 90) {
        sound.playSnap();
        lastSnapRef.current = 90;
      }
    } else if (Math.abs(deg - 180) <= 5) {
      deg = 180;
      if (lastSnapRef.current !== 180) {
        sound.playSnap();
        lastSnapRef.current = 180;
      }
    } else {
      lastSnapRef.current = null;
    }

    onAngleChange(Math.round(deg));
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        if (mode !== 'build') return;
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updatePointerAngle(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updatePointerAngle(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      className={`rounded-3xl bg-white border-2 border-teal-200 shadow-inner mx-auto block touch-none ${
        mode === 'build' ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    />
  );
}

/** 60fps HiDPI Interactive Triangle Canvas (View or Drag 3 Vertices Live!) */
function InteractiveTriangleCanvas({ pts, draggable = false, showLengths = false, showAngles = false, onPtsChange }) {
  const canvasRef = useRef(null);
  const dragIdxRef = useRef(-1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 400;
    const H = 290;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = '100%';
    canvas.style.maxWidth = `${W}px`;
    canvas.style.height = 'auto';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, W, H);

    // Subtle snap grid
    ctx.fillStyle = 'rgba(14, 165, 233, 0.22)';
    for (let x = 25; x < W; x += 25) {
      for (let y = 25; y < H; y += 25) {
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const analysis = analyzeTriangle(pts[0], pts[1], pts[2]);

    // Filled Triangle
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(20, 184, 166, 0.16)';
    ctx.fill();
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // Draw angle markers inside each vertex
    pts.forEach((p, i) => {
      const prev = pts[(i + 2) % 3];
      const next = pts[(i + 1) % 3];
      const a1 = Math.atan2(prev.y - p.y, prev.x - p.x);
      const a2 = Math.atan2(next.y - p.y, next.x - p.x);
      const deg = analysis.angles[i];
      const isRight = Math.abs(deg - 90) <= 3.5;
      const isObtuse = deg > 93.5;

      // Compute shortest arc sweep
      let diff = a2 - a1;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const start = diff >= 0 ? a1 : a2;
      const end = diff >= 0 ? a2 : a1;

      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, 24, start, end);
      ctx.strokeStyle = isRight ? '#10b981' : isObtuse ? '#f97316' : '#0284c7';
      ctx.lineWidth = isRight ? 4 : 3;
      ctx.stroke();

      if (showAngles) {
        const mid = start + Math.abs(diff) / 2;
        ctx.fillStyle = '#1e1b4b';
        ctx.font = '800 12px Rubik, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${deg}°`, p.x + Math.cos(mid) * 38, p.y + Math.sin(mid) * 38 + 4);
      }
      ctx.restore();
    });

    // Side length pills
    if (showLengths) {
      const pairs = [
        [pts[1], pts[2], analysis.unitSides[0]],
        [pts[0], pts[2], analysis.unitSides[1]],
        [pts[0], pts[1], analysis.unitSides[2]],
      ];
      pairs.forEach(([a, b, len]) => {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0d9488';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(mx - 22, my - 12, 44, 22, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#134e4a';
        ctx.font = '800 12px Rubik, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${len}`, mx, my + 4);
        ctx.restore();
      });
    }

    // Draw Vertices
    pts.forEach((p) => {
      if (draggable) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, draggable ? 9.5 : 6, 0, Math.PI * 2);
      ctx.fillStyle = draggable ? '#f59e0b' : '#0f766e';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.fill();
      ctx.stroke();
    });
  }, [pts, draggable, showLengths, showAngles]);

  const toCanvasPt = (clientX, clientY) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) * 400) / rect.width;
    const y = ((clientY - rect.top) * 290) / rect.height;
    // Snap softly to 25px grid
    const sx = Math.max(35, Math.min(365, Math.round(x / 25) * 25));
    const sy = Math.max(35, Math.min(255, Math.round(y / 25) * 25));
    return { x: sx, y: sy };
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        if (!draggable || !onPtsChange) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const rawX = ((e.clientX - rect.left) * 400) / rect.width;
        const rawY = ((e.clientY - rect.top) * 290) / rect.height;
        let best = -1;
        let bestD = 48; // Generous finger & stylus grab radius on Lenovo Tab P11
        pts.forEach((p, idx) => {
          const d = Math.hypot(p.x - rawX, p.y - rawY);
          if (d < bestD) {
            bestD = d;
            best = idx;
          }
        });
        if (best !== -1) {
          dragIdxRef.current = best;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerMove={(e) => {
        if (dragIdxRef.current === -1 || !onPtsChange) return;
        const snapped = toCanvasPt(e.clientX, e.clientY);
        const next = pts.map((p, i) => (i === dragIdxRef.current ? snapped : p));
        if (!analyzeTriangle(next[0], next[1], next[2]).isDegenerate) {
          onPtsChange(next);
        }
      }}
      onPointerUp={() => {
        dragIdxRef.current = -1;
      }}
      className={`rounded-3xl bg-white border-2 border-teal-200 shadow-inner mx-auto block touch-none ${
        draggable ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    />
  );
}

export default function GeometryFortress({ stage, progress, onAnswerCorrect, onStageComplete }) {
  const [round, setRound] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [problemKey, setProblemKey] = useState(0);
  const [showPaperCorner, setShowPaperCorner] = useState(false);
  const [showLengths, setShowLengths] = useState(true);
  const [showTriAngles, setShowTriAngles] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Build-an-angle interactive state
  const [builtAngle, setBuiltAngle] = useState(45);

  // Drag-a-triangle interactive state
  const [dragTriPts, setDragTriPts] = useState([
    { x: 100, y: 225 },
    { x: 300, y: 225 },
    { x: 200, y: 75 },
  ]);

  const bossDeck = useMemo(() => shuffle(GEO_BOSS_RIDDLES).slice(0, TOTAL_ROUNDS), []);

  const problem = useMemo(() => {
    if (stage === 1) {
      // Alternate Identify Angle (with rotated rays!) and Interactive Build-an-Angle!
      if (round % 2 === 1) return genAngleIdentifyProblem();
      return genAngleBuildChallenge();
    }
    if (stage === 2) {
      // Rounds 1,2,4,5: Identify curated triangles (angles & sides); Rounds 3,6: Build Triangle!
      if (round === 3 || round === 6) {
        const target = round === 3
          ? { field: 'byAngle', value: 'right', titleHe: 'בני משולש ישר-זווית (90°)!', hintHe: 'גררי את אחד הקודקודים הכתומים כך שייווצר קו ישר מאונך לקו התחתון (פינת נייר 90°)!' }
          : { field: 'byAngle', value: 'obtuse', titleHe: 'בני משולש קהה-זווית!', hintHe: 'גררי את הקודקוד העליון הצידה ולמטה כך שתיווצר זווית רחבה שגדולה מ-90°!' };
        return { kind: 'geo_tri_build', ...target };
      }
      const cur = CURATED_TRIANGLES[(round + problemKey) % CURATED_TRIANGLES.length];
      const analysis = analyzeTriangle(cur.pts[0], cur.pts[1], cur.pts[2]);
      return {
        kind: 'geo_tri_id',
        pts: cur.pts,
        askMode: cur.askMode,
        analysis,
        correctType: cur.askMode === 'angle' ? analysis.byAngle : analysis.bySide,
        hintHe:
          cur.askMode === 'angle'
            ? `הסתכלי על הזווית הכי גדולה במשולש (${Math.max(...analysis.angles)}°) — האם היא קטנה, שווה או גדולה מ-90°?`
            : `בדקי כמה צלעות שוות זו לזו (המספרים ליד כל צלע מראים את האורך!): ${analysis.unitSides.join(' , ')}.`,
      };
    }

    // Stage 3: Boss conceptual riddles
    const r = bossDeck[(round - 1) % bossDeck.length];
    return {
      kind: 'geo_boss',
      ...r,
      shuffledOpts: shuffle(r.options.map((text, idx) => ({ text, isCorrect: idx === r.correctIdx }))),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, problemKey]);

  // Sync interactive builder initial state cleanly outside render
  useEffect(() => {
    if (problem.kind === 'geo_angle_build') {
      setBuiltAngle(problem.startAngle);
    } else if (problem.kind === 'geo_tri_build') {
      setDragTriPts([
        { x: 125, y: 225 },
        { x: 275, y: 225 },
        { x: 200, y: 75 },
      ]);
    }
    setShowTriAngles(false);
  }, [problem]);

  const advance = () => {
    if (round >= TOTAL_ROUNDS) {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      onStageComplete({
        worldId: 'geo',
        stage,
        stars,
        badgeUnlock: stage === 1 ? 'angle_pro' : 'triangle_pro',
      });
    } else {
      setRound((r) => r + 1);
      setProblemKey((k) => k + 1);
      setShowPaperCorner(false);
      setShowHint(false);
      setFeedback(null);
    }
  };

  const winRound = (e, msg) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onAnswerCorrect({
      worldId: 'geo',
      origin: { x: rect.left + rect.width / 2, y: rect.top },
      isGeo: true,
    });
    setFeedback({ ok: true, done: true, msg });
    setTimeout(advance, 1050);
  };

  const nudge = (msg) => {
    sound.playGentleHint();
    setMistakes((m) => m + 1);
    setShowHint(true);
    setFeedback({ ok: false, msg });
  };

  const liveTriAnalysis = useMemo(
    () => analyzeTriangle(dragTriPts[0], dragTriPts[1], dragTriPts[2]),
    [dragTriPts]
  );

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-12 pt-2">
      <div className="glass-panel rounded-3xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black bg-teal-100 text-teal-800 px-3 py-1 rounded-full">
            📐 מבצר ההנדסה (כיתה ג׳) — שלב {stage}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-indigo-950 mt-1">
            {stage === 1
              ? 'מעבדת הזוויות + כלי "פינת הנייר"'
              : stage === 2
                ? 'ממלכת המשולשים (זוויות וצלעות)'
                : 'אתגר הבוס של ההנדסה!'}
          </h2>
        </div>

        <div className="flex items-center gap-2" dir="ltr">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <div
              key={i}
              className={`w-7 h-3 rounded-full transition-all ${
                i < round - 1
                  ? 'bg-emerald-500'
                  : i === round - 1
                    ? 'bg-teal-500 ring-4 ring-teal-200'
                    : 'bg-slate-200'
              }`}
            />
          ))}
          <span className="text-xs font-extrabold text-slate-500 ml-1">
            {round}/{TOTAL_ROUNDS}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={problemKey}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -12 }}
          className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5"
        >
          {/* STAGE 1A: Identify Rotated Angle with Paper-Corner Tool */}
          {problem.kind === 'geo_angle_id' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-black text-indigo-950">
                  איזו זווית מצוירת כאן? (שימי לב — היא יכולה להיות מסובבת!)
                </h3>
                <button
                  onClick={() => {
                    sound.playPop();
                    setShowPaperCorner((s) => !s);
                  }}
                  className={`btn-3d text-xs sm:text-sm font-extrabold px-4 py-2 rounded-2xl border-b-4 flex items-center gap-1.5 cursor-pointer ${
                    showPaperCorner
                      ? 'bg-amber-400 text-amber-950 border-amber-600'
                      : 'bg-amber-100 text-amber-900 border-amber-300'
                  }`}
                >
                  <Ruler className="w-4 h-4" />
                  <span>{showPaperCorner ? 'הסירי "פינת נייר"' : 'בדקי עם "פינת נייר" (90°)!'}</span>
                </button>
              </div>

              <InteractiveAngleCanvas
                mode="identify"
                angleDeg={problem.angleDeg}
                baseRotation={problem.baseRotation}
                showPaperCorner={showPaperCorner}
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {ANGLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.type}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (opt.type === problem.correctType) {
                        winRound(e, `מדויק! זו ${opt.label} — ${problem.info.descHe}!`);
                      } else {
                        setShowPaperCorner(true);
                        nudge('הנחתי לך את "פינת הנייר" (90°) על הזווית — הסתכלי אם היא קטנה, שווה או גדולה ממנה!');
                      }
                    }}
                    className={`btn-3d bg-white border-2 border-b-4 rounded-2xl p-3 text-center cursor-pointer ${opt.color}`}
                  >
                    <div className="font-black text-base">{opt.label}</div>
                    <div className="text-[11px] font-bold opacity-80 mt-0.5">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 1B: Interactive 60fps Drag-to-Build Angle! */}
          {problem.kind === 'geo_angle_build' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                    <RotateCw className="w-3.5 h-3.5 inline ml-1" /> אתגר בנייה אינטראקטיבי!
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-indigo-950 mt-1">
                    גררי את הקרן הכתומה ובני: <span className="text-teal-700">{problem.targetNameHe}</span>
                  </h3>
                </div>
                <button
                  onClick={() => {
                    sound.playPop();
                    setShowPaperCorner((s) => !s);
                  }}
                  className="btn-3d bg-amber-100 text-amber-900 text-xs font-extrabold px-3.5 py-2 rounded-2xl border-b-4 border-amber-300 cursor-pointer"
                >
                  {showPaperCorner ? 'הסתירי פינת נייר' : 'עזרת פינת נייר (90°)'}
                </button>
              </div>

              <InteractiveAngleCanvas
                mode="build"
                angleDeg={builtAngle}
                baseRotation={0}
                showPaperCorner={showPaperCorner}
                onAngleChange={setBuiltAngle}
              />

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <div className="text-sm font-extrabold text-slate-600 bg-slate-100 px-4 py-2 rounded-2xl">
                  עכשיו יש לך: <span style={{ color: classifyAngle(builtAngle).color }}>{classifyAngle(builtAngle).nameHe}</span>
                </div>
                <button
                  onClick={(e) => {
                    if (feedback?.done) return;
                    const cur = classifyAngle(builtAngle);
                    if (cur.type === problem.targetType) {
                      winRound(e, `אלופת ההנדסה!! בנית ${cur.nameHe} מושלמת (${builtAngle}°)!`);
                    } else {
                      setShowPaperCorner(true);
                      nudge(`עכשיו הזווית היא ${cur.nameHe} (${builtAngle}°). נסי לגרור את הקרן עד שתגיעי ל-${problem.targetNameHe}!`);
                    }
                  }}
                  className="btn-3d bg-gradient-to-l from-teal-500 to-emerald-500 text-white font-black text-base px-8 py-3 rounded-2xl border-b-4 border-teal-700 cursor-pointer"
                >
                  בדקי את הזווית שבניתי! ✓
                </button>
              </div>
            </div>
          )}

          {/* STAGE 2A: Classify Triangle (by Angles OR by Sides) */}
          {problem.kind === 'geo_tri_id' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold bg-teal-100 text-teal-800 px-3 py-1 rounded-full">
                    {problem.askMode === 'angle' ? 'מיון משולשים לפי זוויות' : 'מיון משולשים לפי צלעות'}
                  </span>
                  <h3 className="text-xl font-black text-indigo-950 mt-1">
                    {problem.askMode === 'angle'
                      ? 'איזה משולש זה לפי הזוויות שלו?'
                      : 'איזה משולש זה לפי אורכי הצלעות שלו?'}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  {problem.askMode === 'angle' && (
                    <button
                      onClick={() => {
                        sound.playPop();
                        setShowTriAngles((s) => !s);
                      }}
                      className="btn-3d bg-amber-100 text-amber-900 border border-amber-300 border-b-4 text-xs font-extrabold px-3 py-2 rounded-2xl cursor-pointer"
                    >
                      {showTriAngles ? 'הסתירי מעלות' : 'מדדי זוויות (רמז)'}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      sound.playClick();
                      setShowLengths((s) => !s);
                    }}
                    className="btn-3d bg-teal-50 text-teal-900 border border-teal-200 border-b-4 text-xs font-extrabold px-3 py-2 rounded-2xl cursor-pointer"
                  >
                    {showLengths ? 'הסתירי אורכי צלעות' : 'הציגי אורכי צלעות'}
                  </button>
                </div>
              </div>

              <InteractiveTriangleCanvas
                pts={problem.pts}
                draggable={false}
                showLengths={problem.askMode === 'side' || showLengths}
                showAngles={showTriAngles || showHint}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(problem.askMode === 'angle' ? TRI_ANGLE_OPTS : TRI_SIDE_OPTS).map((opt) => (
                  <button
                    key={opt.type}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (opt.type === problem.correctType) {
                        winRound(
                          e,
                          `נכון מאוד! זה ${opt.label}! (וגם לפי ${
                            problem.askMode === 'angle' ? 'צלעות: ' + problem.analysis.bySideHe : 'זוויות: ' + problem.analysis.byAngleHe
                          })`
                        );
                      } else {
                        nudge(problem.hintHe);
                      }
                    }}
                    className="btn-3d bg-white hover:bg-teal-50 border-2 border-teal-200 border-b-4 hover:border-teal-400 rounded-2xl p-4 text-center cursor-pointer"
                  >
                    <div className="font-black text-indigo-950 text-base">{opt.label}</div>
                    <div className="text-xs text-slate-500 font-bold mt-1">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 2B: Interactive Vertex-Drag Triangle Builder */}
          {problem.kind === 'geo_tri_build' && (
            <div className="space-y-4">
              <div className="text-center">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-amber-100 text-amber-900 px-3 py-1 rounded-full mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> מעבדת בניית משולשים (גררי את 3 הקודקודים!)
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-indigo-950">{problem.titleHe}</h3>
              </div>

              <InteractiveTriangleCanvas
                pts={dragTriPts}
                draggable={true}
                showLengths={true}
                showAngles={true}
                onPtsChange={setDragTriPts}
              />

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <div className="text-sm font-extrabold bg-teal-50 text-teal-900 border border-teal-200 px-4 py-2 rounded-2xl">
                  עכשיו המשולש הוא: <span className="text-indigo-800">{liveTriAnalysis.byAngleHe}</span> ·{' '}
                  <span className="text-teal-700">{liveTriAnalysis.bySideHe}</span>
                </div>
                <button
                  onClick={(e) => {
                    if (feedback?.done) return;
                    if (liveTriAnalysis[problem.field] === problem.value) {
                      winRound(e, `אדריכלית אמיתית!! בנית ${liveTriAnalysis.byAngleHe} מושלם!`);
                    } else {
                      nudge(`עכשיו זה ${liveTriAnalysis.byAngleHe}. ${problem.hintHe}`);
                    }
                  }}
                  className="btn-3d bg-gradient-to-l from-teal-500 to-emerald-500 text-white font-black text-base px-8 py-3 rounded-2xl border-b-4 border-teal-700 cursor-pointer"
                >
                  בדקי את המשולש שבניתי! ✓
                </button>
              </div>
            </div>
          )}

          {/* STAGE 3: Boss Geometry Thinking Riddles */}
          {problem.kind === 'geo_boss' && (
            <div className="space-y-5">
              <div className="bg-gradient-to-l from-teal-50 to-sky-50 border-2 border-teal-200 rounded-3xl p-5 text-center">
                <span className="inline-block bg-rose-100 text-rose-800 font-black text-xs px-3 py-1 rounded-full mb-2">
                  👑 חידת חשיבה הנדסית!
                </span>
                <p className="text-xl sm:text-2xl font-black text-indigo-950">{problem.qHe}</p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {problem.shuffledOpts.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => {
                      if (feedback?.done) return;
                      if (opt.isCorrect) {
                        winRound(e, 'חשיבה הנדסית מדהימה!!');
                      } else {
                        nudge(problem.hintHe);
                      }
                    }}
                    className="btn-3d bg-white hover:bg-teal-50 border-2 border-teal-200 border-b-4 hover:border-teal-400 rounded-2xl p-4 text-right font-extrabold text-indigo-950 text-base cursor-pointer"
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>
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
                  <span>סוד בהנדסה: פינת נייר תמיד מראה לנו מיד איפה נמצאת זווית של 90°!</span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setShowHint((h) => !h);
              }}
              className="btn-3d bg-teal-100 text-teal-900 font-extrabold text-xs px-3.5 py-2 rounded-2xl border-b-4 border-teal-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? 'הסתירי רמז' : 'צריכה רמז?'}</span>
            </button>
          </div>

          {showHint && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-teal-50 border-2 border-teal-200 rounded-2xl p-3.5 text-sm font-bold text-teal-950"
            >
              💡 {problem.hintHe}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
