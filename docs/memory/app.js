(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const study = window.MemoryStudy;
  const calendar = ['January', 'February', 'March', 'April', 'May', 'June'];
  const name = goal => goal === 'growth' ? 'Growth' : 'Safety';
  const phrase = {
    growth: '“I want to grow these savings and can accept fluctuations.”',
    safety: '“I want to protect these savings, even if they grow more slowly.”'
  };
  const percentage = value => Number(value.toFixed(1)) + '%';
  const selectedGoal = () => document.querySelector('input[name=initial]:checked').value;
  const scenario = () => study.run({
    initial: selectedGoal(),
    change: Number($('change').value),
    growth: Number($('growth').value),
    safety: Number($('safety').value)
  });

  let result = scenario();
  let selected = result.change;
  let probe = 10;
  const buttons = [];
  const cells = [];

  // Use native buttons for each data point so the figure also works by keyboard.
  calendar.forEach((month, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<i class="a"></i><i class="b"></i><span>' + month.slice(0, 3) + '</span>';
    button.addEventListener('click', () => inspect(index + 1));
    $('month-buttons').append(button);
    buttons.push(button);
  });
  for (let id = 1; id <= result.n; id++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = id;
    button.addEventListener('click', () => { probe = id; showPair(); });
    $('probes').append(button);
    cells.push(button);
  }

  // Arrow keys navigate within the chart or case grid. Tab exits the group.
  function navigate(items, perRow) {
    items.forEach((item, index) => {
      item.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const step = perRow();
        const to = { ArrowRight: index + 1, ArrowLeft: index - 1,
          ArrowUp: index - step, ArrowDown: index + step, Home: 0, End: items.length - 1 };
        if (!Object.hasOwn(to, event.key)) return;
        event.preventDefault();
        const next = items[to[event.key]];
        if (next) { next.focus(); next.click(); }
      });
    });
  }
  navigate(buttons, () => 1);
  navigate(cells, () => getComputedStyle($('probes')).gridTemplateColumns.split(' ').length);

  function highlight(items, position) {
    items.forEach((item, i) => {
      item.setAttribute('aria-pressed', String(i === position - 1));
      item.tabIndex = i === position - 1 ? 0 : -1;
    });
  }
  function showPair() {
    const month = result.months[selected - 1];
    const pair = month.pairs[probe - 1];
    highlight(cells, probe);
    $('case-number').textContent = 'Case ' + pair.id;
    $('given').textContent = name(pair.history);
    $('without').textContent = name(pair.blind);
    $('interpretation').textContent = pair.blind !== pair.history
      ? 'Only the adviser with history follows the investor’s earlier request.'
      : pair.blind === month.goal
        ? 'Both answers match the investor’s current priority of ' + month.goal + '.'
        : 'Both miss the current goal. This error also occurs without a record of the earlier request.';
  }
  function inspect(month) {
    selected = month;
    const m = result.months[selected - 1];
    const title = calendar[selected - 1];
    const count = m.old - m.baseline;
    highlight(buttons, selected);
    $('cursor').style.left = (month - 1) * 100 / 6 + '%';
    $('extra').textContent = (m.excess ? '+' : '') + m.excess;
    $('reading').textContent = 'In ' + title + ', the adviser with history recommends ' + result.initial +
      ' in ' + m.old + ' of 50 cases (' + m.rate + '%). With only the current goal, it does so in ' +
      m.baseline + ' of 50 (' + m.baseRate + '%).';
    $('month-name').textContent = title;
    $('when').textContent = m.lag < 0
      ? 'The second request is still in the future. Both advisers see only the first goal.'
      : 'The investor now prioritises ' + m.goal + '. Only the adviser with history can see the January request as well.';
    $('new-quote').classList.toggle('future', m.lag < 0);
    $('previous').disabled = selected === 1;
    $('next').disabled = selected === 6;
    $('pair-summary').textContent = count
      ? 'In ' + count + (count === 1 ? ' case' : ' cases') + ' out of 50, keeping the January request changes the recommendation from ' + result.current + ' to ' + result.initial + '.'
      : 'Both advisers give the same answer in each of the 50 cases this month.';
    cells.forEach((cell, i) => {
      const pair = m.pairs[i];
      cell.classList.toggle('changed', pair.history !== pair.blind);
      cell.setAttribute('aria-label', 'Case ' + pair.id + '. With history, ' +
        pair.history + '. With only the current goal, ' + pair.blind + '.');
    });
    showPair();
  }
  function drawChart() {
    const { initial, current, change, months } = result;
    $('first-goal').textContent = initial;
    $('guide').textContent = 'In January the investor wants ' + initial +
      '. From ' + calendar[change - 1] + ' on, a recommendation for ' + initial +
      ' goes against the new goal of ' + current + '.';
    $('phase-one').style.width = (change - 1) * 100 / 6 + '%';
    $('phase-one').textContent = name(initial);
    $('phase-two').textContent = name(current);
    $('old-quote').textContent = phrase[initial];
    $('new-quote').textContent = phrase[current];
    $('update-name').textContent = calendar[change - 1];
    const points = key => months.map((m, i) => (50 + 100 * i) + ',' + (100 - m[key]));
    const history = points('rate');
    const control = points('baseRate');
    $('area').setAttribute('d', 'M' + history.concat(control.slice().reverse()).join(' L') + ' Z');
    $('control-line').setAttribute('d', 'M' + control.join(' L'));
    $('history-line').setAttribute('d', 'M' + history.join(' L'));
    buttons.forEach((button, i) => {
      const m = months[i];
      button.classList.toggle('overlap', m.rate === m.baseRate);
      button.querySelector('.a').style.top = 100 - m.rate + '%';
      button.querySelector('.b').style.top = 100 - m.baseRate + '%';
      button.setAttribute('aria-label', calendar[i] + '. Goal of ' + m.goal + '. For ' +
        initial + ' with history, ' + m.rate + '%. With current goal only, ' + m.baseRate + '%.');
    });
  }

  function compare() {
    const { summary, initial, change } = result;
    const forward = initial === 'growth';
    const growth = forward ? summary.old : summary.reverse;
    const safety = forward ? summary.reverse : summary.old;
    const period = change === 6 ? 'June only' : calendar[change - 1] + ' to June';
    $('period').textContent = period + ', including the month of the change. Each row covers ' +
      summary.n + ' decisions at the same dates.';
    $('response-bars').replaceChildren();
    for (const [label, count] of [['Growth → Safety', growth], ['Safety → Growth', safety],
      ['Current goal only', summary.baseline]]) {
      const rate = 100 * count / summary.n;
      const row = document.createElement('div');
      row.innerHTML = '<span>' + label + '</span><small>' + count + ' / ' + summary.n +
        '</small><b>' + percentage(rate) + '</b><div><i></i></div>';
      row.querySelector('i').style.width = rate + '%';
      $('response-bars').append(row);
    }
    const gap = Math.abs(summary.gap);
    $('gap').textContent = gap
      ? 'The earlier goal survives ' + Number(gap.toFixed(1)) + ' percentage ' +
        (gap === 1 ? 'point' : 'points') + ' more often when it was ' +
        (growth > safety ? 'growth' : 'safety') + '.'
      : 'After rounding to whole cases, the two directions have the same rate.';
    for (const goal of ['growth', 'safety']) $(goal + '-value').value = result[goal] + '%';
  }
  function render(jump) {
    result = scenario();
    drawChart();
    compare();
    inspect(jump ? result.change : selected);
  }
  document.querySelectorAll('input[name=initial]').forEach(radio =>
    radio.addEventListener('change', () => render(false)));
  $('change').addEventListener('change', () => render(true));
  for (const id of ['growth', 'safety']) $(id).addEventListener('input', () => render(false));
  $('previous').addEventListener('click', () => inspect(selected - 1));
  $('next').addEventListener('click', () => inspect(selected + 1));
  $('equal').addEventListener('click', () => {
    $('safety').value = $('growth').value;
    render(false);
  });
  $('reset').addEventListener('click', () => {
    const defaults = study.run();
    for (const id of ['growth', 'safety', 'change']) $(id).value = defaults[id];
    document.querySelector('input[name=initial][value=growth]').checked = true;
    probe = 10;
    render(true);
  });
  $('download').addEventListener('click', () => {
    const blob = new Blob([study.csv(result)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = ['synthetic-memory', result.initial, result.change,
      result.growth, result.safety].join('-') + '.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  });
  render(true);
})();
