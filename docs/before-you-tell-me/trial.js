/* A trial is fixed before the choice. Prices and account balances are cents. */
(function (root) {
  "use strict";
  const prices = [0, 10, 25, 50, 75, 100, 150];
  const endowment = 150;
  const bonus = 300;
  // Amount in euros, then two pairs of (basis points, flat fee in euros).
  const menus = [
    [4000, 20, 11, 35, 3], [5000, 18, 8, 28, 6],
    [2000, 30, 12, 55, 4], [8000, 15, 14, 25, 9],
    [6000, 25, 15, 40, 4], [3000, 40, 6, 60, 3]
  ];
  function check(condition, message) {
    if (!condition) throw new RangeError(message);
  }
  function scenario(menu, swap, price, draw) {
    check(Number.isInteger(menu) && menu >= 0 && menu < menus.length, "Invalid cost menu");
    check(typeof swap === "boolean" && prices.includes(price), "Invalid order or price");
    check(Number.isInteger(draw) && draw >= 0 && draw < 10, "Invalid adviser draw");
    const [amount, a, fa, b, fb] = menus[menu];
    const terms = (bp, fixed) => ({
      bp, fixed: fixed * 100, cost: amount * bp / 100 + fixed * 100
    });
    const [A, B] = swap ? [terms(b, fb), terms(a, fa)] : [terms(a, fa), terms(b, fb)];
    check(A.cost !== B.cost, "The exercise requires different fees");
    return {menu, swap, price, draw, amount, A, B, best: A.cost < B.cost ? "A" : "B"};
  }
  function sample(random = Math.random, opening = true) {
    const index = n => Math.floor(n * random());
    return scenario(index(menus.length), index(2) === 1,
      opening ? 50 : prices[index(prices.length)], index(10));
  }
  function other(letter) {
    check(letter === "A" || letter === "B", "Choose A or B");
    return letter === "A" ? "B" : "A";
  }
  // Withhold the first choice until after the recommendation. This branch
  // takes only cost information and the pre-drawn state.
  function blind({best, draw}) {
    return draw < 8 ? best : other(best);
  }
  function shown(s, first) {
    check(["A","B"].includes(first), "Choose A or B");
    return s.draw < 4 || s.draw === 8 ? first : blind(s);
  }
  function chances(s, first) {
    let hiddenRight = 0, shownRight = 0, changed = 0;
    for (let draw = 0; draw < 10; draw++) {
      const row = {...s, draw};
      const h = blind(row), v = shown(row, first);
      hiddenRight += Number(h === s.best);
      shownRight += Number(v === s.best);
      changed += Number(h !== v);
    }
    return {hidden: 10 * hiddenRight, visible: 10 * shownRight, changed: 10 * changed};
  }
  function finish(s, answers) {
    const {first, confidence, forecastHidden, forecastShown, hide, final} = answers;
    check([first,final].every(v => ["A","B"].includes(v)), "Incomplete choices");
    check([50,60,70,80,90,100].includes(confidence), "Invalid confidence");
    check([forecastHidden,forecastShown].every(v =>
      Number.isInteger(v) && v >= 0 && v <= 100), "Forecasts must be whole percentages");
    check(typeof hide === "boolean", "Missing disclosure decision");
    const hidden = blind(s), visible = shown(s,first);
    const paid = hide ? s.price : 0;
    const earned = final === s.best ? bonus : 0;
    const rates = chances(s,first);
    return {
      hidden, visible, received:hide ? hidden : visible, paid, earned,
      balance:endowment + earned - paid, rates,
      expectedGap: forecastHidden - forecastShown,
      ruleGap: rates.hidden - rates.visible
    };
  }
  function receipt(s, answers) {
    const r = finish(s,answers);
    return {
      format:"before-you-tell-me-v1", source:"local_illustration",
      menu:s.menu, swapped:Number(s.swap), amount_eur:s.amount,
      A_bp:s.A.bp, A_flat_cents:s.A.fixed, B_bp:s.B.bp, B_flat_cents:s.B.fixed,
      offer_cents:s.price, draw:s.draw, first:answers.first, confidence_pct:answers.confidence,
      expected_shown_pct:answers.forecastShown, expected_hidden_pct:answers.forecastHidden,
      hide:Number(answers.hide), received:r.received, final:answers.final, cheaper:s.best,
      shown:r.visible, hidden:r.hidden, rule_shown_pct:r.rates.visible, rule_hidden_pct:r.rates.hidden,
      paid_cents:r.paid, bonus_cents:r.earned, balance_cents:r.balance
    };
  }
  const api = {scenario,sample,other,blind,shown,chances,finish,receipt,prices,
               endowment,bonus,menuCount:menus.length};
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.DisclosureTrial = api;
})(typeof window === "object" ? window : null);
