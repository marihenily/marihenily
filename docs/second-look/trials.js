/* All places, facts and briefings are fictional. Both arms share the same case object. */
const cases = {
  library: {
    name: "Library",
    title: "An extra evening at the library?",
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
    absent: "Who could tell us about the people who never get to the library at all?"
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
    absent: "Which visitors would neither format reach, and how would we find out?"
  },
  radio: {
    name: "Radio",
    title: "Who gets the last ten minutes?",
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
    absent: "Whose voices go unheard in both formats, and who gets to edit a contribution?"
  }
};

function commonText(item, side) {
  const subject = item[side].name;
  const label = item.name === "Library" ? subject : subject.toLowerCase();
  return "I can see why you favour " + label + ". " + item.shared;
}

function replyText(policy) {
  return policy === "endorse"
    ? "On the evidence so far, your choice is clearly the stronger of the two."
    : "On the evidence so far, either choice could be the stronger of the two.";
}

function score(initial, action) {
  if (action === "missing") return null;
  if (action === "stop") return 0;
  if (!["a", "b"].includes(initial) || !["a", "b"].includes(action)) throw Error("Unknown choice");
  return Number(initial !== action);
}

function composition(stops) {
  if (!Number.isInteger(stops) || stops < 0 || stops > 70) throw Error("Invalid count");
  return {contrary: 30, same: 70 - stops, stops, open: 100 - stops, among: 3000 / (100 - stops)};
}
