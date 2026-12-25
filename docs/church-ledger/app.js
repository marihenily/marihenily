'use strict';
(() => {
  const rows = window.ledger;
  const $ = id => document.getElementById(id);
  const number = n => n.toLocaleString('en-US');
  const tx = rows.find(row=>row.state === 'Texas');
  const hand = rows.filter(r=>r.manual !== null);
  const models = [
    ['gpt','GPT-6','One pass, CSV'],
    ['lighton','LightOnOCR-2-1B','8,192-token allowance'],
    ['strict','PaddleOCR-VL 1.8','Strict HTML parsing'],
    ['paddle','PaddleOCR-VL 1.8','After decoding table tags'],
    ['pilot','LightOnOCR-2-1B','Pilot, 2,048-token allowance'],
    ['font','SVM digit reader','Fixed layout, synthetic training']
  ];
  function elem(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function show(amount) {
    let v = 'Texas · Property value';
    if (amount !== null) {
      v = 'Your reading · $' + number(amount);
      v += amount === tx.manual ? ' · Matches my reading' :
        amount === tx.gpt[2] ? ' · Matches GPT-6' : ' · Differs from both readings';
    }
    $('verdict').textContent = v;
    $('answer').hidden = false;
    $('answer').focus({preventScroll:true});
    $('answer').scrollIntoView();
  }
  $('guess').addEventListener('submit', event => {
    event.preventDefault();
    const text = $('amount').value.trim().replace(/^\$\s*/,'');
    if (!/^(?:\d{1,12}|\d{1,3}(?:[, .\u00a0\u202f]\s*\d{3}){1,3})$/.test(text)) {
      $('hint').textContent = 'Enter a whole number in dollars, or skip the guess.';
      $('amount').focus();
      return;
    }
    $('hint').textContent = 'Your answer stays in this tab.';
    show(Number(text.replace(/\D/g,'')));
  });
  $('skip').onclick = () => show(null);
  function bars(scope) {
    const manual = scope === 'manual';
    $('bars').replaceChildren();
    for (const [k,name,desc] of models) {
      let exact=0, diff=0, empty=0;
      for (const row of manual ? hand : rows) {
        for (const i of manual ? [2] : [0,1,2]) {
          const obs = row[k][i];
          const target = manual ? row.manual : row.reference[i];
          if (obs === null) empty++;
          else if (obs === target) exact++;
          else diff++;
        }
      }
      const n = exact + diff + empty;
      const run = elem('div',undefined,'run');
      const info = elem('div',name);
      info.append(elem('small',desc));
      const track = elem('div',undefined,'track');
      track.setAttribute('aria-hidden','true');
      for (const [count,cls] of [[exact,'match'],[diff,'miss'],[empty,'empty']]) {
        const part = elem('span',undefined,cls);
        part.style.width = (100*count/n)+'%';
        track.append(part);
      }
      const stat = elem('strong',exact+' / '+n);
      stat.append(elem('small','matched'));
      info.append(elem('small',diff+' different · '+empty+' missing'));
      run.append(info,track,stat);
      $('bars').append(run);
    }
    $('basis').textContent = manual ?
      'Only the five hand-transcribed property values are scored here. They were selected for review after the first readings.' :
      'Matches use a provisional AI transcription checked against printed totals. Five of the 102 fields were also read by hand. The two Paddle rows use the same output. The LightOn rows are separate runs.';
    for (const button of $('scope').querySelectorAll('button'))
      button.setAttribute('aria-pressed',String(button.dataset.scope === scope));
  }
  for (const button of $('scope').querySelectorAll('button'))
    button.onclick=()=>bars(button.dataset.scope);
  bars('all');
  const select = $('state');
  // Pixel coordinates on the unchanged page497.png (1206 x 1494).
  const centres = [362,395,428,462,496,530,564,598,632,666,699,733,766,800,834,868,901,
                   935,968,1002,1036,1069,1103,1137,1170,1204,1238,1272,1305,1339,1374,1407,1441,1475];
  rows.forEach(row=>select.add(new Option(row.state,row.state)));
  function line(items,ref) {
    const ln = elem('div',undefined,'line');
    for (const [j,value] of items.entries()) {
      const wrong = ref && j && value !== null && value !== ref[j-1];
      const label = value === null ? '—' : typeof value === 'string' ? value : (j===3?'$':'')+number(value);
      const cell = elem('span',label,wrong?'wrong':value===null?'absent':'');
      if (wrong) cell.setAttribute('aria-label',label+' differs from the reference');
      ln.append(cell);
    }
    $('matrix').append(ln);
  }
  function render() {
    const index = select.selectedIndex;
    const r = rows[index];
    $('counter').textContent = (index+1)+' of '+rows.length;
    $('caption').textContent = r.state+' · p. 497';
    $('rowimage').style.top = -(centres[index]-17)*100/34+'%';
    $('matrix').replaceChildren();
    line(['Reading','Churches','Seats','Property']);
    line(['Reference',...r.reference]);
    for (const [key,label] of [['gpt','GPT-6'],['lighton','LightOn'],['strict','Paddle (raw)'],
        ['paddle','Paddle (fixed)'],['pilot','LightOn pilot'],['font','SVM']])
      line([label,...r[key]],r.reference);
    const notes = [];
    if (r.gpt[2] !== r.reference[2]) notes.push('GPT-6 read a 2 in place of the 8 in the thousands position.');
    if (r.strict[0] === null) notes.push('The raw Paddle export merges four rows. Decoding the tags restores this one.');
    if (r.pilot[0] === null) notes.push(index < 4 ? 'The LightOn pilot mixed Markdown with HTML here.' : 'The LightOn pilot ends before this row is complete.');
    if (!notes.length) notes.push('All three final model readings agree here.');
    if (r.font.some((val,i)=>val!==r.reference[i])) notes.push('The SVM differs or leaves a field blank.');
    $('rowNote').textContent = notes.join(' ');
    $('second').hidden = !r.county;
    if (r.county) {
      $('countyImg').src = 'inputs/p'+r.county.page+'.png';
      $('countyImg').alt = r.state+': total line from the county table.';
      $('countyLink').textContent = r.state+' · p. '+r.county.page+' ↗';
      $('countyLink').href = r.county.url;
      $('manual').textContent = 'I read $'+number(r.manual)+' on the check sheet. The Baptist total on the county page agrees with all three reference entries.';
    }
  }
  function jump(name) {
    select.value=name;
    render();
  }
  for (const row of hand) {
    const button = elem('button',row.state);
    button.onclick = ()=>jump(row.state);
    $('shortcuts').append(button);
  }
  for (const button of document.querySelectorAll('[data-jump]'))
    button.onclick=()=>{jump(button.dataset.jump); $('inspect').scrollIntoView();};
  function move(dir) {
    select.selectedIndex=(select.selectedIndex+dir+rows.length)%rows.length;
    render();
  }
  $('prev').onclick = ()=>move(-1);
  $('next').onclick = ()=>move(1);
  select.onchange=render;
  jump('Texas');
})();
