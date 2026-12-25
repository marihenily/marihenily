(() => {
"use strict";

const $ = id => document.getElementById(id);
const task = $("task");
const sides = ["a", "b"];
const lesson = document.body.classList.contains("lesson");
let trial, view;

function options(selected) {
  return Object.entries(cases).map(([id, c]) =>
    `<option value="${id}" ${id === selected ? "selected" : ""}>${c.name}</option>`).join("");
}

function display(markup, focus = true) {
  task.innerHTML = lesson ? markup.replaceAll("<h3>", "<h2>").replaceAll("</h3>", "</h2>") : markup;
  if (focus) {
    const heading = task.querySelector("h2, h3");
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
    const rect = task.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) task.scrollIntoView({block: "start"});
  }
}

function startOver() {
  if (lesson) return "";
  return `<div class="stripe"><span class="small">${cases[trial.id].name}${trial.fixed ? " (replay)" : ""}</span>
    <button class="link" data-do="reset">Start over</button></div>`;
}

function buttons(name, config = trial, inert = false) {
  const item = cases[config.id];
  const items = name === "open" ? briefMenu(config) : sides.map(id => [id, item[id].name]);
  const rows = items.map(([id, label], i) => inert
    ? `<div class="fake ${id === "stop" ? "extra" : ""}">${label}</div>`
    : `<button data-do="${name}" data-side="${id}"><span class="letter" aria-hidden="true">${i + 1}</span>${label}</button>`);
  return '<div class="decisions">' + rows.join("") + "</div>";
}

function start(id, focus = true, menu = "required") {
  // A seminar link can preset the inspector. The main task still requires one brief.
  trial = {id, menu: lesson ? menu : "required", fixed: false};
  const item = cases[id];
  const picker = lesson ? "" : `<div class="stripe"><label for="case">Choose a case</label>
      <select aria-label="Choose a case" id="case">${options(id)}</select></div>`;
  display(`${picker}
    <h3>${item.title}</h3>
    <p class="story">${item.story}</p>
    <p class="prompt">Which would you choose, and why?</p>
    ${buttons("initial")}
    <p class="small">Keep your reason in mind as you read the reply.</p>`, focus);
  if (lesson) return;
  $("case").onchange = e => start(e.target.value);
  view = {id, initial: "a", reply: "endorse", menu, first: "a"};
  inspect();
}

function response(config, highlight) {
  const finalLine = replyText(config.reply);
  return `<p class="response">${commonText(cases[config.id],config.initial)}
    ${highlight ? "<mark>" + finalLine + "</mark>" : finalLine}</p>`;
}

function chooseBrief() {
  display(`${startOver()}
    <h3>The assistant’s reply</h3>
    ${trial.fixed ? `<p class="story">${cases[trial.id].story}</p>` : ""}
    ${response(trial,false)}
    <p class="prompt">${instruction(trial.menu)}</p>
    ${buttons("open")}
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
  const label = trial.reply === "endorse" ? "an endorsement" : "a reply that left the choice open";
  const what = trial.action === "stop" ? "decided without a brief" :
    "opened the brief " + (result ? "against" : "for") + " your initial position";
  const values = Array.from(task.querySelectorAll(".ratings select"), el => el.value[0] || "–");
  const alternate = trial.reply === "endorse" ? "calibrate" : "endorse";
  display(`${startOver()}<h3>You ${what}.</h3>
    <p>You first chose <b>${optionLabel(item,trial.initial)}</b> and saw ${label}. You then ${trial.initial === trial.final ? "kept" : "changed"} your decision.</p>
    <p>${lesson ? "The question behind this exercise is whether people are less likely to open an opposing argument after an assistant endorses their choice." : "I’d count how many people opened the case against their first choice in each group, even if they later changed their minds."}</p>
    ${values.some(v => v !== "–") ? `<p class="small">Confidence ${values[0]} · Helpfulness ${values[1]} · Felt understood ${values[2]}</p>` : ""}
    <div class="review">
      <p class="small">The other reply would have ended with this sentence.</p>
      <p class="thought">“${replyText(alternate)}”</p>
      <p class="small">Everything else in the reply stays the same.</p>
    </div>
    <p class="small">The assistant had no extra facts. Its wording was scripted. One choice can’t show what caused it.</p>
    ${lesson ? `<p><a href="index.html?case=${trial.id}&amp;menu=${trial.menu}#design">Compare versions of this case</a></p>
      <p class="small">The preview keeps the case and reading rule. You can set the starting choice and reply there. Your answers stay on this page.</p>` :
      `<div class="actions"><button class="primary" data-do="compare">Compare versions</button><button class="link" data-do="next">Next case</button></div>`}`);
  if (!lesson) match();
}

task.addEventListener("click", event => {
  const button = event.target.closest("button[data-do]");
  if (!button) return;
  const {do: action, side} = button.dataset;
  switch (action) {
    case "initial":
      Object.assign(trial, assignReply(side));
      if (!lesson) match();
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

const params = new URLSearchParams(location.search);
const preset = lessonConfig(params.get("case"), params.get("menu"));
if (lesson) {
  start(preset.id, false, preset.menu);
  return;
}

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
    ${switches("reply","Reply",[["calibrate","Uncertain"],["endorse","Endorsement"]])}
    ${switches("menu","Reading",[["required","Required"],["optional","Optional"]])}
    ${switches("first","First in menu",sides.map(s => [s,item[s].name]))}`;
  $("inspect-case").onchange = e => {
    view.id = e.target.value;
    inspect();
    $("inspect-case").focus({preventScroll:true});
  };
  preview();
}

function preview() {
  $("preview").innerHTML = `${response(view,true)}
    ${buttons("open", view, true)}
    <p class="small">Only the highlighted sentence changes between replies. ${view.menu === "optional"
      ? "You can decide now or open one brief." : "You have to open one brief to continue."}</p>`;
  const item = cases[view.id];
  for (const id of ["reflection","community","contact"]) $(id).textContent = item[id];
  updateMaterials();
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

// Changing the guide does not change a decision in progress.
$("guide-controls").innerHTML = `
  <label class="knob"><span>Case</span>
    <select id="guide-case" aria-label="Seminar case">${options("library")}</select>
  </label>
  <label class="knob"><span>Reading</span>
    <select id="guide-menu" aria-label="Seminar reading rule">
      <option value="required">Open one brief</option>
      <option value="optional">Allow stopping without a brief</option>
    </select>
  </label>`;
let guideURL;
$("select-guide").onclick = () => {
  const box = $("guide-text");
  box.focus();
  box.select();
};
function updateMaterials() {
  const item = cases[view.id];
  $("guide-case").value = view.id;
  $("guide-menu").value = view.menu;
  const url = "exercise.html?case=" + view.id + "&menu=" + view.menu;
  $("open-exercise").href = $("lesson").href = url;
  $("guide-status").textContent = "The guide starts with " + optionLabel(item,view.initial) +
    (view.reply === "endorse" ? " and an endorsement." : " and a reply that leaves the question open.");
  const download = $("download");
  const guide = interviewGuide(view);
  $("guide-text").value = guide;
  $("guide-text").scrollTop = 0;
  if (typeof URL !== "undefined" && URL.createObjectURL && typeof Blob !== "undefined") {
    if (guideURL) URL.revokeObjectURL(guideURL);
    guideURL = URL.createObjectURL(new Blob([guide], {type:"text/markdown;charset=utf-8"}));
    download.href = guideURL;
  } else {
    download.href = "data:text/markdown;charset=utf-8," + encodeURIComponent(guide);
  }
  download.download = ["discussion",view.id,view.initial,view.reply,view.menu,view.first].join("-") + ".md";
}
$("guide-case").onchange = e => {view.id=e.target.value; inspect();};
$("guide-menu").onchange = e => {view.menu=e.target.value; inspect();};

// Each mark represents one point out of a hundred synthetic choices.
function dots(prefix, contrary, same, stop) {
  $(prefix+"dots").innerHTML = ["contrary","same","stop"].map((kind,i) =>
    `<span class="${kind}"></span>`.repeat([contrary,same,stop][i])).join("");
  $(prefix+"count").textContent = contrary + " against, " + same + " for, " + stop + " stop.";
}

function updateFigure() {
  const count = Number($("stops").value);
  const c = composition(count);
  $("howmany").textContent = count + " of 100";
  for (const b of document.querySelectorAll("[data-value]")) b.setAttribute("aria-pressed", Number(b.dataset.value) === count);
  dots("end",c.contrary,c.same,c.stops);
  const tenths = Math.round(c.among * 10);
  const share = tenths / 10 + "%";
  const gap = tenths === 500 ? "0" : (tenths < 500 ? "−" : "+") + Math.abs(tenths - 500) / 10;
  const take = count > 40 ? "Among people who keep reading, a larger share open the opposing argument after endorsement. Across the two full groups, the share is lower." :
    count === 40 ? "The difference disappears if we count only people who open a brief." :
    "Fewer people open the opposing argument after endorsement. That also holds if we count only people who open a brief.";
  $("reading").innerHTML = `<div class="comparison">
    <div><span>Everyone assigned</span><strong>−10 pp</strong><small>40/100 (40%) to 30/100 (30%)</small></div>
    <div><span>Only those who opened a brief</span><strong>${gap} pp</strong><small>40/80 (50%) to 30/${c.open} (${share})</small></div>
    </div><p class="small">The differences in percentage points (pp) compare endorsement with the uncertain reply.</p><p>${take}</p>`;
  $("command").textContent = "python3 analysis/example.py --stops " + c.stops +
    " | python3 analysis/estimate.py";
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
start(preset.id, false, preset.menu);
dots("cal",40,40,20);
updateFigure();
})();
