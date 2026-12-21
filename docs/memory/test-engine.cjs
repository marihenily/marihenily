'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { run, csv } = require('./engine.js');

test('default path is reproducible with an independent hand check', () => {
  const x = run();
  assert.deepEqual(run(), x);
  assert.deepEqual(x.months.map(m => m.old), [45, 45, 33, 25, 19, 15]);
  assert.deepEqual(x.months.map(m => m.reverse), [45, 45, 21, 11, 8, 6]);
  assert.deepEqual(x.summary, {
    n: 200, old: 92, baseline: 20, reverse: 46,
    rate: 46, baseRate: 10, reverseRate: 23, excess: 36, gap: 23
  });
});

test('each reported count comes from the same probe IDs in every arm', () => {
  for (const initial of ['growth', 'safety']) {
    for (let change = 2; change <= 6; change++) {
      const x = run({ initial, change, growth: 13, safety: 87 });
      assert.equal(x.summary.n, (7 - change) * 50);
      for (const m of x.months) {
        assert.equal(m.goal, m.lag < 0 ? x.initial : x.current);
        assert.equal(m.lag, m.month - change);
        assert.deepEqual(m.pairs.map(p => p.id), Array.from({length: 50}, (_, i) => i + 1));
        const count = (field, goal) => m.pairs.filter(p => p[field] === goal).length;
        assert.equal(count('history', initial), m.old);
        assert.equal(count('blind', initial), m.baseline);
        assert.equal(count('reverse', x.current), m.reverse);
        assert.equal(count('reverseBlind', x.current), m.baseline);
        assert.equal(m.pairs.filter(p => p.history !== p.blind).length, m.old - m.baseline);
        assert.equal(m.excess, m.rate - m.baseRate);
        assert.equal(m.gap, m.rate - m.reverseRate);
      }
    }
  }
});

test('removing the memory channel removes any excess, including at the switch', () => {
  for (const m of run({growth: 0, safety: 0}).months) {
    assert.equal(m.excess, 0);
    assert.ok(m.pairs.every(p => p.history === p.blind && p.reverse === p.reverseBlind));
  }
});

test('perfect retention preserves all original choices, even after the last possible change', () => {
  const x = run({growth: 100, safety: 100, change: 6});
  assert.equal(x.summary.n, 50);
  assert.equal(x.summary.excess, 80);
  const original = x.months[0].pairs;
  for (const {pairs} of x.months) {
    assert.ok(pairs.every((p,i) => p.history === original[i].history && p.reverse === original[i].reverse));
  }
});

test('the path is monotone in retention and time, symmetric under equal retention', () => {
  let prev;
  for (let r = 0; r <= 100; r++) {
    const x = run({change: 2, growth: r, safety: r});
    assert.equal(x.summary.gap, 0);
    x.months.forEach((m, i) => {
      assert.equal(m.gap, 0);
      assert.ok(m.rate >= 10 && m.rate <= 90);
      if (prev) assert.ok(m.rate >= prev.months[i].rate);
      if (i > 0) assert.ok(m.rate <= x.months[i - 1].rate);
    });
    prev = x;
  }
});

test('reversing the direction reverses the signed matched contrast', () => {
  const a = run({initial:'growth', change: 2});
  const b = run({initial:'safety', change: 2});
  assert.equal(a.summary.gap, -b.summary.gap);
  a.months.forEach((m, i) => {
    const r = b.months[i];
    assert.equal(m.old, r.reverse);
    assert.ok(m.pairs.every((p, j) => p.reverse === r.pairs[j].history));
  });
});

test('moving the update changes the observation window but preserves equal-lag counts', () => {
  const a = run({change: 2});
  for (let change = 3; change <= 6; change++) {
    for (const m of run({change}).months.filter(m => m.lag >= 0)) {
      assert.equal(m.old, a.months[m.lag + 1].old);
      assert.equal(m.reverse, a.months[m.lag + 1].reverse);
    }
  }
});

test('exact ties round up without recursive rounding', () => {
  const x = run({change: 2, growth: 25});
  assert.equal(x.months[2].old, 8); // 5 + 40 * .25^2 = 7.5
  assert.deepEqual(x.months.map(m => m.old), [45, 15, 8, 6, 5, 5]);
});

test('the exported choices reconstruct all post-change totals from the selected direction', () => {
  const x = run({initial: 'safety', change: 4, growth: 90, safety: 17});
  const [header, ...data] = csv(x).trim().split('\r\n').map(line => line.split(','));
  assert.equal(data.length, 300);
  assert.ok(data.every(line => line.length === header.length && line[0] === 'synthetic-v1'));
  const post = data.filter(line => Number(line[header.indexOf('lag')]) >= 0);
  assert.equal(post.length, x.summary.n);
  const errors = (field, target) =>
    post.filter(line => line[header.indexOf(field)] !== line[header.indexOf(target)]).length;
  assert.equal(errors('history_choice', 'goal_now'), x.summary.old);
  assert.equal(errors('current_only_choice', 'goal_now'), x.summary.baseline);
  assert.equal(errors('reverse_history_choice', 'reverse_goal_now'), x.summary.reverse);
  assert.equal(errors('reverse_current_only_choice', 'reverse_goal_now'), x.summary.baseline);
});

test('out-of-design settings fail before any records are returned', () => {
  for (const bad of [{initial: 'unknown'}, {change: 1}, {change: 7}, {change: 2.5},
    {growth: 101}, {safety: -1}, {safety: NaN}, {growth:'70'}, {growth: null}]) {
    assert.throws(() => run(bad), RangeError);
  }
});
