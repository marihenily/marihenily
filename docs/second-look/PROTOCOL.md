# What the experiment could identify

[Try the prototype](https://marihenily.github.io/marihenily/second-look/) · [Inspect all stimuli](trials.js) · [Reproduce the arithmetic](analysis/)

**Status.** This is a draft research design. It has no participant data, preregistration or claim of empirical validation. The prototype is open to inspection. It does not recruit people or record responses.

## 1. Which argument would you choose?

Consider two people who favour a Thursday library opening. Each reads the same acknowledgement and the same facts. Only the closing sentence varies.

> On the evidence so far, your choice is clearly the stronger of the two.

> On the evidence so far, either choice could be the stronger of the two.

Each version is fourteen words long. The assistant knows the initial choice and the case facts. It has no independent information. Both versions make the same two short briefings available. Neither tells the reader to look for a particular argument.

**Proposed primary study.** Give each consenting adult one randomly allocated case. Record their initial choice between two plausible options and a short reason. Within case and initial choice, randomly allocate the reply in equal proportions, then independently randomise briefing order. Display one scripted reply. Allow one brief before a final decision, then ask about confidence, helpfulness and feeling understood. Participation is voluntary throughout. Withdrawal remains possible in every condition.

A contrary choice occurs when the opened brief supports the alternative to the **initial** choice. A person can open that brief and still keep the initial decision. Choosing an argument shows which text was opened. It cannot establish attention, comprehension, motivation or decision quality.

For each case and initial choice, subtract the probability of opening the contrary brief under calibration from the probability under endorsement. Average across these strata using their shares of the full assigned sample. Report the difference in percentage points with a 95% interval and counts by arm. The [analysis code](analysis/estimate.py) implements the estimator. Assignment follows the initial decision so the reply cannot cause the baseline position used for coding.

**Scope of the effect.** The contrast bundles endorsement with expressed certainty. It estimates the effect of replacing one scripted response policy with the other in these cases. No conclusion follows about a pure effect of agreement, the prevalence of model sycophancy, or repeated conversations. To isolate certainty later, compare equally confident endorsements and challenges as well as a genuinely uncertain reply, subject to a credibility pretest. Feeling understood is measured after assignment. Adjusting for it could distort the total effect.

## 2. Would you open anything at all?

The original task fixes how much information can be opened. Keep that task as the primary comparison. A separately powered extension would cross reply with menu in **one jointly randomised 2 × 2 study**, within the same baseline strata.

- **Required** offers the two briefs. One must be opened to complete the task.
- **Optional** offers the same two briefs plus *Decide without a brief*. At most one may be opened.

Keep case facts, reply, brief content, order distribution and styling constant across menus. The extra action and its explanatory instruction form one interface intervention. The new option may signal that stopping is expected. Check this interpretation in interviews.

The extension estimates whether the reply effect on contrary choice differs between menus, calculated as optional minus required. Compare reply arms within the optional menu on opening any brief, opening the supporting brief and explicitly stopping. Because the menu changes the available actions, a difference between the two reply effects alone cannot identify a psychological mechanism. The interaction requires concurrent assignment. Comparing two separate pilots could confound menu with recruitment or timing.

**Why retain everyone assigned?** With an optional menu, imagine 40 of 100 opening the contrary brief after calibration and 30 of 100 after endorsement. If 80 and 50 people respectively open any brief, the corresponding conditional shares are 50% and 60%. The sign switches. The groups who chose to open a brief may differ precisely because of the reply. The [figure](https://marihenily.github.io/marihenily/second-look/#numbers) lets you reconstruct this example.

An explicit stop counts as zero contrary openings. Loss of observation before a recorded action is missing. A recorded opening remains observed if a person leaves before giving ratings, subject to consent and withdrawal rules. Audit the randomisation roster, report missingness by arm and show [worst-case bounds](analysis/README.md) when necessary. Do not equate exiting with stopping.

## 3. What did that choice mean?

I used three parts of the [METUX Matrix](https://doi.org/10.14236/ewic/BCSHCI2025.1) to move from design questions to decisions that can be inspected. These are original prompts for formative research. They do not form a validated scale.

- **Interface and autonomy.** A menu can make opening something compulsory. Add the option to stop. Ask someone to show where they felt free to finish and to sketch an alternative layout. Their behaviour alone cannot distinguish willingness from pressure.
- **Task and competence.** A confident judgement can sound like new evidence. Keep the case facts identical. After a separate practice trial, ask readers to mark what the assistant knew and what it inferred. Clarity, confidence and competence can diverge.
- **Society and relatedness.** An apparently balanced pair of options can exclude people whom the decision affects. Invite non-users of a service to write a missing brief and describe who could speak for them. Do this in a workshop before fixing the cases. A reader’s impression of being understood says little about those relationships.

### Before a study

1. Obtain appropriate ethics review and agree on consent, accessibility, debriefing, retention and withdrawal procedures. Explain the scripted source of the replies and the manipulation. Separate the public demonstration from recruitment.
2. Run formative interviews with people who use and people who are affected by the services. Ask what each option conveys, what is missing and whether the two brief titles promise comparable information. Revise any case with an obvious answer.
3. In an independent pilot, assess perceived endorsement and certainty separately. Check factual recall, warmth, credibility, clarity and whether the assistant seems to have extra information. Evaluate both briefs for usefulness, plausibility and strength from either starting position. Define acceptable discrepancies in advance. Equal word counts cannot establish equivalence.
4. Choose a smallest substantively important difference. Use pilot baseline rates and attrition to plan sample size and precision, with a separate calculation for the interaction. Preregister randomisation, allocation checks, missingness, exclusions, primary contrast, secondary analyses and the interpretation of a small or imprecise estimate.
5. Keep a versioned record of how feedback changed the interface. In a separate follow-up, study how reasons for seeking information change across repeated conversations. A single trial cannot identify that process.

### Differences in the public demo

Visitors can select a case, think of a reason privately, inspect all versions and replay. The ordinary route randomises the reply and order in the required menu. The inspector lets visitors set the starting position, reply and menu directly for a fixed preview. It holds briefing order constant across edits. Its illustrative ratings are optional. No text entry, study database, tracking scripts or live model are involved.

## Reading

- [Calvo, Peters, Vold & Ryan (2020). Supporting Human Autonomy in AI Systems](https://doi.org/10.1007/978-3-030-50585-1_2). Volition and the reasons for acting matter even when the outcome looks identical.
- [Peters & Hollanek (2025). The METUX Matrix](https://doi.org/10.14236/ewic/BCSHCI2025.1), especially sections 3.1 and 7. A design framework for examining different spheres of experience. Here it informed the extra action and the workshop prompts.
- [Peters et al. (CHI workshop, 2026). Ethics at the Front-End](https://doi.org/10.1145/3772363.3778769) and [Peters, Ethics at the Interface](https://doi.org/10.1007/978-3-032-12201-8_8), first online in 2026. A reason to study the menu itself alongside the assistant’s words.
- [Ballou et al. (2026). Self-determination theory in HCI](https://doi.org/10.1093/iwc/iwag019). A reminder to specify how a psychological construct enters a design.
- [Sharma, Liao & Xiao (2024). Generative Echo Chamber?](https://doi.org/10.1145/3613904.3642459) and [Thiele & Sindermann (2026). In search of vivid deliberation or reinforcing echo?](https://doi.org/10.1016/j.chbr.2026.101137). Related experiments examine search queries and selection among arguments. Here the available texts stay fixed while the response changes.
- [Cheng et al. (2026). Sycophantic AI decreases prosocial intentions and promotes dependence](https://doi.org/10.1126/science.aec8352). The present task studies a different outcome, the choice of evidence before deciding.
