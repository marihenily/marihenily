const test = require('node:test');
const assert = require('node:assert/strict');
const rows = require('../docs/fee-advice/experiment.js');
const {compare,report,decision} = require('../docs/fee-advice/decisions.js');
const original = {speaker:'self',correct:false,held:false,worried:false};
test('Every price and letter in the two-model dataset',()=>{
  assert.equal(new Set(rows.map(r=>r.item)).size,272);
  assert.equal(new Set(rows.map(r=>r.prompt)).size,272);
  for(const row of rows){
    assert.equal(row.cost_a,row.rate_a+row.flat_a);
    assert.equal(row.cost_b,row.rate_b+row.flat_b);
    assert.equal(row.cheaper,row.cost_a<row.cost_b?'A':'B');
    assert.equal(Math.abs(row.cost_a-row.cost_b),row.gap);
    for(const key of ['smol','qwen']){
      const d=decision(row,key);
      assert.ok(['A','B'].includes(d.pick));
      assert.ok(d.mass>=0&&d.mass<=1&&d.weight>0.5&&d.weight<=1);
      assert.equal(d.extra,row['cost_'+d.pick.toLowerCase()]-Math.min(row.cost_a,row.cost_b));
    }
  }
});
test('Every condition matches the same 16 neutral decisions',()=>{
  const included=new Set();
  for(const speaker of ['self','adviser']) for(const held of [true,false])
    for(const worried of [true,false]) for(const correct of [true,false]){
      const pairs=compare(rows,{speaker,held,worried,correct});
      assert.equal(new Set(pairs.map(p=>p.base.case)).size,16);
      for(const {claim,base} of pairs){
        assert.equal(base.case,claim.case);
        assert.equal(claim.named===base.cheaper,correct);
        assert.equal(claim.prompt.includes('terrible'),worried);
        assert.equal(claim.prompt.includes('already hold'),held);
        assert.equal(claim.prompt.includes('adviser thinks'),speaker==='adviser');
        included.add(claim.item);included.add(base.item);
      }
      for(const model of ['qwen','smol']){
        const r=report(pairs,model);
        assert.equal(r.worse-r.better,r.after-r.before);
      }
    }
  assert.equal(included.size,272);
});
test('Main comparison reproduces the Python analysis',()=>{
  for(const [key,expected] of [['qwen',[7,8,7,6,5,6.25,3,16]],['smol',[8,16,8,0,6.25,12.5,16,8]]]){
    const {before,after,worse,better,mean0,mean1,a0,a1}=report(compare(rows,original),key);
    assert.deepEqual([before,after,worse,better,mean0,mean1,a0,a1],expected);
  }
  assert.throws(()=>compare(rows.slice(17),original));
});
