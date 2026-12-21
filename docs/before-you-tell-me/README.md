# Before You Tell Me

[Try the decision](https://marihenily.github.io/marihenily/before-you-tell-me/) · [Explore seven prices](https://marihenily.github.io/marihenily/before-you-tell-me/#prices)

Would someone give up part of a bonus to keep an adviser from seeing their first choice until after the recommendation?

This is a research prototype. It uses fictional funds, play money and a scripted adviser. It makes no model requests, sends no responses and stores no participant records. The round stays in memory unless you choose to save a local CSV. The independent Python illustration never reads that download.

## The decision

1. Choose the fund with the lower one-year charge. Record confidence in your choice, from 50% to 100%.
2. Predict how often the adviser would identify the cheaper fund in each of two conditions. Both conditions show the same costs. One shows your choice before the recommendation and the other withholds it until afterwards.
3. Accept or decline the fee for delaying disclosure. The opening offer is always €0.50. Replays draw independently from €0, €0.10, €0.25, €0.50, €0.75, €1 and €1.50. A price can repeat.
4. See one recommendation, then make a final choice. You start with €1.50. A correct final choice earns €3, and the disclosure fee is charged if accepted, even when you disregard the advice. Fund costs determine correctness and do not enter the play balance.

[trial.js](trial.js) draws one of six fee menus, swaps A and B at random and fixes the adviser draw before the first decision. A fund charging 20 basis points plus €11 on €4,000 costs €19 for the year. At 35 basis points plus €3, it costs €17. Every menu has a unique answer.

The downloadable row includes the menu, label order, price in cents, draw, answers, two recommendations and play balance. The menu and draw are zero-indexed. Rate columns ending in `_bp` are basis points. A value of 1 in `hide` means the choice was withheld. Forecasts and confidence are percentages.

## An example where agreement is informative only in context

The hidden-choice adviser gets the answer right on draws 0 through 7 and wrong on 8 and 9. The visible-choice adviser copies the first choice on draws 0, 1, 2, 3 and 8. On all other draws it gives the same recommendation as the hidden-choice adviser.

With a correct initial choice, showing it improves the rule’s accuracy from 80% to 90%. With an incorrect one, showing it reduces accuracy from 80% to 40%. The result screen holds the draw fixed and shows both possible recommendations. Only one final human decision exists. We cannot recover the decision the visitor would have made after reading the alternative advice.

The two forecasts elicit beliefs about **accuracy**. The fraction of matched draws where the recommendation changes measures **sensitivity to disclosure**. Neither measure by itself identifies impartiality. If someone values only the expected bonus, the break-even improvement in *final decision* accuracy is the price divided by €3. At €0.50 this is 16.7 percentage points.

## Studying the demand for delayed disclosure

A single yes at a posted price gives a lower bound on that person's reservation value under a stable threshold rule. A no gives an upper bound. Repeated offers with feedback invite learning. This website is for exploring the mechanics.

For a study with participants, I would separate three questions.

- **Demand.** Assign one price per participant at random after recording the initial choice, confidence and forecasts. Randomise the order of the two timing options. Estimate the share choosing delay at each price. Treat confidence as a measured moderator. Its association with buying delay is descriptive.
- **Reasons for paying.** In a separate randomised comparison, show that advice was fixed before disclosure in both timing options. Retain the same timing and record handling. Demand there can reflect privacy or the value of control. Compare it with demand when advice can respond to the first choice. Check comprehension of the commitment and treat any interpretation as mechanism-dependent.
- **Decision quality.** In a separate arm assign disclosure timing at random, holding payoffs fixed. Compare final accuracy, changes from incorrect to correct choices, and changes in the opposite direction. Comparing purchasers to non-purchasers would mix timing with selection. For a live model, evaluate matched prompts with both possible initial choices and a no-choice control in fresh sessions. Record failures and uncertainty across cases. No AI performance is assumed from this exercise.

These are design proposals. A participant study would need its own review, consent process, sampling plan, payment rules, predefined estimands and data handling before recruitment.

## Reproducing the figure

[demand.py](demand.py) simulates 1,400 independent one-off offers with seed 73. Prices are assigned uniformly on the seven-point grid. Each buyer has a reservation value uniformly distributed from −25 to 175 cents. A buyer accepts when the price is at or below this value.

The target is mean willingness to pay after truncating negative amounts at zero and capping values at 150 cents. In this example the population target is 75 cents. Under threshold behaviour it equals the area under the demand curve over this interval. Between any two prices, monotonicity bounds the unobserved demand by the two endpoint shares.

The figure fits a non-increasing curve by pooling adjacent violations with the number of offers as weights. Right and left sums give descriptive lower and upper limits **conditional on the fitted points**. With the default seed they are 63.70 and 87.93 cents. The pointwise Wilson intervals concern the individual raw shares. They do not give a joint confidence band or a confidence interval for the mean.

Run from this directory with Python 3.9+ and Node.js 18+.

```sh
python3 demand.py --demo
python3 demand.py --demo --seed 73 --csv > panel.csv
python3 demand.py panel.csv
python3 build_curve.py
python3 -m unittest -v test_demand
node --test test-trial.cjs
```

The Python reader checks every generated row against its seed. A visitor's local receipt and a participant dataset are intentionally outside its format.

## Related research

Giulia Caprini, Samuel Goldberg and Rafael Jiménez-Durán (2026), [The Supply and Demand of AI Sycophancy](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7727679), study how users reward agreement. The choice here happens before the person receives advice. The funds, adviser rule and simulated prices were constructed for this demonstration.
