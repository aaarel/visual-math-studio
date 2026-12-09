// Pure Preschool / Entering-1st-Grade Math Generators for Leo (age 5.5)
// Greg Tang Visual Foundations: Subitizing (5/10 frames, dice, fingers), Ten-Frame Builder,
// Complements of 10, Vertical Teen Ten-Frames (11-19), Shift-1 Number Bonds,
// Balance Scale Equivalence (=), Make-10 Bridge (<20), Rotated 2D Shapes & Patterns.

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
  const offsets = shuffle([-2, -1, 1, 2, 3, -3, 4, -4], rng);
  for (const off of offsets) {
    if (set.size >= count) break;
    const cand = correct + off;
    if (cand >= minVal && cand <= maxVal) set.add(cand);
  }
  let guard = 0;
  while (set.size < count && guard < 40) {
    guard++;
    set.add(randInt(minVal, maxVal, rng));
  }
  return shuffle([...set], rng);
}

/** ZONE 1: Quick-Image Subitizing & 4-Representation Match */
export function genSubitizeProblem(stage, rng = Math.random) {
  if (stage === 1) {
    // 5-frame flash (1..5)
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
    // 10-frame flash (1..10, weighted toward 5..10 so Leo practices 5+more!)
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

  // Stage 3: NumTanga-style 4-Representation Match (Ten-Frame <-> Dice <-> Fingers <-> Numeral)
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

/** ZONE 2: Ten-Frame Builder, Complements to 10 & Vertical Teen Frames (11–19) */
export function genTenFrameProblem(stage, rng = Math.random) {
  if (stage === 1) {
    // Build exact target 3..10 (encourages using "+5 שורה מלאה!" button!)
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
    // Complements of 10 ("How many more to fill 10?")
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

  // Stage 3: Teen Numbers 11..19 (Vertical Ten-Frame tower = 1 full Ten + loose Ones!)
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

/** ZONE 3: Interactive Shift-1 Number Bonds (5, 10, and 5..10) */
export function genNumberBondProblem(stage, rng = Math.random) {
  if (stage === 1) {
    // Discover bonds of 5 via Shift-1 or fill missing partner
    const whole = 5;
    const left = randInt(1, 4, rng);
    const right = whole - left;
    return {
      kind: 'shift_bond',
      whole,
      left,
      right,
      startLeft: left === 4 ? 1 : 4,
      choices: [0, 1, 2, 3, 4, 5].filter((n) => n >= 1 && n <= 4),
      promptHe: `יש לנו 5 ארגזים! אם בצד אחד יש ${left}, כמה יהיו בצד השני?`,
      hintHe: `לחץ על חיצי ההזזה כדי להעביר ארגז אחד בכל פעם עד שיהיו ${left} בצד הכחול — ותראה מיד כמה בצד הכתום!`,
    };
  }

  if (stage === 2) {
    // Bonds of 10 with Shift-1 cargo slider!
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

  // Stage 3: Complete the Number Bond (sums 6..10)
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

/** ZONE 4: Visual Add/Sub within 10, Balance Scale (=), and Grade-1 Make-10 Bridge (<20) */
export function genBalanceAddSubProblem(stage, rng = Math.random) {
  if (stage === 1) {
    // Visual Add or Sub within 10 on animated Ten-Frame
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
    // Balance Scale Equivalence: a + b = c + ? (total 5..10)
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

  // Stage 3: Grade 1 Bridge — Make 10 within 20! (8 + 5 -> 10 + 3 = 13)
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

/** ZONE 5: Preschool Geometry (Rotated 2D Shapes), Visual Comparisons & Patterns */
export const SHAPES_CATALOG = [
  { id: 'circle', nameHe: 'עיגול', hintHe: 'לעיגול אין בכלל פינות — הוא עגול וחלק לגמרי!' },
  { id: 'triangle', nameHe: 'משולש', hintHe: 'ספור את הצלעות והפינות: למשולש יש תמיד 3 צלעות ו-3 פינות — גם כשהוא הפוך!' },
  { id: 'square', nameHe: 'ריבוע', hintHe: 'לריבוע יש 4 צלעות שוות בדיוק ו-4 פינות ישרות — גם כשהוא מסובב על הפינה!' },
  { id: 'rectangle', nameHe: 'מלבן', hintHe: 'למלבן יש 4 פינות ישרות — 2 צלעות ארוכות ו-2 צלעות קצרות!' },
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
    // Visual Comparison of two snow-cargo Ten-Frames!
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

  // Stage 3: Visual Patterns (AB, AAB, ABC icons OR +1/+2 runway numbers up to 12)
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
