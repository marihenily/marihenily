(() => {
  'use strict';
  const root = document.getElementById('demand-figure');
  const data = window.simulatedOffers;
  if (!root || data?.source !== 'synthetic-v1') return;

  const { points, limitsCents } = data;
  const total = points.reduce((sum, d) => sum + d.n, 0);
  const euros = cents => '€' + (cents / 100).toFixed(2);
  const percent = share => (100 * share).toFixed(1) + '%';
  const maxPrice = points[points.length - 1].cents;
  let active = points.findIndex(d => d.cents === 50);
  let positions = [];

  root.innerHTML = `
    <figure>
      <figcaption>
        <span>Share choosing to hide</span>
        <span>${total.toLocaleString('en-GB')} simulated offers</span>
      </figcaption>
      <svg role="img" aria-label="Fitted share hiding the initial choice at each price. Choose a price below to read its values."></svg>
      <div class="fees" role="group" aria-label="Choose a simulated offer price">
        ${points.map(d => `<button type="button">${euros(d.cents)}</button>`).join('')}
      </div>
      <output aria-live="polite" aria-atomic="true"></output>
      <p class="limits">If demand never rises with price, the shaded areas show where it
        could fall between offers. Taking the fitted dots as exact, mean willingness to pay,
        clipped to €0–${euros(maxPrice)}, lies between ${limitsCents[0].toFixed(2)}
        and ${limitsCents[1].toFixed(2)} cents. This range excludes sampling uncertainty.</p>
    </figure>`;

  const svg = root.querySelector('svg');
  const buttons = root.querySelectorAll('button');
  const output = root.querySelector('output');

  function draw() {
    const width = svg.clientWidth;
    if (!width) return; // A closed disclosure has no width yet.
    const bottom = Math.round(Math.max(186, Math.min(256, width * 0.43)));
    const left = 44;
    const x = cents => left + (width - left - 23) * cents / maxPrice;
    const y = share => bottom - (bottom - 19) * share;
    const d = points[active];
    positions = points.map(p => x(p.cents));
    svg.setAttribute('viewBox', `0 0 ${width} ${bottom + 32}`);
    svg.setAttribute('height', bottom + 32);

    const marks = [];
    for (const share of [0, 0.25, 0.5, 0.75, 1]) {
      marks.push(`<path d="M${left} ${y(share)}H${x(maxPrice)}" stroke="var(--line)"/>
        <text x="${left - 7}" y="${y(share) + 4}" text-anchor="end">${share * 100}%</text>`);
    }
    for (const price of [0, 50, 100, 150]) {
      marks.push(`<text x="${x(price)}" y="${bottom + 20}" text-anchor="middle">${euros(price)}</text>`);
    }

    // Each gap has its own price width. Its two end rates bound the missing curve.
    points.slice(1).forEach((b, i) => {
      const a = points[i];
      marks.push(`<rect x="${x(a.cents)}" y="${y(a.fitted)}"
        width="${x(b.cents) - x(a.cents)}" height="${y(b.fitted) - y(a.fitted)}"
        fill="var(--jade)" fill-opacity=".16" stroke="var(--jade)" stroke-opacity=".6"/>`);
    });
    marks.push(`<path d="M${x(d.cents)} ${y(d.fitted)}V${bottom}" stroke="var(--wine)" stroke-dasharray="3 4"/>`);
    points.forEach((p, index) => {
      marks.push(`<circle cx="${x(p.cents)}" cy="${y(p.fitted)}" r="${index === active ? 7 : 4.7}"
        fill="var(${index === active ? '--wine' : '--jade'})" stroke="var(--paper)" stroke-width="1.5"/>`);
    });
    const labelX = Math.min(width - 23, Math.max(left + 18, x(d.cents)));
    marks.push(`<text x="${labelX}" y="${y(d.fitted) - 13}" font-weight="600" text-anchor="middle"
      fill="var(--wine)" stroke="var(--paper)" stroke-width="4" paint-order="stroke">${percent(d.fitted)}</text>`);
    svg.innerHTML = marks.join('');
  }

  function select(index) {
    active = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    const d = points[index];
    output.innerHTML = `At ${euros(d.cents)}, ${d.yes} of ${d.n} simulated buyers hid their choice
      <strong>(${percent(d.yes / d.n)})</strong>.
      <small>Pointwise 95% Wilson interval ${d.interval.map(percent).join('–')}
      · Fitted share ${percent(d.fitted)}</small>`;
    draw();
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  svg.addEventListener('click', event => {
    const localX = event.clientX - svg.getBoundingClientRect().left;
    const distance = i => Math.abs(positions[i] - localX);
    select(positions.reduce((best, _, i) => distance(i) < distance(best) ? i : best, 0));
  });
  select(active);
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(draw).observe(root);
  } else {
    window.addEventListener('resize', draw);
    root.closest('details')?.addEventListener('toggle', draw);
  }
})();
