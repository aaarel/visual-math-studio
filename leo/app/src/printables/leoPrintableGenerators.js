// Pure Seeded Procedural Generators for Leo's Offline A4 Hebrew Printables (Age 5.5 — גן חובה / הכנה לכיתה א׳)
import { randInt, pick, shuffle, SHAPES_CATALOG } from '../engine/leoMathGenerators.js';

export function makeSeededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sheet 1: Ten-Frames (6 Subitize/Count + 6 Draw Missing Dots to Make 10) */
export function genLeoFramesSheet(rng = Math.random) {
  const countValues = shuffle([3, 4, 5, 6, 7, 8, 9, 10], rng).slice(0, 6);
  const make10Values = shuffle([2, 3, 4, 5, 6, 7, 8, 9], rng)
    .slice(0, 6)
    .map((filled) => ({ filled, missing: 10 - filled }));
  return { countValues, make10Values };
}

/** Sheet 2: Number Bonds to 5..10 (6 oversized visual bond cards) */
export function genLeoBondsSheet(rng = Math.random) {
  const wholes = [5, 5, pick([6, 7], rng), pick([8, 9], rng), 10, 10];
  return wholes.map((whole, idx) => {
    const left = randInt(1, whole - 1, rng);
    const right = whole - left;
    return {
      whole,
      left,
      right,
      hideSide: idx % 2 === 0 ? 'right' : 'left',
    };
  });
}

/** Sheet 3A: Kindergarten Mini Flight Snake (6 steps of +1/+2/−1/−2, all values strictly 1..10!) */
export function genLeoMiniSnake(rng = Math.random) {
  const start = randInt(2, 6, rng);
  let cur = start;
  const steps = [];
  for (let i = 0; i < 6; i++) {
    const ops = [];
    if (cur + 1 <= 10) ops.push({ delta: 1, text: '+1' });
    if (cur + 2 <= 10) ops.push({ delta: 2, text: '+2' });
    if (cur - 1 >= 1) ops.push({ delta: -1, text: '−1' });
    if (cur - 2 >= 1) ops.push({ delta: -2, text: '−2' });

    const prevSign = steps[steps.length - 1]?.text?.[0];
    const varied = ops.filter((o) => o.text[0] !== prevSign);
    const chosen = pick(varied.length > 0 ? varied : ops, rng);
    cur += chosen.delta;
    steps.push({ opText: chosen.text, result: cur });
  }
  return { start, steps, finalTarget: cur };
}

/** Sheet 3B: Kindergarten 4-Number Mini-Sum Triples (strictly unique a + b = c within 1..10!) */
function countSumTriples(arr) {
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

export function genLeoMiniTriple(rng = Math.random) {
  for (let attempt = 0; attempt < 120; attempt++) {
    const a = randInt(1, 5, rng);
    const b = randInt(a + 1, 7, rng);
    const target = a + b;
    if (target > 10) continue;
    const pool = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n !== a && n !== b && n !== target), rng);
    for (const d of pool) {
      const nums = [a, b, target, d];
      if (countSumTriples(nums) === 1) {
        return { numbers: shuffle(nums, rng), a, b, target };
      }
    }
  }
  return { numbers: [2, 5, 7, 10], a: 2, b: 5, target: 7 };
}

/** Sheet 4: Teen Vertical Ten-Frames (11..19) + Visual Add/Sub within 10 */
export function genLeoTeensAndAddSub(rng = Math.random) {
  const teens = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)
    .slice(0, 4)
    .map((ones) => ({ ones, total: 10 + ones }));

  const add1a = randInt(3, 6, rng);
  const add1b = randInt(1, Math.min(4, 10 - add1a), rng);
  const add2a = randInt(2, 5, rng);
  const add2b = randInt(2, Math.min(5, 10 - add2a), rng);
  const sub1a = randInt(6, 10, rng);
  const sub1b = randInt(1, 3, rng);
  const sub2a = randInt(5, 9, rng);
  const sub2b = randInt(2, Math.min(4, sub2a - 1), rng);

  const equations = [
    { op: '+', a: add1a, b: add1b, answer: add1a + add1b },
    { op: '+', a: add2a, b: add2b, answer: add2a + add2b },
    { op: '−', a: sub1a, b: sub1b, answer: sub1a - sub1b },
    { op: '−', a: sub2a, b: sub2b, answer: sub2a - sub2b },
  ];

  return { teens, equations };
}

/** Sheet 5: Preschool Geometry (Rotated Shapes), Comparisons & Patterns */
export function genLeoShapesPatternsSheet(rng = Math.random) {
  const shapes = shuffle(SHAPES_CATALOG, rng).map((s) => ({
    ...s,
    rotation: s.id === 'circle' ? 0 : pick([25, 45, 120, 160], rng),
    color: pick(['#0284c7', '#ef4444', '#10b981', '#f59e0b', '#7c3aed'], rng),
  }));

  const comparisons = [0, 1, 2].map((i) => {
    const left = randInt(2, 9, rng);
    const right = i === 1 ? left : randInt(2, 9, rng);
    const adjRight = i !== 1 && right === left ? (left === 9 ? 6 : left + 1) : right;
    const rel = left > adjRight ? 'left' : adjRight > left ? 'right' : 'equal';
    return { left, right: adjRight, rel };
  });

  const patterns = [
    { seq: ['✈️', '❄️', '✈️', '❄️', '✈️'], answer: '❄️' },
    { seq: ['🏔️', '🏔️', '⭐', '🏔️', '🏔️'], answer: '⭐' },
    (() => {
      const start = randInt(1, 5, rng);
      const step = pick([1, 2], rng);
      return {
        seq: [start, start + step, start + step * 2, start + step * 3],
        answer: start + step * 4,
      };
    })(),
  ];

  return { shapes, comparisons, patterns };
}

/** Sheet 6: DIY 4-Suit Cut-and-Play Visual Deck (6 Matched Pairs = 12 Cards, different reps!) */
export function genLeoDeckSheet(rng = Math.random) {
  const chosenNums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng).slice(0, 6);
  const cards = [];
  chosenNums.forEach((val) => {
    const reps = val <= 6 ? shuffle(['ten_frame', 'dice', 'fingers', 'numeral'], rng) : shuffle(['ten_frame', 'fingers', 'numeral'], rng);
    cards.push({ value: val, rep: reps[0] });
    cards.push({ value: val, rep: reps[1] });
  });
  return shuffle(cards, rng);
}

/** Sheet 7: Tabletop Boards (Make-10 Tic-Tac-Toe randomized 3x3 boards) */
export function genLeoTabletopSheet(rng = Math.random) {
  return {
    tttBoard1: shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng),
    tttBoard2: shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng),
  };
}

export function generateLeoFullPack(seed) {
  const rng = makeSeededRng(seed);
  return {
    seed,
    frames: genLeoFramesSheet(rng),
    bonds: genLeoBondsSheet(rng),
    snakes: [genLeoMiniSnake(rng), genLeoMiniSnake(rng)],
    miniTriples: [
      genLeoMiniTriple(rng),
      genLeoMiniTriple(rng),
      genLeoMiniTriple(rng),
      genLeoMiniTriple(rng),
    ],
    teensAndOps: genLeoTeensAndAddSub(rng),
    shapesPatterns: genLeoShapesPatternsSheet(rng),
    deckCards: genLeoDeckSheet(rng),
    tabletop: genLeoTabletopSheet(rng),
  };
}
