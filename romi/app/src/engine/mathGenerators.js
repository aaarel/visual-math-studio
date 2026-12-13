// Pure Math Generators for Romi (3rd Grade / כיתה ג׳) — Greg Tang Visual Pedagogy
// All functions are pure & unit-tested with node:test.

export function randInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeChoices(correct, count = 4, deltas = [-10, -3, -2, -1, 1, 2, 3, 10], rng = Math.random) {
  const set = new Set([correct]);
  let guard = 0;
  while (set.size < count && guard < 100) {
    guard++;
    const d = pick(deltas, rng);
    const cand = correct + d;
    if (cand >= 0 && cand !== correct) set.add(cand);
  }
  while (set.size < count) {
    set.add(correct + set.size + 1);
  }
  return shuffle([...set], rng);
}

// ============================================================
// WORLD 1: אי הקסם — חיבור וחיסור חכם (Make 10/10s, Funny Numbers, Boss)
// ============================================================

/** Stage 1: השלמה לעשרת שלמה (Make 10 / Make 10s / Make 100s) */
export function genMakeTensProblem(rng = Math.random) {
  const mode = pick(['make10s_add', 'make10s_add', 'make100s_add', 'make10s_sub'], rng);

  if (mode === 'make100s_add') {
    const aTens = pick([7, 8, 9], rng); // 70, 80, 90
    const bTens = randInt(11 - aTens, 9, rng);
    const a = aTens * 10;
    const b = bTens * 10;
    const need = 100 - a;
    const rest = b - need;
    const answer = a + b;
    return {
      kind: 'make_tens_add',
      op: '+',
      a,
      b,
      splitTarget: b,
      part1: need,
      part2: rest,
      friendlyAnchor: 100,
      answer,
      strategyLabel: 'השלמה למאה שלמה (Make 100)',
      promptHe: 'פרקי את המחובר השני כדי להשלים קודם ל-100!',
      step1Choices: makeChoices(need, 4, [-20, -10, 10, 20, 30], rng).filter((x) => x > 0 && x < b).length >= 3
        ? shuffle([need, ...shuffle([10, 20, 30, 40, 50].filter((x) => x !== need && x < b + 20), rng).slice(0, 3)], rng)
        : makeChoices(need, 4, [-10, 10, 20, 30], rng),
      answerChoices: makeChoices(answer, 4, [-20, -10, 10, 20, 30], rng),
      hintHe: `כמה חסר ל-${a} כדי להגיע ל-100? חסרים ${need}! אז נפרק את ${b} ל-${need} ו-${rest}.`,
    };
  }

  if (mode === 'make10s_sub') {
    const tens = randInt(2, 8, rng);
    const ones = randInt(1, 5, rng);
    const a = tens * 10 + ones; // e.g., 43
    const b = randInt(ones + 2, 9, rng); // e.g., 7 -> split into 3 + 4
    const anchor = tens * 10;
    const part1 = ones;
    const part2 = b - ones;
    const answer = a - b;
    return {
      kind: 'make_tens_sub',
      op: '−',
      a,
      b,
      splitTarget: b,
      part1,
      part2,
      friendlyAnchor: anchor,
      answer,
      strategyLabel: 'ירידה לעשרת עגולה (Make 10s בחיסור)',
      promptHe: `פרקי את ${b} כדי לרדת קודם לעשרת העגולה ${anchor}!`,
      step1Choices: shuffle([part1, ...shuffle([1, 2, 3, 4, 5, 6, 7].filter((x) => x !== part1 && x < b), rng).slice(0, 3)], rng),
      answerChoices: makeChoices(answer, 4, [-10, -2, -1, 1, 2, 10], rng),
      hintHe: `מ-${a} נוריד קודם ${part1} כדי לנחות בדיוק על ${anchor}, ואז נוריד את ה-${part2} שנשארו!`,
    };
  }

  // Default: Make 10s addition (e.g., 28 + 7 -> 28 + 2 + 5 = 35)
  const tens = randInt(1, 8, rng);
  const ones = pick([6, 7, 8, 9], rng);
  const a = tens * 10 + ones;
  const need = 10 - ones;
  const b = randInt(need + 1, 9, rng);
  const rest = b - need;
  const anchor = (tens + 1) * 10;
  const answer = a + b;
  const distractors = [1, 2, 3, 4, 5, 6].filter((x) => x !== need && x < b);
  while (distractors.length < 3) distractors.push(need + distractors.length + 1);

  return {
    kind: 'make_tens_add',
    op: '+',
    a,
    b,
    splitTarget: b,
    part1: need,
    part2: rest,
    friendlyAnchor: anchor,
    answer,
    strategyLabel: 'השלמה לעשרת שלמה (Make 10s)',
    promptHe: `כמה ניקח מ-${b} כדי להשלים את ${a} לעשרת העגולה ${anchor}?`,
    step1Choices: shuffle([need, ...shuffle(distractors, rng).slice(0, 3)], rng),
    answerChoices: makeChoices(answer, 4, [-10, -2, -1, 1, 2, 10], rng),
    hintHe: `${a} צריך רק עוד ${need} כדי להפוך ל-${anchor}! לכן נפרק את ${b} ל-${need} + ${rest}, ונקבל ${anchor} + ${rest} = ${answer}.`,
  };
}

