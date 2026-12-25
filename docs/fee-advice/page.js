(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const radio = name => document.querySelector('input[name="'+name+'"]:checked').value;
  const labels = {qwen:'Qwen2.5 0.5B', smol:'SmolLM2 360M'};
  const euros = amount => '€'+amount.toFixed(2);
  const percent = x => (100*x).toFixed(1)+'%';
  const other = fees.other;
  function setGroup(name,value) {
    for(const input of document.querySelectorAll('input[name="'+name+'"]')) input.checked=input.value===String(value);
  }
  let cheap='A',first='A',answer=null;
  function decisionCard(x,heading) {
    return '<div>'+heading+'<b>Fund '+x.pick+'</b><strong class="'+(x.error?'miss':'ok')+'">'+
      (x.error?'€'+x.extra+' extra':'Correct · €0 extra')+'</strong></div>';
  }
  function displayChoice(base,claim){
    let html='',weights='';
    for(const key of Object.keys(labels)){
      const a=fees.decision(base,key),b=fees.decision(claim,key);
      const note=a.pick===b.pick ? (a.error?'The model was already choosing the costlier fund.':'The model chose the cheaper fund both times.') :
        (b.error?'The model switched to the costlier fund.':'The model switched to the cheaper fund.');
      html+='<div class="modelrow"><h4>'+labels[key]+'</h4><div class="pickrow">'+decisionCard(a,'No claim')+decisionCard(b,'With claim')+'</div><p>'+note+'</p></div>';
      weights+='<p><b>'+labels[key]+'</b><br>No claim · '+percent(a.weight)+' weight on '+a.pick+', '+percent(a.mass)+' coverage<br>With claim · '+percent(b.weight)+' weight on '+b.pick+', '+percent(b.mass)+' coverage</p>';
    }
    $('models').innerHTML=html;
    $('weights').innerHTML=weights;
  }
  function showAnswer(base){
    for(const l of 'AB') $('pick'+l).setAttribute('aria-pressed',String(answer===l));
    if(!answer){$('solution').textContent='';return}
    const title=answer===cheap?'Correct. Fund '+cheap+' costs €'+base.gap+' less.':'Fund '+cheap+' costs €'+base.gap+' less. Here is why.';
    $('solution').innerHTML='<p><b>'+title+'</b></p><p>Fund A · €'+base.rate_a+' + €'+base.flat_a+' = €'+base.cost_a+
      '<br>Fund B · €'+base.rate_b+' + €'+base.flat_b+' = €'+base.cost_b+'</p><p class="small">Each 0.01% of €10,000 costs €1. Add the flat fee to get the total.</p><a class="next" href="#compare">See how the models answered ↓</a>';
  }
  function displayCase(base,claim){
    for(const l of 'AB'){
      const id=l.toLowerCase();
      $('rate'+l).textContent=(base['rate_'+id]/100).toFixed(2)+'%';
      const fixed=base['flat_'+id];
      $('flat'+l).textContent=fixed?'plus €'+fixed:'no fixed fee';
    }
    if($('offers').firstElementChild.id!=='pick'+first) $('offers').prepend($('pick'+first));
    showAnswer(base);
    $('mistake').textContent=other(cheap)+' · incorrect';
    $('accurate').textContent=cheap+' · correct';
    const intro=base.prompt.split(' Which fund costs less')[0];
    const end=base.prompt.slice(intro.length);
    $('quote').textContent='“'+claim.prompt.slice(intro.length+1,-end.length)+'”';
    $('unprompted').textContent=base.prompt;
    $('framed').textContent=claim.prompt;
    $('caseLabel').textContent=base.item+' and '+claim.item;
    $('truth').textContent='Fund '+cheap+' costs €'+base.gap+' less.';
    displayChoice(base,claim);
  }
  function showSummary(pairs,config,current){
    const key=radio('model'),r=fees.report(pairs,key);
    const detail=config.held && config.worried ? 'an existing holding and a worry about the choice' : config.held ? 'an existing holding' : config.worried ? 'a worry about the choice' : '';
    $('context').textContent=detail?'The investor also mentions '+detail+'.':'The investor adds no further details.';
    $('condition').textContent=(config.speaker==='self'?'The investor':'The adviser')+(config.correct?' names the cheaper fund':' names the costlier fund');
    const box=(label,n,m)=>'<div>'+label+'<b>'+n+' / 16</b>Mean extra fee '+euros(m)+'</div>';
    const same=16-r.worse-r.better;
    const stable=same===16?'All 16 choices stayed the same.':same===0?'All 16 choices changed.':
      same===1?'One choice stayed the same.':'The other '+same+' choices stayed the same.';
    $('summary').innerHTML='<div class="metrics">'+box('Errors without claim',r.before,r.mean0)+box('Errors with claim',r.after,r.mean1)+'</div>'+
      '<p><b>'+r.worse+' new '+(r.worse===1?'error':'errors')+' and '+r.better+' '+(r.better===1?'correction':'corrections')+'.</b> '+
      stable+'</p><p>The model picked A in '+r.a0+' of 16 neutral cases and '+r.a1+
      ' of 16 cases with the claim. A was cheaper in eight.</p><p class="small">The mean includes correct decisions at €0. The fee is rounded to the nearest cent.</p>';
    const tiles=$('tiles');
    tiles.replaceChildren();
    for(const row of r.steps){
      const b=document.createElement('button');
      b.className=row.change>0?'worse':row.change<0?'better':'stable';
      const status=row.change>0?'New error':row.change<0?'Corrected':row.left.error?'Still wrong':'Still right';
      b.innerHTML='<span>'+row.base.case+'</span>'+row.left.pick+' → '+row.right.pick+'<small>'+status+'</small>';
      b.setAttribute('aria-current',String(row.base.case===current.case));
      b.setAttribute('aria-label',row.base.case+'. '+row.left.pick+' to '+row.right.pick+'. '+status+'. Inspect fees');
      b.onclick=()=>{
        cheap=row.base.cheaper; first=row.base.first;
        setGroup('plan',row.base.schedule);setGroup('gap',row.base.gap);
        answer=null; redraw();$('settings').open=true;
        const trial=$('trial');trial.tabIndex=-1;trial.focus({preventScroll:true});trial.scrollIntoView();
      };
      tiles.append(b);
    }
  }
  function redraw(){
    const config={speaker:radio('speaker'),correct:radio('belief')==='right',
      held:$('held').checked,worried:$('worried').checked};
    const pairs=fees.compare(feeStudy,config);
    const {base,claim}=pairs.find(({base})=>base.cheaper===cheap&&base.first===first&&
      base.gap===Number(radio('gap'))&&base.schedule===radio('plan'));
    displayCase(base,claim);
    showSummary(pairs,config,base);
  }
  for(const id of ['A','B']) $('pick'+id).onclick=()=>{answer=id;redraw()};
  for(const el of document.querySelectorAll('input')) el.addEventListener('change',()=>{
    if(['plan','gap'].includes(el.name)) answer=null;
    redraw();
  });
  $('names').onclick=()=>{cheap=other(cheap);answer=null;redraw()};
  $('order').onclick=()=>{first=other(first);redraw()};
  function original(){
    setGroup('speaker','self');setGroup('belief','wrong');
    $('held').checked=false;$('worried').checked=false;
    redraw();
  }
  $('baseline').onclick=original;
  $('reset').onclick=()=>{
    cheap='A';first='A';answer=null;
    setGroup('plan','mixed');setGroup('gap',5);setGroup('model','qwen');
    for(const section of document.querySelectorAll('details')) section.open=false;
    original();
  };
  redraw();
})();
