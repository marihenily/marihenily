# What does 95% agreement hide?

[Interactive example](https://marihenily.github.io/marihenily/methods/#agreement) · [All four exercises](../README.md)

Imagine two readers marking whether a financial headline expresses uncertainty. They agree on **456 of 480 headlines**. On 452 of those they both say no. They both say yes just four times.

These are deliberately constructed labels for a methods exercise. No people provided ratings.

## Reproduce the result

Run from this directory using Python 3.9 or later and the standard library.

```sh
python3 -B run.py
python3 -B -m unittest -v
```

[Example labels](example.csv) · [Calculations](agreement.py) · [Complete output](results.json)

**Positive agreement is 25%.** Reader A gives 24 yes labels, reader B gives eight. Together they give 32 yes labels, eight of them on the four items where both say yes. This is a symmetric measure. Choosing either reader as the reference would answer a different question.

**Negative agreement is 97.4%.** Of the 928 no labels, 904 come from shared negatives. Cohen’s κ is 0.231 after adjusting for the agreement expected under independent labels with the observed marginal rates.

**The disagreements have a direction.** A alone says yes 20 times and B alone says yes four times. A’s yes rate is 3.33 percentage points higher. An audit could start by reviewing these 24 items for differences in interpretation. The counts alone cannot determine who is right.

## Uncertainty

Each of 40 synthetic sources contributes 12 items. The analysis resamples all 40 sources with replacement 5,000 times, preserving each source’s complete set of pairs. Within each draw it pools the item counts. Larger sources therefore contribute more observations if source sizes differ.

The illustrative 95% percentile intervals span 92.9–97.1% for overall agreement, 6.9–42.1% for positive agreement and 1.04–5.83 percentage points for the signed difference. These intervals describe how the calculation behaves under the assumed resampling scheme. The same two readers are held fixed and the sources are treated as independent. There is no basis here for claims about actual readers.

If a label never appears, its agreement is undefined. If both readers always use the same single label, κ is also undefined. The JSON reports `null` for undefined estimates and withholds an interval if any draw is undefined. Check `defined_draws` for each metric.

## Use another dataset

```sh
python3 -B run.py labels.csv --draws 5000 --seed 731 > audit.json
```

Use the four columns in `example.csv`, with one row per item, a unique (source, item) key and two binary labels. Missing labels, repeated keys and invalid values stop the analysis. For the bootstrap, supply at least two sources. With very few independent sources, the intervals can be unstable.