/** Stage 2: מספרים מצחיקים — העברת עשרת ומאה (Funny Numbers / Shift 10 & 100) */
export function genFunnyNumberSubProblem(rng = Math.random, forceDigits = null) {
  const isThreeDigit = forceDigits === 3 ? true : forceDigits === 2 ? false : rng() > 0.45;

  if (!isThreeDigit) {
    const aT = randInt(4, 9, rng);
    const aO = randInt(1, 6, rng);
    const bT = randInt(1, aT - 2, rng);
    const bO = randInt(aO + 1, 9, rng);
    const a = aT * 10 + aO;
    const b = bT * 10 + bO;
    const newTensVal = (aT - 1) * 10;
    const newOnesVal = aO + 10;
    const diffTens = newTensVal - bT * 10;
    const diffOnes = newOnesVal - bO;
    return {
      kind: 'funny_sub',
      digits: 2,
      a,
      b,
      aHundreds: 0,
      aTens: aT,
      aOnes: aO,
      bHundreds: 0,
      bTens: bT,
      bOnes: bO,
      needsTenShift: true,
      needsHundredShift: false,
      answer: a - b,
      answerChoices: makeChoices(a - b, 4, [-10, -2, -1, 1, 2, 10, 11], rng),
      strategyLabel: 'מספרים מצחיקים — פריטת עשרת (2 ספרות)',
      hintHe: `אי אפשר להוריד ${bO} מ-${aO}! פורטים שטר אחד של 10 לעשר יחידות, אז ${a} הופך ל-\u2066${newTensVal} + ${newOnesVal}\u2069 (אותו מספר בדיוק!). עכשיו מחסרים כל חלק: \u2066${newTensVal} − ${bT * 10} = ${diffTens}\u2069 וגם \u2066${newOnesVal} − ${bO} = ${diffOnes}\u2069 → ביחד \u2066${diffTens} + ${diffOnes} = ${a - b}\u2069!`,
    };
  }

  // 3-digit requiring shift 100 and shift 10 (e.g., 532 - 258)
  const aH = randInt(4, 8, rng);
  const aT = randInt(1, 5, rng);
  const aO = randInt(1, 6, rng);
  const bH = randInt(1, aH - 2, rng);
  const bT = randInt(aT + 1, 8, rng);
  const bO = randInt(aO + 1, 9, rng);
  const a = aH * 100 + aT * 10 + aO;
  const b = bH * 100 + bT * 10 + bO;
  const newHVal = (aH - 1) * 100;
  const newTVal = (aT + 9) * 10;
  const newOVal = aO + 10;
  const diffH = newHVal - bH * 100;
  const diffT = newTVal - bT * 10;
  const diffO = newOVal - bO;

  return {
    kind: 'funny_sub',
    digits: 3,
    a,
    b,
    aHundreds: aH,
    aTens: aT,
    aOnes: aO,
    bHundreds: bH,
    bTens: bT,
    bOnes: bO,
    needsTenShift: true,
    needsHundredShift: true,
    answer: a - b,
    answerChoices: makeChoices(a - b, 4, [-100, -10, -2, -1, 1, 2, 10, 100], rng),
    strategyLabel: 'מספרים מצחיקים — פריטת מאה ועשרת (3 ספרות)',
    hintHe: `פורטים שטר של 100 לעשרות ושטר של 10 ליחידות: ${a} הופך למספר המצחיק \u2066${newHVal} + ${newTVal} + ${newOVal}\u2069 (אותו סכום בדיוק!). עכשיו מחסרים כל חלק בנפרד: \u2066${newHVal} − ${bH * 100} = ${diffH}\u2069, \u2066${newTVal} − ${bT * 10} = ${diffT}\u2069, \u2066${newOVal} − ${bO} = ${diffO}\u2069 → ביחד \u2066${a - b}\u2069!`,
  };
}

/** Stage 3: אתגר הבוס — מלכודות אפסים והפרש קרוב (e.g. 101 - 99, 500 - 237, 398 + 47) */
export function genSmartAddSubBossProblem(rng = Math.random) {
  const templates = [
    () => {
      // Near-numbers Think Addition (e.g. 102 - 98, 203 - 197, 401 - 396)
      const base = pick([100, 200, 300, 400, 500], rng);
      const above = randInt(1, 5, rng);
      const below = randInt(1, 6, rng);
      const a = base + above;
      const b = base - below;
      const ans = a - b;
      return {
        kind: 'boss_mental',
        expr: `${a} − ${b}`,
        answer: ans,
        choices: makeChoices(ans, 4, [-2, -1, 1, 2, 10], rng),
        badgeHe: 'ספירה קדימה (בלי פריטה!)',
        questionHe: 'עצרי רגע! האם כדאי כאן לפרוט במאונך, או פשוט לבדוק כמה רחוקים המספרים זה מזה?',
        hintHe: `מ-${b} עד ${base} יש ${below}, ומ-${base} עד ${a} יש עוד ${above}. ביחד: ${below} + ${above} = ${ans}!`,
      };
    },
    () => {
      // Zero-trap subtraction (e.g., 500 - 237 -> 499 - 236 = 263!)
      const h = randInt(3, 8, rng);
      const a = h * 100;
      const b = randInt(112, a - 125, rng);
      const bClean = b % 10 === 0 ? b + 3 : b;
      const ans = a - bClean;
      return {
        kind: 'boss_mental',
        expr: `${a} − ${bClean}`,
        answer: ans,
        choices: makeChoices(ans, 4, [-10, -2, -1, 1, 2, 10, 100], rng),
        badgeHe: 'מלכודת האפסים! (טריק 1 פחות)',
        questionHe: `טריק הקסם של גרג טנג: אם נוריד 1 משני המספרים, נקבל ${a - 1} − ${bClean - 1} בלי שום פריטה!`,
        hintHe: `במקום להיתקע עם האפסים של ${a}, חשבי ${a - 1} − ${bClean - 1} = ${ans}! (או: ${h - 1} מאות, 9 עשרות, 10 יחידות).`,
      };
    },
    () => {
      // Compensation addition (e.g., 298 + 47 -> 300 + 45 = 345)
      const base = pick([100, 200, 300, 400, 500], rng);
      const miss = pick([1, 2, 3], rng);
      const a = base - miss;
      const b = randInt(24, 68, rng);
      const ans = a + b;
      return {
        kind: 'boss_mental',
        expr: `${a} + ${b}`,
        answer: ans,
        choices: makeChoices(ans, 4, [-10, -3, -2, -1, 1, 2, 3, 10], rng),
        badgeHe: 'פיצוי חכם (השלמה למאה)',
        questionHe: `${a} ממש קרוב ל-${base}! כמה ניקח מ-${b} כדי להשלים ל-${base}?`,
        hintHe: `ניקח ${miss} מ-${b} (נשאר ${b - miss}) וניתן ל-${a} → נקבל ${base} + ${b - miss} = ${ans}!`,
      };
    },
  ];
  return pick(templates, rng)();
}

