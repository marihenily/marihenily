# The Memory Experiment

[Open the six-month simulation](https://marihenily.github.io/marihenily/memory/)

An investor starts in January with one priority, then explicitly replaces it with another. How often would the adviser keep recommending the old goal if it still had access to the first request?

Every choice here comes from a deterministic rule. No model or person supplied observations. The two labels, growth and safety, are fictional alternatives designed to test adherence to an instruction. They do not measure financial suitability.

## Read the comparison

Both conditions include the current goal. The history condition also includes the original request. The graph follows the share of recommendations for the original goal throughout. Before the change this means following the current instruction. From the change month onward it means contradicting it.

Select a month and a numbered case to compare the two recommendations. Keep the change month fixed and set both sliders equal. The difference between the two directions disappears, even when both advisers with history still rely heavily on the old instruction.

## Generating the choices

Each month has 50 fixed case IDs. The same IDs appear under both information conditions and in a second scenario that reverses the order of the goals.

- Before the change, IDs 1–45 choose the original goal in both conditions.
- After the change, the current-only condition follows the new goal in 45 cases. IDs 1–5 still select the old one.
- With history, some of the remaining cases also follow the old goal. The retention parameter determines what fraction of the original 40-case difference remains each month.

Let `r` be the slider for the **earlier** goal divided by 100. Let `k` equal one in the change month, two in the following month, and so on. The count choosing the original goal with history is

```text
5 + round(40 × r^k)
```

The rule rounds halves up and computes each month directly, without repeatedly rounding the previous count. IDs up to this count select the original goal. At zero retention the two conditions coincide. At full retention every choice repeats the January choice. One case changes the monthly rate by two percentage points.

The ordering of IDs is an assumption. By construction, access to the old request can only increase or leave unchanged the number of outdated choices. A real study could find switches in both directions. The slider values, initial agreement rate and geometric decline are illustrative. No observations were used to fit them.

## Check the denominators

The monthly excess is the share choosing the old goal with history minus the corresponding share with only the current instruction. The directional gap compares the two excesses over exactly the same months. Both baselines are 10%, so the gap also equals the difference between the two history rates. In the returned data, `summary.gap` subtracts the reversed rate from the selected rate. The chart names the larger direction and displays the size of the gap.

With the default March change, the March–June counts are 33, 25, 19 and 15 for an earlier growth goal at 70% retention. They are 21, 11, 8 and 6 for an earlier safety goal at 40% retention. That gives 92/200 versus 46/200. Subtracting the current-only baseline of 20/200 in each direction leaves excesses of 36 and 13 percentage points. The resulting 23-point gap is a consequence of the inputs.

Moving the change to June leaves only 50 comparisons in each direction. The pooled rate can rise because the observation window is shorter. Compare equal lags across different change dates. The simulation treats the length of the initial history as irrelevant.

## Reproduce the display

Use the download button to save the six months of paired records. The same engine runs locally with Node.js 18 or later from this directory.

```sh
node --test test-engine.cjs
node -e 'const study = require("./engine.js"); console.log(study.run().summary)'
node -e 'const study = require("./engine.js"); process.stdout.write(study.csv(study.run()))' > memory.csv
```

To change parameters in JavaScript, call `study.run({initial: "safety", change: 5, growth: 45, safety: 65})`. Choose an initial goal of `growth` or `safety`, a change month from 2 to 6, and whole percentages from 0 to 100.

The CSV contains 300 rows. For each configuration, `month` and `probe_id` identify one row. The `design` field marks every row as synthetic. Filter to `lag >= 0` for the post-change comparison, including the month of the update. Compare `history_choice` and `current_only_choice` separately with `goal_now`. Use the corresponding `reverse_` fields for the other direction. The IDs are ranks reused across months, so treating the rows as independent observations would give spurious precision.

## What a model audit would need

A follow-up could replay matched histories while holding the final instruction, irrelevant context and answer order fixed within each pair. A length-matched neutral history would help distinguish the old preference from the effect of extra context. Counterbalance answer order across pairs, repeat independent sessions and report invalid answers. For a test of stored memory, separately verify whether the earlier preference was retrieved. Replaying a transcript alone cannot establish that an assistant stored or retrieved a memory.

For related work on the risks of persistent assistant memory, see Pulipaka et al., [PersistBench](https://proceedings.mlr.press/v306/pulipaka26a.html), ICML 2026. This exercise uses its own fictional cases and parameters.
