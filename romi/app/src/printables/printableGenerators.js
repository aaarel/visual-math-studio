// Pure Procedural Generators for Romi's Offline A4 Hebrew Printables (Grade 3 / כיתה ג׳)
import { randInt, pick, shuffle, genTripleCard, analyzeTriangle, CURATED_TRIANGLES } from '../engine/mathGenerators.js';
import { WORD_PROBLEMS_STAGE_1, WORD_PROBLEMS_STAGE_2, WORD_PROBLEMS_STAGE_3 } from '../engine/wordProblemsHe.js';

export function makeSeededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 1. Multi-Op Snake (נחש חישובים) — 10 clean integer steps with verified self-check tail! */
export function genPrintableSnake(rng = Math.random) {
  const start = randInt(3, 9, rng);
  let cur = start;
  const steps = []; // { opText, result }

  for (let i = 0; i < 10; i++) {
    const ops = [];
    if (cur <= 12) ops.push({ fn: (v) => v * 2, text: '×2' });
    if (cur <= 10) ops.push({ fn: (v) => v * 3, text: '×3' });
    if (cur <= 8) ops.push({ fn: (v) => v * 4, text: '×4' });
    if (cur % 2 === 0 && cur >= 4) ops.push({ fn: (v) => v / 2, text: '÷2' });
    if (cur % 3 === 0 && cur >= 6) ops.push({ fn: (v) => v / 3, text: '÷3' });
    if (cur % 4 === 0 && cur >= 8) ops.push({ fn: (v) => v / 4, text: '÷4' });
    if (cur % 5 === 0 && cur >= 10) ops.push({ fn: (v) => v / 5, text: '÷5' });

    const addVal = randInt(3, 14, rng);
    if (cur + addVal <= 65) ops.push({ fn: (v) => v + addVal, text: `+${addVal}` });

    if (cur >= 9) {
      const subVal = randInt(3, Math.min(15, cur - 2), rng);
      ops.push({ fn: (v) => v - subVal, text: `−${subVal}` });
    }

    // Prefer variety over repeating the same op prefix twice
    const prevPrefix = steps[steps.length - 1]?.opText?.[0];
    const filtered = ops.filter((o) => o.text[0] !== prevPrefix);
    const chosen = pick(filtered.length > 0 ? filtered : ops, rng);
    cur = chosen.fn(cur);
    steps.push({ opText: chosen.text, result: cur });
  }

  return { start, steps, finalTarget: cur };
}

/** Helper: count unique unordered addition triples (a + b = c) in an array */
function countAddTriples(arr) {
  let c = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      const s = arr[i] + arr[j];
      for (let k = 0; k < arr.length; k++) {
        if (k !== i && k !== j && arr[k] === s) c++;
      }
    }
  }
  return c;
}