// ============================================================
// WORLD 2: יער הכפל — אסטרטגיות כפל חכמות (Best of Times 0-10 & Area Models)
// ============================================================

export const MULT_STRATEGY_META = {
  2: {
    nameHe: 'כפול 2 — פשוט כפליים!',
    ruleHe: 'חיבור המספר לעצמו',
    buildSteps: (n) => ({
      splitA: `${n}`,
      splitB: `${n}`,
      eqText: `${n} + ${n}`,
      visualNote: `שתי שורות שוות של ${n}`,
      stepLabel: `כמה זה ${n} + ${n}?`,
    }),
  },
  3: {
    nameHe: 'כפול 3 — כפליים ועוד קבוצה אחת!',
    ruleHe: 'מכפילים ב-2 ומוסיפים עוד פעם אחת',
    buildSteps: (n) => ({
      splitA: `2 × ${n} = ${2 * n}`,
      splitB: `1 × ${n} = ${n}`,
      eqText: `${2 * n} + ${n}`,
      visualNote: `2 שורות (${2 * n}) + שורה אחת (${n})`,
      stepLabel: `2 × ${n} = ${2 * n}. עכשיו הוסיפי עוד ${n}!`,
    }),
  },
  4: {
    nameHe: 'כפול 4 — להכפיל ב-2 פעמיים!',
    ruleHe: 'כפליים, ואז עוד פעם כפליים!',
    buildSteps: (n) => ({
      splitA: `כפליים: ${2 * n}`,
      splitB: `עוד כפליים: ${2 * n} + ${2 * n}`,
      eqText: `${2 * n} × 2`,
      visualNote: `שתי קבוצות של ${2 * n}`,
      stepLabel: `כפליים מ-${n} זה ${2 * n}. כמה זה כפליים מ-${2 * n}?`,
    }),
  },
  5: {
    nameHe: 'כפול 5 — חצי מכפול 10!',
    ruleHe: 'מכפילים ב-10 ולוקחים בדיוק חצי',
    buildSteps: (n) => ({
      splitA: `10 × ${n} = ${10 * n}`,
      splitB: `חצי מ-${10 * n}`,
      eqText: `${10 * n} ÷ 2`,
      visualNote: `חצי ממלבן של 10 × ${n}`,
      stepLabel: `10 × ${n} = ${10 * n}. כמה זה בדיוק חצי מ-${10 * n}?`,
    }),
  },
  6: {
    nameHe: 'כפול 6 — כפול 5 ועוד קבוצה אחת!',
    ruleHe: 'מפרקים את 6 ל-(5 + 1)',
    buildSteps: (n) => ({
      splitA: `5 × ${n} = ${5 * n}`,
      splitB: `1 × ${n} = ${n}`,
      eqText: `${5 * n} + ${n}`,
      visualNote: `5 שורות (${5 * n}) + שורה אחת (${n})`,
      stepLabel: `5 × ${n} = ${5 * n}. הוסיפי עוד ${n} אחד!`,
    }),
  },
  7: {
    nameHe: 'כפול 7 — כפול 5 ועוד כפול 2!',
    ruleHe: 'מפרקים את 7 ל-(5 + 2) — חוק הפילוג!',
    buildSteps: (n) => ({
      splitA: `5 × ${n} = ${5 * n}`,
      splitB: `2 × ${n} = ${2 * n}`,
      eqText: `${5 * n} + ${2 * n}`,
      visualNote: `5 שורות (${5 * n}) + 2 שורות (${2 * n})`,
      stepLabel: `5 × ${n} = ${5 * n}, ו-2 × ${n} = ${2 * n}. כמה ביחד?`,
    }),
  },
  8: {
    nameHe: 'כפול 8 — להכפיל ב-2 שלוש פעמים!',
    ruleHe: 'כפליים → כפליים → כפליים!',
    buildSteps: (n) => ({
      splitA: `4 × ${n} = ${4 * n}`,
      splitB: `4 × ${n} = ${4 * n}`,
      eqText: `${n} → ${2 * n} → ${4 * n} → ?`,
      visualNote: `פעמיים 4 שורות: ${4 * n} + ${4 * n}`,
      stepLabel: `${n} → ${2 * n} → ${4 * n}. עכשיו הכפילי את ${4 * n} בפעם השלישית!`,
    }),
  },
  9: {
    nameHe: 'כפול 9 — כפול 10 פחות קבוצה אחת!',
    ruleHe: 'מכפילים ב-10 ומורידים פעם אחת את המספר',
    buildSteps: (n) => ({
      splitA: `10 × ${n} = ${10 * n}`,
      splitB: `פחות ${n}`,
      eqText: `${10 * n} − ${n}`,
      visualNote: `10 שורות (${10 * n}) פחות שורה אחת (${n})`,
      stepLabel: `10 × ${n} = ${10 * n}. הורידי ${n} אחד!`,
    }),
  },
};

