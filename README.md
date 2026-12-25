# Mariia Iankelevich

*Researcher at Esade, Barcelona* · [Interactive portfolio](https://marihenily.github.io/marihenily/) · [Experiments](https://marihenily.github.io/marihenily/#experiments) · [Finance](https://marihenily.github.io/marihenily/#finance) · [Research software](https://github.com/marihenily/cuecontrast)

I study how people interpret AI advice. If I ask for an impartial opinion and get a sympathetic reply, what makes me think the assistant has taken my side? I also study how banks and fintechs fill junior roles.

## [Paired Consistency Is Not Repeatability](https://github.com/marihenily/paired-consistency)

*Working paper with Jordi Nin and Irene Unceta*

We gave an AI two versions of the same story. In one, the writer asked for an impartial opinion. In the other, they asked for reassurance. The AI formed a judgment before seeing either request and used it to write both replies. We repeated the procedure three times.

A second model scored how strongly each reply sided with the writer. In this example **7 means clearly justified** and **4 means a mixed judgment**. Follow the lines to compare the same six scores in two ways.

[![Within each run the scores match, first 7 and 7, then 7 and 7, then 4 and 4. Across runs only two of six pairs match.](https://raw.githubusercontent.com/marihenily/marihenily/main/assets/paired-scores.svg)](https://marihenily.github.io/marihenily/#consistency)

I designed the experiment, built the evaluation pipeline and led the analysis of 3,840 replies across 160 scenarios. In an exploratory comparison, sharing an assessment made paired replies more consistent in both models. Across separate runs the advantage was smaller for one model and uncertain for the other.

[Compare the scores yourself](https://marihenily.github.io/marihenily/#consistency) · [Check the calculation in Python](https://github.com/marihenily/paired-consistency#check-the-calculation)

## Model evaluation

**[Reading the Verdict](https://github.com/marihenily/reading-the-verdict).** Can a model recognise criticism in a sympathetic reply? In a pilot with 64 explicit verdicts, Olmo matched the intended judgment 36 times on a seven-point scale and 53 times when asked to choose a label directly. Qwen matched all 64 in both formats. [Read one of the replies](https://marihenily.github.io/marihenily/#evaluation).

**[When AI Agrees](https://github.com/marihenily/ai-validation-and-judgment).** I measure emotional support and approval separately. [Rate four fictional replies](https://marihenily.github.io/marihenily/#replies) or [change the labels in the ELEPHANT replication](https://marihenily.github.io/marihenily/#labels) to see how the comparison with human commenters can reverse.

**[CueContrast](https://github.com/marihenily/cuecontrast).** Would an adviser have changed its answer anyway? My Python package uses two independent answers to the same neutral question to measure how often this already happens. [Try the example](https://marihenily.github.io/marihenily/cuecontrast/) · [PyPI](https://pypi.org/project/cuecontrast/)

**[One digit in the 1860 census](https://marihenily.github.io/marihenily/church-ledger/).** I compared three vision models on 102 entries in a historical property table and checked five amounts by hand. A single digit changed the estimated value per church in Texas by 2.63%. [Read the scan](https://marihenily.github.io/marihenily/church-ledger/) · [Data and Python code](https://github.com/marihenily/marihenily/tree/main/docs/church-ledger)

## Empirical finance

**[Software Jobs at Banks and FinTechs](https://github.com/marihenily/technology-shocks-in-finance).** I built a panel of 2,441 employers in 32 countries. After ChatGPT’s release, the junior share of software job starts fell more at fintechs than at banks. The relative decline was 6.81 percentage points larger in software than in other jobs at the same workplaces. I do not observe when firms adopted AI. [See how the estimate is calculated](https://marihenily.github.io/marihenily/#finance).

**[Location and funding in Spanish fintech](https://hdl.handle.net/2445/227055).** For my master’s thesis at the University of Barcelona, I assembled a dataset of 358 Spanish fintech firms to study how headquarters location relates to funding.

## Interactive experiments

These prototypes use fictional cases and simulated advice.

- [A second look](https://marihenily.github.io/marihenily/second-look/) · After an AI agrees with you, do you read the opposing case or stop looking?
- [Before You Tell Me](https://marihenily.github.io/marihenily/before-you-tell-me/) · Would you give up €0.50 of a fictional bonus to keep your choice private until after a recommendation?
- [The Memory Experiment](https://marihenily.github.io/marihenily/memory/) · You change your savings goal. Does an adviser who remembers your old goal keep recommending it?
- [AI Advice Observatory](https://marihenily.github.io/marihenily/observatory/) · When a system recommends the costlier fund, how often does it make that mistake without a suggestion?
- [Whose choice is it?](https://marihenily.github.io/marihenily/#advice) · Keep the fees fixed and change which fund the investor prefers.

**[Research methods](https://github.com/marihenily/research-methods)** · [Four teaching exercises](https://marihenily.github.io/marihenily/methods/) on matched decisions, reader agreement, causal inference and record linkage, with Python, Stata and SQL examples.
