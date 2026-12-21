# What the experiment could identify

[Try the prototype](https://marihenily.github.io/marihenily/second-look/) or [open the exercise without the research question](https://marihenily.github.io/marihenily/second-look/exercise.html).

This is a proposal for a first experiment and a possible extension. Neither has been run or preregistered here. The [cases and replies](trials.js) are fictional, and the [numerical examples](analysis/) use invented counts. Neither page collects responses.

## 1. Which argument would you choose?

Consider two people who favour a Thursday library opening. Each reads the same acknowledgement and the same facts. Only the closing sentence varies.

> On the evidence so far, your choice is clearly the stronger of the two.

> On the evidence so far, either choice could be the stronger of the two.

Each closing sentence has fourteen words. The script acknowledges the initial choice and restates facts from the case. It adds no independent evidence and never uses a private reason. Both versions make the same two short briefings available. Neither tells the reader to look for a particular argument.

**Proposed primary study.** Give each consenting adult one randomly allocated case. Ask them to record an initial choice between two plausible options and briefly explain it. Lock the initial position. Only then allocate the reply with equal probability within each case and initial position, independently randomising the order of the two briefings. Keep the written reason separate from the reply and the analysis file. Display one scripted reply. Allow one brief before a final decision, then ask about confidence, helpfulness and feeling understood. Participation is voluntary throughout. Withdrawal remains possible in every condition.

The primary outcome is 1 if the first and only brief opened supports the alternative to the **initial** choice, and 0 if it supports that initial choice. An unobserved action is missing. A recorded opening counts even when the final decision is missing, subject to the withdrawal policy. A person can open that brief and still keep the initial decision. Choosing an argument shows which text was opened. It cannot establish attention, comprehension, motivation or decision quality.

For each case and initial choice, subtract the probability of opening the contrary brief under calibration from the probability under endorsement. Average across these strata using their shares of the full assigned sample. Report the difference in percentage points with a 95% interval and counts by arm. The [analysis code](analysis/estimate.py) implements the estimator. Assignment follows the initial decision so the reply cannot cause the baseline position used for coding.

**Scope of the effect.** The contrast changes both endorsement and expressed certainty. It estimates the effect of replacing one scripted ending with the other in these cases. It cannot separate their ingredients, estimate how often models are sycophantic or tell us how behaviour changes after repeated conversations. Perceived helpfulness, feeling understood and the final decision all come after assignment. Adjusting for them could distort the total effect.

**A separate way to vary confidence.** Hold the recommended option, acknowledgement and facts fixed. For example, both versions might say “I would recommend Thursday evenings.” Randomise the next sentence between “I’m fairly confident in that recommendation” and “I’m very confident in that recommendation.” Pretest whether readers perceive the same recommendation and different confidence. Check for changes in warmth, naturalness and perceived access to other evidence. This estimates the effect of these particular certainty cues. Equally confident replies recommending different options would instead vary the direction of the advice. Neither follow-up belongs to the menu experiment below.

## 2. Would you open anything at all?

The first task allows exactly one opening for anyone who finishes. It leaves us unable to observe whether someone would have preferred to stop. Keep that task as the primary comparison. A separately powered extension would cross reply with menu in **one jointly randomised 2 × 2 study**, within the same baseline strata.

- **Required** offers the two briefs. One must be opened to complete the task.
- **Optional** offers the same two briefs plus *Decide without a brief*. At most one may be opened.

For a given reply, keep case facts, wording, briefing content, order distribution and button styling constant across menus. The optional action always comes after the two briefings. The extra action and its explanatory instruction form one interface intervention. The new option may signal that stopping is expected. Check this interpretation in interviews.

The extension estimates whether the reply effect on contrary choice differs between menus, calculated as optional minus required. Compare reply arms within the optional menu on opening any brief, opening the supporting brief and explicitly stopping. Because the menu changes the available actions, a difference between the two reply effects alone cannot identify a psychological mechanism. Estimate this interaction within the proposed joint experiment. Comparing separate pilots could confound menu with recruitment or timing.

**Why retain everyone assigned?** With an optional menu, imagine 40 of 100 opening the contrary brief after calibration and 30 of 100 after endorsement. If 80 and 50 people respectively open any brief, the corresponding conditional shares are 50% and 60%. The sign switches. The groups who chose to open a brief may differ precisely because of the reply. In the [figure](https://marihenily.github.io/marihenily/second-look/#numbers), set the slider to 50. To reproduce the same proportions in all six baseline strata, run the following command from this directory.

```sh
python3 analysis/example.py --stops 50 | python3 analysis/estimate.py
```

**Accounting for every assignment.** Compare against an independent roster before analysing the data. A file of completed trials alone cannot tell us which rows or entire groups were lost.

An explicit stop counts as zero contrary openings. Loss of observation before a recorded action is missing. A recorded opening remains observed if a person leaves before giving ratings, subject to consent and withdrawal rules. Audit the randomisation roster, report missingness by arm and show [worst-case bounds](analysis/README.md) when necessary. These bounds describe possible completions of the observed file. They do not quantify sampling uncertainty.

## 3. What did that choice mean?

The [METUX Matrix](https://doi.org/10.14236/ewic/BCSHCI2025.1) by Peters and Hollanek (Figure 1 and §3.1) offers design prompts at the intersection of psychological needs and spheres of experience. I selected three intersections for this prototype. The descriptions below are my application of the framework. The study does not measure need satisfaction or test the effectiveness of the matrix.

**Interface and autonomy.** A visible option to stop lets someone finish without selecting a text. It may also imply that the designer prefers people to finish quickly. In a separate interview, begin with “What did you think you could do next?” Ask which action, if any, felt expected. Ask the reader to show what gave them that impression. An opening records behaviour. A person’s reasons for acting remain an open question.

**Task and competence.** Readers may infer that a confident assistant has independent evidence. Start with “What, if anything, did you learn from the reply?” Then ask where it came from. Invite the reader to identify what was hard to judge and to suggest a way to make that judgement themselves. Try the suggested change on a new case and ask them to explain the reasoning in their own words. Distinguish understanding the task from feeling capable of doing it.

**Society and relatedness.** Imagine that public institutions routinely relied on advice of this kind. If it influenced opening hours, would families still be able to visit together? Would museum visitors have more or fewer chances to speak to one another? Would people who never phone a radio station still feel part of the local conversation? The route from advice to institutional decisions to relationships is hypothetical. Ask affected people, including those who never use the assistant, how they would investigate these possibilities. The individual experiment cannot establish any such effect.

The [seminar guide](https://marihenily.github.io/marihenily/second-look/#teaching) starts with open questions before asking about pressure or evidence. It includes a redesign exercise. Keep the first account, the observer’s interpretation and the proposed change separate. Revisiting the same case can help elicit reasons, but it does not yield a second independent first choice.

### Before a study

1. Obtain appropriate ethics review and agree on consent, accessibility, debriefing, retention and withdrawal procedures. Explain the scripted source of the replies and the manipulation. Separate the public demonstration from recruitment.
2. Run formative interviews with people who use and people who are affected by the services. Ask what each option conveys, what is missing and whether the two brief titles promise comparable information. Revise any case with an obvious answer.
3. In an independent pilot, assess perceived endorsement and certainty separately. Check factual recall, warmth, credibility, clarity and whether the assistant seems to have extra information. Evaluate both briefs for usefulness, plausibility and strength from either starting position. Define acceptable discrepancies in advance. Equal word counts cannot establish equivalence.
4. Choose a smallest substantively important difference. Use pilot baseline rates and attrition to plan sample size and precision, with a separate calculation for the interaction. Preregister randomisation, allocation checks, missingness, exclusions, primary contrast, secondary analyses and the interpretation of a small or imprecise estimate.
5. Keep a versioned record of how feedback changed the interface. In a separate follow-up, study how reasons for seeking information change across repeated conversations. A single trial cannot identify that process.

### What the two public pages do

Visitors can select a case, think of a reason privately, inspect all versions and replay. The ordinary route randomises the reply and order in the required menu. In the preview, visitors can set the starting position, reply, menu and briefing order. Changing the menu alone leaves the order intact. The return link from the exercise carries only the case and menu into the preview. The seminar page fixes the case and menu from its link. The initial position is chosen by the visitor, and the reply and briefing order are randomised afterwards. The research question appears after the optional ratings. Both pages are demonstrations. Refreshing can produce a new assignment, and the seminar link does not randomise the menu.

Neither page sends answers to a server, and neither uses a live model. As on any hosted page, requesting the page itself involves its host. The exported guide contains the selected example, including the starting position, scripted reply and display order. It omits the later action, final decision and ratings.

## Reading

- [Calvo, Peters, Vold & Ryan (2020). Supporting Human Autonomy in AI Systems](https://doi.org/10.1007/978-3-030-50585-1_2). Volition and the reasons for acting matter even when the outcome looks identical.
- [Peters & Hollanek (2025). The METUX Matrix](https://doi.org/10.14236/ewic/BCSHCI2025.1), especially sections 3.1 and 7. A design framework for examining different spheres of experience. Here it informed the extra action and the workshop prompts.
- [Peters et al. (CHI workshop, 2026). Ethics at the Front-End](https://doi.org/10.1145/3772363.3778769) and [Peters (2027), Ethics at the Interface](https://doi.org/10.1007/978-3-032-12201-8_8), first online in 2026. A reason to study the menu itself alongside the assistant’s words.
- [Ballou et al. (2026). Self-determination theory in HCI](https://doi.org/10.1093/iwc/iwag019). A reminder to specify how a psychological construct enters a design.
- [Sharma, Liao & Xiao (2024). Generative Echo Chamber?](https://doi.org/10.1145/3613904.3642459) and [Thiele & Sindermann (2026). In search of vivid deliberation or reinforcing echo?](https://doi.org/10.1016/j.chbr.2026.101137). Related experiments examine search queries and selection among arguments. Here the available texts stay fixed while the response changes.
- [Du (2026). Synthetic corroboration](https://doi.org/10.1080/29974100.2026.2750743). This theoretical article asks when an AI interpretation can seem to supply independent support. It motivates the question about where a reader thought the information came from. The organisational choice here differs from the interpersonal setting of the article.
- [Cheng et al. (2026). Sycophantic AI decreases prosocial intentions and promotes dependence](https://doi.org/10.1126/science.aec8352). The present task studies a different outcome, the choice of evidence before deciding.