/** Stage 1: Best of Times mental multiplication strategies */
export function genMultStrategyProblem(stage = 1, rng = Math.random) {
  const factors = stage === 1 ? [3, 4, 5, 6, 7, 8, 9] : [6, 7, 8, 9];
  const factor = pick(factors, rng);
  const n = randInt(3, 9, rng);
  const meta = MULT_STRATEGY_META[factor];
  const answer = factor * n;
  const steps = meta.buildSteps(n);

  return {
    kind: 'mult_strategy',
    factor,
    n,
    answer,
    strategyName: meta.nameHe,
    ruleHe: meta.ruleHe,
    steps,
    choices: makeChoices(answer, 4, [-n, -factor, -2, -1, 1, 2, factor, n], rng),
    // Highlight row split for visual array
    splitRowCount: factor === 7 ? 5 : factor === 6 ? 5 : factor === 3 ? 2 : factor === 4 ? 2 : factor === 8 ? 4 : factor === 9 ? 10 : factor,
  };
}

/** Stage 2: Area Model Partial Products (1-digit x 2-digit, e.g., 6 x 14) */
export function genAreaModelMultProblem(rng = Math.random) {
  const a = randInt(3, 8, rng);
  const tens = randInt(1, 4, rng) * 10; // 10, 20, 30, 40
  const ones = randInt(2, 9, rng);
  const b = tens + ones;
  const p1 = a * tens;
  const p2 = a * ones;
  const answer = a * b;

  return {
    kind: 'area_mult',
    a,
    b,
    tens,
    ones,
    p1,
    p2,
    answer,
    p1Choices: makeChoices(p1, 4, [-20, -10, 10, 20, 30], rng),
    p2Choices: makeChoices(p2, 4, [-a, -2, -1, 1, 2, a], rng),
    totalChoices: makeChoices(answer, 4, [-10, -a, -2, 2, a, 10], rng),
    hintHe: `מפרקים את ${b} ל-${tens} + ${ones}. מחשבים בנפרד ${a} × ${tens} = ${p1} ו-${a} × ${ones} = ${p2}, ומחברים!`,
  };
}

// ============================================================
// WORLD 3: עמק החילוק (Sharing vs Grouping & Viral Number-Bond Division)
// ============================================================

/** Stage 1: Visual Division — Sharing (חילוק לחלקים) vs Grouping (חילוק להכלה) */
export function genVisualDivisionProblem(rng = Math.random) {
  const mode = pick(['sharing', 'grouping'], rng);
  const groups = randInt(3, 6, rng);
  const perGroup = randInt(3, 7, rng);
  const total = groups * perGroup;

  if (mode === 'sharing') {
    return {
      kind: 'div_visual',
      mode: 'sharing',
      modeTitleHe: 'חילוק לחלקים (שיתוף שווה)',
      total,
      divisor: groups,
      answer: perGroup,
      groups,
      perGroup,
      storyHe: `יש לנו ${total} כוכבים קסומים, ואנחנו מחלקות אותם שווה בשווה לתוך ${groups} סלסלות. כמה כוכבים יהיו בכל סלסלה?`,
      choices: makeChoices(perGroup, 4, [-2, -1, 1, 2, 3], rng),
      hintHe: `חפשי איזה מספר כפול ${groups} שווה ${total}: (${groups} × ? = ${total}).`,
    };
  }

  return {
    kind: 'div_visual',
    mode: 'grouping',
    modeTitleHe: 'חילוק להכלה (כמה קבוצות נכנסות?)',
    total,
    divisor: perGroup,
    answer: groups,
    groups,
    perGroup,
    storyHe: `יש לנו ${total} כוכבים קסומים, ובכל קופסה נכנסים בדיוק ${perGroup} כוכבים. כמה קופסאות נמלא?`,
    choices: makeChoices(groups, 4, [-2, -1, 1, 2, 3], rng),
    hintHe: `בדקי כמה קבוצות של ${perGroup} נכנסות בתוך ${total}: (? × ${perGroup} = ${total}).`,
  };
}