/** 2. Puzzle-Within-a-Puzzle Triple Grid (4 outer 6-number cards -> Final 4-number Addition Puzzle!) */
export function genPrintableTripleMega(op = '×', rng = Math.random) {
  // Generate 4 outer cards whose 4 target answers form a UNIQUE final addition puzzle (t1 + t2 = t3)!
  for (let attempt = 0; attempt < 160; attempt++) {
    let t1, t2, t3, t4;
    if (op === '×') {
      // Every value has at least one distinct factor pair (2 <= a < b <= 9) AND strictly 1 addition triple!
      const multTriples = [
        [12, 18, 30, 54],
        [15, 21, 36, 56],
        [16, 24, 40, 27],
        [14, 21, 35, 48],
        [18, 24, 42, 63],
        [12, 20, 32, 45],
        [16, 32, 48, 27],
        [18, 27, 45, 56],
        [20, 28, 48, 63],
        [14, 28, 42, 36],
        [12, 24, 36, 54],
        [15, 30, 45, 63],
      ];
      [t1, t2, t3, t4] = pick(multTriples, rng);
    } else {
      t1 = randInt(9, 18, rng);
      t2 = randInt(9, 18, rng);
      if (t1 === t2) continue;
      t3 = t1 + t2;
      t4 = randInt(11, 35, rng);
      if (new Set([t1, t2, t3, t4]).size < 4) continue;
      if (countAddTriples([t1, t2, t3, t4]) !== 1) continue;
    }

    // Build a forced-target unique 6-number card for each of t1, t2, t3, t4
    const buildForcedCard = (target) => {
      const pairs = [];
      if (op === '×') {
        for (let a = 2; a <= 9; a++) {
          if (target % a === 0) {
            const b = target / a;
            if (b >= 2 && b <= 9 && a < b) pairs.push([a, b]);
          }
        }
      } else {
        for (let a = 3; a <= Math.floor(target / 2); a++) {
          const b = target - a;
          if (a !== b && b <= 24) pairs.push([a, b]);
        }
      }
      if (pairs.length === 0) return null;
      const [a, b] = pick(pairs, rng);
      const nums = [a, b, target];
      const pool = shuffle(
        Array.from({ length: op === '×' ? 75 : 38 }, (_, i) => i + 2).filter((n) => !nums.includes(n)),
        rng
      );
      const countTriples = (arr) => {
        let c = 0;
        for (let i = 0; i < arr.length; i++) {
          for (let j = i + 1; j < arr.length; j++) {
            const v = op === '×' ? arr[i] * arr[j] : arr[i] + arr[j];
            for (let k = 0; k < arr.length; k++) {
              if (k !== i && k !== j && arr[k] === v) c++;
            }
          }
        }
        return c;
      };
      for (const cand of pool) {
        if (nums.length >= 6) break;
        if (countTriples([...nums, cand]) === 1) nums.push(cand);
      }
      if (nums.length < 6) return null;
      return { op, numbers: shuffle(nums, rng), a, b, target };
    };

    const rawTargets = shuffle([t1, t2, t3, t4], rng);
    const cards = rawTargets.map(buildForcedCard);
    if (cards.every(Boolean)) {
      return {
        op,
        cards,
        finalNumbers: rawTargets,
        finalAnswer: t3,
        finalEq: `${t1} + ${t2} = ${t3}`,
      };
    }
  }

  // Fallback
  const c1 = genTripleCard(op, 6, rng);
  const c2 = genTripleCard(op, 6, rng);
  const c3 = genTripleCard(op, 6, rng);
  const c4 = genTripleCard(op, 6, rng);
  return {
    op,
    cards: [c1, c2, c3, c4],
    finalNumbers: [c1.target, c2.target, c3.target, c4.target],
    finalAnswer: c1.target + c2.target + c3.target + c4.target,
    finalEq: `סכום כל 4 התשובות = ${c1.target + c2.target + c3.target + c4.target}`,
  };
}

/** 3. Pictarithms Number-Bond Tree (עץ הקשרים — 4 leaves -> 2 mid -> 1 top + 3 shape variables!) */
export function genPrintablePictarithm(rng = Math.random) {
  // 8 bottom leaves -> 4 level-2 -> 2 level-1 -> 1 root (exact Tang Pack 3 architecture!)
  const l = Array.from({ length: 8 }, () => randInt(2, 9, rng));
  const m = [l[0] + l[1], l[2] + l[3], l[4] + l[5], l[6] + l[7]];
  const u = [m[0] + m[1], m[2] + m[3]];
  const root = u[0] + u[1];

  // Shape positions: Square = root, Pentagon = m[1], Hexagon = u[1]
  // Reveal enough leaves & 1 upper node so every blank is uniquely deducible!
  // Known: l[0], l[1], l[3], l[4], l[6], l[7], u[0], m[2] -> blanks: m[0], l[2], l[5], m[3], shapes: root(sq), m[1](pent), u[1](hex)
  const sq = root;
  const pent = m[1];
  const hex = u[1];
  const finalResult = sq - pent + hex;

  return {
    leaves: l,
    mid: m,
    upper: u,
    root,
    shapes: { square: sq, pentagon: pent, hexagon: hex },
    finalResult,
  };
}

/** 4. Shape-Up Diamonds (יהלום החשיבה: Sum top, Diff bottom, Left > Right) */
export function genPrintableDiamonds(rng = Math.random) {
  const makePair = (minL, maxL) => {
    const right = randInt(4, 18, rng);
    const left = randInt(Math.max(right + 3, minL), maxL, rng);
    return { left, right, sum: left + right, diff: left - right };
  };

  // 4 progressive quadrants just like Tang Math Pack 3!
  return [
    { ...makePair(15, 42), given: ['left', 'right'], label: 'אתגר 1 (מצאי סכום והפרש)' },
    { ...makePair(15, 38), given: ['left', 'diff'], label: 'אתגר 2 (מצאי ימין וסכום)' },
    { ...makePair(14, 35), given: ['sum', 'right'], label: 'אתגר 3 (מצאי שמאל והפרש)' },
    { ...makePair(12, 32), given: ['sum', 'diff'], label: 'אתגר 4 — בונוס! (נתונים רק סכום והפרש!)' },
  ];
}

