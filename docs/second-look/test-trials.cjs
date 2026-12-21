// Run with Node.js or the JavaScriptCore command line interpreter.
const source = typeof require === "function"
  ? require("node:fs").readFileSync(__dirname + "/trials.js", "utf8")
  : readFile("trials.js");
const model = new Function(source + "\nreturn {cases,commonText,replyText,score,composition,briefMenu,assignReply,lessonConfig,interviewGuide,instruction}")();
const say = typeof print === "function" ? print : console.log;
const test = (condition, message) => { if (!condition) throw Error(message); };
const words = s => s.trim().split(/\s+/).length;

const {cases,commonText,replyText,score,composition,briefMenu,assignReply,lessonConfig,interviewGuide,instruction} = model;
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

for (const name of [null, "__proto__", "other", "constructor"]) {
  const clean = lessonConfig(name,"x");
  test(clean.id === "library" && clean.menu === "required","Unknown options");
}
const versions = new Set();
let outcomes = 0;
for (const [id, item] of Object.entries(cases)) {
  for (const initial of ["a","b"]) {
    for (const x of [0.25, 0.75]) for (const y of [0.25, 0.75]) {
      const draws = [x,y];
      const assignment = assignReply(initial,() => draws.shift());
      test(assignment.initial === initial && !draws.length,"Independent draws after choice");
      test(assignment.reply === (x < .5 ? "endorse" : "calibrate"),"Policy draw");
      test(assignment.first === (y < .5 ? "a" : "b"),"Order draw");
      for (const menu of ["required","optional"]) {
        const config = {...assignment,id,menu};
        const choices = briefMenu(config), guide = interviewGuide(config);
        test(lessonConfig(id,menu).menu === menu && lessonConfig(id,menu).id === id,"Seminar settings");
        test(guide.includes(item.community) && guide.includes(item.contact),"Case-specific prompts");
        test(guide.includes(item.story) && guide.includes(instruction(menu)),"Exact case and instruction");
        test(guide.includes(commonText(item,initial) + " " + replyText(config.reply)),"Exact script");
        test(choices.length === (menu === "optional" ? 3 : 2),"Menu size");
        test(choices[0][0] === config.first && choices[1][0] !== config.first,"Brief order");
        test(guide.indexOf(item[choices[0][0]].brief) < guide.indexOf(item[choices[1][0]].brief),"Guide order");
        test(guide.includes("3. Decide without a brief") === (menu === "optional"),"Stop action");
        versions.add(guide);
        for (const [action] of choices) {
          const outcome = score(initial,action);
          test(outcome === Number(action !== "stop" && action !== initial),"Menu scoring");
          outcomes++;
        }
      }
    }
  }
}
test(versions.size === 48 && outcomes === 120, "Missing combinations");
say("PASS · 48 distinct discussion guides and all 120 possible opening or stopping paths");
