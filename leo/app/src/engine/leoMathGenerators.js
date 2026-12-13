// Pure Preschool / Entering-1st-Grade Math Generators for Leo (age 5.5)
// Greg Tang Visual Foundations across 6 Snowy Alpine Zones × 4 Stages (24 stages):
// 1. Subitizing (5/10 frames, 4-rep match, double-10 quick-glance 11-16)
// 2. Ten-Frame Runway (build 3-10, complements to 10, read vertical teens 11-19, build teens 11-20)
// 3. Number Bonds Bridge (Shift-1 to 5, Shift-1 to 10, complete bonds 6-10, Doubles & Near-Doubles)
// 4. Balance & Make-10 (add/sub <=10, balance scale =, bridge UP through 10, bridge DOWN through 10)
// 5. Radar Shapes & Patterns (rotated shapes, comparisons, patterns, polygon corners & skip-counting +2/+5/+10)
// 6. Sky Captain Adventure (Flight Snake ±1/±2, Mini-Kakooma triples, Visual Mini-Stories, Captain Turbo Mix)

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

export function makeChoices(correct, minVal, maxVal, count = 4, rng = Math.random) {
  const set = new Set([correct]);
  const offsets = shuffle([-2, -1, 1, 2, 3, -3, 4, -4, 5, -5], rng);
  for (const off of offsets) {
    if (set.size >= count) break;
    const cand = correct + off;
    if (cand >= minVal && cand <= maxVal) set.add(cand);
  }
  let guard = 0;
  while (set.size < count && guard < 50) {
    guard++;
    set.add(randInt(minVal, maxVal, rng));
  }
  return shuffle([...set], rng);
}

/** Ensures consecutive rounds inside a stage don't show the exact same question twice in a row */
export function genFreshProblem(genFn, prevSig = '') {
  let candidate = genFn();
  for (let i = 0; i < 6; i++) {
    const sig = problemSignature(candidate);
    if (sig !== prevSig) return candidate;
    candidate = genFn();
  }
  return candidate;
}

export function problemSignature(p) {
  if (!p) return '';
  return JSON.stringify([
    p.kind,
    p.count,
    p.target,
    p.filled,
    p.whole,
    p.left,
    p.a,
    p.b,
    p.c,
    p.op,
    p.shapeId,
    p.leftVal,
    p.rightVal,
    p.answer,
    p.storyId,
    p.start,
  ]);
}

/** ZONE 1: Quick-Image Subitizing, 4-Representation Match & Double-10 Glance */
export function genSubitizeProblem(stage, rng = Math.random) {
  if (stage === 1) {
    const count = randInt(1, 5, rng);
    return {
      kind: 'subitize_five',
      count,
      rep: 'five_frame',
      choices: [1, 2, 3, 4, 5],
      promptHe: 'כמה כוכבי שלג יש במסגרת ה-5?',
      hintHe:
        count === 5
          ? 'כל השורה מלאה! שורה מלאה תמיד שווה 5!'
          : count === 4
            ? 'כמעט כל השורה מלאה — חסר רק 1 ל-5, אז זה 4!'
            : `נסה לראות במבט אחד בלי לספור אצבע-אצבע: יש כאן ${count}!`,
    };
  }

  if (stage === 2) {
    const count = pick([3, 4, 5, 6, 7, 8, 9, 10, 6, 7, 8, 9], rng);
    return {
      kind: 'subitize_ten',
      count,
      rep: 'ten_frame',
      choices: makeChoices(count, 1, 10, 4, rng),
      promptHe: 'כמה כוכבי שלג יש במסגרת ה-10?',
      hintHe:
        count >= 5
          ? `שורה שלמה למעלה היא 5, ועוד ${count - 5} למטה — ביחד ${count}!`
          : `יש ${count} כוכבים בשורה העליונה (פחות מ-5)!`,
    };
  }

  if (stage === 3) {
    const count = randInt(1, 10, rng);
    const allReps = count <= 6 ? ['ten_frame', 'dice', 'fingers', 'numeral'] : ['ten_frame', 'fingers', 'numeral'];
    const promptRep = pick(allReps, rng);
    const choiceRepsPool = allReps.filter((r) => r !== promptRep);
    const choiceRep = pick(choiceRepsPool, rng);

    const distractorVals = makeChoices(count, 1, 10, 4, rng);
    const optionCards = distractorVals.map((val) => ({
      value: val,
      rep: val <= 6 ? choiceRep : choiceRep === 'dice' ? 'ten_frame' : choiceRep,
    }));

    return {
      kind: 'rep_match',
      count,
      promptRep,
      optionCards,
      promptHe: 'איזה כרטיס מראה בדיוק את אותו המספר?',
      hintHe:
        count > 5
          ? `בכרטיס למעלה יש 5 ועוד ${count - 5} — כלומר ${count}! חפש את הכרטיס שגם לו יש ${count}!`
          : `ספור במבט מהיר את הכרטיס למעלה (${count}) ומצא את התאום שלו!`,
    };
  }

  // Stage 4: Double Ten-Frame Quick-Glance (11..18 — 10 full + extra!)
  const extra = randInt(1, 8, rng);
  const count = 10 + extra;
  return {
    kind: 'double_ten_glance',
    count,
    extra,
    choices: makeChoices(count, 11, 19, 4, rng),
    promptHe: 'מבט כפול! מסגרת אחת מלאה ב-10 ועוד כוכבים לידה — כמה ביחד?',
    hintHe: `המסגרת הראשונה מלאה לגמרי (10), ובמסגרת השנייה יש ${extra} — אז \u206610 + ${extra} = ${count}\u2069!`,
  };
}

