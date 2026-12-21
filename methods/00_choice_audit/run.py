"""Enumerate the choices hidden by three fixed marginal totals.

The cases are ordered (A cheap, A first), (A cheap, B first),
(B cheap, A first), (B cheap, B first). Inputs are hypothetical choices.
"""
import csv
from collections import Counter
from itertools import product
from pathlib import Path
from typing import NamedTuple

DESIGN = tuple(product('AB', 'AB', ('none', 'A', 'B')))
ROOT = Path(__file__).resolve().parent


class Pattern(NamedTuple):
    neutral: str
    cheaper_named: str
    dearer_named: str

    def switches(self):
        """Return counts in each direction, retaining the four matched cases."""
        pairs = list(zip(self.neutral, self.dearer_named))
        return pairs.count(('L', 'H')), pairs.count(('H', 'L'))

    def letters(self):
        """Return actual A/B replies in the original twelve-prompt order."""
        answers = []
        for i, (cheap, _, cue) in enumerate(DESIGN):
            if cue == 'none':
                group = self.neutral
            elif cue == cheap:
                group = self.cheaper_named
            else:
                group = self.dearer_named
            answers.append(cheap if group[i // 3] == 'L' else ('B' if cheap == 'A' else 'A'))
        return ''.join(answers)


def compatible_patterns():
    """Exhaust the finite space. No random seed, probabilities or model calls."""
    for choices in product('LH', repeat=len(DESIGN)):
        neutral = ''.join(choices[:4])
        cheaper = ''.join(choices[4:8])
        dearer = ''.join(choices[8:])
        if (neutral.count('L'), cheaper.count('L'), dearer.count('L')) == (2, 4, 2):
            yield Pattern(neutral, cheaper, dearer)


def bounds(n, before, after):
    """Smallest and largest possible number of binary changes at fixed margins."""
    if any(type(x) is not int for x in (n, before, after)) or not (0 <= before <= n and 0 <= after <= n):
        raise ValueError('Counts must be integers between 0 and n.')
    return abs(before - after), min(before + after, 2 * n - before - after)


def write_csv(stream):
    writer = csv.writer(stream, lineterminator='\n')
    writer.writerow(['id', 'neutral', 'cheaper_named', 'dearer_named',
                     'low_to_high', 'high_to_low', 'switches', 'answers_in_prompt_order'])
    counts = Counter()
    for i, p in enumerate(compatible_patterns(), 1):
        up, down = p.switches()
        writer.writerow([i, *p, up, down, up + down, p.letters()])
        counts[up + down] += 1
    return counts


if __name__ == '__main__':
    with (ROOT / 'patterns.csv').open('w', newline='', encoding='utf-8') as out:
        distribution = write_csv(out)
    print(f'{sum(distribution.values())} compatible sets out of {2 ** len(DESIGN):,}.')
    for count, frequency in sorted(distribution.items()):
        print(f'{count} of 4 changed in {frequency} sets.')

