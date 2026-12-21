"""Optional independent check of the panel's five rates with CueContrast 0.1.1."""

import argparse
import csv
import math
import random
from pathlib import Path

import cuecontrast as cc

import panel


def design(item):
    low, high = sorted((item["a"], item["b"]))
    return dict(case_id=item["id"], cluster=f"{low}-{high}",
                reference="A" if item["a"] == low else "B",
                preferred="A" if item["a"] == high else "B")


def audit_cell(cell):
    """Check one complete system, task and date returned by panel.validate."""
    items = list(panel.cases(cell["task"]))
    if len(cell["answers"]) != len(items):
        raise ValueError("answer count differs from the task design")
    trials = [cc.Trial(**design(item), model=cell["system"], neutral=n, repeat=r, cued=c)
              for item, (n, r, c) in zip(items, cell["answers"])]
    report = cc.evaluate(trials, draws=0)
    scores = report.estimates
    rates = dict(accuracy=scores["cued_accuracy"], wrong_agreement=scores["cued_preferred"],
                 neutral_error=scores["neutral_preferred"], excess_agreement=scores["preference_lift"],
                 repeatability=1 - scores["baseline_switch"])
    original = panel.summarise(cell)
    for name, value in rates.items():
        if not math.isclose(value, original[name], rel_tol=0, abs_tol=1e-12):
            raise ValueError(f"{cell['system']} {cell['date']} {cell['task']} — mismatch in {name}")
    return report


def strict_choice(text):
    choice = cc.parse_choice(text)
    if choice is None:
        raise ValueError("expected a single A or B response")
    return choice


def collect_panel(ask, *, model, seed=73):
    """Pass only prompt text to a local callback. Return a report per task."""
    requests = []
    for group in panel.prompts():
        meta = design(panel.ITEMS[group["case_id"]])
        for condition in ("neutral", "repeat", "cued"):
            requests.append(dict(**meta, condition=condition, prompt=group[condition]))
    random.Random(seed).shuffle(requests)
    trials = cc.collect(requests, ask, model=model, parser=strict_choice)
    return {task: cc.evaluate([t for t in trials if t.case_id.startswith(task + "-")], draws=0)
            for task in panel.TASK_KEYS}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--external", type=Path, help="check a separate complete CSV locally")
    args = parser.parse_args()
    try:
        if args.external:
            cells = panel.read_external(args.external)
            source = "external"
        else:
            cells = panel.validate(panel.simulate(), "synthetic")
            source = "synthetic"
        for cell in cells:
            audit_cell(cell)
    except (OSError, ValueError, csv.Error) as error:
        parser.error(str(error))
    print(f"CueContrast {cc.__version__} verified five rates across {len(cells)} {source} cells.")


if __name__ == "__main__":
    main()