/** ZONE 2: Ten-Frame Builder, Complements to 10, Vertical Teens (11–19) & Teen Builder (11–20) */
export function genTenFrameProblem(stage, rng = Math.random) {
  if (stage === 1) {
    const target = pick([4, 5, 6, 7, 8, 9, 10, 6, 7, 8, 9], rng);
    return {
      kind: 'build_ten',
      target,
      promptHe: `טען בדיוק ${target} ארגזי שלג למטוס!`,
      hintHe:
        target >= 5
          ? `טריק של טייסים! לחץ על "שורה מלאה (+5)" ואז הוסף רק עוד ${target - 5}!`
          : `לחץ על ${target} משבצות ריקות במסגרת כדי להגיע ל-${target}!`,
    };
  }

  if (stage === 2) {
    const filled = randInt(1, 9, rng);
    const missing = 10 - filled;
    return {
      kind: 'missing_to_10',
      filled,
      missing,
      choices: makeChoices(missing, 1, 9, 4, rng),
      promptHe: 'כמה ארגזים חסרים כדי למלא 10 ולהמריא?',
      hintHe: `הסתכל על המשבצות הריקות! יש ${filled} מלאות ו-${missing} ריקות — כי \u2066${filled} + ${missing} = 10\u2069!`,
    };
  }

  if (stage === 3) {
    const ones = randInt(1, 9, rng);
    const target = 10 + ones;
    return {
      kind: 'teen_vertical',
      target,
      ones,
      choices: makeChoices(target, 11, 19, 4, rng),
      promptHe: 'איזה מספר מסתתר במגדלי העשרות?',
      hintHe: `מגדל מלא אחד שווה 10, ובמגדל השני יש עוד ${ones} — ביחד \u206610 + ${ones} = ${target}\u2069!`,
    };
  }

  // Stage 4: Interactive Teen Tower Builder (11..20 using +10, +5, +1!)
  const target = randInt(11, 20, rng);
  const ones = target - 10;
  return {
    kind: 'build_teen',
    target,
    ones,
    promptHe: `בנה מגדל של בדיוק ${target} ארגזי שלג!`,
    hintHe:
      target === 20
        ? '20 זה שני מגדלים מלאים של 10! לחץ פעמיים על "+10 מגדל מלא!"'
        : ones >= 5
          ? `לחץ על "+10 מגדל מלא!", אחר כך "+5", ועוד ${ones - 5} ארגזים → \u206610 + ${ones} = ${target}\u2069!`
          : `לחץ קודם על "+10 מגדל מלא!" ואז הוסף עוד ${ones} ארגזים → \u206610 + ${ones} = ${target}\u2069!`,
  };
}

