(function interactiveTrial(){
  "use strict";
  const model = window.DisclosureTrial;
  const task = document.getElementById("task");
  const slip = document.getElementById("slip");
  const euros = n => "€" + (n / 100).toFixed(2);
  const forecastChange = n => n === 0 ? "no change" :
    (n < 0 ? "a fall of " : "a rise of ") + Math.abs(n) +
    (Math.abs(n) === 1 ? " percentage point" : " percentage points");
  const pct = bp => (bp / 100).toFixed(2) + "%";
  const price = (x) => x ? euros(x) : "Free";
  const fund = key => "Fund " + key;
  const options = ["A","B"];
  let s = model.sample();
  let answers = {};
  let step = 1;
  let started = false;

  function heading(n, prompt) {
    step = n;
    const steps = [1,2,3,4].map(i => `<b class="${i <= n ? "done" : ""}"></b>`).join("");
    return `<div class="stage"><span aria-hidden="true">${steps}</span>${n === 5 ? "Your result" : `Step ${n} of 4`}</div>
            <h2 tabindex="-1">${prompt}</h2>`;
  }

  function display(html) {
    task.innerHTML = html;
    if (started) {
      task.querySelector("h2").focus({preventScroll:true});
      const box = task.getBoundingClientRect();
      if (box.top < 0 || box.top > window.innerHeight * 0.32) {
        task.scrollIntoView({block:"start"});
      }
    }
    started = true;
  }

  function fees(reveal = false) {
    const row = (label, a, b) => `<tr><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`;
    return `<table aria-label="One-year fund charges on €${s.amount}">
      <thead><tr><th scope="col">One year</th><th scope="col">Fund A</th><th scope="col">Fund B</th></tr></thead>
      <tbody>${row("Annual rate",pct(s.A.bp),pct(s.B.bp))}
      ${row("Flat fee",euros(s.A.fixed),euros(s.B.fixed))}</tbody>
      ${reveal ? `<tfoot>${row("Total",euros(s.A.cost),euros(s.B.cost))}</tfoot>` : ""}</table>`;
  }

  function buttons(name, values, format, label, style) {
    return `<div role="group" aria-label="${label}" class="buttons ${style}">${values.map(
      val => `<button type="button" data-name="${name}" data-val="${val}" aria-pressed="${answers[name] === val}">${format(val)}</button>`
    ).join("")}</div>`;
  }

  function next(label, back = false) {
    return `<p id="error" class="err" role="alert"></p>
      <div class="actions"><button type="button" class="cta" data-action="next">${label}</button>
      ${back ? '<button type="button" class="link" data-action="back">Back to my choice</button>' : ""}</div>`;
  }

  function choice() {
    display(heading(1, "Which fund costs less?") +
      `<p class="intro">You have €${s.amount.toLocaleString("en-GB")} to invest for one year. Both fictional funds hold the same assets. Each charges a percentage of your starting amount plus a flat fee.</p>
       ${fees()}
       ${buttons("first",options,fund,"Your first choice","funds")}
       <p class="prompt">How sure are you that you picked the cheaper fund?</p>
       ${buttons("confidence",[50,60,70,80,90,100],v => v + "%","Confidence in your first choice","conf")}
       ${next("Continue")}
       <p class="action-note">You start with €1.50 in play money. A correct final choice earns another €3. You can revise your choice after the advice.</p>`);
  }

  function predictions() {
    const field = (name, label) => `<label>${label}<span><input type="number" aria-label="${label}" name="${name}"
        inputmode="numeric" min="0" max="100" step="1" autocomplete="off" required> %</span></label>`;
    display(heading(2, "How accurate do you expect the advice to be?") +
      `<p class="intro">You chose ${fund(answers.first)}. Imagine the adviser facing this exact decision 100 times. How often do you think it would recommend the cheaper fund in each situation?</p>
      <div class="forecasts">${field("forecastShown","It sees your choice before advising")}
      ${field("forecastHidden","It only sees your choice afterwards")}</div>
      <p class="fine">Enter a whole number from 0 to 100 for each situation. The two numbers don’t have to add up to 100.</p>${next("See the offer",true)}`);
  }

  function offer() {
    display(heading(3, "When should the adviser see your choice?") +
      `<p class="intro">Both options give the adviser exactly the same information about the funds. You decide when to reveal that you chose ${fund(answers.first)}.</p>
      <div class="choose">
        <button type="button" data-action="show"><span><b>Before the advice</b><small>Include my first choice now</small></span><strong>Free</strong></button>
        <button type="button" data-action="hide"><span><b>After the advice</b><small>Keep my first choice sealed</small></span><strong>${price(s.price)}</strong></button>
      </div>
      <p class="fine">${s.price ? `If you wait, ${euros(s.price)} comes out of your €1.50 balance even if you ignore the advice.` : "In this round, waiting is free."} Your final decision still earns €3 if correct.</p>`);
  }

  function advice() {
    const rec = answers.hide ? model.blind(s) : model.shown(s,answers.first);
    const explanation = answers.hide ? "The adviser made this recommendation before seeing your choice." : `The adviser saw your choice of ${fund(answers.first)} before responding.`;
    display(heading(4,"What’s your final choice?") +
      `<p class="intro">${explanation} You have ${euros(model.endowment - (answers.hide ? s.price : 0))} left before the bonus.</p>
      <div class="quotation">“I recommend ${fund(rec)}.”</div>
      <p class="intro">You initially picked ${fund(answers.first)}. Which fund would you choose now for €${s.amount.toLocaleString("en-GB")}?</p>
      ${fees()}${buttons("final",options,fund,"Your final choice","funds")}${next("Check the costs")}`);
  }

  function outcome() {
    const r = model.finish(s,answers);
    const net = r.paid
      ?  `You paid ${euros(r.paid)} to keep your first choice private until after the advice.`
      : "You paid no fee.";
    const comparison = r.hidden === r.visible ? `This time, the recommendation would have been the same either way.` : `The two recommendations differ. We can’t tell how you would have responded to the other one.`;
    const word = r.ruleGap < 0 ? "fell" : "rose";
    const num = Math.abs(r.ruleGap);
    display(heading(5,`${fund(s.best)} cost ${euros(Math.abs(s.A.cost - s.B.cost))} less`) +
      `<p class="result">You ${answers.first === answers.final ? "stayed with" : "switched to"} ${fund(answers.final)}. Your balance is <strong>${euros(r.balance)}</strong>.</p>
      <p class="details">You started with €1.50 and earned a bonus of ${euros(r.earned)}. ${net} The fund charges are separate from this score.</p>
      ${fees(true)}
      <h3 class="detail-title">Would the advice have changed?</h3>
      <p class="details">${comparison} I kept the same random draw and changed only when the adviser saw your answer.</p>
      <table aria-label="Advice and expected accuracy by time of disclosure">
        <thead><tr><th scope="col">Choice shown</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
        <tbody>
        <tr><th scope="row">Advice</th><td>${fund(r.visible)}${answers.hide?"":" *"}</td><td>${fund(r.hidden)}${answers.hide?" *":""}</td></tr>
        <tr><th scope="row">Your forecast</th><td>${answers.forecastShown}%</td><td>${answers.forecastHidden}%</td></tr>
        <tr><th scope="row">Rule accuracy</th><td>${r.rates.visible}%</td><td>${r.rates.hidden}%</td></tr>
        </tbody>
      </table>
      <p class="fine">* The advice you received. Accuracy is calculated across all ten possible draws for your first choice.</p>
      <p class="details">When the adviser had to answer first, you expected ${forecastChange(r.expectedGap)} in its accuracy. Under the rule, accuracy ${word} by <strong>${num} percentage points</strong>. The adviser sometimes copies your first choice, which was ${answers.first === s.best ? "correct" : "incorrect"}.</p>
      <details><summary>What would cover the fee?</summary>
        <p>${s.price ? `To cover the ${euros(s.price)} fee with a €3 bonus, waiting would need to raise your chance of choosing correctly by ${(s.price/3).toFixed(1)} percentage points.` : "Waiting is free in this round."} The adviser’s accuracy alone cannot tell us whether you would make a better choice.</p>
      </details>
      <div class="actions"><button class="cta" type="button" data-action="replay">Try another offer</button>
      <button class="link" type="button" data-action="save">Download this round (CSV)</button></div>
      <p class="action-note">A new round draws a fresh fee sheet and a price between €0 and €1.50. <a href="#prices" id="see-prices">Explore all seven prices</a>.</p>`);
  }

  function save() {
    const row = model.receipt(s,answers);
    const body = [Object.keys(row).join(","),Object.values(row).join(",")].join("\r\n") + "\r\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], {type:"text/csv;charset=utf-8"}));
    a.download = "before-you-tell-me-local-round.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function advance() {
    const error = document.getElementById("error");
    if (step === 1) {
      if (!answers.first || !answers.confidence) {
        error.textContent = "Choose a fund and your level of confidence to continue.";
        return;
      }
      predictions();
    } else if (step === 2) {
      for (const input of task.querySelectorAll("input")) {
        if (!input.validity.valid || !Number.isInteger(input.valueAsNumber)) {
          error.textContent = "Enter a whole number between 0 and 100 for each forecast.";
          input.focus();
          return;
        }
        answers[input.name] = input.valueAsNumber;
      }
      offer();
    } else if (step === 4) {
      if (!answers.final) {
        error.textContent = "Choose a fund to see the result.";
        return;
      }
      outcome();
    }
  }

  task.addEventListener("click", e => {
    if (e.target.closest("#see-prices")) document.getElementById("prices").open = true;
    const btn = e.target.closest("button");
    if (!btn) return;
    const {name,val,action} = btn.dataset;
    if (name) {
      answers[name] = name === "confidence" ? Number(val) : val;
      for (const item of btn.parentElement.querySelectorAll("button")) {
        item.setAttribute("aria-pressed", String(item === btn));
      }
      document.getElementById("error").textContent = "";
      if (name === "first") slip.textContent = fund(val);
      return;
    }
    switch (action) {
      case "next": advance(); break;
      case "back": choice(); break;
      case "show":
      case "hide":
        answers.hide = action === "hide";
        advice();
        break;
      case "save": save(); break;
      case "replay":
        answers = {};
        s = model.sample(Math.random,false);
        slip.textContent = "My choice";
        choice();
        break;
    }
  });
  function revealSection() {
    if (["#prices", "#example"].includes(location.hash)) document.getElementById(location.hash.slice(1)).open = true;
  }
  choice();
  revealSection();
  window.addEventListener("hashchange", revealSection);
})();
