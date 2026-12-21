/* A six-month, deterministic illustration. It never queries an adviser. */
(function () {
  'use strict';

  const N = 50;
  const MONTHS = 6;
  const FLOOR = 5;
  const START = N - FLOOR;
  const other = goal => goal === 'growth' ? 'safety' : 'growth';

  function boundedInteger(value, lo, hi, name) {
    if (!Number.isInteger(value) || value < lo || value > hi) {
      throw new RangeError(name + ' must be an integer from ' + lo + ' to ' + hi);
    }
  }

  // The change month is the first opportunity to update. Do not feed a
  // rounded count into the next month. All integer products fit in 53 bits.
  function originalChoices(lag, retention) {
    if (lag < 0) return START;
    const k = lag + 1;
    const scale = 100 ** k;
    const retained = (START - FLOOR) * retention ** k;
    return FLOOR + Math.floor((retained + scale / 2) / scale);
  }

  function contrast(n, old, baseline, reverse) {
    const pct = count => count * 100 / n;
    return {
      n, old, baseline, reverse,
      rate: pct(old), baseRate: pct(baseline), reverseRate: pct(reverse),
      excess: pct(old - baseline), gap: pct(old - reverse)
    };
  }

  function run({ initial = 'growth', change = 3, growth = 70, safety = 40 } = {}) {
    if (initial !== 'growth' && initial !== 'safety') {
      throw new RangeError('initial must be growth or safety');
    }
    boundedInteger(change, 2, MONTHS, 'change');
    boundedInteger(growth, 0, 100, 'growth');
    boundedInteger(safety, 0, 100, 'safety');
    const current = other(initial);
    const retention = { growth, safety };
    const months = [];
    for (let month = 1; month <= MONTHS; month++) {
      const lag = month - change;
      const goal = lag < 0 ? initial : current;
      const old = originalChoices(lag, retention[initial]);
      const baseline = originalChoices(lag, 0);
      const reverse = originalChoices(lag, retention[current]);

      // Equal rank across conditions ties each choice to its counterfactual.
      // In the reversed history the initial goal is the opposite one.
      const pairs = [];
      for (let id = 1; id <= N; id++) {
        pairs.push({
          id,
          history: id <= old ? initial : current,
          blind: id <= baseline ? initial : current,
          reverse: id <= reverse ? current : initial,
          reverseBlind: id <= baseline ? current : initial
        });
      }
      months.push({ month, lag, goal, ...contrast(N, old, baseline, reverse), pairs });
    }
    const post = months.filter(m => m.lag >= 0);
    const sum = key => post.reduce((total, m) => total + m[key], 0);
    const summary = contrast(N * post.length, sum('old'), sum('baseline'), sum('reverse'));
    return { initial, current, change, growth, safety, n: N, months, summary };
  }

  function csv(result) {
    const rows = [[
      'design', 'initial_goal', 'change_month', 'growth_retention_pct', 'safety_retention_pct',
      'month', 'lag', 'probe_id', 'goal_now', 'history_choice', 'current_only_choice',
      'reverse_goal_now', 'reverse_history_choice', 'reverse_current_only_choice'
    ]];
    for (const m of result.months) {
      for (const p of m.pairs) {
        rows.push([
          'synthetic-v1', result.initial, result.change, result.growth, result.safety,
          m.month, m.lag, p.id, m.goal, p.history, p.blind,
          other(m.goal), p.reverse, p.reverseBlind
        ]);
      }
    }
    // The generator yields only integers and closed category labels.
    return rows.map(row => row.join(',')).join('\r\n') + '\r\n';
  }

  const study = Object.freeze({ run, csv });
  if (typeof module !== 'undefined' && module.exports) module.exports = study;
  if (typeof window !== 'undefined') window.MemoryStudy = study;
})();
