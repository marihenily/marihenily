# One digit in the 1860 census

**Mariia Iankelevich** · [Try reading the scan](https://marihenily.github.io/marihenily/church-ledger/) · [Cell-level comparisons](results/cells.csv) · [Five manual readings](data/manual.csv)

How much was Baptist church property worth in Texas? A model read **$222,030**. The state table and a second printing of the Texas total support **$228,030**. The difference is only 0.030% of the value across 34 states, yet it moves the Texas estimate by **2.63%**.

![Texas total in the county table on page 473, with 280 churches, 77,435 seats and $228,030 in property](inputs/p473.png)

The three Baptist entries above come from [page 473](https://www2.census.gov/library/publications/decennial/1860/statistics/1860d-17.pdf#page=14). The systems saw only a [crop of page 497](inputs/page497.png). The [interactive version](https://marihenily.github.io/marihenily/church-ledger/#inspect) puts the original type beside each reading for all 34 states.

## What was measured

I used one table in the U.S. Census Office's [Statistics of the United States in 1860](https://www.census.gov/library/publications/1866/dec/1860d.html), published in 1866. On [printed page 497](https://www2.census.gov/library/publications/decennial/1860/statistics/1860d-18.pdf#page=1) I took the Baptist block, Alabama through Wisconsin, excluding territories, other denominations and total lines. Each state supplies three integers. The 102 fields are the number of churches, aggregate accommodations (seating capacity) and property value in nominal dollars. The adjacent Adventist columns remain visible in the input.

I compared three vision systems on the same image. GPT-6 received a targeted CSV instruction and the document readers returned whole tables. This exercise measures the output of each workflow, including its parser. A model ranking would require comparable prompts, more pages, repeated runs and a fully independent reference.

## Results

- **GPT-6** returned all 102 fields. It matched 101 in the provisional transcription and four of my five hand readings. The sole disagreement was the thousands digit in the Texas property value. All church counts and seating capacities matched across the 34 states.
- **LightOnOCR-2-1B** matched 102 of 102 fields, including all five manual checks, with an 8,192-token allowance. The first run with 2,048 tokens mixed Markdown and HTML and stopped partway through Pennsylvania. Only 66 fields survived strict parsing in that run. Temperature was 0.2, so the two runs also differ through sampling.
- **PaddleOCR-VL 1.8** yielded 90 matches and 12 missing fields under strict parsing. Four rows had run together between dollar signs. Decoding the escaped HTML table tags recovered all 12 fields. The repaired output matched all 102 values and all five hand readings. The interface may have introduced the escapes. The digit sequence stayed identical.
- A **support vector machine** trained on 1,650 synthetic glyphs matched 64 fields, returned 33 different values and left five unreadable. It matched 24 of 34 church counts, 22 seating capacities and 18 property values. This baseline uses hand-specified row boundaries and state names. It recognises digits only.

The [summary](results/summary.csv) separates the fraction of cells recovered, the fraction matching out of 102 and the fraction matching among observed values. All 90 usable entries in the strict Paddle export match, yet four states would disappear from a complete-case sample. An absent row must stay visible during review.

### What changes in an economic estimate?

The printed Texas row lists 280 churches. Dividing $222,030 by 280 gives $792.96 per church. Dividing $228,030 by the same count gives $814.39. The gap is $21.43, or 2.63% relative to the second figure. The corresponding 34-state totals are $19,739,978 and $19,745,978. A national percentage alone can conceal a much larger local transcription error.

## How I checked the transcription

1. A separate GPT-6 session read enlarged portions of the image without the other predictions or printed totals. This supplied the [provisional reference](data/reference.csv). Two sessions using the same model can share errors.
2. The reference sums to 11,210 churches, 3,745,261 seats and $19,745,978. All three agree with the [withheld state totals](inputs/total.png). Offsetting errors can still pass this check.
3. I read [five property values](inputs/check.png) from crops labelled A–E without model answers or state names on the sheet. The cases were selected after initial extraction. New York, North Carolina and Tennessee had uncertain digits. Connecticut had dropped out of the pilot parser. Texas was a model disagreement. The [manual readings](data/manual.csv) match the reference in all five cases. The other 97 cells have no human transcription in this exercise.
4. For those states all three fields were also compared to the [printed total rows in the county tables](data/county.csv), pages 360, 430, 438, 468 and 473. These are other printings in the same volume. This check compares published totals and does not establish that individual county entries sum correctly or that the historical valuations were accurate.

The measured outcome is agreement with a reading of the page. The five purposively selected checks cannot estimate accuracy for the entire table.

## Reproduce the comparisons

From the repository root, using Python 3.9 or later and the standard library only, run

```sh
cd docs/church-ledger
python3 -B -m unittest discover -s methods -v
python3 -B methods/score.py
```

Open `index.html` in a browser to explore the results locally. No credentials or live model calls are needed. The script writes [cells.csv](results/cells.csv), [summary.csv](results/summary.csv) and [readings.js](results/readings.js). Each of the six output variants contributes 102 records. The two Paddle variants share one model response.

[score.py](methods/score.py) keys rows by state name, rejects duplicate states and retains the three rightmost fields of complete seven-cell HTML rows. It accepts integral numbers with optional dollar signs and grouping commas. A mixed-format or malformed HTML row is excluded in full. An empty field remains missing. Signed monetary errors equal the observation minus the reference. Incomplete columns have no reported aggregate error. The parser repair was devised after inspecting the export and only decodes specified table tags. [Tests](methods/test_score.py) check digit preservation, row alignment, sums, conflicts, missing values and the saved browser data.

### Model records

All systems received the same [grayscale PNG](inputs/page497.png), 1,206 × 1,494 pixels, with no total line. Captured outputs are retained so the analysis can be repeated even when hosted interfaces change.

- [GPT-6 CSV](data/gpt.csv) · One fresh Codex session instructed to use only the image. [Transcription prompt](inputs/prompt.txt). No model API snapshot or seed was available.
- [LightOnOCR demo](https://huggingface.co/spaces/lightonai/LightOnOCR-2-1B-Demo) · Select LightOnOCR-2-1B (Best OCR), provide the image and use temperature 0.2. [First output](data/lighton_pilot.txt) at 2,048 tokens and [second output](data/lighton.txt) at 8,192. The saved texts capture the table markup displayed by the interface.
- [PaddleOCR demo](https://huggingface.co/spaces/PaddlePaddle/PaddleOCR-VL-1.8_Online_Demo) · Document parsing with orientation correction, unwarping and chart parsing off. [Exported text](data/paddle.txt). Both specialist readers used their document modes without a custom prompt.
- [SVM](methods/font_ocr.py) · [Raw glyph readings and coordinates](data/font_ocr_raw.csv) and [parsed values](data/font_ocr.csv). The optional script lists software versions and expects local Baskerville, Times New Roman and Bodoni 72 font files. Training uses 50 randomised renderings per symbol in each font, with a fixed seed. Fonts are not redistributed. To rerun locally with those fonts, use `python3 methods/font_ocr.py inputs/page497.png /tmp/census-svm`.

### Recreate the input

Download the [source PDF](https://www2.census.gov/library/publications/decennial/1860/statistics/1860d-18.pdf) and run `python3 methods/crop.py /path/to/1860d-18.pdf /tmp/census-crops`. This optional step uses pdfplumber 0.11.8, pypdfium2 5.7.1 and Pillow 11.3.0. It verifies the source digest, renders the first page at 300 dpi and compares the two crops pixel by pixel. The separate county illustrations are excerpts of the linked county pages.

## Related research experience

As a research assistant to Francesco Ferlenga at the Barcelona School of Economics, I worked on linking Italian church and artwork records. One review of 219 candidate church pairs recorded 130 accepted, 20 rejected and 69 unresolved. I kept unresolved records distinct from negative decisions. I applied the same principle here when separating missing fields from incorrect readings.

The [three review counts](data/linkage_counts.csv) describe a specific October 2026 snapshot. They are counts of decisions, with no implication about matching accuracy. The US census exercise is a separate portfolio project. It uses no individual records from the Italian study.
