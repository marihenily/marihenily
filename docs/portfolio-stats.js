// Aggregate portfolio statistics only. Never read trial inputs, answers or query strings.
(() => {
  'use strict';
  const base = '/marihenily/';
  const host = 'marihenily.github.io';
  if (location.hostname !== host || !location.pathname.startsWith(base)) return;

  const thesisFile = 'Iankelevich_Masters_Thesis.pdf';
  const titles = new Map([
    ['thesis/', 'Master’s thesis (PDF link)'],
    ['', 'Research portfolio'],
    ['#replies', 'When AI Agrees'],
    ['#advice', 'Whose choice is it?'],
    ['second-look/', 'A second look'],
    ['second-look/exercise.html', 'A second look · Seminar exercise'],
    ['before-you-tell-me/', 'Before You Tell Me'],
    ['memory/', 'The Memory Experiment'],
    ['observatory/', 'AI Advice Observatory'],
    ['church-ledger/', 'Church property in the 1860 census'],
    ['fee-advice/', 'The cost of agreement'],
    ['cuecontrast/', 'CueContrast'],
    ['methods/', 'Research methods'],
    ['methods/choices/', 'The unchanged average']
  ]);
  const path = location.pathname.slice(base.length).replace(/(^|\/)index\.html$/, '$1');
  if (!titles.has(path)) return;

  // The only preference stored by this script is a voluntary, local opt-out.
  const key = 'marihenily:exclude-analytics';
  const privateMode = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' ||
    window.doNotTrack === '1';
  let excluded = false;
  try { excluded = localStorage.getItem(key) === '1'; } catch { /* storage disabled */ }

  let source = '';
  try {
    const ref = new URL(document.referrer);
    if (['https:', 'http:'].includes(ref.protocol) && ref.hostname !== host)
      source = ref.protocol + '//' + ref.hostname + '/';
  } catch { /* no referrer */ }

  let current;
  function send(name) {
    if (excluded || privateMode || current === undefined) return;
    const payload = {
      website: '0cc88603-59b5-4fcd-9ce4-4e935ff3392d',
      hostname: host, title: titles.get(current),
      url: base + (current === 'thesis/' ? thesisFile : current),
      referrer: source, salt: new Date().toISOString().slice(0, 10)
    };
    if (name) payload.name = name;
    return fetch('https://gateway.umami.is/api/send', {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'event', payload }), keepalive: true
    }).catch(() => {}); // The exercises also work offline and with blockers.
  }

  // A static PDF cannot run this script. Count the handoff once under the
  // PDF path, then replace this history entry even if analytics is blocked.
  if (path === 'thesis/') {
    async function openThesis() {
      current = path;
      try {
        await Promise.race([send(), new Promise(resolve => setTimeout(resolve, 400))]);
      } finally {
        location.replace(base + thesisFile);
      }
    }
    if (document.prerendering) {
      document.addEventListener('prerenderingchange', openThesis, { once: true });
    } else {
      openThesis();
    }
    return;
  }

  // The home document contains two separate experiments. Its other anchors
  // are navigation within the same page, as are all anchors in A second look.
  function view() {
    if (document.visibilityState !== 'visible') return;
    let next = path;
    if (!path) {
      for (const id of ['advice', 'replies']) {
        const panel = document.getElementById(id);
        if (panel && !panel.hidden) next = '#' + id;
      }
    }
    if (current === next) return;
    current = next;
    send();
    source = '';
    if (next === '#replies' || next === '#advice') send(titles.get(next));
  }

  function material(event) {
    if (!event.isTrusted || event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target.closest('a');
    if (!link) return;
    if (link.id === 'download') send('Seminar guide download');
    else if (link.hostname === 'github.com' &&
      link.pathname === '/marihenily/marihenily/blob/main/docs/second-look/PROTOCOL.md')
      send(link.hash === '#reading' ? 'Protocol references' : 'Study protocol');
  }
  if (path === 'second-look/') {
    document.addEventListener('click', material);
    document.addEventListener('auxclick', material);
  }
  if (!path) window.addEventListener('hashchange', view);
  document.addEventListener('visibilitychange', view);
  window.addEventListener('storage', e => {
    if (e.key === key) { excluded = e.newValue === '1'; label(); }
  });

  const box = document.createElement('details');
  box.id = 'portfolio-privacy';
  const summary = document.createElement('summary');
  summary.textContent = 'Site privacy';
  const note = document.createElement('p');
  note.textContent = 'I use Umami Cloud (EU) to count visits to this portfolio and clicks on the thesis PDF, study protocol and seminar guide. Reports include approximate location, browser and referring domain when available. They are kept for six months. No analytics cookies, experiment answers, uploaded files or query strings are collected.';
  const button = document.createElement('button');
  button.type = 'button';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  function label() {
    button.hidden = privateMode;
    button.textContent = excluded ? 'Include this browser' : 'Exclude this browser';
    status.textContent = privateMode ? 'Analytics off by browser preference.' :
      excluded ? 'Future visits from this browser are excluded.' : '';
  }
  button.addEventListener('click', () => {
    excluded = !excluded;
    label();
    try {
      if (excluded) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch { status.textContent = 'This preference applies to the current page only.'; }
  });
  label();
  box.append(summary, note, button, status);
  document.body.append(box);
  view();
})();
