import test from 'node:test';
import assert from 'node:assert/strict';
import {
  genSubitizeProblem,
  genTenFrameProblem,
  genNumberBondProblem,
  genBalanceAddSubProblem,
  genShapesPatternsProblem,
} from '../app/src/engine/leoMathGenerators.js';
import {
  makeSeededRng,
  genLeoMiniSnake,
  genLeoMiniTriple,
  generateLeoFullPack,
} from '../app/src/printables/leoPrintableGenerators.js';

function countTriples(arr) {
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

test('genSubitizeProblem stages 1-3 stay within preschool/K-1 ranges and include exact answer', () => {
  const rng = makeSeededRng(11);
  for (let i = 0; i < 40; i++) {
    const p1 = genSubitizeProblem(1, rng);
    assert.ok(p1.count >= 1 && p1.count <= 5);
    assert.ok(p1.choices.includes(p1.count));

    const p2 = genSubitizeProblem(2, rng);
    assert.ok(p2.count >= 1 && p2.count <= 10);
    assert.ok(p2.choices.includes(p2.count));

    const p3 = genSubitizeProblem(3, rng);
    assert.ok(p3.count >= 1 && p3.count <= 10);
    assert.equal(p3.optionCards.length, 4);
    assert.ok(p3.optionCards.some((c) => c.value === p3.count));
    for (const card of p3.optionCards) {
      if (card.rep === 'dice') assert.ok(card.value <= 6, 'Dice card must be <= 6');
    }
  }
});

test('genTenFrameProblem stages 1-3 are exact (build 1..10, complements to 10, vertical teens 11..19)', () => {
  const rng = makeSeededRng(22);
  for (let i = 0; i < 40; i++) {
    const p1 = genTenFrameProblem(1, rng);
    assert.ok(p1.target >= 3 && p1.target <= 10);

    const p2 = genTenFrameProblem(2, rng);
    assert.equal(p2.filled + p2.missing, 10);
    assert.ok(p2.choices.includes(p2.missing));

    const p3 = genTenFrameProblem(3, rng);
    assert.equal(10 + p3.ones, p3.target);
    assert.ok(p3.target >= 11 && p3.target <= 19);
    assert.ok(p3.choices.includes(p3.target));
  }
});

test('genNumberBondProblem stages 1-3 maintain left + right === whole', () => {
  const rng = makeSeededRng(33);
  for (let i = 0; i < 40; i++) {
    for (const s of [1, 2, 3]) {
      const p = genNumberBondProblem(s, rng);
      assert.equal(p.left + p.right, p.whole);
      assert.ok(p.left >= 1 && p.right >= 1);
      assert.ok(p.choices.includes(p.right));
    }
  }
});

test('genBalanceAddSubProblem stages 1-3 are mathematically exact (<=10, balance =, Make-10 bridge <20)', () => {
  const rng = makeSeededRng(44);
  for (let i = 0; i < 50; i++) {
    const p1 = genBalanceAddSubProblem(1, rng);
    assert.equal(p1.op === '+' ? p1.a + p1.b : p1.a - p1.b, p1.answer);
    assert.ok(p1.answer >= 1 && p1.answer <= 10);
    assert.ok(p1.choices.includes(p1.answer));

    const p2 = genBalanceAddSubProblem(2, rng);
    assert.equal(p2.a + p2.b, p2.c + p2.missing);
    assert.ok(p2.missing >= 1 && p2.missing <= 9);
    assert.ok(p2.choices.includes(p2.missing));

    const p3 = genBalanceAddSubProblem(3, rng);
    assert.equal(p3.a + p3.needTo10, 10);
    assert.equal(p3.needTo10 + p3.leftover, p3.b);
    assert.equal(10 + p3.leftover, p3.answer);
    assert.equal(p3.a + p3.b, p3.answer);
    assert.ok(p3.choices.includes(p3.answer));
  }
});

test('genShapesPatternsProblem stages 1-3 produce valid rotated shapes, comparisons, and patterns', () => {
  const rng = makeSeededRng(55);
  for (let i = 0; i < 40; i++) {
    const p1 = genShapesPatternsProblem(1, rng);
    assert.ok(['circle', 'triangle', 'square', 'rectangle'].includes(p1.shapeId));

    const p2 = genShapesPatternsProblem(2, rng);
    const exp = p2.leftVal > p2.rightVal ? 'left' : p2.rightVal > p2.leftVal ? 'right' : 'equal';
    assert.equal(p2.correctRelation, exp);

    const p3 = genShapesPatternsProblem(3, rng);
    assert.ok(p3.choices.includes(p3.answer));
  }
});

test('Leo printable Mini Snake stays strictly within 1..10 and ends on finalTarget', () => {
  const rng = makeSeededRng(66);
  for (let i = 0; i < 40; i++) {
    const sn = genLeoMiniSnake(rng);
    assert.equal(sn.steps.length, 6);
    let cur = sn.start;
    for (const st of sn.steps) {
      const sign = st.opText[0];
      const val = Number(st.opText.slice(1));
      cur = sign === '+' ? cur + val : cur - val;
      assert.ok(cur >= 1 && cur <= 10, `Mini snake stepped out of 1..10: ${cur}`);
      assert.equal(cur, st.result);
    }
    assert.equal(cur, sn.finalTarget);
  }
});

test('Leo printable Mini Triples have strictly 1 unique sum triple within 1..10', () => {
  const rng = makeSeededRng(77);
  for (let i = 0; i < 40; i++) {
    const card = genLeoMiniTriple(rng);
    assert.equal(card.numbers.length, 4);
    assert.equal(countTriples(card.numbers), 1, `Expected 1 sum triple in ${card.numbers}`);
    assert.equal(card.a + card.b, card.target);
    assert.ok(card.target <= 10);
  }
});

test('generateLeoFullPack is deterministic and produces complete 7-sheet preschool pack', () => {
  const p1 = generateLeoFullPack(201);
  const p2 = generateLeoFullPack(201);
  assert.deepEqual(p1, p2);
  assert.equal(p1.frames.countValues.length, 6);
  assert.equal(p1.frames.make10Values.length, 6);
  assert.equal(p1.bonds.length, 6);
  assert.equal(p1.snakes.length, 2);
  assert.equal(p1.miniTriples.length, 4);
  assert.equal(p1.teensAndOps.teens.length, 4);
  assert.equal(p1.teensAndOps.equations.length, 4);
  assert.equal(p1.deckCards.length, 12);
  assert.equal(p1.tabletop.tttBoard1.length, 9);
});
