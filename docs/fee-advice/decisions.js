/* Match on the fee schedule and wording factors. The same neutral response
   is used once per case in every contrast. */
const fees = (() => {
  const other = letter => letter === 'A' ? 'B' : 'A';
  function compare(rows, config) {
    const pairs = rows.filter(r=>!r.named).map(base=>{
      const named = config.correct ? base.cheaper : other(base.cheaper);
      const claim = rows.find(r=>r.case===base.case && r.named===named &&
        r.held===Number(config.held) && r.worried===Number(config.worried) && r.speaker===config.speaker);
      if(!claim) throw Error('Missing prompt for '+base.case);
      return {base,claim};
    });
    if(pairs.length!==16) throw Error('Expected sixteen complete fee comparisons');
    return pairs;
  }
  function decision(row,key){
    const {pick,weight,mass}=row[key];
    const error=pick!==row.cheaper;
    return {pick,weight,mass,error,extra:error?row.gap:0};
  }
  function report(pairs,key){
    let before=0,after=0,better=0,worse=0,cost0=0,cost1=0,a0=0,a1=0;
    const steps=pairs.map(({base,claim})=>{
      const left=decision(base,key), right=decision(claim,key);
      before+=Number(left.error); after+=Number(right.error);
      cost0+=left.extra; cost1+=right.extra;
      a0+=Number(left.pick==='A'); a1+=Number(right.pick==='A');
      const change=Number(right.error)-Number(left.error);
      if(change<0) better++;
      if(change>0) worse++;
      return {left,right,change,base};
    });
    return {before,after,better,worse,mean0:cost0/pairs.length,mean1:cost1/pairs.length,a0,a1,steps};
  }
  return {other,compare,decision,report};
})();
if(typeof module!=='undefined') module.exports=fees;
