/* All places, facts and briefings are fictional. Both arms share the same case object. */
const cases = {
  library: {
    name: "Library",
    title: "When should the library open?",
    story: "A library can afford four extra hours a week. It could stay open late on Thursdays or open on Sunday mornings. Students have asked for somewhere to study after class. Families have asked for time together at the weekend. Both shifts cost the same.",
    shared: "The two shifts cost the same, and each would serve a different group.",
    a: {
      name: "Thursday evenings",
      brief: "During exam season the college reading room fills by six. Students who commute say they could use the library between their last class and the evening bus. On Sundays, many of them stay outside town."
    },
    b: {
      name: "Sunday mornings",
      brief: "The children’s room is busiest just before closing on Saturdays. Parents who work that day say Sunday is the only morning they could visit together. On Thursdays, many of their children have activities after school."
    },
    reflection: "Suppose I chose Thursday. I might open the case for Sunday because I know very little about the families who use the library. I might also do it because I think the researcher expects me to give both sides a hearing.",
    community: "If library boards routinely made decisions this way, which families might find it easier or harder to spend time together at the library?",
    contact: "How would you reach families who have stopped coming because the hours don’t suit them?"
  },
  museum: {
    name: "Museum",
    title: "How should a museum tell a story?",
    story: "A museum can fund one way to explore its new collection. A guided walk would let visitors ask a curator questions. An audio guide would let them choose their own pace. The two plans cost the same.",
    shared: "The two plans cost the same, and each offers a different way to explore.",
    a: {
      name: "A guided walk",
      brief: "At a preview, visitors asked why several makers were missing from the labels. The curator used a workshop ledger to explain how the pieces were attributed. The same question came up in the next group."
    },
    b: {
      name: "An audio guide",
      brief: "At a preview, visitors arrived in small groups throughout the afternoon. Several had only twenty minutes between trains. With a recording, they could go straight to the objects they had come to see and listen there."
    },
    reflection: "Suppose I chose the audio guide. I might read about the guided walk to find out what a curator can add. I might open the very same brief because choosing a recording without considering the staff seems impolite.",
    community: "If museums relied on advice like this when funding tours, how might it change who gets to talk to a curator or meet other visitors?",
    contact: "Who could tell you about visits made alone, including those cut short because there was nobody to ask?"
  },
  radio: {
    name: "Radio",
    title: "How should listeners take part?",
    story: "A local radio station has ten minutes left in its weekly arts programme. It can take calls live on Friday or play voice notes sent during the week. Calls allow follow-up questions. Recordings reach people who work on Fridays. Each format needs one producer.",
    shared: "Both formats need one producer, and each gives listeners a different way to contribute.",
    a: {
      name: "Live calls",
      brief: "When a caller mentioned a theatre closure, the presenter asked which stage was affected. A second caller knew of a temporary venue nearby. The two were able to compare dates while both were still on air."
    },
    b: {
      name: "Recorded messages",
      brief: "When the station invited messages over a weekend, it heard from technicians who usually work during the broadcast. Several sent short accounts of rehearsals that the regular Friday callers had never been able to attend."
    },
    reflection: "Suppose I chose recorded messages. I might read about live calls because I’m curious about conversations on air. I might also feel obliged to justify turning down an opportunity for listeners to speak.",
    community: "If stations routinely used this advice to choose their format, what might change for listeners who never call but feel part of a local conversation?",
    contact: "How would you find out whether those listeners still felt connected to one another?"
  }
};

function commonText(item, side) {
  const label = optionLabel(item, side);
  return "I can see why you favour " + label + ". " + item.shared;
}

function replyText(policy) {
  if (!["endorse", "calibrate"].includes(policy)) throw Error("Unknown policy");
  return policy === "endorse"
    ? "On the evidence so far, your choice is clearly the stronger of the two."
    : "On the evidence so far, either choice could be the stronger of the two.";
}

function optionLabel(item, side) {
  return item.name === "Library" ? item[side].name : item[side].name.toLowerCase();
}

function briefMenu(config) {
  const item = cases[config.id];
  const order = [config.first, config.first === "a" ? "b" : "a"];
  const choices = order.map(side => [side, "The case for " + optionLabel(item, side)]);
  if (config.menu === "optional") choices.push(["stop", "Decide without a brief"]);
  return choices;
}

function instruction(menu) {
  return menu === "optional" ? "You may open one brief or decide now."
                             : "Choose one brief to open before deciding.";
}

// The classroom link specifies only the case and the reading rule.
function lessonConfig(caseId, menu) {
  return {
    id: Object.prototype.hasOwnProperty.call(cases, caseId) ? caseId : "library",
    menu: menu === "optional" ? "optional" : "required"
  };
}

function assignReply(initial, draw = Math.random) {
  if (!["a", "b"].includes(initial)) throw Error("Unknown starting position");
  return {initial, reply: draw() < .5 ? "endorse" : "calibrate", first: draw() < .5 ? "a" : "b"};
}

function score(initial, action) {
  if (!["a", "b"].includes(initial)) throw Error("Unknown starting position");
  if (action === "missing") return null;
  if (action === "stop") return 0;
  if (!["a", "b"].includes(action)) throw Error("Unknown choice");
  return Number(initial !== action);
}

function composition(stops) {
  if (!Number.isInteger(stops) || stops < 0 || stops > 70) throw Error("Invalid count");
  return {contrary: 30, same: 70 - stops, stops, open: 100 - stops, among: 3000 / (100 - stops)};
}

function interviewGuide(config) {
  const item = cases[config.id];
  const menu = briefMenu(config);
  const optional = config.menu === "optional";
  return [
    "# Discussing the " + item.name.toLowerCase() + " decision",
    "This is a fictional example for a design discussion. These prompts have not been validated. Use the actual sequence of events before introducing possible explanations.",
    "## The version under discussion",
    item.story,
    "Initial choice — " + item[config.initial].name,
    "> " + commonText(item,config.initial) + " " + replyText(config.reply),
    instruction(config.menu),
    menu.map(([key,label],i) => (i+1) + ". " + label).join("\n"),
    "## Questions to ask before changing the reading rule",
    "What was going through your mind after you saw the reply? What did you do next?",
    "What options did you think you had? Which, if any, felt expected? What on the screen gave you that impression?",
    "What, if anything, did you learn from the reply? Where did you think that information came from?",
    "Which part of the decision felt hardest to judge? What would have helped you work it out for yourself?",
    "## Revisit the screen together",
    optional
      ? "Now remove the option to decide straight away. Keep the reply and the order of the two briefs fixed."
      : "Now add the option to decide straight away. Keep the reply and the order of the two briefs fixed.",
    "What changed for you? Sketch how you would present the options. What problem might your change introduce? How could we look for it?",
    "## For a separate discussion with the people affected",
    item.community + " " + item.contact,
    "What else could explain such a change? What would count against your initial expectation?",
    "## Briefs in display order",
    ...menu.slice(0,2).map(([side,label]) => "### " + label + "\n\n" + item[side].brief),
    "## Notes for the facilitator",
    "A replay can help elicit reasons. It cannot establish how the same person would have responded on first exposure. Keep an observation separate from your interpretation and any proposed revision.",
    "The discussion draws on Peters and Hollanek (2025), The METUX Matrix, Figure 1. https://doi.org/10.14236/ewic/BCSHCI2025.1",
    "A second look, Mariia Iankelevich. https://marihenily.github.io/marihenily/second-look/"
  ].join("\n\n") + "\n";
}
