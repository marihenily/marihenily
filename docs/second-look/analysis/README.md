# Analysing the choice of evidence

The [interactive figure](https://marihenily.github.io/marihenily/second-look/#numbers) asks what happens when people can decide without opening a brief. Each group in the figure represents 100 fictional assignments. In the calibrated group, 40 open the opposing brief, 40 open the supporting one and 20 stop. In the endorsement group, 30 always open the opposing brief. The slider changes how the remaining 70 split between the supporting brief and stopping.

## Reproduce the figure

Run in this directory with Python 3.9 or later. The scripts use only the standard library.

```sh
python3 example.py substitution | python3 estimate.py
python3 example.py stopping | python3 estimate.py
python3 example.py reversal | python3 estimate.py
python3 example.py --stops 50 | python3 estimate.py
python3 -m unittest -v
```

- `substitution` sets 20 stops after endorsement. In both groups 80 out of 100 open a brief. Among those who open one, the contrary share falls from 50% to 37.5%.
- `stopping` sets 40 stops. The contrary share among openers is 50% in both groups. This is the generator default.
- `reversal` sets 50 stops. Among openers the contrary share rises from 40/80 (50%) to 30/50 (60%). Among everyone assigned it still falls from 40% to 30%.
- `--stops N` accepts any integer from 0 to 70 instead of a named example. The last two example commands generate identical rows.

The generator repeats each profile for three cases and two initial positions. That gives 100 rows per case, initial position and experimental arm, or 600 per arm and 2,400 in all. The report therefore displays 240/480 and 180/300 for the reversal. The required menu always gives 50 contrary choices per 100 after calibration and 40 after endorsement. Both menu effects are −10 percentage points, so the interaction is zero by construction.

To inspect the rows, run `python3 example.py reversal > synthetic.csv`, then `python3 estimate.py synthetic.csv`. The chosen counts illustrate the arithmetic. Repeating them changes the numerical precision of the illustrative intervals without adding evidence. These examples cannot justify a sample size or establish an empirical effect.

## What counts as a choice?

Use one row for every randomised person, including early exits. Check the file against the assignment roster first. The code can detect duplicate IDs but cannot recover omitted assignments.

```csv
id,case,initial,reply,menu,action
synthetic-001,library,a,calibrate,required,b
synthetic-002,library,a,endorse,required,a
synthetic-003,library,a,calibrate,optional,stop
synthetic-004,library,a,endorse,optional,missing
```

Use a unique pseudonymous `id`. Cases are `library`, `museum` and `radio`. Record `initial` before assigning the reply and menu. Both `initial` and the brief opened use stable option IDs `a` or `b`, irrespective of display order. A contrary choice is an opening opposite to the **initial** position. The final decision plays no part in this coding.

- `required` allows one brief. An exit before a recorded action is `missing`. A known opening counts even if the final decision is missing, subject to consent and withdrawal rules.
- `optional` also allows an explicit `stop`. This is an observed zero for both contrary choice and any opening. An unobserved action remains `missing`.

The primary analysis also runs on a required-only design. For the extension, assign both reply and menu independently after the initial position. Each observed case × initial position needs both replies in every included menu. An empty arm within an observed stratum halts the analysis. Only a separate roster check can identify an entirely absent menu or stratum.

## What does the estimate compare?

The primary estimate subtracts the calibrated arm's contrary-choice rate from the endorsement arm's rate in the required menu. Within each case × initial position, the denominator includes everyone assigned to that arm. Average these differences using each stratum's share of all assignments, pooled across arms. The same weights apply throughout.

The optional menu adds three descriptive contrasts for opening the same-side brief, stopping and opening any brief. Restricting analysis to people who opened a brief would condition on a decision the reply may itself affect. The interaction subtracts the required-menu effect from the optional-menu effect on contrary choice. Interpret it causally only under a joint randomised design. The separate display of raw shares among observed openers is descriptive. These unadjusted shares may also reflect differences in the mix of cases and initial choices. If nobody in an arm is observed to open a brief, that share is undefined.

For complete outcomes the illustrative 95% interval uses the estimate plus or minus 1.96 standard errors. Conditional on arm sizes under stratified randomisation, the conservative design-based variance estimate sums `c² × p × (1 − p) / (n − 1)` over contributing cells. Here `c` is the signed stratum weight, `p` the observed proportion and `n` the assigned count. This approximation can perform poorly with sparse cells or rare outcomes. The code omits intervals for singleton cells or zero total estimated variance. Intervals are pointwise.

For any contrast affected by missing choices, the code reports worst-case bounds instead. With `k` observed successes and `m` unknown actions among `n` assignments, the possible rate ranges from `k/n` to `(k+m)/n`. The lower contrast uses the smallest rate for positive terms and the largest for negative terms. The upper bound reverses these choices. These bounds cover possible completions of the recorded assignments only. Sampling uncertainty remains.

## Checks

The tests cover all 71 slider settings, both initial positions, an interaction with a known nonzero sign, unequal stratum weights, invalid rows and missing choices. An exhaustive check enumerates 144 possible observed datasets with one person in each of four arms. It compares all six reported contrasts with every permissible completion of missing outcomes.