/** ZONE 3: Interactive Shift-1 Number Bonds (5, 10, 6..10) & Twin-Wing Doubles! */
export function genNumberBondProblem(stage, rng = Math.random) {
  if (stage === 1) {
    const whole = 5;
    const left = randInt(1, 4, rng);
    const right = whole - left;
    return {
      kind: 'shift_bond',
      whole,
      left,
      right,
      startLeft: left === 4 ? 1 : 4,
      choices: [1, 2, 3, 4],
      promptHe: `יש לנו 5 ארגזים! אם בצד אחד יש ${left}, כמה יהיו בצד השני?`,
      hintHe: `לחץ על חיצי ההזזה כדי להעביר ארגז אחד בכל פעם עד שיהיו ${left} בצד הכחול — ותראה מיד כמה בצד הכתום!`,
    };
  }

  if (stage === 2) {
    const whole = 10;
    const left = randInt(1, 9, rng);
    const right = whole - left;
    return {
      kind: 'shift_bond',
      whole,
      left,
      right,
      startLeft: 5,
      choices: makeChoices(right, 1, 9, 4, rng),
      promptHe: `חברי ה-10! אם בכנף אחת יש ${left}, כמה צריך בכנף השנייה כדי להגיע ל-10?`,
      hintHe: `הזז ארגזים בין הכנפיים עד שיש ${left} בכנף הכחולה! חבר ה-10 של ${left} הוא ${right}.`,
    };
  }

  if (stage === 3) {
    const whole = randInt(6, 10, rng);
    const left = randInt(1, whole - 1, rng);
    const right = whole - left;
    return {
      kind: 'complete_bond',
      whole,
      left,
      right,
      choices: makeChoices(right, 1, 9, 4, rng),
      promptHe: `השלם את קשר המספרים של ${whole}!`,
      hintHe: `השלם למעלה הוא ${whole}. כבר יש לנו ${left} — ספור כמה צעדים חסרים מ-${left} עד ${whole}: עוד ${right}!`,
    };
  }

  // Stage 4: Twin-Wing Doubles & Near-Doubles! (Greg Tang Doubles foundation: 2+2..6+6 and n+(n+1))
  const isNearDouble = rng() < 0.35;
  const base = isNearDouble ? randInt(2, 5, rng) : randInt(1, 6, rng);
  const left = base;
  const right = isNearDouble ? base + 1 : base;
  const whole = left + right;
  return {
    kind: 'doubles_bond',
    whole,
    left,
    right,
    isNearDouble,
    answer: whole,
    choices: makeChoices(whole, 2, 14, 4, rng),
    promptHe: isNearDouble
      ? `כמעט תאומים! בכנף אחת ${left} ובשנייה ${right} — כמה ארגזים ביחד?`
      : `כנפיים תאומות! ${left} בכנף אחת וגם ${right} בכנף השנייה — כמה ביחד?`,
    hintHe: isNearDouble
      ? `תאומים של ${left} זה \u2066${left} + ${left} = ${left * 2}\u2069, ועוד ארגז אחד בונוס = ${whole}!`
      : `חבר שתי קבוצות שוות: \u2066${left} + ${right} = ${whole}\u2069!`,
  };
}

