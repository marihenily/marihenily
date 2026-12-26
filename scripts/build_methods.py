"""Refresh the figures, interactive choice exercise and four-project bundle.

Run python3 -B methods/verify.py first to check the reference results.
This script reads only the listed files and does not publish to GitHub.
"""
import csv
import json
from pathlib import Path
import shutil
from statistics import mean
import subprocess
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
METHODS = ROOT / "methods"
SITE = ROOT / "docs" / "methods"
CHOICE = "00_choice_audit"
ANNOTATION = "01_annotation"
PANEL = "02_parallel_trends"
LINKAGE = "03_record_linkage"
FILES = {
    "": "README.md verify.py",
    CHOICE: ("README.md run.py test_choice.py test_build.py build.py template.html "
             "logic.js index.html patterns.csv prompts.csv Choice_Switches.png"),
    ANNOTATION: "README.md run.py agreement.py example.csv results.json test_agreement.py",
    PANEL: ("README.md run.py test_did.py replicate.do panel.csv contrasts.csv "
            "sensitivity.csv simulation.csv"),
    LINKAGE: ("README.md run.py test_linkage.py candidates.sql source.csv registry.csv "
              "candidates.csv decisions.csv summary.csv truth.csv"),
}


def rows(folder, name):
    with (METHODS / folder / (name + ".csv")).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def load_examples():
    ratings = json.loads((METHODS / ANNOTATION / "results.json").read_text(encoding="utf-8"))
    panel = rows(PANEL, "panel")
    series = {}
    for group, key in (("0", "comparison"), ("1", "adopters")):
        series[key] = [
            mean(int(r["outcome"]) for r in panel
                 if r["treated"] == group and int(r["month"]) == month)
            for month in range(-3, 3)
        ]
    series["truth"] = {r["world"]: float(r["att"]) for r in rows(PANEL, "simulation")}
    decisions = rows(LINKAGE, "decisions")
    firms = rows(LINKAGE, "source")
    truth = {r["source_id"]: r["registry_id"] for r in rows(LINKAGE, "truth")}
    return {
        "ratings": ratings["counts"],
        "series": series,
        "firms": [
            {"id": f["id"], "name": f["name"], "trueId": truth[f["id"]],
             "at": {r["cutoff"]: [r["decision"], r["linked_id"], r["top_score"]]
                    for r in decisions if r["source_id"] == f["id"]}}
            for f in firms
        ],
    }


def package():
    with ZipFile(SITE / "research-methods.zip", "w") as archive:
        for folder, names in FILES.items():
            for name in names.split():
                path = Path(folder) / name
                info = ZipInfo("Research_Code_Samples/" + path.as_posix())
                archive.writestr(info, (METHODS / path).read_bytes(), compress_type=ZIP_DEFLATED)


def main():
    (SITE / "choices").mkdir(parents=True, exist_ok=True)
    subprocess.run([sys.executable, "-B", "build.py"], cwd=METHODS / CHOICE, check=True)
    # Only the published portfolio uses analytics. Keep downloadable copies offline.
    html = (METHODS / CHOICE / "index.html").read_text(encoding="utf-8")
    assets = (
        '<link rel="stylesheet" href="../../portfolio-privacy.css">\n'
        '<script defer src="../../portfolio-stats.js"></script>\n'
    )
    (SITE / "choices" / "index.html").write_text(
        html.replace("</head>", assets + "</head>", 1), encoding="utf-8")
    image = "Choice_Switches.png"
    shutil.copyfile(METHODS / CHOICE / image, SITE / "choices" / image)
    data = json.dumps(load_examples(), indent=2, ensure_ascii=False, allow_nan=False)
    (SITE / "data.js").write_text(
        "// Generated from the synthetic examples by scripts/build_methods.py\n"
        "const examples = " + data + ";\n", encoding="utf-8")
    package()


if __name__ == "__main__":
    main()
