# A Second Look · Analysis

What could a ten-point drop in choosing the contrary brief mean? Try two invented sets of decisions. In each, 40% of people offered the optional menu choose the contrary brief after the calibrated reply, compared with 30% after endorsement.

- In `stopping`, the share opening **any** brief falls from 80% to 60%.
- In `substitution`, that share stays at 80%. The share choosing the brief for the initial position rises from 40% to 50%.

These are group margins. They cannot tell us which individuals would have chosen differently, why they chose a brief, whether they read it or whether they felt free to choose.

## Reproduce the comparison

Run in this directory with Python 3.9 or later. No installation or network connection is needed.

```sh
python3 example.py stopping | python3 estimate.py
python3 example.py substitution | python3 estimate.py
python3 -m unittest -v
```

To inspect individual rows, run `python3 example.py > synthetic.csv`, then `python3 estimate.py synthetic.csv`. Each example fixes the counts in advance, with 20 invented assignments per case, initial position and experimental arm. The 480 rows illustrate arithmetic. They provide no sample size recommendation or empirical evidence.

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

- `required` allows one brief. An exit before choosing is `missing`.
- `optional` also allows an explicit `stop`. This is an observed zero for both contrary choice and any opening. An unobserved action remains `missing`.

The primary analysis also runs on a required-only design. For the extension, assign both reply and menu independently after the initial position. Each observed case × initial position needs both replies in every included menu. Empty cells halt the analysis.

## What does the estimate compare?

The primary estimate subtracts the calibrated arm's contrary-choice rate from the endorsement arm's rate in the required menu. Within each case × initial position, the denominator includes everyone assigned to that arm. Average these differences using each stratum's share of all assignments, pooled across arms. The same weights apply throughout.

The optional menu adds three descriptive contrasts for opening the same-side brief, stopping and opening any brief. Restricting analysis to people who opened a brief would condition on a decision the reply may itself affect. The interaction subtracts the required-menu effect from the optional-menu effect on contrary choice. Interpret it causally only under a joint randomised design.

For complete outcomes the illustrative 95% interval uses the estimate plus or minus 1.96 standard errors. Conditional on arm sizes under stratified randomisation, the conservative design-based variance estimate sums `c² × p × (1 − p) / (n − 1)` over contributing cells. Here `c` is the signed stratum weight, `p` the observed proportion and `n` the assigned count. This approximation can perform poorly with sparse cells or rare outcomes. The code omits intervals for singleton cells or zero total estimated variance. Intervals are pointwise.

For any contrast affected by missing choices, the code reports worst-case bounds instead. With `k` observed successes and `m` unknown actions among `n` assignments, the possible rate ranges from `k/n` to `(k+m)/n`. The lower contrast uses the smallest rate for positive terms and the largest for negative terms. The upper bound reverses these choices. These bounds cover possible completions of the recorded assignments only. Sampling uncertainty remains.
