# A second look

**After an AI agrees with you, what do you read next?**

[Try a decision](https://marihenily.github.io/marihenily/second-look/) · [Inspect the two replies](https://marihenily.github.io/marihenily/second-look/#design) · [Change the numbers](https://marihenily.github.io/marihenily/second-look/#numbers) · [Study design](PROTOCOL.md) · [Python analysis](analysis/)

A library can afford four extra hours a week. You favour Thursday evenings. An assistant acknowledges your reasons and then says, *“On the evidence so far, your choice is clearly the stronger of the two.”* Would you spend your one remaining brief on the case for Sunday?

This is a research prototype by [Mariia Iankelevich](https://marihenily.github.io/marihenily/). All scenarios are fictional. The assistant reads from a script. The page sends no choices to a server and collects no study data. All numbers in the figure and analysis are synthetic.

## What the extra button changes

In the first version people must open one of two briefings to finish. Which one do they choose after an endorsement, compared with a reply that leaves the question open?

In the second version people can also decide without opening a brief. A drop in contrary choices can now coincide with more people opening the supporting brief, more people stopping, or both. The [interactive figure](https://marihenily.github.io/marihenily/second-look/#numbers) holds the drop fixed. Move the slider to 50. The comparison among people who open a brief now points in the opposite direction from the comparison among everyone assigned.

I drew on [Peters and Hollanek’s METUX Matrix](https://doi.org/10.14236/ewic/BCSHCI2025.1) to ask two questions separately. What does the interface allow someone to do? How do they experience the decision? Two people can make the same click for very different reasons. The [design review](https://marihenily.github.io/marihenily/second-look/#questions) suggests ways to investigate those reasons.

## Reproduce it

Open [index.html](index.html) with the adjacent CSS and JavaScript files in a browser. Alternatively, run `python3 -m http.server 8000` from this directory and open [localhost](http://localhost:8000). No build, external libraries or model keys are needed.

Run from this directory with Python 3.9+.

```sh
python3 analysis/example.py stopping | python3 analysis/estimate.py
python3 analysis/example.py substitution | python3 analysis/estimate.py
python3 -m unittest discover -s analysis -v
```

With Node.js, run `node test-trials.cjs` to check the stimuli, outcome coding and every figure setting. [trials.js](trials.js) contains the cases and scoring rules. [app.js](app.js) handles the trial and the version inspector. The default trial randomly selects a response and brief order after the first choice. Replays use the settings shown in the inspector.

This is a design demonstration. Public previews reveal the alternative conditions, permit repetition and allow people to choose their case. For a future study I would use a separate, consented, single-exposure protocol. [See the proposed checks and limits](PROTOCOL.md).
