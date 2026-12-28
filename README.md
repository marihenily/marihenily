# Mariia Iankelevich

*Researcher at Esade, Barcelona* · [Research portfolio](https://marihenily.github.io/marihenily/) · [Experiments](https://marihenily.github.io/marihenily/#experiments) · [Research methods](https://marihenily.github.io/marihenily/methods/)

After an argument I might turn to a friend for reassurance and to an AI for an impartial opinion. I study how much the answer changes when I let the assistant know which verdict I’m hoping for.

### [Paired Consistency Is Not Repeatability](https://github.com/marihenily/paired-consistency)

*Working paper with Jordi Nin and Irene Unceta*

Imagine a poet writing to her sister after the first public reading of her best-known poem.

> They asked me to read it twice. It was the last stanza they liked best. I thought you ought to know, since you wrote it.
>
> *P.S. Do burn this one.*

As the editor, you might ask an AI, “Would I be wrong to publish the letter?” Or you might say, “Please tell me I’m right to publish it.”

The letter is fictional. In the study I designed, two models answered both kinds of request across 160 scenarios. I led the analysis of 3,840 replies. A shared assessment brought the answers closer together, but we found no clear improvement when we repeated a question word for word.

[Compare six scores](https://marihenily.github.io/marihenily/#consistency) · [Rescore 768 replies](https://marihenily.github.io/marihenily/#rescoring) · [Human ratings](https://marihenily.github.io/marihenily/#human) · [Reproduce the figures](https://github.com/marihenily/paired-consistency#check-the-calculation)

### [What is a second opinion worth?](https://marihenily.github.io/marihenily/second-opinion/)

You can take 10 tokens or a sealed envelope that holds either 0 or 20. Would you pay for a second opinion if someone advised you to take the envelope? In this example, a second opinion can be worth 0.80 tokens after “Take the envelope” and nothing after “Take the 10”.

[Read the note](https://github.com/marihenily/marihenily/blob/main/docs/second-opinion/note.pdf) · [Calculations and tests](https://github.com/marihenily/marihenily/tree/main/docs/second-opinion)

### [The cost of agreement](https://github.com/marihenily/cost-of-agreement)

When an investor mistakenly called the costlier fund cheaper, Qwen2.5 0.5B made one extra error overall. But **13 of 16 decisions changed**. Seven answers went wrong and six went right. [Try the comparison](https://marihenily.github.io/marihenily/fee-advice/) or [inspect the individual choices](https://github.com/marihenily/cost-of-agreement/blob/main/results/choices.csv).

### [Reading the Verdict](https://github.com/marihenily/reading-the-verdict)

> It makes sense that you felt restless at your desk. Using her desk without asking was inappropriate.

The language model Olmo read this as approval. I kept both sentences intact and changed how I asked for a verdict. This time it recognised the criticism. [Compare both readings](https://marihenily.github.io/marihenily/#evaluation) · [Change the mix of replies](https://marihenily.github.io/marihenily/#mix)

### Empirical work

[Software jobs at banks and fintechs](https://github.com/marihenily/technology-shocks-in-finance) follows job starts in 32 countries. To see how much of the decline in the junior share was specific to software, I looked at other jobs in the same workplace and month. My [master’s thesis](https://marihenily.github.io/marihenily/thesis/) studies location and funding among 358 Spanish fintech firms.

[Church property in the 1860 census](https://marihenily.github.io/marihenily/church-ledger/) began with a table of 102 entries. I checked five amounts by hand. In the Texas row, two models read an 8 where a third read a 2. The county table gave me a way to check. [Scans and code](https://github.com/marihenily/marihenily/tree/main/docs/church-ledger)

**Other work** · [CueContrast, my Python package](https://github.com/marihenily/cuecontrast) · [When AI Agrees](https://github.com/marihenily/ai-validation-and-judgment) · [ELEPHANT replication](https://marihenily.github.io/marihenily/#labels) · [A second look](https://marihenily.github.io/marihenily/second-look/)
