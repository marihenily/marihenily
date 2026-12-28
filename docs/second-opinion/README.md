# What is a second opinion worth?

[Try the example](https://marihenily.github.io/marihenily/second-opinion/) · [Read the three-page note](note.pdf)

Suppose you were expecting 10 tokens. Then the organiser of the game offers you a choice. You can take the 10 or pick up a sealed envelope. Half the envelopes hold 20 tokens. The rest are empty.

Someone reads a clue about yours and says, “Take the envelope.” This person gets it right four times out of five. A second reader has a separate clue and is just as good. Would you pay half a token to ask again?

Now change the first piece of advice to “Take the 10.” Would you still pay?

## Why the answer can change

Imagine that falling 10 short of what you expected hurts more than getting an extra 10 pleases you. In the example the loss costs 12.5 units of utility and the gain is worth 7.5.

If the readers disagree, the odds go back to half and half. You’d rather have the sure 10. So if you were about to take the envelope, a second opinion could save you from a gamble you no longer want. If you were already taking the 10, you’d stick with it.

The readers disagree 32% of the time. Switching at even odds is worth half the difference between 12.5 and 7.5. That gives **0.32 × 2.5 = 0.80 tokens** after “Take the envelope” and **zero** after “Take the 10”. At half a token, it pays to ask again in just the first case.

## What if you’d expected a coin toss?

Suppose the original plan was a fair draw between 0 and 20. The average is still 10. The plan was cancelled, but it’s what you had in mind when you sat down. In the model, gains and losses now balance at even odds. You wouldn’t pay for a second reader of equal accuracy after either recommendation.

A perfect check gives a different result. If you’d counted on 10, it’s worth 2.50 after one recommendation and 1.50 after the other. With the coin toss in mind, it’s worth 2 either way. Looking only at the two averages would hide the whole difference.

![At 80% first-reader accuracy, the two prices diverge. The difference in average prices between the plans peaks at 0.40 when the second reader is also 80% accurate.](second-reader.png)

The **gap between the averages** is largest when the two readers are equally accurate, provided the first clue is strong enough to follow either way. A better second reader is still at least as useful within each group.

## What the calculation assumes

The readers are equally accurate in either state. Their errors are independent given the contents of the envelope. Each prize is worth its face value less one quarter of its average distance from the old plan. The old plan stays fixed, and the fee is paid separately. The note works through what changes if you take the fee out of the prize instead.

These are theoretical predictions. The sure-10 case alone could also be explained by ordinary risk aversion. The comparison across plans is what would make an experiment interesting.

## Check the numbers

From this directory, run the following commands with Python 3.9 or later.

~~~sh
python model.py
python model.py --accuracy 0.80 --second 0.90
python -m unittest -v
~~~

[model.py](model.py) compares the best decision before and after each possible report. [The tests](test_model.py) check those calculations against the formulas in the note. Both use only the standard library. The [interactive example](index.html) also runs offline if you keep its CSS and JavaScript files alongside it.

To compile the note, run `tectonic note.tex`. The two plots in the PDF are drawn directly in LaTeX. To rebuild the colour figure in this README, install Matplotlib and run `python figure.py`.

## Reading

- [Kőszegi and Rabin (2006), *A Model of Reference-Dependent Preferences*](https://doi.org/10.1093/qje/121.4.1133). The comparison with a distribution of possible outcomes is useful here. The old plan in this exercise is fixed in advance.
- [Benkert (2025), *Bilateral trade with loss-averse agents*](https://doi.org/10.1007/s00199-024-01591-8). Section 2.2 gives a contrasting case in which the action under consideration can change the reference.
- [Fels (2015), *On the value of information: Why people reject medical tests*](https://doi.org/10.1016/j.socec.2015.02.006). There, learning news can itself bring a gain or a loss. Here a clue is useful only if it helps with the choice.
