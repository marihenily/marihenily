# When should a record stay unmatched?

[Interactive example](https://marihenily.github.io/marihenily/methods/#linkage) · [All four exercises](../README.md)

Two registry entries score 100 out of 100 for source record **F10**. Which one should an analyst link? The score alone cannot resolve the tie. A record ID would settle it arbitrarily.

This small exercise links 16 fictional firms to 14 fictional registry entries. The answer key specifies 11 true links and five unmatched sources. Each registry entry can appear at most once in the output.

## Run locally

Use Python 3.9 or later with SQLite 3.25 or later. No additional packages are needed.

```sh
python3 -B run.py
python3 -B -m unittest -v
```

The script regenerates [candidate scores](candidates.csv), [decisions](decisions.csv) and [summary statistics](summary.csv). It reads [the answer key](truth.csv) only after computing all three sets of decisions.

## Precision and coverage

- **92 points** accepts 5 links. All 5 are correct. Coverage is 31.25%.
- **80 points** accepts 8 links. Seven are correct. Coverage is 50%.
- **60 points** accepts 10 links. Eight are correct. Coverage is 62.5%.

Precision divides correct links by accepted links. Coverage divides accepted links by all 16 sources. Recall divides correct links by the 11 true links. Lowering the threshold from 80 to 60 adds two links, only one of which is correct.

The sample deliberately contains hard cases. These numbers illustrate a tradeoff and cannot establish how well the rules would work in another registry.

## Read the audit trail

1. [Python](run.py) normalizes accents, case and punctuation. It drops a short list of trailing legal suffixes and treats firm names as sets of tokens. Blank fields become SQL NULL.
2. [SQL](candidates.sql) admits a pair if the district or normalized name matches. Just 29 of 224 possible pairs survive. Each score adds up to 60 points for name similarity (rounded token Jaccard), 20 for district, 12 for sector and 8 for year. Missing fields earn zero.
3. Accept a pair only if it meets the cutoff and ranks first on both sides, with a lead of at least 10 points over each runner-up where one exists. A blank gap means there is no next candidate. The rule leaves conflicts unresolved instead of assigning the next convenient match.

**F07** passes at 80 despite having no true counterpart. A matching name and district mask inconsistent sector and year. **F13** and **F14** both try to claim **R95** and both remain unmatched. **F15** has a real counterpart, **R52**, but both the name and district changed. Blocking removes it before scoring, so even a perfect ranker could recover at most 10 of the 11 true links.

The weights, suffixes, gap and cutoffs are illustrative. A deployment would need an independently labeled validation sample and a review plan for uncertain links.