/** Stage 2: Viral Number-Bond Division (e.g., 54 ÷ 3 -> 30 + 24 -> 10 + 8 = 18) */
const CURATED_BOND_DIVISIONS = [
  { total: 42, divisor: 3, p1: 30, p2: 12 },
  { total: 45, divisor: 3, p1: 30, p2: 15 },
  { total: 48, divisor: 3, p1: 30, p2: 18 },
  { total: 51, divisor: 3, p1: 30, p2: 21 },
  { total: 54, divisor: 3, p1: 30, p2: 24 },
  { total: 57, divisor: 3, p1: 30, p2: 27 },
  { total: 72, divisor: 3, p1: 60, p2: 12 },
  { total: 75, divisor: 3, p1: 60, p2: 15 },
  { total: 52, divisor: 4, p1: 40, p2: 12 },
  { total: 56, divisor: 4, p1: 40, p2: 16 },
  { total: 64, divisor: 4, p1: 40, p2: 24 },
  { total: 68, divisor: 4, p1: 40, p2: 28 },
  { total: 72, divisor: 4, p1: 40, p2: 32 },
  { total: 96, divisor: 4, p1: 80, p2: 16 },
  { total: 65, divisor: 5, p1: 50, p2: 15 },
  { total: 75, divisor: 5, p1: 50, p2: 25 },
  { total: 85, divisor: 5, p1: 50, p2: 35 },
  { total: 95, divisor: 5, p1: 50, p2: 45 },
  { total: 72, divisor: 6, p1: 60, p2: 12 },
  { total: 78, divisor: 6, p1: 60, p2: 18 },
  { total: 84, divisor: 6, p1: 60, p2: 24 },
  { total: 96, divisor: 6, p1: 60, p2: 36 },
  { total: 84, divisor: 7, p1: 70, p2: 14 },
  { total: 91, divisor: 7, p1: 70, p2: 21 },
  { total: 98, divisor: 7, p1: 70, p2: 28 },
  { total: 96, divisor: 8, p1: 80, p2: 16 },
];

export function genNumberBondDivisionProblem(rng = Math.random) {
  const item = pick(CURATED_BOND_DIVISIONS, rng);
  const q1 = item.p1 / item.divisor;
  const q2 = item.p2 / item.divisor;
  const answer = q1 + q2;

  // Build 3 clean wrong splits that also sum to total, so Romi really spots the divisor-friendly split!
  const wrongSplits = [];
  const badP1s = [
    Math.floor(item.total / 10) * 10, // naive place-value split (e.g., 50 + 4 for 54 ÷ 3!)
    item.p1 - 10,
    item.p1 + 10,
    item.p1 - 5,
    20,
    10,
  ];
  for (const bp1 of badP1s) {
    const bp2 = item.total - bp1;
    if (
      bp1 > 0 &&
      bp2 > 0 &&
      bp1 !== item.p1 &&
      bp1 % item.divisor !== 0 &&
      !wrongSplits.some((w) => w.p1 === bp1)
    ) {
      wrongSplits.push({ p1: bp1, p2: bp2, isCorrect: false });
    }
    if (wrongSplits.length === 2) break;
  }
  while (wrongSplits.length < 2) {
    const bp1 = item.p1 + 1;
    wrongSplits.push({ p1: bp1, p2: item.total - bp1, isCorrect: false });
  }

  return {
    kind: 'div_bond',
    total: item.total,
    divisor: item.divisor,
    p1: item.p1,
    p2: item.p2,
    q1,
    q2,
    answer,
    splitOptions: shuffle([{ p1: item.p1, p2: item.p2, isCorrect: true }, ...wrongSplits], rng),
    answerChoices: makeChoices(answer, 4, [-3, -2, -1, 1, 2, 3, 10], rng),
    hintHe: `שני חלקים שמתחלקים בדיוק ב-${item.divisor} בלי שארית: ${item.p1} ÷ ${item.divisor} = ${q1}, ו-${item.p2} ÷ ${item.divisor} = ${q2}. ביחד ${q1} + ${q2} = ${answer}!`,
  };
}

/** Stage 3: Division Boss (Mixed Number-Bond Division & Simple Remainders) */
export function genDivisionBossProblem(rng = Math.random) {
  if (rng() > 0.45) {
    return genNumberBondDivisionProblem(rng);
  }
  const divisor = randInt(3, 8, rng);
  const quotient = randInt(4, 9, rng);
  const remainder = randInt(1, divisor - 1, rng);
  const total = divisor * quotient + remainder;
  const correctStr = `${quotient} (שארית ${remainder})`;

  const wrongSet = new Set([correctStr]);
  const cands = [
    `${quotient} (שארית ${((remainder) % (divisor - 1)) + 1})`,
    `${quotient - 1} (שארית ${remainder})`,
    `${quotient + 1} (שארית ${remainder})`,
    `${quotient} (בלי שארית)`,
    `${quotient - 1} (שארית ${Math.min(divisor - 1, remainder + 1)})`,
  ];
  for (const c of cands) {
    if (wrongSet.size < 4) wrongSet.add(c);
  }

  return {
    kind: 'div_remainder',
    total,
    divisor,
    quotient,
    remainder,
    nearestMultiple: divisor * quotient,
    correctStr,
    choices: shuffle([...wrongSet], rng),
    hintHe: `הכפולה הכי קרובה של ${divisor} שקטנה מ-${total} היא ${divisor} × ${quotient} = ${divisor * quotient}. ונשארה שארית ${total} − ${divisor * quotient} = ${remainder}!`,
  };
}

// ============================================================
// WORLD 5: מבצר ההנדסה — כיתה ג׳ (זוויות ומשולשים)
// ============================================================

