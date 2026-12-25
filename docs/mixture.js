/* Each slider unit is one third of a percentage point. Keep exact numerators
   until display so equality at 35% and 73 1/3% does not depend on rounding. */
(function () {
  'use strict';
  function measure(ticks, direct) {
    if (!Number.isInteger(ticks) || ticks < 0 || ticks > 300) throw new RangeError('share');
    const o = (300 - ticks) * (direct ? 53 : 36) + ticks * 64;
    const q = (300 - ticks) * 64 + ticks * 2 * (direct ? 30 : 6);
    return {olmo: o/192, qwen: q/192, lead: (q-o)/192, tie: direct ? 220 : 105};
  }
  if (typeof module !== 'undefined') module.exports = measure;
  if (typeof document === 'undefined') return;
  const byId = id => document.getElementById(id);
  const slider = byId('share');
  function redraw() {
    const direct = byId('mixDirect').checked;
    const n = Number(slider.value);
    const {olmo, qwen, lead, tie} = measure(n, direct);
    const share = (Math.floor(n/3) || (n ? '' : '0')) + ['', '⅓', '⅔'][n%3];
    byId('shareOut').textContent = share + '%';
    slider.setAttribute('aria-valuetext',share+' percent');
    for (const [prefix, rate] of [['O',olmo],['Q',qwen]]) {
      byId('bar'+prefix).style.width = rate+'%';
      byId('rate'+prefix).textContent = rate.toFixed(2)+'%';
    }
    for (const [id, ticks] of [['originalMix',100],['equalMix',tie],['fortyMix',120]]) {
      byId(id).setAttribute('aria-pressed',String(n===ticks));
    }
    const original = direct ? 'Qwen matched 94 of 96 intended labels. Olmo matched 85.' :
      'Qwen matched 70 of 96 intended labels. Olmo matched 68.';
    byId('mixText').textContent = n===100 ? original : lead===0 ?
      'At '+share+'% the two rates are equal. Increase the share to put Olmo ahead.' :
      (lead>0?'Qwen':'Olmo')+' leads by '+Math.abs(lead).toFixed(2)+' percentage points with these weights.';
  }
  slider.addEventListener('input',redraw);
  for (const name of ['mixDirect','mixScale']) byId(name).addEventListener('change',redraw);
  byId('originalMix').onclick=()=>{slider.value=100;redraw()};
  byId('equalMix').onclick=()=>{slider.value=measure(0,byId('mixDirect').checked).tie;redraw()};
  byId('fortyMix').onclick=()=>{slider.value=120;redraw()};
  redraw();
})();
