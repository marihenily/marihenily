"""Check static links, anchors and inline JavaScript before a Pages release."""
from html.parser import HTMLParser
from pathlib import Path
import subprocess
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1] / "docs"
SITE = "https://marihenily.github.io/marihenily/"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.references = []
        self.inline = False
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        ident = values.get("id")
        if ident:
            if ident in self.ids:
                raise ValueError(f"{self.path} contains two elements with id {ident}")
            self.ids.add(ident)
        if tag == "script":
            self.inline = "src" not in values and values.get("type", "text/javascript") == "text/javascript"
        if tag in {"a", "link", "img", "script"}:
            ref = values.get("href") or values.get("src")
            if ref:
                self.references.append((self.getpos()[0], ref))

    def handle_endtag(self, tag):
        if tag == "script":
            self.inline = False

    def handle_data(self, data):
        if self.inline:
            subprocess.run(["node", "--check"], input=data, text=True, check=True)


def check():
    pages = {file: Page(file) for file in ROOT.rglob("*.html")}
    count = 0
    for path, page in pages.items():
        name = path.relative_to(ROOT).as_posix()
        for line, ref in page.references:
            address = urljoin(SITE + name, ref)
            if not address.startswith(SITE):
                continue
            url = urlsplit(address)
            dest = ROOT / unquote(url.path[len(urlsplit(SITE).path):])
            if dest.is_dir():
                dest = dest / "index.html"
            if not dest.is_file():
                raise ValueError(f"{name}:{line} cannot find {ref}")
            if url.fragment and dest in pages and unquote(url.fragment) not in pages[dest].ids:
                raise ValueError(f"{name}:{line} cannot find the section linked by {ref}")
            count += 1
    print(f"Checked {count} local references across {len(pages)} pages.")


if __name__ == "__main__":
    check()