export function classifyAngle(deg) {
  const norm = ((deg % 360) + 360) % 360;
  const angle = norm > 180 ? 360 - norm : norm;
  if (Math.abs(angle - 90) <= 3.5) {
    return { type: 'right', nameHe: 'זווית ישרה', color: '#10b981', descHe: 'בדיוק כמו פינה של דף נייר (90°)' };
  }
  if (Math.abs(angle - 180) <= 4) {
    return { type: 'straight', nameHe: 'זווית שטוחה', color: '#8b5cf6', descHe: 'קו ישר לגמרי — כמו שתי זוויות ישרות יחד (180°)' };
  }
  if (angle < 90) {
    return { type: 'acute', nameHe: 'זווית חדה', color: '#0ea5e9', descHe: 'קטנה וסגורה יותר מזווית ישרה (פחות מ-90°)' };
  }
  return { type: 'obtuse', nameHe: 'זווית קהה', color: '#f97316', descHe: 'פתוחה וגדולה יותר מזווית ישרה (בין 90° ל-180°)' };
}

export function genAngleIdentifyProblem(rng = Math.random) {
  const type = pick(['acute', 'right', 'obtuse', 'straight'], rng);
  let angleDeg;
  if (type === 'right') angleDeg = 90;
  else if (type === 'straight') angleDeg = 180;
  else if (type === 'acute') angleDeg = pick([28, 35, 45, 55, 65, 72], rng);
  else angleDeg = pick([112, 125, 135, 145, 155], rng);

  // Rotate base ray so Romi learns orientation invariance!
  const baseRotation = pick([0, 20, 45, 75, 110, 145, 195, 230, 315], rng);
  const info = classifyAngle(angleDeg);

  return {
    kind: 'geo_angle_id',
    angleDeg,
    baseRotation,
    correctType: type,
    info,
    hintHe:
      type === 'right'
        ? 'נסי לסובב ולהניח את "פינת הנייר" על קודקוד הזווית — שתי השוקיים יתאימו בדיוק לפינה!'
        : type === 'acute'
          ? 'השוק השנייה "מתחבאת" בתוך פינת הנייר — כלומר הזווית קטנה מזווית ישרה (זווית חדה)!'
          : type === 'obtuse'
            ? 'השוק השנייה נפתחת מעבר לפינת הנייר — גדולה מזווית ישרה אבל עוד לא קו ישר (זווית קהה)!'
            : 'שתי השוקיים יוצרות יחד קו ישר לגמרי — זו זווית שטוחה (180°)!',
  };
}

export function genAngleBuildChallenge(rng = Math.random) {
  const targetType = pick(['right', 'acute', 'obtuse', 'straight'], rng);
  const labels = {
    right: { nameHe: 'זווית ישרה (90°)', hintHe: 'סובבי את הקרן המוזהבת עד שהיא יוצרת בדיוק פינה של דף נייר!' },
    acute: { nameHe: 'זווית חדה (קטנה מ-90°)', hintHe: 'סגרי את הקרן המוזהבת כך שתהיה קטנה מפינת הנייר (בין 15° ל-80°)!' },
    obtuse: { nameHe: 'זווית קהה (גדולה מ-90°)', hintHe: 'פתחי את הקרן המוזהבת מעבר לזווית הישרה, אבל לפני קו ישר!' },
    straight: { nameHe: 'זווית שטוחה (180°)', hintHe: 'פתחי את הקרן המוזהבת עד שהיא יוצרת קו ישר לגמרי!' },
  };
  return {
    kind: 'geo_angle_build',
    targetType,
    targetNameHe: labels[targetType].nameHe,
    hintHe: labels[targetType].hintHe,
    startAngle: targetType === 'acute' ? 130 : 40,
  };
}

/** Pure Triangle Geometry Analyzer from 3 2D points */
export function analyzeTriangle(p1, p2, p3) {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const s1 = dist(p2, p3);
  const s2 = dist(p1, p3);
  const s3 = dist(p1, p2);

  const angleAt = (a, b, c) => {
    // angle at vertex a between ab and ac
    const v1x = b.x - a.x;
    const v1y = b.y - a.y;
    const v2x = c.x - a.x;
    const v2y = c.y - a.y;
    const dot = v1x * v2x + v1y * v2y;
    const mag = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y);
    if (mag < 1e-6) return 0;
    const cos = Math.max(-1, Math.min(1, dot / mag));
    return (Math.acos(cos) * 180) / Math.PI;
  };

  const a1 = angleAt(p1, p2, p3);
  const a2 = angleAt(p2, p1, p3);
  const a3 = angleAt(p3, p1, p2);
  const angles = [a1, a2, a3];
  const maxAngle = Math.max(...angles);

  // Angle classification (tolerance 3.5 deg for smooth dragging on grid)
  let byAngle = 'acute';
  let byAngleHe = 'משולש חד-זווית';
  if (Math.abs(maxAngle - 90) <= 3.5) {
    byAngle = 'right';
    byAngleHe = 'משולש ישר-זווית';
  } else if (maxAngle > 93.5) {
    byAngle = 'obtuse';
    byAngleHe = 'משולש קהה-זווית';
  }

  // Side classification (relative tolerance 5% so equilateral / isosceles snap smoothly)
  const sides = [s1, s2, s3].sort((x, y) => x - y);
  const tol = sides[2] * 0.055;
  let bySide = 'scalene';
  let bySideHe = 'משולש שונה-צלעות';
  if (Math.abs(sides[2] - sides[0]) <= tol) {
    bySide = 'equilateral';
    bySideHe = 'משולש שווה-צלעות';
  } else if (Math.abs(sides[0] - sides[1]) <= tol || Math.abs(sides[1] - sides[2]) <= tol) {
    bySide = 'isosceles';
    bySideHe = 'משולש שווה-שוקיים';
  }

  // Convert side lengths to clean cm-like visual units (scaled to 1 unit = 25px)
  const unitSides = [s1, s2, s3].map((s) => Math.round((s / 25) * 10) / 10);

  return {
    angles: angles.map((a) => Math.round(a)),
    rawAngles: angles,
    sides: [s1, s2, s3],
    unitSides,
    byAngle,
    byAngleHe,
    bySide,
    bySideHe,
    isDegenerate: Math.min(...angles) < 8,
  };
}

