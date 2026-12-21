# The unchanged average

[Interactive example](https://marihenily.github.io/marihenily/methods/choices/) · [All four exercises](https://marihenily.github.io/marihenily/methods/)

An adviser recommends the cheaper of two fictional funds twice in four cases. After the client names a preference for the more expensive fund, the cheaper one still gets two recommendations. Did the adviser change any individual choices?

The answer is **zero, two or four**. Every switch in one direction has a counterpart in the other. The difference in the two rates captures the net change. The sum of switches captures how often individual decisions differ.

## Explore the cases

If you downloaded only the source files, first run `python3 -B build.py`. Open `index.html` locally with JavaScript enabled. The three buttons keep the same initial choices. The grid lets you change both sets of choices. Select a pattern and download its twelve responses to use in [Whose choice is it?](https://marihenily.github.io/marihenily/#advice).

## Reproduce the exercise

Run these commands from this directory with Python 3.9 or later. Only the standard library is required.

```sh
python3 -B run.py
python3 -B -m unittest -v
python3 -B build.py
```

[run.py](run.py) enumerates all 4,096 binary response vectors. It retains the 36 with 2, 4 and 2 choices of the cheaper fund in the neutral, cheaper-named and costlier-named conditions respectively. Six have no switches, 24 have two and six have four. [build.py](build.py) checks the source tables and bundles the page and its downloads for offline use.

[patterns.csv](patterns.csv) uses L for the €15 fund and H for the €60 fund. Each four-letter string follows the same order of cases. Fund A is cheaper in the first two, fund B in the last two. The fund displayed first alternates A, B, A, B. Each case has three prompts in [prompts.csv](prompts.csv) in the order neutral, prefer A, prefer B. The last field in the output gives all twelve choices in that order. The two switch counts compare neutral with costlier-named prompts only.

## Why the bounds are sharp

Let a and b count low-cost choices in n matched cases before and after the cue. If t cases choose the cheaper fund both times, a + b − 2t cases change. The overlap t can take any integer from max(0, a + b − n) to min(a, b). The switch count therefore ranges from |a − b| to min(a + b, 2n − a − b) in steps of two. [The tests](test_choice.py) check every attainable count through n = 6 by brute force.

These are possibilities under fixed totals. There are no observed model responses or estimated probabilities. A model study could add an independent second neutral request in a fresh conversation, then compare the switch rates for neutral–neutral and neutral–cue pairs. Randomize query order and replicate each condition. This would help distinguish ordinary response variation from sensitivity to the cue.
