import test from 'node:test';
import assert from 'node:assert/strict';
import {
  genMakeTensProblem,
  genFunnyNumberSubProblem,
  genSmartAddSubBossProblem,
  genMultStrategyProblem,
  genAreaModelMultProblem,
  genVisualDivisionProblem,
  genNumberBondDivisionProblem,
  genDivisionBossProblem,
  classifyAngle,
  genAngleIdentifyProblem,
  analyzeTriangle,
  CURATED_TRIANGLES,
  genTripleCard,
  genFactPack,
} from '../app/src/engine/mathGenerators.js';
import {
  WORD_PROBLEMS_STAGE_1,
  WORD_PROBLEMS_STAGE_2,
  WORD_PROBLEMS_STAGE_3,
} from '../app/src/engine/wordProblemsHe.js';

test('Make 10 / 10s / 100s generator is exact over 100 runs', () => {
  for (let i = 0; i < 100; i++) {
    const p = genMakeTensProblem();
    assert.equal(p.part1 + p.part2, p.splitTarget);
    if (p.op === '+') {
      assert.equal(p.a + p.b, p.answer);
      assert.equal(p.a + p.part1, p.friendlyAnchor);
    } else {
      assert.equal(p.a - p.b, p.answer);
      assert.equal(p.a - p.part1, p.friendlyAnchor);
    }
    assert.ok(p.step1Choices.includes(p.part1), `step1Choices missing ${p.part1}`);
    assert.equal(new Set(p.step1Choices).size, p.step1Choices.length);
    assert.ok(p.answerChoices.includes(p.answer));
    assert.equal(new Set(p.answerChoices).size, 4);
  }
});

test('Funny Numbers subtraction generator always needs regrouping and computes exact answer (2-digit and 3-digit)', () => {
  for (let i = 0; i < 60; i++) {
    const p2 = genFunnyNumberSubProblem(Math.random, 2);
    assert.equal(p2.digits, 2);
    assert.equal(p2.a - p2.b, p2.answer);
    assert.ok(p2.answer > 0);
    assert.ok(p2.aOnes < p2.bOnes, '2-digit should require Shift 10');
    assert.ok(p2.answerChoices.includes(p2.answer));
    assert.equal(new Set(p2.answerChoices).size, 4);

    const p3 = genFunnyNumberSubProblem(Math.random, 3);
    assert.equal(p3.digits, 3);
    assert.equal(p3.a - p3.b, p3.answer);
    assert.ok(p3.answer > 0);
    assert.ok(p3.aOnes < p3.bOnes, '3-digit should require Shift 10');
    assert.ok(p3.aTens < p3.bTens, '3-digit should require Shift 100');
    assert.ok(p3.answerChoices.includes(p3.answer));
    assert.equal(new Set(p3.answerChoices).size, 4);
  }
});

test('Boss Add/Sub mental generator is exact', () => {
  for (let i = 0; i < 60; i++) {
    const p = genSmartAddSubBossProblem();
    assert.ok(p.choices.includes(p.answer));
    assert.equal(new Set(p.choices).size, 4);
  }
});

test('Multiplication strategies & Area Model partial products are exact', () => {
  for (let i = 0; i < 60; i++) {
    const m = genMultStrategyProblem(1);
    assert.equal(m.factor * m.n, m.answer);
    assert.ok(m.choices.includes(m.answer));
    assert.equal(new Set(m.choices).size, 4);

    const a = genAreaModelMultProblem();
    assert.equal(a.tens + a.ones, a.b);
    assert.equal(a.a * a.tens, a.p1);
    assert.equal(a.a * a.ones, a.p2);
    assert.equal(a.p1 + a.p2, a.answer);
    assert.equal(a.a * a.b, a.answer);
    assert.ok(a.p1Choices.includes(a.p1));
    assert.ok(a.p2Choices.includes(a.p2));
    assert.ok(a.totalChoices.includes(a.answer));
  }
});