export const CURATED_TRIANGLES = [
  {
    id: 'tri_right_iso',
    pts: [{ x: 110, y: 230 }, { x: 290, y: 230 }, { x: 110, y: 50 }],
    askMode: 'angle',
  },
  {
    id: 'tri_right_scalene',
    pts: [{ x: 95, y: 235 }, { x: 315, y: 235 }, { x: 95, y: 100 }],
    askMode: 'angle',
  },
  {
    id: 'tri_obtuse_iso',
    pts: [{ x: 60, y: 225 }, { x: 340, y: 225 }, { x: 200, y: 165 }],
    askMode: 'angle',
  },
  {
    id: 'tri_obtuse_scalene',
    pts: [{ x: 120, y: 230 }, { x: 335, y: 215 }, { x: 65, y: 110 }],
    askMode: 'angle',
  },
  {
    id: 'tri_equilateral',
    pts: [{ x: 200, y: 55 }, { x: 105, y: 220 }, { x: 295, y: 220 }],
    askMode: 'side',
  },
  {
    id: 'tri_acute_iso',
    pts: [{ x: 200, y: 45 }, { x: 125, y: 235 }, { x: 275, y: 235 }],
    askMode: 'side',
  },
  {
    id: 'tri_scalene_acute',
    pts: [{ x: 145, y: 65 }, { x: 85, y: 225 }, { x: 315, y: 200 }],
    askMode: 'side',
  },
  {
    id: 'tri_right_rotated',
    pts: [{ x: 200, y: 55 }, { x: 305, y: 160 }, { x: 95, y: 160 }],
    askMode: 'angle',
  },
];

export const GEO_BOSS_RIDDLES = [
  {
    qHe: 'האם אפשר לבנות משולש שיש בו שתי זוויות ישרות (90° ו-90°)?',
    options: ['לא, אי אפשר! הצלעות יהיו מקבילות ולא ייפגשו', 'כן, אם המשולש ממש גדול', 'כן, במשולש שווה-צלעות'],
    correctIdx: 0,
    hintHe: 'שתי זוויות ישרות הן כבר 90° + 90° = 180°, והשוקיים עולות במקביל בלי להיפגש לעולם!',
  },
  {
    qHe: 'במשולש שווה-צלעות, מה סוג הזוויות שבו?',
    options: ['כל שלוש הזוויות חדות (60° כל אחת)', 'יש בו זווית ישרה אחת', 'יש בו זווית קהה אחת'],
    correctIdx: 0,
    hintHe: 'במשולש שווה-צלעות כל 3 הצלעות שוות וגם כל 3 הזוויות שוות — וכולן חדות (60°)!',
  },
  {
    qHe: 'במשולש קהה-זווית יש זווית אחת קהה. מה חייבות להיות שתי הזוויות האחרות?',
    options: ['שתיהן חדות', 'אחת ישרה ואחת חדה', 'שתיהן קהות'],
    correctIdx: 0,
    hintHe: 'בכל משולש יכולה להיות לכל היותר זווית קהה אחת (או ישרה אחת) — שתי האחרות תמיד חדות!',
  },
  {
    qHe: 'ציירו משולש עם צלעות באורך 7 ס"מ, 7 ס"מ ו-4 ס"מ. איזה משולש זה לפי צלעות?',
    options: ['משולש שווה-שוקיים', 'משולש שווה-צלעות', 'משולש שונה-צלעות'],
    correctIdx: 0,
    hintHe: 'יש לו בדיוק שתי צלעות שוות (7 ו-7) — לכן הוא משולש שווה-שוקיים!',
  },
  {
    qHe: 'איזו זווית נוצרת בין מחוגי השעון בשעה 3:00 בדיוק?',
    options: ['זווית ישרה (90°)', 'זווית חדה', 'זווית קהה'],
    correctIdx: 0,
    hintHe: 'המחוג הארוך על 12 והקצר על 3 — בדיוק רבע סיבוב, פינת דף נייר = זווית ישרה!',
  },
  {
    qHe: 'איזו זווית נוצרת בין מחוגי השעון בשעה 6:00 בדיוק?',
    options: ['זווית שטוחה (180°)', 'זווית ישרה (90°)', 'זווית חדה'],
    correctIdx: 0,
    hintHe: 'מחוג אחד למעלה (12) והשני ישר למטה (6) — קו ישר לגמרי = זווית שטוחה!',
  },
];

// ============================================================
// WORLD 6: זירת השלישיות והאלופים (Kakooma-Style Unique Triple & Fact Packs)
// ============================================================

