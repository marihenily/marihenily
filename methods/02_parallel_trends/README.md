# Could the same data support two causal stories?

[Interactive example](https://marihenily.github.io/marihenily/methods/#causality) · [All four exercises](../README.md)

A group of firms upgrades its software. Monthly output rises relative to the comparison group. How much did the upgrade contribute?

Consider two possible explanations for exactly the same observations.

- **Upgrade.** The new software raises output by two units. No other change favors the firms that upgrade.
- **Demand.** An order arrives in the same month for exactly the firms scheduled for the upgrade. Those firms would have gained two units even without the software. Its effect is zero.

[The simulation](run.py) computes both potential-outcome schedules and checks that every observed firm-month agrees across the two stories. No observed outcome, including any pre-treatment trend, can distinguish them. An analyst could look for order records, independent rollout variation or a comparison group exposed to the same change in demand.

## Reproduce the estimates

Run from this directory with Python 3.9 or later. No additional packages are needed.

```sh
python3 -B run.py
python3 -B -m unittest -v
```

For an independent check, start a fresh Stata session and run `do replicate.do` in Stata 16 or later from this directory. The [Stata script](replicate.do) fits a firm and month fixed-effects model, estimates both contrasts from firm-level changes and then reads the Python results to verify the two coefficients and their standard errors.

## Read the estimates

[The panel](panel.csv) contains 80 fictional firms followed for three months before and three months after a common adoption date. Forty firms adopt. Each firm has its own baseline and persistent random fluctuations. All firms share a calendar trend.

The difference in average changes is **1.375 units**, with a standard error of 0.484. A placebo contrast between months −3 and −1 is 0.150, with a standard error of 0.594. See [both estimates](contrasts.csv). The placebo checks one pre-period comparison. Even an exact zero would leave the concurrent shock possible.

Inference treats firms as independent. Each firm contributes one change to each contrast, preserving dependence across months. The variance estimate is the sum of the two group-specific sample variances of changes divided by their respective group sizes. With equally sized groups this matches the HC1 variance of the regression on a constant and a treatment indicator. In this balanced, common-adoption design the fixed-effects estimate also matches the difference in mean changes.

## What more observations can tell us

Across [500 paired simulations](simulation.csv), the average estimate is **2.0008 in both worlds**. Its estimated Monte Carlo bias is 0.0008 under the upgrade story and 2.0008 under the demand story. Repetition reveals the behavior of the estimator under each assumption. The data still leave the causal explanation open.

A sensitivity calculation asks how large the untreated difference in changes could be. If its absolute value is at most B, subtract and add B to the observed estimate. For B = 1.5 the [resulting range](sensitivity.csv) is −0.125 to 2.875. The range describes a departure from parallel trends at a fixed point estimate. It omits sampling uncertainty and should be read separately from a confidence interval. The bound is an assumption that requires external justification.