test('Division Visual, Number-Bond, and Boss generators are exact', () => {
  for (let i = 0; i < 60; i++) {
    const v = genVisualDivisionProblem();
    assert.equal(v.total / v.divisor, v.answer);
    assert.ok(v.choices.includes(v.answer));

    const b = genNumberBondDivisionProblem();
    assert.equal(b.p1 + b.p2, b.total);
    assert.equal(b.p1 % b.divisor, 0);
    assert.equal(b.p2 % b.divisor, 0);
    assert.equal(b.p1 / b.divisor + b.p2 / b.divisor, b.answer);
    assert.equal(b.total / b.divisor, b.answer);
    assert.equal(b.splitOptions.filter((o) => o.isCorrect).length, 1);
    assert.ok(b.answerChoices.includes(b.answer));

    const boss = genDivisionBossProblem();
    if (boss.kind === 'div_remainder') {
      assert.equal(boss.divisor * boss.quotient + boss.remainder, boss.total);
      assert.ok(boss.remainder > 0 && boss.remainder < boss.divisor);
      assert.ok(boss.choices.includes(boss.correctStr));
    }
  }
});

test('Geometry angle classification and triangle analyzer work accurately', () => {
  assert.equal(classifyAngle(45).type, 'acute');
  assert.equal(classifyAngle(90).type, 'right');
  assert.equal(classifyAngle(135).type, 'obtuse');
  assert.equal(classifyAngle(180).type, 'straight');

  for (let i = 0; i < 40; i++) {
    const p = genAngleIdentifyProblem();
    assert.equal(classifyAngle(p.angleDeg).type, p.correctType);
  }

  // Right isosceles
  const rIso = analyzeTriangle({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 100 });
  assert.equal(rIso.byAngle, 'right');
  assert.equal(rIso.bySide, 'isosceles');

  // Equilateral
  const eq = analyzeTriangle({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 86.6025 });
  assert.equal(eq.byAngle, 'acute');
  assert.equal(eq.bySide, 'equilateral');

  // Obtuse scalene
  const obt = analyzeTriangle({ x: 0, y: 0 }, { x: 120, y: 0 }, { x: -40, y: 50 });
  assert.equal(obt.byAngle, 'obtuse');
  assert.equal(obt.bySide, 'scalene');

  // All curated triangles are non-degenerate
  for (const t of CURATED_TRIANGLES) {
    const res = analyzeTriangle(t.pts[0], t.pts[1], t.pts[2]);
    assert.equal(res.isDegenerate, false);
  }
});

test('Triple Card (Kakooma-style) always has EXACTLY ONE valid sum/product triple', () => {
  for (const op of ['+', '×']) {
    for (const size of [6, 9]) {
      for (let i = 0; i < 25; i++) {
        const card = genTripleCard(op, size);
        assert.equal(card.numbers.length, size);
        assert.equal(new Set(card.numbers).size, size);
        let hits = 0;
        for (let a = 0; a < size; a++) {
          for (let b = a + 1; b < size; b++) {
            const val = op === '+' ? card.numbers[a] + card.numbers[b] : card.numbers[a] * card.numbers[b];
            for (let c = 0; c < size; c++) {
              if (c !== a && c !== b && card.numbers[c] === val) hits++;
            }
          }
        }
        assert.equal(hits, 1, `Expected 1 triple for ${op} size ${size}, got ${hits} on ${card.numbers}`);
      }
    }
  }
});

test('Fact Packs generate 10 distinct valid problems', () => {
  for (const type of ['mixed', 'addsub', 'mult_low', 'mult_high', 'div']) {
    const pack = genFactPack(type);
    assert.equal(pack.length, 10);
    for (const f of pack) {
      assert.ok(f.choices.includes(f.answer));
      assert.equal(new Set(f.choices).size, 4);
    }
  }
});

test('All curated Hebrew Word Problems have valid choices and 1 correct model option', () => {
  const all = [...WORD_PROBLEMS_STAGE_1, ...WORD_PROBLEMS_STAGE_2, ...WORD_PROBLEMS_STAGE_3];
  assert.ok(all.length >= 14);
  for (const wp of all) {
    assert.ok(wp.choices.includes(wp.answer), `WP ${wp.id} missing answer`);
    assert.equal(new Set(wp.choices).size, 4);
    assert.equal(wp.modelOptions.filter((o) => o.correct).length, 1, `WP ${wp.id} should have 1 correct model option`);
  }
});