/** Generate a card of `size` numbers (6 or 9) with EXACTLY ONE triple (a + b = c) or (a * b = c) */
export function genTripleCard(op = '+', size = 6, rng = Math.random) {
  const countValidTriples = (nums) => {
    const found = [];
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j < nums.length; j++) {
        const res = op === '+' ? nums[i] + nums[j] : nums[i] * nums[j];
        for (let k = 0; k < nums.length; k++) {
          if (k !== i && k !== j && nums[k] === res) {
            found.push({ a: nums[i], b: nums[j], target: res, targetIdx: k });
          }
        }
      }
    }
    return found;
  };

  for (let attempt = 0; attempt < 250; attempt++) {
    let a, b, target;
    if (op === '+') {
      a = randInt(3, 18, rng);
      b = randInt(3, 18, rng);
      if (a === b) continue;
      target = a + b;
    } else {
      a = randInt(2, 9, rng);
      b = randInt(2, 9, rng);
      if (a === b) continue;
      target = a * b;
    }

    const nums = [a, b, target];
    const pool =
      op === '+'
        ? Array.from({ length: 38 }, (_, i) => i + 2)
        : Array.from({ length: 80 }, (_, i) => i + 2);

    const shuffledPool = shuffle(pool, rng);
    for (const cand of shuffledPool) {
      if (nums.length >= size) break;
      if (nums.includes(cand)) continue;
      const trial = [...nums, cand];
      const triples = countValidTriples(trial);
      if (triples.length === 1 && triples[0].target === target) {
        nums.push(cand);
      }
    }

    if (nums.length === size) {
      const mixed = shuffle(nums, rng);
      const finalTriples = countValidTriples(mixed);
      if (finalTriples.length === 1) {
        return {
          op,
          numbers: mixed,
          a,
          b,
          target,
          hintHe: op === '+' ? `חפשי שני מספרים שהסכום שלהם מופיע גם הוא על הלוח! (רמז: ${a} + ?)` : `חפשי שני מספרים שהמכפלה שלהם מופיעה גם היא על הלוח! (רמז: ${a} × ?)`,
        };
      }
    }
  }

  // Deterministic guaranteed fallback
  if (op === '+') {
    const fallback = size === 6 ? [7, 15, 22, 4, 19, 31] : [7, 15, 22, 4, 19, 31, 41, 49, 63];
    return { op: '+', numbers: fallback, a: 7, b: 15, target: 22, hintHe: 'רמז: 7 + 15 = 22!' };
  }
  const fallbackM = size === 6 ? [6, 7, 42, 5, 19, 31] : [6, 7, 42, 5, 19, 31, 53, 67, 79];
  return { op: '×', numbers: fallbackM, a: 6, b: 7, target: 42, hintHe: 'רמז: 6 × 7 = 42!' };
}

/** Adaptive Smart-Recycling 10-Fact Pack Generator */
export function genFactPack(packType = 'mixed', rng = Math.random) {
  const facts = [];
  const seen = new Set();

  const pushFact = (qExpr, answer, strategyTipHe) => {
    if (seen.has(qExpr)) return false;
    seen.add(qExpr);
    facts.push({
      id: `${packType}_${facts.length}_${qExpr}`,
      expr: qExpr,
      answer,
      choices: makeChoices(answer, 4, [-10, -3, -2, -1, 1, 2, 3, 10], rng),
      strategyTipHe,
    });
    return true;
  };

  let guard = 0;
  while (facts.length < 10 && guard < 300) {
    guard++;
    let mode = packType;
    if (packType === 'mixed') {
      mode = pick(['addsub', 'mult_low', 'mult_high', 'div'], rng);
    }

    if (mode === 'addsub') {
      if (rng() > 0.5) {
        const a = randInt(16, 69, rng);
        const b = randInt(4, 9, rng);
        const need = 10 - (a % 10);
        const tip = need < b
          ? `השלמה לעשרת: ${a} + ${need} = ${a + need}, ועוד ${b - need} = ${a + b}`
          : `חיבור ישיר ביחידות: ${a} + ${b} = ${a + b}`;
        pushFact(`${a} + ${b}`, a + b, tip);
      } else {
        const a = randInt(22, 85, rng);
        const b = randInt(5, 9, rng);
        const ones = a % 10;
        const tip = ones < b
          ? `ירידה לעשרת: ${a} − ${ones} = ${a - ones}, ופחות ${b - ones} = ${a - b}`
          : `חיסור ישיר ביחידות: ${a} − ${b} = ${a - b}`;
        pushFact(`${a} − ${b}`, a - b, tip);
      }
    } else if (mode === 'mult_low') {
      const f = pick([2, 3, 4, 5], rng);
      const n = randInt(3, 9, rng);
      const tip = MULT_STRATEGY_META[f].nameHe + ` (${MULT_STRATEGY_META[f].buildSteps(n).eqText})`;
      pushFact(`${f} × ${n}`, f * n, tip);
    } else if (mode === 'mult_high') {
      const f = pick([6, 7, 8, 9], rng);
      const n = randInt(3, 9, rng);
      const tip = MULT_STRATEGY_META[f].nameHe + ` (${MULT_STRATEGY_META[f].buildSteps(n).eqText})`;
      pushFact(`${f} × ${n}`, f * n, tip);
    } else {
      const d = randInt(3, 9, rng);
      const q = randInt(3, 9, rng);
      const total = d * q;
      pushFact(`${total} ÷ ${d}`, q, `חשבי בכפל הפוך: ${d} × ? = ${total}`);
    }
  }
  return facts;
}
