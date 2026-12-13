import test from 'node:test';
import assert from 'node:assert/strict';
import {
  genSubitizeProblem,
  genTenFrameProblem,
  genNumberBondProblem,
  genBalanceAddSubProblem,
  genShapesPatternsProblem,
  genSkyAdventureProblem,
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

test('genSubitizeProblem stages 1-4 stay within preschool/K-1 ranges and include exact answer', () => {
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

    const p4 = genSubitizeProblem(4, rng);
    assert.equal(p4.kind, 'double_ten_glance');
    assert.equal(10 + p4.extra, p4.count);
    assert.ok(p4.count >= 11 && p4.count <= 18);
    assert.ok(p4.choices.includes(p4.count));
  }
});

test('genTenFrameProblem stages 1-4 are exact (build 1..10, complements to 10, vertical teens 11..19, build 11..20)', () => {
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

    const p4 = genTenFrameProblem(4, rng);
    assert.equal(p4.kind, 'build_teen');
    assert.equal(10 + p4.ones, p4.target);
    assert.ok(p4.target >= 11 && p4.target <= 20);
  }
});

test('genNumberBondProblem stages 1-4 maintain left + right === whole (including Doubles)', () => {
  const rng = makeSeededRng(33);
  for (let i = 0; i < 40; i++) {
    for (const s of [1, 2, 3]) {
      const p = genNumberBondProblem(s, rng);
      assert.equal(p.left + p.right, p.whole);
      assert.ok(p.left >= 1 && p.right >= 1);
      assert.ok(p.choices.includes(p.right));
    }
    const p4 = genNumberBondProblem(4, rng);
    assert.equal(p4.kind, 'doubles_bond');
    assert.equal(p4.left + p4.right, p4.whole);
    assert.ok(p4.choices.includes(p4.whole));
  }
});

test('genBalanceAddSubProblem stages 1-4 are mathematically exact (<=10, balance =, Make-10 UP & DOWN)', () => {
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

    const p4 = genBalanceAddSubProblem(4, rng);
    assert.equal(p4.kind, 'bridge_down_ten');
    assert.equal(p4.a - p4.ones, 10);
    assert.equal(p4.ones + p4.dropAfter10, p4.b);
    assert.equal(p4.a - p4.b, p4.answer);
    assert.equal(10 - p4.dropAfter10, p4.answer);
    assert.ok(p4.choices.includes(p4.answer));
  }
});

test('genShapesPatternsProblem stages 1-4 produce valid rotated shapes, comparisons, patterns, corners & skip-count', () => {
  const rng = makeSeededRng(55);
  for (let i = 0; i < 50; i++) {
    const p1 = genShapesPatternsProblem(1, rng);
    assert.ok(['circle', 'triangle', 'square', 'rectangle'].includes(p1.shapeId));

    const p2 = genShapesPatternsProblem(2, rng);
    const exp = p2.leftVal > p2.rightVal ? 'left' : p2.rightVal > p2.leftVal ? 'right' : 'equal';
    assert.equal(p2.correctRelation, exp);

    const p3 = genShapesPatternsProblem(3, rng);
    assert.ok(p3.choices.includes(p3.answer));

    const p4 = genShapesPatternsProblem(4, rng);
    assert.ok(p4.choices.includes(p4.answer));
    if (p4.kind === 'skip_count_cargo') {
      assert.equal(p4.groupSize * p4.groups, p4.answer);
    } else {
      assert.ok([3, 4, 5, 6].includes(p4.answer));
    }
  }
});

test('genSkyAdventureProblem stages 1-4 (Flight Snake, Mini-Kakooma, Mini-Stories, Turbo Mix) are exact', () => {
  const rng = makeSeededRng(88);
  for (let i = 0; i < 50; i++) {
    const p1 = genSkyAdventureProblem(1, rng);
    assert.equal(p1.kind, 'flight_snake');
    let cur = p1.start;
    for (const st of p1.steps) {
      cur += st.delta;
      assert.equal(cur, st.result);
      assert.ok(cur >= 1 && cur <= 14);
    }
    assert.equal(cur, p1.answer);
    assert.ok(p1.choices.includes(p1.answer));

    const p2 = genSkyAdventureProblem(2, rng);
    assert.equal(p2.kind, 'mini_kakooma');
    assert.equal(p2.a + p2.b, p2.answer);
    assert.ok(p2.clouds.includes(p2.answer));
    assert.equal(countTriples(p2.clouds), 1, `Expected 1 unique triple in ${p2.clouds}`);

    const p3 = genSkyAdventureProblem(3, rng);
    assert.equal(p3.kind, 'mini_story');
    assert.equal(p3.op === '+' ? p3.a + p3.b : p3.a - p3.b, p3.answer);
    assert.ok(p3.choices.includes(p3.answer));

    const p4 = genSkyAdventureProblem(4, rng);
    assert.equal(p4.isTurboMix, true);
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
