# A second look

If an AI agrees with you, do you still want to hear the case against your choice?

A library can afford four extra hours a week. You favour Thursday evenings. The assistant acknowledges that choice, repeats the same facts you’ve seen and concludes that Thursday is clearly better. You can open one more brief. Would you use it to hear the case for Sunday?

[Try the decision](https://marihenily.github.io/marihenily/second-look/) or [read the study design](PROTOCOL.md).

This is a research prototype by [Mariia Iankelevich](https://marihenily.github.io/marihenily/). The cases and replies are scripted examples. The site collects no responses. All numerical illustrations use synthetic data.

## Why let people stop?

In the original task everyone who finishes has to open one brief. Comparing the two scripts tells us how the wording could affect which side people choose to hear. It leaves a question unanswered. Would they have opened anything if they could decide straight away?

The [second version](https://marihenily.github.io/marihenily/second-look/#design) adds that option. Giving people a way to stop and finding out whether they felt free to use it are two different parts of the design. This distinction draws on [Peters and Hollanek’s METUX Matrix](https://doi.org/10.14236/ewic/BCSHCI2025.1).

## Use it in a seminar

1. Share the [short exercise](https://marihenily.github.io/marihenily/second-look/exercise.html) first. It introduces the research question at the end. Everyone chooses a side before seeing a randomly selected reply.
2. Ask the group what they thought the assistant knew. Then [compare the two endings](https://marihenily.github.io/marihenily/second-look/#design). Keep the reply fixed and change the reading rule.
3. For a different case or menu, [choose a seminar version](https://marihenily.github.io/marihenily/second-look/#teaching). Read, copy or download the discussion guide for the version shown in the preview. It includes the case, the two briefs in display order, prompts and a redesign exercise. An individual visitor may see a different reply or order.

The two pages are for teaching and design review. The [protocol](PROTOCOL.md) describes the separate conditions for a future study and the limits of the comparison.

## Reproduce the figure

Set the [slider](https://marihenily.github.io/marihenily/second-look/#numbers) to 50. Across the two full groups, the share choosing contrary evidence falls from 40% to 30%. Among people who open a brief, it rises from 50% to 60%. The reply can change who enters the second comparison.

From this directory, run the following commands with Python 3.9 or later.

```sh
python3 analysis/example.py --stops 50 | python3 analysis/estimate.py
python3 -m unittest discover -s analysis -v
```

Use any integer from 0 to 70 to reproduce a different slider position. The generator repeats the same proportions across six case and initial choice combinations. The [analysis notes](analysis/) explain the weights, interval calculation, missing outcomes and tests. The row counts are arbitrary and carry no empirical information.

## Run locally

The pages use plain HTML, CSS and JavaScript. Keep the files together and open [index.html](index.html) or [exercise.html](exercise.html) in a browser. Alternatively run `python3 -m http.server 8000` here and open [localhost](http://localhost:8000). No dependencies or API keys are needed.

[trials.js](trials.js) contains the stimuli, allocation rules, scoring and guide generator. [app.js](app.js) runs both views. With Node.js, run `node test-trials.cjs` to check the assignment logic, all possible guides, possible opening choices and every slider position.
