import test from 'node:test';
import assert from 'node:assert/strict';
import {
  makeSeededRng,
  genPrintableSnake,
  genPrintableTripleMega,
  genPrintablePictarithm,
  genPrintableDiamonds,
  genPrintableGeometry,
  genPrintableWordProblems,
  genPrintableTargetCards,
  generateFullPack,
} from '../app/src/printables/printableGenerators.js';

function evalOp(val, opText) {
  const op = opText[0];
  const n = Number(opText.slice(1));
  if (op === '+') return val + n;
  if (op === '−') return val - n;
  if (op === '×') return val * n;
  if (op === '÷') return val / n;
  throw new Error(`Unknown op: ${opText}`);
}

function countTriples(arr, op) {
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
}

test('genPrintableSnake produces 10 clean positive integer steps ending at finalTarget', () => {
  const rng = makeSeededRng(42);
  for (let i = 0; i < 40; i++) {
    const sn = genPrintableSnake(rng);
    assert.equal(sn.steps.length, 10);
    let cur = sn.start;
    for (const st of sn.steps) {
      cur = evalOp(cur, st.opText);
      assert.ok(Number.isInteger(cur), `Non-integer step in snake: ${cur}`);
      assert.ok(cur > 0, `Non-positive step in snake: ${cur}`);
      assert.equal(cur, st.result);
    }
    assert.equal(cur, sn.finalTarget);
  }
});

test('genPrintableTripleMega (+ and ×) has strictly unique triples in all 4 cards AND final puzzle', () => {
  const rng = makeSeededRng(777);
  for (const op of ['+', '×']) {
    for (let i = 0; i < 30; i++) {
      const mega = genPrintableTripleMega(op, rng);
      assert.equal(mega.cards.length, 4);
      for (const card of mega.cards) {
        assert.equal(card.numbers.length, 6);
        assert.equal(countTriples(card.numbers, op), 1, `Card must have unique ${op} triple: ${card.numbers}`);
        assert.equal(op === '×' ? card.a * card.b : card.a + card.b, card.target);
      }
      assert.equal(mega.finalNumbers.length, 4);
      assert.equal(countTriples(mega.finalNumbers, '+'), 1, `Final puzzle must have unique + triple: ${mega.finalNumbers}`);
      assert.ok(mega.finalNumbers.includes(mega.finalAnswer));
    }
  }
});

test('genPrintablePictarithm tree sums and algebraic equation are exact and uniquely deducible', () => {
  const rng = makeSeededRng(101);
  for (let i = 0; i < 30; i++) {
    const t = genPrintablePictarithm(rng);
    assert.equal(t.leaves.length, 8);
    for (let j = 0; j < 4; j++) {
      assert.equal(t.mid[j], t.leaves[2 * j] + t.leaves[2 * j + 1]);
    }
    assert.equal(t.upper[0], t.mid[0] + t.mid[1]);
    assert.equal(t.upper[1], t.mid[2] + t.mid[3]);
    assert.equal(t.root, t.upper[0] + t.upper[1]);

    // Verify deduction chain from revealed nodes: l[0],l[1],l[3],l[4],l[6],l[7], u[0], m[2]
    const dedM0 = t.leaves[0] + t.leaves[1];
    const dedM1 = t.upper[0] - dedM0;
    const dedL2 = dedM1 - t.leaves[3];
    const dedL5 = t.mid[2] - t.leaves[4];
    const dedM3 = t.leaves[6] + t.leaves[7];
    const dedU1 = t.mid[2] + dedM3;
    const dedRoot = t.upper[0] + dedU1;
    assert.equal(dedM0, t.mid[0]);
    assert.equal(dedM1, t.mid[1]);
    assert.equal(dedL2, t.leaves[2]);
    assert.equal(dedL5, t.leaves[5]);
    assert.equal(dedM3, t.mid[3]);
    assert.equal(dedU1, t.upper[1]);
    assert.equal(dedRoot, t.root);
    assert.equal(t.finalResult, t.shapes.square - t.shapes.pentagon + t.shapes.hexagon);
  }
});

test('genPrintableDiamonds maintains left > right, sum, diff across 4 difficulty quadrants', () => {
  const rng = makeSeededRng(55);
  for (let i = 0; i < 20; i++) {
    const ds = genPrintableDiamonds(rng);
    assert.equal(ds.length, 4);
    for (const d of ds) {
      assert.ok(d.left > d.right);
      assert.equal(d.left + d.right, d.sum);
      assert.equal(d.left - d.right, d.diff);
      assert.equal(d.given.length, 2);
    }
  }
});

test('genPrintableGeometry, WordProblems, TargetCards, and generateFullPack are deterministic per seed', () => {
  const p1 = generateFullPack(101);
  const p2 = generateFullPack(101);
  assert.deepEqual(p1, p2);

  assert.equal(p1.geometry.angles.length, 6);
  assert.equal(p1.geometry.triangles.length, 4);
  assert.equal(p1.wordProblems.length, 4);
  assert.equal(p1.targetCards.length, 6);
  for (const c of p1.targetCards) {
    assert.equal(c.nums.length, 4);
    assert.ok(c.target > 0);
    assert.ok(c.sampleEq && c.sampleEq.includes(`= ${c.target}`));
  }
});
