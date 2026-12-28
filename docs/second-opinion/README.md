# What is a second opinion worth?

[Try the example](https://marihenily.github.io/marihenily/second-opinion/) · [Read the note](note.pdf)

You were counting on 10 tokens. Now you have a choice. You can take the 10 or pick up a sealed envelope. Half the envelopes are empty and the rest contain 20 tokens.

Someone reads a clue about your envelope and says, “Take the envelope.” A second person has a separate clue. Both are right four times out of five. Would you pay half a token to hear the second opinion?

What if the first person had said, “Take the 10”?

## What could the second opinion change?

Suppose the two readers disagree. A full envelope is now just as likely as an empty one. If all you care about is the expected payout, either choice gives you 10 on average. If the readers agree, you stick with the first recommendation. Either way, there’s no reason to pay.

But imagine how you’d feel if you gave up the 10 you were counting on and opened an empty envelope. That loss might hurt more than an extra 10 would please you. At even odds you’d prefer the sure 10.

Now the first recommendation matters. If you were about to take the envelope, a disagreement would make you switch. If you were already taking the 10, you’d keep it.

In the example, losing 10 costs 12.5 units of utility and gaining 10 adds 7.5. At even odds, switching to the sure 10 is worth half the difference, or 2.5. The readers disagree with probability 0.8 × 0.2 + 0.2 × 0.8 = 0.32. So a second opinion is worth **0.32 × 2.5 = 0.80 tokens** after “Take the envelope” and **zero** after “Take the 10”. At a fee of half a token, it pays to ask again only in the first case.

## What if you’d expected a coin toss?

Suppose the original plan was to flip a fair coin and pay you 0 or 20. That’s still 10 on average. The plan has been replaced by the same choice between 10 and the envelope. The model assumes you still judge the prize against the original plan.

With the coin toss as your reference, gains and losses balance at even odds. A second reader who’s also 80% accurate is worth nothing after either recommendation. A perfect check, though, is worth 2 tokens either way.

If you’d counted on a guaranteed 10, that same perfect check is worth 2.50 after “Take the envelope” and 1.50 after “Take the 10”. Each recommendation is equally likely. **Both averages are 2**, so the average alone hides how much the first recommendation matters.

![The first reader is 80% accurate. The left panel shows the value of a second opinion after each recommendation when the original plan was a guaranteed 10. The right panel shows the difference between the two plans’ average values. It peaks at 0.40 tokens.](second-reader.png)

For a fixed first reader, the **difference between the two averages** is largest when the readers are equally accurate, provided the first reader is reliable enough to follow either way. Within either version of the game, a more accurate second reader is always at least as useful.

## What the calculation assumes

Each reader is equally good at spotting full and empty envelopes. Given the contents, their mistakes are independent. That’s why a disagreement between equally accurate readers brings the odds back to half and half.

The utility of a prize is its value minus a quarter of its average distance from the original payout. The reference distribution stays fixed. The fee comes from a separate account, where each token is worth one unit of utility. The [note](note.pdf) also considers a fee deducted from the prize.

These are predictions. Ordinary risk aversion could explain the result for someone expecting a guaranteed 10. A more revealing test would vary the original plan at random while keeping the final choice and the quality of the advice the same.

## Check the numbers

From this directory, run the following commands with Python 3.9 or later.

~~~sh
python model.py
python model.py --accuracy 0.80 --second 0.90
python -m unittest -v
~~~

[model.py](model.py) compares the best decision before and after each possible report. [The tests](test_model.py) check those calculations against the formulas in the note. Both use only the standard library. To run the example offline, open [index.html](index.html) with the CSS and JavaScript files in the same folder.

To compile the note, run `tectonic note.tex`. The two plots in the PDF are drawn directly in LaTeX. To rebuild the colour figure in this README, install Matplotlib and run `python figure.py`.

## Reading

- [Kőszegi and Rabin (2006), *A Model of Reference-Dependent Preferences*](https://doi.org/10.1093/qje/121.4.1133). The comparison with a distribution of possible outcomes is useful here. The old plan in this exercise is fixed in advance.
- [Benkert (2025), *Bilateral trade with loss-averse agents*](https://doi.org/10.1007/s00199-024-01591-8). Section 2.2 gives a contrasting case in which the action under consideration can change the reference.
- [Fels (2015), *On the value of information: Why people reject medical tests*](https://doi.org/10.1016/j.socec.2015.02.006). There, learning news can itself bring a gain or a loss. Here a clue is useful only if it helps with the choice.