/** 5. Printable Geometry Sheet (Rotated Angles + Curated Triangles) */
export function genPrintableGeometry(rng = Math.random) {
  const angleDefs = shuffle(
    [
      { deg: 90, rot: pick([0, 35, 130, 215], rng), labelHe: 'זווית ישרה (90°)' },
      { deg: pick([32, 42, 55, 68], rng), rot: pick([15, 70, 150, 240], rng), labelHe: 'זווית חדה' },
      { deg: pick([118, 130, 142, 155], rng), rot: pick([10, 85, 195, 310], rng), labelHe: 'זווית קהה' },
      { deg: 180, rot: pick([0, 30, 65, 120], rng), labelHe: 'זווית שטוחה (180°)' },
      { deg: 90, rot: pick([45, 140, 225], rng), labelHe: 'זווית ישרה (90°)' },
      { deg: pick([28, 50, 62], rng), rot: pick([25, 115, 200], rng), labelHe: 'זווית חדה' },
    ],
    rng
  );

  const triangles = shuffle(CURATED_TRIANGLES, rng)
    .slice(0, 4)
    .map((t) => ({
      ...t,
      analysis: analyzeTriangle(t.pts[0], t.pts[1], t.pts[2]),
    }));

  return { angles: angleDefs, triangles };
}

/** 6. Printable Word Problems Pack (4 varied Hebrew 3rd-grade problems) */
export function genPrintableWordProblems(rng = Math.random) {
  return [
    pick(WORD_PROBLEMS_STAGE_1.slice(0, 3), rng),
    pick(WORD_PROBLEMS_STAGE_1.slice(3), rng),
    pick(WORD_PROBLEMS_STAGE_2, rng),
    pick(WORD_PROBLEMS_STAGE_3, rng),
  ];
}

/** 7. Tabletop Expresso-Style Target Cards (6 printable cards — distinct numbers, 100% guaranteed solvable!) */
export function genPrintableTargetCards(rng = Math.random) {
  const cards = [];
  for (let i = 0; i < 6; i++) {
    const [a, b, c, d] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng).slice(0, 4);
    // Construct a guaranteed valid expression using 3 or 4 of [a, b, c, d]
    const patterns = [
      () => {
        const t = a * b + c;
        return t <= 36 ? { target: t, sampleEq: `(${a} × ${b}) + ${c} = ${t}` } : null;
      },
      () => {
        const t = a * b - c;
        return t >= 3 ? { target: t, sampleEq: `(${a} × ${b}) − ${c} = ${t}` } : null;
      },
      () => {
        const t = a * b + c - d;
        return t >= 4 && t <= 32 ? { target: t, sampleEq: `(${a} × ${b}) + ${c} − ${d} = ${t}` } : null;
      },
      () => {
        const t = a + b + c;
        return { target: t, sampleEq: `${a} + ${b} + ${c} = ${t}` };
      },
    ];
    let chosen = null;
    for (const fn of shuffle(patterns, rng)) {
      chosen = fn();
      if (chosen) break;
    }
    if (!chosen) {
      chosen = { target: a + b + c, sampleEq: `${a} + ${b} + ${c} = ${a + b + c}` };
    }
    cards.push({ nums: shuffle([a, b, c, d], rng), target: chosen.target, sampleEq: chosen.sampleEq });
  }
  return cards;
}

export function generateFullPack(seed) {
  const rng = makeSeededRng(seed);
  return {
    seed,
    snakes: [genPrintableSnake(rng), genPrintableSnake(rng)],
    tripleAdd: genPrintableTripleMega('+', rng),
    tripleMult: genPrintableTripleMega('×', rng),
    pictarithms: [genPrintablePictarithm(rng), genPrintablePictarithm(rng)],
    diamonds: genPrintableDiamonds(rng),
    wordProblems: genPrintableWordProblems(rng),
    geometry: genPrintableGeometry(rng),
    targetCards: genPrintableTargetCards(rng),
  };
}
