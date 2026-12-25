const test = require('node:test');
const assert = require('node:assert/strict');
const score = require('../docs/mixture.js');
for(const direct of [false,true]) test('All 301 weights on '+ (direct?'three labels':'seven points'),()=>{
  for (let i=0;i<=300;i++){
    const s=score(i,direct);
    const mix=(a,b)=>100*((1-i/300)*a/64+i/300*b/32);
    assert.ok(Math.abs(s.olmo-mix(direct?53:36,32))<1e-10);
    assert.ok(Math.abs(s.qwen-mix(64,direct?30:6))<1e-10);
    assert.equal(Math.sign(s.lead),Math.sign((direct?220:105)-i));
  }
});
test('Reject values outside calibrated slider',()=>{
 for (const x of [NaN,-1,301,0.5]) assert.throws(()=>score(x,false),RangeError);
});
