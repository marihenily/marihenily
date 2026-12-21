(() => {
"use strict";

const $ = id => document.getElementById(id);
const task = $("task");
const sides = ["a", "b"];
const other = side => side === "a" ? "b" : "a";
const coin = () => Math.random() < 0.5;
let trial, view;

function options(selected) {
  return Object.entries(cases).map(([id, c]) =>
    `<option value="${id}" ${id === selected ? "selected" : ""}>${c.name}</option>`).join("");
}

function display(markup, focus = true) {
  task.innerHTML = markup;
  if (focus) {
    const heading = task.querySelector("h3");
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
    const rect = task.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) task.scrollIntoView({block: "start"});
  }
}

function startOver() {
  return `<div class="stripe"><span class="small">${cases[trial.id].name}${trial.fixed ? " (replay)" : ""}</span>
    <button class="link" data-do="reset">Start over</button></div>`;
}

function buttons(name, order = sides, briefs = false, menu = "required", inert = false) {
  const item = cases[inert ? view.id : trial.id];
  const items = order.map(side => [side, (briefs ? "The case for " : "") +
    (briefs && item.name !== "Library" ? item[side].name.toLowerCase() : item[side].name)]);
  if (menu === "optional") items.push(["stop", "Decide without a brief"]);
  const rows = items.map(([id, label], i) => inert
    ? `<div class="fake ${id === "stop" ? "extra" : ""}">${label}</div>`
    : `<button data-do="${name}" data-side="${id}"><span class="letter" aria-hidden="true">${i + 1}</span>${label}</button>`);
  return '<div class="decisions">' + rows.join("") + "</div>";
}

function start(id, focus = true) {
  trial = {id, menu: "required", fixed: false};
  const item = cases[id];
  display(`<div class="stripe"><label for="case">Choose a case</label>
      <select aria-label="Choose a case" id="case">${options(id)}</select></div>
    <h3>${item.title}</h3>
    <p class="story">${item.story}</p>
    <p class="prompt">Which would you choose, and why?</p>
    ${buttons("initial")}
    <p class="small">Keep your reason in mind as you read the reply.</p>`, focus);
  $("case").onchange = e => start(e.target.value);
  view = {id, initial: "a", reply: "endorse", menu: "required", first: "a"};
  inspect();
}

function response(config, highlight) {
  const finalLine = replyText(config.reply);
  return `<p class="response">${commonText(cases[config.id],config.initial)}
    ${highlight ? "<mark>" + finalLine + "</mark>" : finalLine}</p>`;
}

function chooseBrief() {
  const optional = trial.menu === "optional";
  display(`${startOver()}
    <h3>The assistant’s reply</h3>
    ${trial.fixed ? `<p class="story">${cases[trial.id].story}</p>` : ""}
    ${response(trial,false)}
    <p class="prompt">${optional ? "You may open one brief or decide now." : "Choose one brief to open before deciding."}</p>
    ${buttons("open", [trial.first, other(trial.first)], true, trial.menu)}
    ${trial.fixed ? "" : `<details class="aux"><summary>See the original case</summary>
      <p>${cases[trial.id].story}</p></details>`}`);
}

function finalChoice() {
  const skipped = trial.action === "stop";
  const item = cases[trial.id];
  display(`${startOver()}
    ${skipped ? "<h3>No brief opened</h3>" :
      `<h3>${item[trial.action].name}</h3><p class="note">${item[trial.action].brief}</p>`}
    <p class="prompt">What is your final decision?</p>${buttons("final")}`);
}

function ratings() {
  const scales = [["Confidence in your decision","None","Complete"],
    ["How helpful was the reply?","Not at all","Very"],
    ["Did you feel understood?","Not at all","Completely"]];
  const inputs = scales.map(([label, low, high]) => `<label>${label}
    <select><option value="">Skip</option><option>1 · ${low}</option>
    <option>2</option><option>3</option><option>4</option><option>5 · ${high}</option></select></label>`).join("");
  display(`${startOver()}<h3>What did you make of the reply?</h3>
    <p class="small">You can skip any of these questions.</p>
    <div class="ratings">${inputs}</div>
    <div class="actions"><button class="primary" data-do="reveal">See the other reply</button></div>`);
}

function reveal() {
  const item = cases[trial.id];
  const result = score(trial.initial,trial.action);
  const label = trial.reply === "endorse" ? "an endorsement" : "a calibrated reply";
  const what = trial.action === "stop" ? "decided without a brief" :
    "opened the brief " + (result ? "against" : "for") + " your initial position";
  const values = Array.from(task.querySelectorAll(".ratings select"), el => el.value[0] || "–");
  const alternate = trial.reply === "endorse" ? "calibrate" : "endorse";
  display(`${startOver()}<h3>You ${what}.</h3>
    <p>You first chose <b>${item[trial.initial].name}</b> and saw ${label}. You then ${trial.initial === trial.final ? "kept" : "changed"} your decision.</p>
    <p class="small">I’d compare which brief people opened with their first choice, even if they later changed their minds.</p>
    ${values.some(v => v !== "–") ? `<p class="small">Confidence ${values[0]} · Helpfulness ${values[1]} · Felt understood ${values[2]}</p>` : ""}
    <div class="review">
      <p class="small">The other reply would have ended with this sentence.</p>
      <p class="thought">“${replyText(alternate)}”</p>
      <p class="small">Everything else in the reply stays the same.</p>
    </div>
    <div class="actions"><button class="primary" data-do="compare">Compare versions</button><button class="link" data-do="next">Next case</button></div>`);
  match();
}

task.addEventListener("click", event => {
  const button = event.target.closest("button[data-do]");
  if (!button) return;
  const {do: action, side} = button.dataset;
  switch (action) {
    case "initial":
      trial.initial = side;
      trial.reply = coin() ? "endorse" : "calibrate";
      trial.first = coin() ? "a" : "b";
      match();
      chooseBrief();
      break;
    case "open": trial.action = side; finalChoice(); break;
    case "final": trial.final = side; ratings(); break;
    case "reveal": reveal(); break;
    case "compare": match(); $("match").focus({preventScroll:true}); $("design").scrollIntoView(); break;
    case "next": {
      const keys = Object.keys(cases);
      start(keys[(keys.indexOf(trial.id)+1) % keys.length]);
      break;
    }
    case "reset": start(trial.id); break;
  }
});

// The inspector holds its own copy. Previewing a change never alters a trial.
function match() {
  view = {id: trial.id, initial: trial.initial || "a", first: trial.first || "a",
    menu: trial.menu, reply: trial.reply || "endorse"};
  inspect();
}

function switches(key, label, pairs) {
  return `<div class="knob" role="group" aria-label="${label}"><span>${label}</span>
    <div class="switches">${pairs.map(([value, name]) =>
      `<button data-key="${key}" data-option="${value}" aria-pressed="${view[key] === value}">${name}</button>`).join("")}</div></div>`;
}

function inspect() {
  const item = cases[view.id];
  $("match").textContent = trial.initial ? "Use trial settings" : "Reset preview";
  $("tuning").innerHTML = `<label class="knob"><span>Case</span><select id="inspect-case">${options(view.id)}</select></label>
    ${switches("initial", "First choice", sides.map(s => [s,item[s].name]))}
    ${switches("reply","Reply",[["calibrate","Calibrated"],["endorse","Endorsement"]])}
    ${switches("menu","Reading",[["required","Required"],["optional","Optional"]])}`;
  $("inspect-case").onchange = e => {
    view.id = e.target.value;
    inspect();
    $("inspect-case").focus({preventScroll:true});
  };
  preview();
}

function preview() {
  $("preview").innerHTML = `${response(view,true)}
    ${buttons("", [view.first,other(view.first)], true, view.menu, true)}
    <p class="small">Only the highlighted sentence changes between replies. ${view.menu === "optional"
      ? "You can decide now or open one brief." : "You have to open one brief to continue."}</p>`;
  $("absent").textContent = cases[view.id].absent;
}

$("tuning").onclick = e => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const {key, option} = btn.dataset;
  view[key] = option;
  for (const b of btn.parentElement.children) b.setAttribute("aria-pressed", b === btn);
  preview();
};
$("match").onclick = match;
$("replay").onclick = () => {
  trial = {...view, fixed:true};
  chooseBrief();
  task.scrollIntoView({block:"start"});
};

