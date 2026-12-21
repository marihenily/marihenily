"""Package a local, self-contained essay with its source and example data."""
import base64
import csv
import io
import json
from urllib.parse import quote
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from run import DESIGN, ROOT, write_csv

SOURCE = ('README.md', 'run.py', 'test_choice.py', 'patterns.csv', 'prompts.csv',
          'build.py', 'test_build.py', 'template.html', 'logic.js')


def source_zip():
    buffer = io.BytesIO()
    with ZipFile(buffer, 'w') as archive:
        for name in SOURCE:
            info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            archive.writestr(info, (ROOT / name).read_bytes(), compress_type=ZIP_DEFLATED)
    return base64.b64encode(buffer.getvalue()).decode('ascii')


def json_for_script(value):
    return json.dumps(value, separators=(',', ':'), ensure_ascii=False).replace('<', r'\u003c')


def build():
    expected = io.StringIO()
    write_csv(expected)
    raw = (ROOT / 'patterns.csv').read_text(encoding='utf-8')
    if raw != expected.getvalue():
        raise ValueError('Run run.py to regenerate patterns.csv.')
    rows = list(csv.DictReader(io.StringIO(raw)))
    with (ROOT / 'prompts.csv').open(encoding='utf-8', newline='') as source:
        prompts = [[row[key] for key in ('cheap', 'first', 'preference', 'prompt')]
                   for row in csv.DictReader(source)]
    if tuple(tuple(p[:3]) for p in prompts) != DESIGN:
        raise ValueError('Unexpected order of the twelve original prompts.')
    script = (ROOT / 'logic.js').read_text(encoding='utf-8')
    script = script.replace('__DATA__', json_for_script(rows))
    script = script.replace('__PROMPTS__', json_for_script(prompts))
    template = (ROOT / 'template.html').read_text(encoding='utf-8')
    return (template.replace('__CSV__', quote(raw, safe=''))
            .replace('__CODE__', source_zip()).replace('__SCRIPT__', script))


if __name__ == '__main__':
    (ROOT / 'index.html').write_text(build(), encoding='utf-8')
