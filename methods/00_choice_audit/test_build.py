"""Verify the bundled downloads without relying on a hosted page."""
from base64 import b64decode
from html.parser import HTMLParser
from io import BytesIO
from unittest import TestCase
from urllib.parse import unquote
from zipfile import ZipFile

from build import ROOT, SOURCE, build


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.files = {}
        self.ids = []
        self.anchors = []
        self.presets = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if 'id' in values:
            self.ids.append(values['id'])
        if 'data-count' in values:
            self.presets.append(int(values['data-count']))
        link = values.get('href', '')
        if link.startswith('#'):
            self.anchors.append(link[1:])
        if 'download' in values and link.startswith('data:'):
            self.files[values['download']] = link.split(',', 1)[1]


class PageTests(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = build()
        cls.page = Page()
        cls.page.feed(cls.html)

    def test_links_and_presets(self):
        self.assertEqual(len(set(self.page.ids)), len(self.page.ids))
        self.assertTrue(set(self.page.anchors) <= set(self.page.ids))
        self.assertEqual(self.page.presets, [0, 2, 4])
        self.assertNotRegex(self.html, r'__(CODE|CSV|DATA|PROMPTS|SCRIPT)__')

    def test_all_patterns_download(self):
        self.assertEqual(unquote(self.page.files['patterns.csv']),
                         (ROOT / 'patterns.csv').read_text(encoding='utf-8'))

    def test_source_download(self):
        blob = b64decode(self.page.files['choice-audit.zip'], validate=True)
        with ZipFile(BytesIO(blob)) as archive:
            self.assertEqual(set(archive.namelist()), set(SOURCE))
            for name in SOURCE:
                self.assertEqual(archive.read(name), (ROOT / name).read_bytes())

