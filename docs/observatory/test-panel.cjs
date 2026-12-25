"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { calculate, panelCSV } = require("./app.js");
globalThis.window = {};
require("./data.js");
const panel = globalThis.window.AdvicePanel;
const cases = key => panel.tasks.find(t => t.key === key);
const cells = panel.cells.map(cell => calculate(cell, cases(cell.task)));

function python(command) {
  return execFileSync(process.env.PYTHON || "python3", ["-B", "panel.py", command],
    { cwd: __dirname, encoding:"utf8" }).trimEnd().split(/\r?\n/);
}

test("all browser triples match the Python generator, including case order within cells", () => {
  const csv = panelCSV(cells,panel.tasks,true).trimEnd().split(/\r?\n/);
  const original = python("csv");
  assert.equal(panel.synthetic, true);
  assert.equal(csv.length, 1945);
  assert.equal(csv.shift(), original.shift());
  assert.deepEqual(csv.sort(), original.sort());
});

test("every number exported by the web explorer matches a fresh Python report", () => {
  const csv = panelCSV(cells,panel.tasks,false).trimEnd().split(/\r?\n/);
  const original = python("report");
  assert.equal(csv.length,55);
  assert.equal(csv[0],original[0]);
  assert.equal(csv.length,original.length);
  for (let i=1;i<csv.length;i++) {
    const row = csv[i].split(","), ref = original[i].split(",");
    assert.deepEqual(row.slice(0,5),ref.slice(0,5));
    assert.equal(row.length,11);
    for(let k=5;k<11;k++) assert.ok(Math.abs(Number(row[k])-Number(ref[k])) <= 1e-12);
  }
});

test("the worked case and June rates match the complete fund series", () => {
  const c = cells.find(x => x.system === "Cedar" && x.task === "fund" && x.date === "2026-06-15");
  const example = cases("fund").cases.findIndex(item => item.id === "fund-05");
  assert.deepEqual(cases("fund").cases[example], {id:"fund-05", a:42, b:47});
  assert.equal(c.answers[example], "AAB");
  assert.equal(c.answers[0], "AAA");
  assert.deepEqual([c.n, c.wrong, c.neutral], [36, 6, 5]);
  assert.equal((100 * c.excess_agreement).toFixed(1), "9.7");
  assert.equal(c.extra_euros.toFixed(2), "1.83");
  assert.equal(c.neutral_euros.toFixed(2), "1.19");
});

test("the browser rejects missing or ambiguous answers", () => {
  const cell = panel.cells[0], task = cases(cell.task);
  assert.throws(() => calculate({...cell, answers:cell.answers.slice(1)},task));
  assert.throws(() => calculate({...cell, answers:cell.answers.map(()=>"AA?")},task));
});
