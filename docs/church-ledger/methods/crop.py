"""Reproduce the two page 497 inputs from the Census Bureau PDF."""
import argparse
from hashlib import sha256
from pathlib import Path
import pdfplumber
from PIL import Image, ImageChops

PDF_SHA256 = "d2cf962818764ea65c058e7867629e78d6794e00d8cb5c017d964c7ddef3befb"
SOURCE = "https://www2.census.gov/library/publications/decennial/1860/statistics/1860d-18.pdf"
INPUTS = Path(__file__).resolve().parents[1] / "inputs"


def main():
    parser = argparse.ArgumentParser(description=__doc__, epilog=SOURCE)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    if sha256(args.pdf.read_bytes()).hexdigest() != PDF_SHA256:
        raise ValueError(f"Different source file. Check the edition at {SOURCE}")
    if args.out.resolve() == INPUTS.resolve():
        raise ValueError("Choose a separate output directory to compare the images")
    args.out.mkdir(exist_ok=True, parents=True)
    with pdfplumber.open(args.pdf) as pdf:
        page = pdf.pages[0].to_image(resolution=300).original
    for name, box in [("page497", (160, 104, 1366, 1598)), ("total", (935, 1599, 1366, 1675))]:
        img = page.crop(box).convert("L")
        path = args.out / (name + ".png")
        img.save(path)
        with Image.open(INPUTS / path.name) as expected:
            if img.size != expected.size or ImageChops.difference(img, expected.convert("L")).getbbox():
                raise ValueError(f"{path.name}: pixel mismatch. Check rendering versions.")
        print(path.name, "pixels match", sha256(path.read_bytes()).hexdigest())


if __name__ == "__main__":
    main()
