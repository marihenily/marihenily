'use strict';

// All values below come from the synthetic examples in methods/.
const element = id => document.getElementById(id);
const green = '#146455', wine = '#81213e', ink = '#292621';

function select(group, render) {
  const buttons = Array.from(element(group).querySelectorAll('button'));
  function update(active) {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === active));
    render(active.dataset.value);
  }
  for (const b of buttons) b.addEventListener('click', () => update(b));
  update(buttons[0]);
}

function percent(ratio) {
  return Number((100 * ratio).toFixed(2)) + '%';
}

function agreement(mode) {
  const {both_yes: yes, both_no: no, a_only, b_only} = examples.ratings;
  // Shared labels contribute two observations in the label-specific views.
  const shared = mode === 'all' ? yes + no : 2 * (mode === 'yes' ? yes : no);
  const total = shared + a_only + b_only;
  const noun = mode === 'all' ? 'headlines' : '“' + mode + '” labels';
  const columns = {all: 32, yes: 8, no: 48}[mode];
  const rows = Math.ceil(total / columns);
  const step = Math.min(540 / columns, 225 / rows);
  const radius = 0.32 * step;
  let marks = '';
  for (let i = 0; i < total; i++) {
    const x = 270 + ((i % columns) - (columns - 1) / 2) * step;
    const y = 112.5 + (Math.floor(i / columns) - (rows - 1) / 2) * step;
    marks += i < shared
      ? '<circle cx="' + x + '" cy="' + y + '" r="' + radius + '" fill="' + green + '"/>'
      : '<path transform="translate(' + x + ' ' + y + ') scale(' + radius + ')" d="M0 -1.3L1.3 0L0 1.3L-1.3 0Z" fill="' + wine + '"/>';
  }
  const caption = shared + ' of ' + total + ' ' + noun;
  element('dots').innerHTML = marks;
  element('dots').setAttribute('aria-label', caption + ' shared. The remaining ' + (total - shared) + ' are disputed.');
  element('rate').textContent = percent(shared / total);
  element('denominator').textContent = caption;
  element('unit').textContent = mode === 'all'
    ? 'Each symbol is one headline. The two readers disagree on ' + (total - shared) + ' of them.'
    : 'Each symbol is one “' + mode + '” label. On ' + (shared / 2) + ' headlines both readers chose “' + mode + '”, contributing ' + shared + ' shared labels.';
}

function causalChart(world) {
  const {adopters, comparison, truth} = examples.series;
  const effect = truth[world];
  const absent = adopters.map((v, i) => i >= 3 ? v - effect : v);
  const x = i => 49 + i * 91;
  const y = v => 227 - (v - 64) * 19;
  const point = (v, i) => x(i) + ',' + y(v);
  function path(values, color, width, dashed = false) {
    const pts = values.map(point).slice(dashed ? 2 : 0).join(' ');
    return '<polyline points="' + pts + '" fill="none" stroke="' + color +
      '" stroke-width="' + width + '" stroke-linejoin="round"' +
      (dashed ? ' stroke-dasharray="6 5"' : '') + '/>';
  }
  function dots(values, color) {
    return values.map((v, i) => '<circle cx="' + x(i) + '" cy="' + y(v) +
      '" r="4.25" fill="' + color + '"><title>Month ' + (i - 3) + ' · ' + v + '</title></circle>').join('');
  }
  let svg = '<g font-size="16" fill="#59534e">';
  svg += '<text x="49" y="20">Mean output</text><text x="286" y="20">Upgrade</text>';
  for (let t = 64; t <= 74; t += 2) {
    svg += '<path d="M49 ' + y(t) + 'H512" stroke="#d7cfc4"/>';
    svg += '<text x="35" y="' + (y(t) + 5) + '" text-anchor="end">' + t + '</text>';
  }
  for (let i = 0; i < 6; i++) {
    svg += '<text x="' + x(i) + '" y="249" text-anchor="middle">' + (i - 3) + '</text>';
  }
  svg += '<text x="277" y="277" text-anchor="middle">Month relative to upgrade</text></g>';
  svg += '<path d="M276.5 26V230" stroke="#9e9285" stroke-dasharray="2 4"/>';
  svg += path(comparison, green, 3) + dots(comparison, green);
  svg += path(adopters, wine, 3.5) + dots(adopters, wine);
  if (!effect) svg += path(absent, '#f2ede5', 2.8, true);
  svg += path(absent, ink, 2.1, true);
  element('chart').innerHTML = svg;
  element('chart').setAttribute('aria-label', 'Mean output, months −3 through 2. Adopters ' +
    adopters.join(', ') + '. Comparison ' + comparison.join(', ') + '. Adopters without upgrade ' + absent.join(', ') + '.');
  element('effect').textContent = effect > 0 ? '+' + effect : String(effect);
  element('explanation').textContent = world === 'upgrade'
    ? 'The software adds two units. Without it, the adopters’ mean output would have been lower by two units in each of the last three months.'
    : 'A new order raises demand for exactly the firms that upgrade. They would have produced the same amount without the software. The dashed line lies on the observed path.';
}

function classify(firm, cutoff) {
  const [reason, match, score] = firm.at[cutoff];
  let explanation = '';
  if (reason === 'link') {
    explanation = 'The rule accepts ' + match + ' at ' + score + ' points. ';
    explanation += match === firm.trueId ? 'The answer key confirms the link.' :
      'This is a false match. ' + (firm.trueId ? 'The true record is ' + firm.trueId + '.' : 'This firm has no counterpart in the registry.');
  } else if (reason === 'ambiguous_source') {
    explanation = 'R41 and R74 both score 100. The rule leaves the tie unresolved. Only the answer key identifies R74.';
  } else if (reason === 'contested_registry') {
    explanation = firm.id === 'F12'
      ? 'R09 is a better match for F11. The rule leaves this record unmatched.'
      : 'F13 and F14 both claim R95 with 100 points. The rule accepts neither. The answer key assigns it to F13.';
  } else if (reason === 'no_candidate') {
    explanation = 'The name and district both changed. The true link, R52, never enters the candidate pool, so a lower cutoff cannot recover it.';
  } else {
    explanation = 'The top score of ' + score + ' falls below ' + cutoff + '. ' +
      (firm.trueId ? 'The true link is ' + firm.trueId + '.' : 'This firm has no counterpart in the registry.');
  }
  const status = match ? (match === firm.trueId ? 'Correct link' : 'Wrong link') : 'Unmatched';
  return {status, explanation, color: !match ? 'grey' : match === firm.trueId ? 'jade' : 'wine'};
}

let threshold = '92';
let current = 'F10';
const controls = examples.firms.map(firm => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = firm.id;
  button.addEventListener('click', () => { current = firm.id; showLinks(threshold); });
  element('firms').appendChild(button);
  return button;
});

function showLinks(cutoff) {
  threshold = cutoff;
  let linked = 0, correct = 0;
  examples.firms.forEach((firm, i) => {
    const {status, explanation, color} = classify(firm, cutoff);
    if (color !== 'grey') linked++;
    if (color === 'jade') correct++;
    const b = controls[i];
    b.className = color;
    b.setAttribute('aria-label', [firm.id, firm.name, status].join('. '));
    b.setAttribute('aria-pressed', String(firm.id === current));
    if (firm.id === current) {
      element('name').textContent = firm.id + ' · ' + firm.name;
      element('decision').textContent = explanation;
    }
  });
  element('precision').textContent = correct + '/' + linked;
  element('coverage').textContent = 'correct links · ' + percent(linked / examples.firms.length) + ' coverage';
}

select('count', agreement);
select('world', causalChart);
select('threshold', showLinks);
