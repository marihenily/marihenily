"""Run each study in isolation and reproduce selected reference outputs."""
import csv
import json
import math
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECTS = ("00_choice_audit", "01_annotation", "02_parallel_trends", "03_record_linkage")


def execute(folder, *args, collect=False):
    return subprocess.run(
        [sys.executable, "-B", *args], cwd=folder, check=True,
        stdout=subprocess.PIPE if collect else None, text=True, encoding="utf-8"
    ).stdout


def compare_tables(expected, actual):
    """Allow small platform differences in floating-point output only."""
    def rows(path):
        with path.open(encoding="utf-8", newline="") as stream:
            return list(csv.reader(stream))
    reference, result = rows(expected), rows(actual)
    if len(reference) != len(result):
        raise AssertionError(f"Different row counts in {expected.name}")
    for i, (left, right) in enumerate(zip(reference, result), 1):
        if len(left) != len(right):
            raise AssertionError(f"Column count changed in {expected.name}, row {i}")
        for x, y in zip(left, right):
            if x == y:
                continue
            try:
                if math.isclose(float(x), float(y), rel_tol=1e-8, abs_tol=1e-9):
                    continue
            except ValueError:
                pass
            raise AssertionError(f"{expected.name}, row {i}. Expected {x!r}, got {y!r}.")


def reproduce(folder, reference):
    if folder.name == "01_annotation":
        data = json.loads(execute(folder, "run.py", collect=True))
        saved = json.loads((reference / "results.json").read_text(encoding="utf-8"))
        if data != saved:
            raise AssertionError("Annotation estimates differ from results.json")
        return

    outputs = {
        "00_choice_audit": ["patterns.csv"],
        "02_parallel_trends": ["panel.csv", "contrasts.csv", "simulation.csv", "sensitivity.csv"],
        "03_record_linkage": ["candidates.csv", "decisions.csv", "summary.csv"],
    }[folder.name]
    for name in outputs:
        (folder / name).unlink()
    execute(folder, "run.py", collect=True)
    for name in outputs:
        compare_tables(reference / name, folder / name)

    if folder.name == "00_choice_audit":
        (folder / "index.html").unlink()
        execute(folder, "build.py")
        if not (folder / "index.html").is_file():
            raise AssertionError("The offline page was not rebuilt")


def main():
    with tempfile.TemporaryDirectory() as tmp:
        for name in PROJECTS:
            print(f"\nChecking {name}", flush=True)
            reference = ROOT / name
            folder = shutil.copytree(reference, Path(tmp) / name,
                                     ignore=shutil.ignore_patterns("__pycache__", "*.log"))
            execute(folder, "-m", "unittest", "discover")
            reproduce(folder, reference)
    print("\nAll checks passed. The original files were left untouched.")


if __name__ == "__main__":
    main()
