# What averages leave out

[Interactive exercises](https://marihenily.github.io/marihenily/methods/) · [Download all four examples](https://marihenily.github.io/marihenily/methods/research-methods.zip)

An investment adviser recommends the cheaper fund in half the cases. A client expresses a preference for the costlier fund. The share stays at one half. Could **every single recommendation** have changed?

![Four matched cases with the same marginal totals, first with zero changes and then with four.](00_choice_audit/Choice_Switches.png)

Four small research exercises explore what survives aggregation, what requires a comparison group and when a decision should remain unresolved. All observations and labels are constructed. There are no participant records, real model responses or proprietary datasets.

## Matched decisions · Python and JavaScript

[Open the exercise online](https://marihenily.github.io/marihenily/methods/choices/) or run `00_choice_audit/index.html` offline. Switch between zero, two and four reversals or explore every response vector consistent with the three reported rates. The [enumeration](00_choice_audit/run.py) and [proof](00_choice_audit/README.md) give the full range of possible answers.

## Annotation quality · Python

[Two hypothetical readers](01_annotation/README.md) agree on 95% of items. Their positive agreement is only 25%. The [audit](01_annotation/agreement.py) separates agreement by label, checks which reader uses the rare label more often and resamples whole sources to keep related observations together. It accepts a new CSV with the same four columns.

## Causal inference · Python and Stata

[Two explanations for one observed panel](02_parallel_trends/README.md) can imply different causal effects. What assumptions would let us choose between them? Across 500 [simulations](02_parallel_trends/run.py) the estimate averages 2.0008 under both explanations. The true effects are two and zero. A [Stata replication](02_parallel_trends/replicate.do) checks the Python estimates and standard errors on the example panel.

## Record linkage · SQL and Python

[Two candidates score 100 out of 100](03_record_linkage/README.md) for a single firm. The [query](03_record_linkage/candidates.sql) ranks candidates in both directions. The [evaluation](03_record_linkage/run.py) measures the cost of accepting more links and identifies a true match lost before scoring even begins.

## Reproduce the examples

From this directory, run the checks below. Each folder also includes its own commands and interpretation.

```sh
python3 -B verify.py
```

The runner works in temporary copies. It tests each project and rebuilds the example outputs. Python 3.9 or later and SQLite 3.25 or later are required. Stata is optional for the separate econometrics replication.