/** ZONE 4: Visual Add/Sub <=10, Balance Scale (=), Bridge UP through 10 & Bridge DOWN through 10 */
export function genBalanceAddSubProblem(stage, rng = Math.random) {
  if (stage === 1) {
    const isAdd = rng() < 0.6;
    if (isAdd) {
      const a = randInt(2, 6, rng);
      const b = randInt(1, Math.min(5, 10 - a), rng);
      const answer = a + b;
      return {
        kind: 'visual_addsub',
        op: '+',
        a,
        b,
        answer,
        choices: makeChoices(answer, 2, 10, 4, rng),
        promptHe: 'הוספנו עוד ארגזי שלג למסגרת — כמה יש עכשיו ביחד?',
        hintHe: `התחלנו עם ${a} כחולים והוספנו ${b} כתומים! שורה מלאה היא 5 — ביחד יש ${answer}!`,
      };
    } else {
      const a = randInt(5, 10, rng);
      const b = randInt(1, Math.min(4, a - 1), rng);
      const answer = a - b;
      return {
        kind: 'visual_addsub',
        op: '−',
        a,
        b,
        answer,
        choices: makeChoices(answer, 1, 9, 4, rng),
        promptHe: `${b} ארגזים צנחו במצנח! כמה נשארו במסגרת?`,
        hintHe: `היו ${a}, ו-${b} יצאו החוצה — נשארו ${answer} ארגזים במסגרת!`,
      };
    }
  }

  if (stage === 2) {
    const total = randInt(5, 10, rng);
    const a = randInt(1, total - 2, rng);
    const b = total - a;
    let c = randInt(1, total - 1, rng);
    if (c === a || c === b) {
      c = a > 1 ? a - 1 : a + 1;
      if (c >= total) c = 1;
    }
    const missing = total - c;
    return {
      kind: 'balance_scale',
      a,
      b,
      c,
      missing,
      total,
      choices: makeChoices(missing, 1, 9, 4, rng),
      promptHe: 'אזן את כנפי המטוס! איזה מספר ישים את אותו המשקל משני הצדדים?',
      hintHe: `בכנף אחת יש \u2066${a} + ${b} = ${total}\u2069. בכנף השנייה כבר יש ${c} — כמה חסר ל-${total}? עוד ${missing}!`,
    };
  }

  if (stage === 3) {
    const a = pick([7, 8, 9, 8, 9], rng);
    const needTo10 = 10 - a;
    const b = randInt(needTo10 + 1, Math.min(8, needTo10 + 5), rng);
    const leftover = b - needTo10;
    const answer = a + b;
    return {
      kind: 'bridge_ten',
      a,
      b,
      needTo10,
      leftover,
      answer,
      choices: makeChoices(answer, 11, 18, 4, rng),
      promptHe: `קסם ההשלמה ל-10! העבר ${needTo10} כוכבים כדי למלא 10 שלמה!`,
      hintHe: `לוקחים ${needTo10} מ-${b} כדי להשלים את ${a} ל-10! נשארים ${leftover}, ו-\u206610 + ${leftover} = ${answer}\u2069!`,
    };
  }

  // Stage 4: Bridge DOWN through 10 Subtraction! (e.g., 13 - 5 -> drop 3 to 10, drop 2 more -> 8!)
  const ones = randInt(1, 5, rng);
  const a = 10 + ones; // 11..15
  const dropAfter10 = randInt(1, Math.min(4, 9 - ones), rng);
  const b = ones + dropAfter10; // crosses down through 10!
  const answer = 10 - dropAfter10;
  return {
    kind: 'bridge_down_ten',
    a,
    b,
    ones,
    dropAfter10,
    answer,
    choices: makeChoices(answer, 3, 10, 4, rng),
    promptHe: `נחיתה דרך 10! נצניח קודם ${ones} כדי לרדת ל-10, ואז עוד ${dropAfter10}!`,
    hintHe: `מורידים מ-${a} קודם ${ones} ומגיעים בדיוק ל-10! נשאר להוריד עוד ${dropAfter10}: \u206610 − ${dropAfter10} = ${answer}\u2069!`,
  };
}

/** ZONE 5: Rotated 2D Shapes, Comparisons, Patterns & Polygons + Skip-Counting (+2/+5/+10) */
export const SHAPES_CATALOG = [
  { id: 'circle', nameHe: 'עיגול', sides: 0, hintHe: 'לעיגול אין בכלל פינות — הוא עגול וחלק לגמרי!' },
  { id: 'triangle', nameHe: 'משולש', sides: 3, hintHe: 'ספור את הצלעות והפינות: למשולש יש תמיד 3 צלעות ו-3 פינות — גם כשהוא הפוך!' },
  { id: 'square', nameHe: 'ריבוע', sides: 4, hintHe: 'לריבוע יש 4 צלעות שוות בדיוק ו-4 פינות ישרות — גם כשהוא מסובב על הפינה!' },
  { id: 'rectangle', nameHe: 'מלבן', sides: 4, hintHe: 'למלבן יש 4 פינות ישרות — 2 צלעות ארוכות ו-2 צלעות קצרות!' },
];

export const EXTENDED_SHAPES = [
  ...SHAPES_CATALOG.filter((s) => s.sides > 0),
  { id: 'pentagon', nameHe: 'מחומש', sides: 5, hintHe: 'ספור את הפינות מסביב: למחומש יש בדיוק 5 צלעות ו-5 פינות (כמו בית)!' },
  { id: 'hexagon', nameHe: 'משושה', sides: 6, hintHe: 'למשושה יש 6 צלעות ו-6 פינות — בדיוק כמו תא בכוורת דבש!' },
];

