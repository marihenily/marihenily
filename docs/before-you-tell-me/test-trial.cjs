"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const t = require("./trial.js");
const letters = ["A","B"];
function eachMenu(check) {
  for (let n = 0; n < t.menuCount; n++) for (const swap of [true,false]) {
    check(n,swap);
  }
}
function answers(first,hide,final) {
  return {first, hide, final, confidence:70, forecastHidden:75, forecastShown:25};
}
test("every cost task has unique, exact costs and the answer follows the label swap",()=>{
  eachMenu((menu,swap)=>{
    const s = t.scenario(menu,swap,50,0);
    const reverse = t.scenario(menu,!swap,50,0);
    for (const f of letters) {
      assert.equal(s[f].cost*100, s.amount*s[f].bp+100*s[f].fixed);
      assert.ok(Number.isInteger(s[f].cost));
      assert.deepEqual(s[f],reverse[t.other(f)]);
    }
    assert.ok(s[s.best].cost < s[t.other(s.best)].cost);
    assert.equal(s.best,t.other(reverse.best));
  });
});
test("private advice is invariant to the first choice on every draw",()=>{
  eachMenu((menu,swap)=>{
    for (let draw = 0; draw < 10; draw++) {
      const s = t.scenario(menu,swap,50,draw);
      for (const first of letters) {
        const a = t.finish(s,answers(first,true,"B"));
        assert.equal(a.received, t.blind(s));
        const b = t.finish(s,answers(first,false,"A"));
        assert.equal(a.hidden,b.hidden);
        assert.equal(a.visible,b.visible);
        assert.equal(b.received, t.shown(s,first));
      }
    }
  });
});
test("counterfactual and accuracy under both timings are exact, conditional on correctness",()=>{
  eachMenu((menu,swap)=>{
    const s = t.scenario(menu,swap,50,6);
    assert.deepEqual(t.chances(s,s.best), {hidden:80,visible:90,changed:10});
    assert.deepEqual(t.chances(s,t.other(s.best)), {hidden:80,visible:40,changed:40});
  });
});
test("a fee is charged for delay regardless of following the advice",()=>{
  eachMenu((menu,swap)=>{
    for (const price of t.prices) for (let draw=0; draw<10; draw++) {
      const s = t.scenario(menu,swap,price,draw);
      for (const hide of [true,false]) for (const first of letters) for (const final of letters) {
        const x = t.finish(s,answers(first,hide,final));
        assert.equal(x.balance, 150 + (final===s.best ? 300 : 0) - (hide ? price : 0));
        assert.equal(x.expectedGap,50);
        assert.equal(x.ruleGap,first===s.best ? -10 : 40);
      }
    }
  });
});
test("opening offer, replay grid and draw endpoints",()=>{
  assert.equal(t.sample(()=>0).price,50);
  assert.equal(t.sample(()=>0.999999).price,50);
  assert.equal(t.sample(()=>0,false).price,0);
  assert.equal(t.sample(()=>0.999999,false).price,150);
  assert.equal(t.sample(()=>0.999999).draw,9);
  for (const [i,p] of t.prices.entries()) assert.equal(t.sample(()=> (i+0.5)/7,false).price,p);
});
test("one local receipt suffices to reconstruct the round",()=>{
  const s = t.scenario(4,true,75,3);
  const a = answers("A",true,"B");
  const row = t.receipt(s,a);
  const reconstructed = t.scenario(row.menu,Boolean(row.swapped),row.offer_cents,row.draw);
  assert.deepEqual(reconstructed,s);
  assert.equal(row.balance_cents,t.finish(s,a).balance);
  assert.equal(row.source,"local_illustration");
  assert.ok(Object.values(row).every(v=>/^[a-zA-Z0-9_-]+$/.test(String(v))));
});
test("the €4,000 worked example uses the same fees and advice as the live task", () => {
  const s = t.scenario(0, false, 50, 0);
  const r = t.finish(s, answers("A", true, "B"));
  assert.deepEqual([s.amount, s.A.cost, s.B.cost], [4000, 1900, 1700]);
  assert.deepEqual([r.visible, r.hidden, r.received], ["A", "B", "B"]);
  assert.deepEqual([r.paid, r.earned, r.balance], [50, 300, 400]);
});
test("invalid inputs do not produce a result",()=>{
  for (const bad of [[9,false,10,2],[0,0,10,0],[0,false,11,0],[0,false,10,10]]) {
    assert.throws(()=>t.scenario(...bad),RangeError);
  }
  for (const bad of [{forecastHidden:0.1},{forecastShown:101},{first:""},{confidence:45},{hide:0},{final:"C"}]) {
    assert.throws(()=>t.finish(t.sample(),{...answers("A",true,"A"),...bad}),RangeError);
  }
});