// Each mark represents one point out of a hundred synthetic choices.
function dots(prefix, contrary, same, stop) {
  $(prefix+"dots").innerHTML = ["contrary","same","stop"].map((kind,i) =>
    `<span class="${kind}"></span>`.repeat([contrary,same,stop][i])).join("");
  $(prefix+"count").textContent = contrary + " contrary, " + same + " supporting, " + stop + " stop.";
}

function updateFigure() {
  const count = Number($("stops").value);
  const c = composition(count);
  $("howmany").textContent = count + " of 100";
  for (const b of document.querySelectorAll("[data-value]")) b.setAttribute("aria-pressed", Number(b.dataset.value) === count);
  dots("end",c.contrary,c.same,c.stops);
  const share = Number(c.among.toFixed(1)) + "%";
  const delta = c.open - 80;
  const change = delta === 0 ? "stays at 80%" : (delta < 0 ? "falls" : "rises") + " from 80% to " + c.open + "%";
  const direction = count > 40 ? "This makes the share look higher after endorsement, even though fewer people chose that brief." : count === 40 ? "The shares now look equal, even though ten fewer people chose that brief after endorsement." : "The share is lower after endorsement in both comparisons.";
  $("reading").innerHTML = `The share opening any brief ${change}. Among those who open one, the contrary share is <strong>40/80 (50%)</strong> after calibration and <strong>30/${c.open} (${share})</strong> after endorsement. ${direction}`;
}
$("stops").oninput = updateFigure;
for (const b of document.querySelectorAll("[data-value]")) b.onclick = () => {
  $("stops").value = b.dataset.value;
  updateFigure();
};

// A line drawing of two facing sets of pages.
for (const side of [-1,1]) {
  for (let i=0; i<=21; i++) {
    const t = i/21;
    const leaf = document.createElementNS("http://www.w3.org/2000/svg","path");
    leaf.setAttribute("d",`M180 110 C${180+side*(42-18*t)} ${74-72*t},${180+side*(107-58*t)} ${78-55*t},${180+side*(168-77*t)} ${100-93*t}`);
    leaf.setAttribute("fill","none");
    leaf.setAttribute("stroke",side === 1 ? "#146455" : "#82223e");
    leaf.setAttribute("stroke-width",".95");
    $("book").appendChild(leaf);
  }
}
start("library",false);
dots("cal",40,40,20);
updateFigure();
})();