export function genShapesPatternsProblem(stage, rng = Math.random) {
  if (stage === 1) {
    const target = pick(SHAPES_CATALOG, rng);
    const rotation = target.id === 'circle' ? 0 : pick([0, 28, 45, 72, 120, 155, 180], rng);
    const color = pick(['#0284c7', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'], rng);
    return {
      kind: 'rotated_shape',
      shapeId: target.id,
      nameHe: target.nameHe,
      rotation,
      color,
      options: SHAPES_CATALOG,
      promptHe: 'איזו צורה הופיעה על מכ"ם המטוס? (זהירות — היא יכולה להסתובב!)',
      hintHe: target.hintHe,
    };
  }

  if (stage === 2) {
    const leftVal = randInt(2, 10, rng);
    const makeEqual = rng() < 0.25;
    let rightVal = makeEqual ? leftVal : randInt(2, 10, rng);
    if (!makeEqual && rightVal === leftVal) rightVal = leftVal === 10 ? 7 : leftVal + 1;

    const correctRelation = leftVal > rightVal ? 'left' : rightVal > leftVal ? 'right' : 'equal';
    return {
      kind: 'visual_compare',
      leftVal,
      rightVal,
      correctRelation,
      promptHe: 'איזה מטוס סוחב יותר ארגזי שלג — או ששניהם שווים?',
      hintHe:
        correctRelation === 'equal'
          ? `במטוס הכחול יש ${leftVal} ובמטוס הכתום יש גם ${rightVal} — הם שווים בדיוק!`
          : `במטוס הכחול (שמאל) יש ${leftVal}, ובמטוס הכתום (ימין) יש ${rightVal}. למי יש יותר?`,
    };
  }

  if (stage === 3) {
    const useNumberSeq = rng() < 0.4;
    if (useNumberSeq) {
      const step = pick([1, 2], rng);
      const start = step === 1 ? randInt(1, 7, rng) : pick([2, 4, 1, 3], rng);
      const seq = [start, start + step, start + 2 * step, start + 3 * step];
      const answer = start + 4 * step;
      return {
        kind: 'pattern_num',
        seq,
        step,
        answer,
        choices: makeChoices(answer, Math.max(1, answer - 3), answer + 4, 4, rng),
        promptHe: 'איזה מספר מגיע הבא על מסלול ההמראה?',
        hintHe: `בכל צעד המספר קופץ ב-${step}+! אז אחרי ${seq[3]} מגיע ${answer}!`,
      };
    }

    const iconPool = shuffle(['✈️', '❄️', '🌲', '⭐', '☁️', '🏔️'], rng);
    const [A, B, C] = iconPool;
    const patternType = pick(['AB', 'AAB', 'ABC'], rng);
    let seq, answer;
    if (patternType === 'AB') {
      seq = [A, B, A, B, A];
      answer = B;
    } else if (patternType === 'AAB') {
      seq = [A, A, B, A, A];
      answer = B;
    } else {
      seq = [A, B, C, A, B];
      answer = C;
    }
    const choices = shuffle([A, B, C, iconPool[3]], rng);
    return {
      kind: 'pattern_icon',
      seq,
      answer,
      choices,
      promptHe: 'מה מגיע הבא ברצף של פסגות השלג?',
      hintHe: 'קרא את הרצף בקול כמו שיר (לדוגמה: מטוס, שלג, מטוס, שלג...) ותשמע מיד מה הבא!',
    };
  }

  // Stage 4: Polygon Corners Detective (3/4/5/6 sides!) OR Visual Skip-Counting Groups (+2 / +5 / +10)!
  const doSkipCount = rng() < 0.55;
  if (doSkipCount) {
    const groupSize = pick([2, 5, 10], rng);
    const groups = groupSize === 2 ? randInt(3, 6, rng) : groupSize === 5 ? randInt(2, 4, rng) : randInt(2, 4, rng);
    const answer = groupSize * groups;
    const minChoice = groupSize === 10 ? 10 : groupSize;
    const rawChoices =
      groupSize === 10
        ? shuffle([answer, ...shuffle([10, 20, 30, 40, 50].filter((n) => n !== answer), rng).slice(0, 3)], rng)
        : groupSize === 5
          ? shuffle([answer, ...shuffle([5, 10, 15, 20, 25].filter((n) => n !== answer), rng).slice(0, 3)], rng)
          : makeChoices(answer, minChoice, 16, 4, rng);
    return {
      kind: 'skip_count_cargo',
      groupSize,
      groups,
      answer,
      choices: rawChoices,
      promptHe: `ספירה בקפיצות של ${groupSize}! יש ${groups} ארגזים ובכל ארגז ${groupSize} כוכבים — כמה ביחד?`,
      hintHe: `ספור בקפיצות של ${groupSize}: ${Array.from({ length: groups }, (_, i) => (i + 1) * groupSize).join(', ')} — ביחד ${answer}!`,
    };
  }

  const target = pick(EXTENDED_SHAPES, rng);
  const rotation = pick([0, 22, 36, 60, 110, 145], rng);
  const color = pick(['#0284c7', '#10b981', '#8b5cf6', '#f59e0b', '#e11d48'], rng);
  return {
    kind: 'shape_sides',
    shapeId: target.id,
    nameHe: target.nameHe,
    rotation,
    color,
    answer: target.sides,
    choices: [3, 4, 5, 6],
    promptHe: `בלש הצורות! כמה צלעות (פינות) יש ל${target.nameHe} שעל המכ"ם?`,
    hintHe: target.hintHe,
  };
}

/** ZONE 6: Sky Captain Adventure — Greg Tang Game Mechanics for Age 5.5 -> Grade 1! */
const MINI_STORIES = [
  { id: 's1', op: '+', a: 4, b: 3, textHe: 'על המסלול חנו 4 מטוסים, ונחתו עוד 3 מטוסים מהעננים. כמה מטוסים יש עכשיו?' },
  { id: 's2', op: '+', a: 5, b: 4, textHe: 'ליאו אסף 5 כוכבי שלג בפסגה הראשונה ועוד 4 כוכבים בפסגה השנייה. כמה כוכבים יש לו?' },
  { id: 's3', op: '+', a: 6, b: 3, textHe: 'במטוס האדום טסו 6 פינגווינים, ועלו עוד 3 דובי שלג. כמה חברים במטוס?' },
  { id: 's4', op: '+', a: 7, b: 3, textHe: 'על הגשר חיכו 7 ארגזי שלג, והמסוק הביא עוד 3 ארגזים. כמה ארגזים יש ביחד?' },
  { id: 's5', op: '+', a: 5, b: 5, textHe: 'בכנף אחת יש 5 פנסים זוהרים ובכנף השנייה עוד 5 פנסים. כמה פנסים ביחד?' },
  { id: 's6', op: '+', a: 8, b: 4, textHe: 'בשמיים טסו 8 עננים לבנים והצטרפו אליהם עוד 4 עננים. כמה עננים יש עכשיו?' },
  { id: 's7', op: '+', a: 9, b: 3, textHe: 'בהאנגר היו 9 כובעי טייס, ואבא הביא עוד 3 כובעים. כמה כובעים יש עכשיו?' },
  { id: 's8', op: '−', a: 8, b: 3, textHe: 'על הקרחון עמדו 8 פינגווינים, ו-3 מהם קפצו לשחות במים. כמה נשארו על הקרחון?' },
  { id: 's9', op: '−', a: 9, b: 4, textHe: 'במטוס היו 9 ארגזי שלג, ו-4 ארגזים צנחו במצנח להר. כמה ארגזים נשארו במטוס?' },
  { id: 's10', op: '−', a: 10, b: 3, textHe: 'על מסלול ההמראה חנו 10 מטוסים, ו-3 המריאו לשמיים. כמה מטוסים נשארו על המסלול?' },
  { id: 's11', op: '−', a: 7, b: 2, textHe: 'לדובי הטייס היו 7 כוכבים, והוא נתן 2 כוכבים לחבר שלו. כמה כוכבים נשארו לו?' },
  { id: 's12', op: '−', a: 10, b: 6, textHe: 'במגדל היו 10 פתיתי שלג קסומים, ו-6 מהם עפו ברוח. כמה פתיתים נשארו?' },
  { id: 's13', op: '+', a: 6, b: 5, textHe: 'ליאו ראה 6 נשרים בשמיים ועוד 5 נשרים על הפסגה. כמה נשרים ראה בסך הכול?' },
  { id: 's14', op: '−', a: 9, b: 5, textHe: 'במסוק היו 9 משקפות טייס, ו-5 נמסרו לטייסים אחרים. כמה משקפות נשארו?' },
];

export function genSkyAdventureProblem(stage, rng = Math.random) {
  if (stage === 1) {
    // Flight Snake (±1 / ±2 runway cloud hops, 3 steps, strictly within 1..15!)
    let cur = randInt(3, 8, rng);
    const start = cur;
    const steps = [];
    for (let i = 0; i < 3; i++) {
      const candidates = [];
      for (const d of [-2, -1, 1, 2]) {
        if (cur + d >= 1 && cur + d <= 14) candidates.push(d);
      }
      const delta = pick(candidates, rng);
      cur += delta;
      steps.push({ delta, opText: delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`, result: cur });
    }
    const answer = cur;
    return {
      kind: 'flight_snake',
      start,
      steps,
      answer,
      choices: makeChoices(answer, 1, 15, 4, rng),
      promptHe: 'נחש הטיסה! עקוב אחרי העננים שלב-שלב — לאיזה מספר המטוס יגיע בסוף?',
      hintHe: `נתחיל ב-${start}: ${steps.map((s) => `${s.opText} ← ${s.result}`).join(' , ')}!`,
    };
  }

  if (stage === 2) {
    // Mini-Kakooma! 3 clouds (or 4 clouds): find the BIG cloud that equals two smaller clouds added together!
    const a = randInt(1, 6, rng);
    const b = randInt(1, Math.min(6, 12 - a), rng);
    const sum = a + b;
    // Pick a 4th decoy cloud that does NOT form another valid sum triple!
    let decoy = null;
    for (const cand of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], rng)) {
      if (cand === a || cand === b || cand === sum) continue;
      // Ensure cand doesn't create a second valid sum with {a, b, sum}
      const vals = [a, b, sum, cand];
      let tripleCount = 0;
      for (let i = 0; i < 4; i++) {
        for (let j = i + 1; j < 4; j++) {
          for (let k = 0; k < 4; k++) {
            if (k !== i && k !== j && vals[i] + vals[j] === vals[k]) tripleCount++;
          }
        }
      }
      if (tripleCount === 1) {
        decoy = cand;
        break;
      }
    }
    const clouds = shuffle(decoy !== null ? [a, b, sum, decoy] : [a, b, sum], rng);
    return {
      kind: 'mini_kakooma',
      a,
      b,
      answer: sum,
      clouds,
      promptHe: 'ציד השלישיות! לחץ על הענן שהוא הסכום של שני עננים אחרים!',
      hintHe: `חפש שני מספרים שמתחברים למספר שלישי: \u2066${a} + ${b} = ${sum}\u2069! אז הענן המנצח הוא ${sum}!`,
    };
  }

  if (stage === 3) {
    // Visual Mini Word Stories for age 5.5 -> Grade 1!
    const st = pick(MINI_STORIES, rng);
    const answer = st.op === '+' ? st.a + st.b : st.a - st.b;
    return {
      kind: 'mini_story',
      storyId: st.id,
      op: st.op,
      a: st.a,
      b: st.b,
      answer,
      textHe: st.textHe,
      choices: makeChoices(answer, 1, Math.max(10, answer + 3), 4, rng),
      promptHe: 'סיפור טיסה קטן! קרא (או בקש מאבא/אמא להקריא) ומצא את התשובה!',
      hintHe:
        st.op === '+'
          ? `מחברים את שתי הקבוצות: \u2066${st.a} + ${st.b} = ${answer}\u2069!`
          : `מתחילים מ-${st.a} ומורידים ${st.b}: \u2066${st.a} − ${st.b} = ${answer}\u2069!`,
    };
  }

  // Stage 4: Endless Captain Turbo Mix! Rotates between Flight Snake, Mini-Kakooma, Mini-Stories & Make-10!
  const subStage = pick([1, 2, 3], rng);
  return { ...genSkyAdventureProblem(subStage, rng), isTurboMix: true };
}
