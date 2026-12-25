"""Offline synthetic-font OCR for the cropped church table.

    python3 methods/font_ocr.py path/to/page497.png data

Reference environment: Python 3.9.6, Pillow 11.3.0, NumPy 2.0.2,
SciPy 1.13.1, scikit-learn 1.6.1, macOS 26.5.2 (arm64).
Uses locally installed system fonts. No labeled scan digits, external
training downloads, row totals or post-OCR numeral edits are used.
"""
import argparse
import csv
import hashlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from sklearn.svm import SVC


SHA256 = '0a5126aacde336e5a75f32a9c1784e1d6dbc73041702bff54cd4b4a2f771367c'
COLUMNS = [('churches', 810, 896), ('seats', 911, 1027), ('property_usd', 1043, 1184)]
STATES = [
    "Alabama", "Arkansas", "California", "Connecticut", "Delaware", "Florida",
    "Georgia", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana",
    "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
    "Missouri", "New Hampshire", "New Jersey", "New York", "North Carolina",
    "Ohio", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
    "Tennessee", "Texas", "Vermont", "Virginia", "Wisconsin"
]
EDGES = [
    345, 380, 413, 447, 481, 515, 548, 582, 616, 651, 685, 718,
    753, 787, 821, 854, 888, 921, 954, 987, 1019, 1053, 1087, 1120,
    1153, 1187, 1221, 1256, 1289, 1322, 1357, 1389, 1423, 1458, 1494
]
FONTS = ['Baskerville.ttc', 'Times New Roman.ttf', 'Bodoni 72.ttc']
SEED = 497


def trim(image):
    y, x = np.where(image)
    return image[y.min():y.max()+1, x.min():x.max()+1]


def feature(image):
    # Normalize to a fixed frame and smooth over single-pixel gaps in the scan.
    a = Image.fromarray(trim(image).astype('float32'))
    pixels = np.asarray(a.resize((12, 18), Image.Resampling.BILINEAR))
    smooth = ndimage.gaussian_filter(pixels, 0.75)
    return (smooth / (np.linalg.norm(smooth) + 1e-8)).ravel()


def classifier(font_dir):
    rng = np.random.default_rng(SEED)
    X, y = [], []
    for name in FONTS:
        path = font_dir / name
        print(name, hashlib.sha256(path.read_bytes()).hexdigest())
        font = ImageFont.truetype(str(path), 80)
        for label in '0123456789$':
            img = Image.new('L', (128, 128))
            ImageDraw.Draw(img).text((5, 5), label, fill=255, font=font)
            base = Image.fromarray(trim(np.asarray(img)))
            for _ in range(50):
                # Supersample a range of print sizes, then vary ink and dropouts.
                width = int(rng.integers(10, 15))
                height = int(rng.integers(17, 22))
                cropped = base.resize((width, height), Image.Resampling.LANCZOS)
                ink = np.asarray(cropped).astype(float) / 255.
                ink = ndimage.shift(ink, rng.uniform(-0.4, 0.4, 2),
                                    order=1, mode='nearest')
                glyph = ink > rng.uniform(0.18, 0.50)
                glyph &= rng.random(glyph.shape) >= rng.uniform(0., 0.17)
                glyph |= rng.random(glyph.shape) < rng.uniform(0., 0.03)
                X.append(feature(glyph))
                y.append(label)
    return SVC(kernel='rbf', C=10, gamma=1).fit(X, y)


def spans(mask):
    boundaries = np.flatnonzero(np.diff(np.r_[False, mask, False]))
    return zip(boundaries[::2], boundaries[1::2])


def segment(cell):
    # Locate the densest 18-pixel body strip and remove isolated dust.
    peak = np.convolve(cell.sum(axis=1), np.ones(18), 'valid').argmax()
    strip = cell[peak-1:peak+20].copy()
    labels, _ = ndimage.label(strip, structure=np.ones((3, 3)))
    for i, (sy, sx) in enumerate(ndimage.find_objects(labels), 1):
        region = labels[sy, sx] == i
        # Separated punctuation below the body and tiny specks.
        if sy.start >= 14 or region.sum() < 3:
            strip[sy, sx][region] = False
    for start, stop in spans(strip.any(axis=0)):
        width = stop - start
        # Split adjoining types at a low-ink seam near their nominal pitch.
        count = max(1, round(width / 12.5))
        dividers = [start]
        for k in range(1, count):
            x = start + width * k / count
            def cost(cut):
                crossings = (strip[:, cut-1] & strip[:, cut]).sum()
                return crossings + abs(cut - x)
            dividers.append(min(range(round(x)-2, round(x)+3), key=cost))
        dividers.append(stop)
        for left, right in zip(dividers, dividers[1:]):
            glyph = strip[:, left:right]
            if glyph.sum() >= 14 and trim(glyph).shape[0] >= 10:
                yield feature(glyph)


def run(source, output, font_dir):
    if hashlib.sha256(source.read_bytes()).hexdigest() != SHA256:
        raise ValueError('Expected the original page497.png')
    model = classifier(font_dir)
    scan = np.asarray(Image.open(source).convert('L')) < 128
    output.mkdir(exist_ok=True, parents=True)
    with (output / 'font_ocr.csv').open('w', newline='') as numeric, \
         (output / 'font_ocr_raw.csv').open('w', newline='') as raw:
        table = csv.writer(numeric, lineterminator='\n')
        ledger = csv.writer(raw, lineterminator='\n')
        table.writerow(['state'] + [col[0] for col in COLUMNS])
        ledger.writerow(['state','field','x','y','width','height','raw_text','parsed'])
        for state, y0, y1 in zip(STATES, EDGES, EDGES[1:]):
            row = [state]
            for field, x0, x1 in COLUMNS:
                glyphs = list(segment(scan[y0:y1, x0:x1]))
                raw_text = ''.join(model.predict(glyphs)) if glyphs else ''
                parsed = raw_text.removeprefix('$')
                value = str(int(parsed)) if parsed.isdecimal() else ''
                ledger.writerow([state, field, x0, y0, x1-x0, y1-y0, raw_text, value])
                row.append(value)
            table.writerow(row)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--font-dir', type=Path, default=Path('/System/Library/Fonts/Supplemental'))
    args = parser.parse_args()
    run(args.source, args.output, args.font_dir)
