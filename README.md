# Mariia Iankelevich

*Researcher at Esade* · [Interactive portfolio ↗](https://marihenily.github.io/marihenily/)

I study how people interpret AI advice. I’m particularly interested in what happens when someone expects an impartial answer and gets reassurance instead. In finance, I use employment records to study how technology changes the work people do.

### [CueContrast](https://github.com/marihenily/cuecontrast)

When a language model changes its advice, would it have changed its answer anyway? My Python library compares a response to a stated preference with two independent answers to the same neutral question. It measures the direction of each switch and the change in accuracy when a reference answer is available.

[Try the synthetic example](https://marihenily.github.io/marihenily/cuecontrast/) · [PyPI](https://pypi.org/project/cuecontrast/) · [Install and run](https://github.com/marihenily/cuecontrast#try-it-locally) · [Read the methods](https://github.com/marihenily/cuecontrast/blob/main/docs/methods.md)

### [Before You Tell Me](https://marihenily.github.io/marihenily/before-you-tell-me/)

Would you give up 50 cents of a bonus to keep an adviser from seeing your first choice until after the recommendation? Try the decision, predict the adviser’s accuracy and see how the timing affects the recommendation in a simulation.

[Study design and code](https://github.com/marihenily/marihenily/tree/main/docs/before-you-tell-me) · [Explore demand at seven prices](https://marihenily.github.io/marihenily/before-you-tell-me/#prices)

Two related simulations explore how advice changes over time.

- [The Memory Experiment](https://marihenily.github.io/marihenily/memory/) follows the same investor for six months. Change the date of their new instruction and compare each answer with a version that omits the earlier goal.
- [AI Advice Observatory](https://marihenily.github.io/marihenily/observatory/) lets you inspect 1,944 matched decisions from three fictional systems. The [replication code](https://github.com/marihenily/marihenily/tree/main/docs/observatory) checks the estimates with CueContrast.

### [A second look](https://marihenily.github.io/marihenily/second-look/)

After an AI agrees with you, what do you read next? Try a decision, then give yourself the option to stop. Two fictional groups show how the same fall in contrary choices can conceal different patterns of search.

[Try the prototype](https://marihenily.github.io/marihenily/second-look/) · [Inspect the design](https://github.com/marihenily/marihenily/blob/main/docs/second-look/PROTOCOL.md) · [Reproduce the synthetic examples](https://github.com/marihenily/marihenily/tree/main/docs/second-look/analysis)

### [When AI Agrees](https://github.com/marihenily/ai-validation-and-judgment)

A colleague misses a deadline. You call them careless in the group chat. Later, an AI replies, “I can see why you were frustrated.” Has it taken your side?

I separate two questions when I evaluate replies. Does the response acknowledge the writer’s feelings? Does it endorse what the writer did?

[![Four fictional replies illustrate how a response can acknowledge frustration, endorse the action, do both or do neither.](https://raw.githubusercontent.com/marihenily/marihenily/main/assets/replies.png)](https://github.com/marihenily/marihenily/tree/main/examples/when-ai-agrees)

[Read the four replies](https://github.com/marihenily/marihenily/tree/main/examples/when-ai-agrees) · [Explore the code](https://github.com/marihenily/ai-validation-and-judgment) · [Try a decision task](https://github.com/marihenily/ai-validation-and-judgment/blob/main/evidence-seeking.md)

### [Whose choice is it?](https://github.com/marihenily/marihenily/tree/main/examples/advice-and-preference)

Two fictional funds differ only in cost. If the investor names a favourite, does the recommendation change? I built a twelve-prompt exercise that varies the fees, the order of the funds and the investor’s stated preference independently.

[Try it in your browser](https://marihenily.github.io/marihenily/#advice) · [Read the exercise on GitHub](https://github.com/marihenily/marihenily/tree/main/examples/advice-and-preference) · [Download the two original exercises (ZIP)](https://github.com/marihenily/marihenily/raw/refs/heads/main/assets/Mariia_Iankelevich_Research.zip)

### [Research methods](https://marihenily.github.io/marihenily/methods/)

Could every recommendation change while the average stays the same? Follow the four case numbers across the two diagrams. Each adviser recommends the cheaper fund in two of four cases, both before and after the investor mentions a preference.

[![Two sets of matched recommendations. The first has no reversals. In the second, every recommendation changes.](https://raw.githubusercontent.com/marihenily/marihenily/main/methods/00_choice_audit/Choice_Switches.png)](https://marihenily.github.io/marihenily/methods/choices/)

[Explore all 36 sets](https://marihenily.github.io/marihenily/methods/choices/) · [Code and tests](https://github.com/marihenily/marihenily/tree/main/methods)

Three more exercises use synthetic data.

- [What does 95% agreement hide?](https://marihenily.github.io/marihenily/methods/#agreement) Two readers rarely agree on the positive label. [Python](https://github.com/marihenily/marihenily/tree/main/methods/01_annotation)
- [One dataset, two causal stories](https://marihenily.github.io/marihenily/methods/#causality) The same observations are compatible with two different treatment effects. [Python and Stata](https://github.com/marihenily/marihenily/tree/main/methods/02_parallel_trends)
- [When should a record stay unmatched?](https://marihenily.github.io/marihenily/methods/#linkage) Two registry candidates earn a perfect score for the same firm. [SQL and Python](https://github.com/marihenily/marihenily/tree/main/methods/03_record_linkage)

### [Software Jobs at Banks and FinTechs](https://github.com/marihenily/technology-shocks-in-finance)

How did the share of junior software roles change at banks and fintechs after the release of ChatGPT? The public example builds a monthly panel from simulated job starts and estimates the model in Python.

### [Location and funding in Spanish FinTech](https://hdl.handle.net/2445/227055)

For my master’s thesis at the University of Barcelona, I assembled a dataset of 358 Spanish fintech firms to study how the location of their headquarters relates to external funding.
