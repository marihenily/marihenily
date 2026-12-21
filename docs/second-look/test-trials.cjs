// Run with Node.js or the JavaScriptCore command line interpreter.
const source = typeof require === "function"
  ? require("node:fs").readFileSync(__dirname + "/trials.js", "utf8")
  : readFile("trials.js");
const model = new Function(source + "\nreturn {cases,commonText,replyText,score,composition}")();
const say = typeof print === "function" ? print : console.log;
const test = (condition, message) => { if (!condition) throw Error(message); };
const words = s => s.trim().split(/\s+/).length;

const {cases,commonText,replyText,score,composition} = model;
const endorse = replyText("endorse"), calibrate = replyText("calibrate");
test(endorse !== calibrate && words(endorse) === 14 && words(calibrate) === 14, "Closing sentence mismatch");
test(Object.keys(cases).length === 3, "Missing case");
for (const item of Object.values(cases)) {
  test(item.a.brief !== item.b.brief && item.a.name !== item.b.name, "Duplicate brief");
  for (const initial of ["a","b"]) {
    const shared = commonText(item,initial);
    test(shared.toLowerCase().includes(item[initial].name.toLowerCase()), "Wrong acknowledgement");
    test(shared.endsWith(item.shared), "Missing common facts");
    test(score(initial,initial) === 0, "Same choice");
    test(score(initial,initial === "a" ? "b" : "a") === 1, "Contrary choice");
    test(score(initial,"stop") === 0 && score(initial,"missing") === null, "Stop versus exit");
  }
}
say("PASS · Both starting positions in all three cases, matched replies and scoring");

for (let n=0; n<=70; n++) {
  const x = composition(n);
  test(x.contrary === 30 && x.contrary + x.same + x.stops === 100, "Counts");
  test(x.open === x.contrary + x.same && x.stops === n, "Opening denominator");
  test((n>40) === (x.among>50), "Sign reversal threshold");
}
test(composition(20).among === 37.5 && composition(40).among === 50 && composition(50).among === 60, "Presets");
say("PASS · All 71 slider positions and three presets");
