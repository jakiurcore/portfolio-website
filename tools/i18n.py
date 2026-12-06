#!/usr/bin/env python3
"""Arabic mirror generator for ajdmjakiur.com.

  python3 tools/i18n.py extract   # add new English strings to i18n/ar.json (value null = untranslated)
  python3 tools/i18n.py build     # write src/ar/** and the Arabic header/footer partials
  python3 tools/i18n.py status    # list untranslated strings

How it works: every English page in PAGES is split into translation units — the outermost
elements that hold only inline content (a paragraph, heading, button, list item...). Inline tags
inside a unit become numbered tokens {0}, {1}... so the Arabic can reorder words while the HTML stays
identical. Translations live in one file, i18n/ar.json, keyed by the English unit text. Re-running
`build` after English edits regenerates the Arabic pages; changed English text shows up as untranslated.
"""
import html, json, os, re, sys, urllib.parse
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
MAP = os.path.join(ROOT, "i18n", "ar.json")
SITE = "https://ajdmjakiur.com"

# English source page -> URL. Only these get an Arabic mirror.
PAGES = {
    "index.njk": "/",
    "about/index.html": "/about/",
    "services/index.html": "/services/",
    "services/laravel-development/index.html": "/services/laravel-development/",
    "services/wordpress-plugin-development/index.html": "/services/wordpress-plugin-development/",
    "services/devops-cloud-engineering/index.html": "/services/devops-cloud-engineering/",
    "services/android-app-development/index.html": "/services/android-app-development/",
    "services/python-automation-web-scraping/index.html": "/services/python-automation-web-scraping/",
    "services/custom-crm-erp-development/index.html": "/services/custom-crm-erp-development/",
    "services/saas-development/index.html": "/services/saas-development/",
    "projects/index.html": "/projects/",
    "contact/index.html": "/contact/",
    "privacy-policy/index.html": "/privacy-policy/",
    "terms/index.html": "/terms/",
}
PARTIALS = {"_includes/partials/header.njk": "_includes/partials/header-ar.njk",
            "_includes/partials/footer.njk": "_includes/partials/footer-ar.njk"}
TRANSLATED_URLS = set(PAGES.values())

BLOCK = set("div p ul ol li h1 h2 h3 h4 h5 h6 section article header footer nav main aside figure "
            "table thead tbody tfoot tr td th form blockquote dl dt dd details summary fieldset hr".split())
SKIP = {"script", "style", "pre", "code", "svg", "textarea"}
VOID = set("area base br col embed hr img input link meta source track wbr".split())
ATTRS = ("alt", "aria-label", "title", "placeholder")
LD_KEYS = {"name", "description", "text", "headline", "jobTitle", "serviceType", "articleSection"}
FM_KEYS = ["title", "headTitle", "description", "ogTitle", "twitterTitle", "ogDescription",
           "twitterDescription", "ogImageAlt"]
HAS_WORD = re.compile(r"[A-Za-z]")


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


class Node:
    __slots__ = ("tag", "start", "cstart", "cend", "end", "children", "parent", "text", "attrs", "skip")

    def __init__(self, tag, start, cstart, parent, attrs):
        self.tag, self.start, self.cstart, self.parent, self.attrs = tag, start, cstart, parent, attrs
        self.cend = self.end = None
        self.children, self.text = [], []  # text: list of (start, end) offsets of text nodes directly inside
        self.skip = tag in SKIP or (parent is not None and parent.skip)


class Tree(HTMLParser):
    """Builds an element tree with source offsets (the markup here is well-formed)."""

    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.lines = [0]
        for m in re.finditer("\n", src):
            self.lines.append(m.end())
        self.root = Node("#root", 0, 0, None, [])
        self.cur = self.root
        self.feed(src)
        self.close()
        self.root.cend = self.root.end = len(src)

    def off(self):
        l, c = self.getpos()
        return self.lines[l - 1] + c

    def handle_starttag(self, tag, attrs):
        start = self.off()
        text = self.get_starttag_text()
        n = Node(tag, start, start + len(text), self.cur, attrs)
        self.cur.children.append(n)
        if tag in VOID or text.endswith("/>"):
            n.cend = n.end = n.cstart
        else:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        start = self.off()
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is self.root:
            return
        # close n (and anything left open inside it)
        end = self.src.index(">", start) + 1
        c = self.cur
        while c is not n:
            c.cend = c.end = start
            c = c.parent
        n.cend, n.end = start, end
        self.cur = n.parent

    def handle_data(self, data):
        start = self.off()
        self.cur.text.append((start, start + len(data)))

    def handle_entityref(self, name):
        start = self.off()
        self.cur.text.append((start, start + len(name) + 2))

    def handle_charref(self, name):
        start = self.off()
        self.cur.text.append((start, start + len(name) + 3))


def pure(n, memo):
    """True if n contains only inline elements/text (no block descendants)."""
    if id(n) in memo:
        return memo[id(n)]
    ok = all(c.tag not in BLOCK and pure(c, memo) for c in n.children)
    memo[id(n)] = ok
    return ok


def letters(src, n):
    return bool(HAS_WORD.search(re.sub(r"<[^>]+>|\{[{%].*?[%}]\}", "", src[n.cstart:n.cend])))


def templatize(src, n):
    """Inner HTML of unit n -> (key, tokens). Inline elements without words become one token;
    tags of inline elements with words become separate open/close tokens."""
    out, tokens = [], []
    pos = n.cstart

    def walk(node):
        nonlocal pos
        for c in node.children:
            out.append(src[pos:c.start])
            if c.skip or not letters(src, c) or c.tag in SKIP:
                tokens.append(src[c.start:c.end])
                out.append("{%d}" % (len(tokens) - 1))
                pos = c.end
                continue
            tokens.append(src[c.start:c.cstart])
            out.append("{%d}" % (len(tokens) - 1))
            pos = c.cstart
            walk(c)
            out.append(src[pos:c.cend])
            tokens.append(src[c.cend:c.end])
            out.append("{%d}" % (len(tokens) - 1))
            pos = c.end
    walk(n)
    out.append(src[pos:n.cend])
    raw = "".join(out)
    return raw, tokens


def units(src):
    """Yield (start, end, key, tokens, lead, trail) for every translatable span of src."""
    tree = Tree(src)
    memo = {}
    found = []

    def visit(n):
        if n.skip:
            return
        if n is not tree.root and pure(n, memo) and letters(src, n):
            raw, tokens = templatize(src, n)
            key = norm(raw)
            if "{{" in key or "{%" in key:
                pass  # template code: leave alone
            else:
                lead = raw[: len(raw) - len(raw.lstrip())]
                trail = raw[len(raw.rstrip()):]
                found.append((n.cstart, n.cend, key, tokens, lead, trail))
                return
        for (a, b) in n.text:  # loose text directly inside a mixed container
            t = src[a:b]
            if HAS_WORD.search(t) and "{{" not in t and "{%" not in t:
                lead = t[: len(t) - len(t.lstrip())]
                trail = t[len(t.rstrip()):]
                found.append((a, b, norm(t), [], lead, trail))
        for c in n.children:
            visit(c)
    visit(tree.root)
    return found


def attr_units(src):
    for m in re.finditer(r'\b(%s)="([^"]*[A-Za-z][^"]*)"' % "|".join(ATTRS), src):
        if "{{" in m.group(2):
            continue
        yield (m.start(2), m.end(2), norm(m.group(2)))


def wa_units(src):
    for m in re.finditer(r"wa\.me/\d+\?text=([^\"'\s&]+)", src):
        if "{{" in m.group(1):
            continue
        yield (m.start(1), m.end(1), urllib.parse.unquote(m.group(1)))


def split_fm(text):
    if not text.startswith("---\n"):
        return "", text
    end = text.index("\n---\n", 4)
    return text[4:end], text[end + 5:]


def load_fm(fm):
    """Front matter is written by our own migration: one JSON value per key, except a jsonld block."""
    data, lines, i = {}, fm.split("\n"), 0
    order = []
    while i < len(lines):
        line = lines[i]
        if line.startswith("jsonld: |-"):
            block = []
            i += 1
            while i < len(lines) and (lines[i].startswith("  ") or lines[i] == ""):
                block.append(lines[i][2:])
                i += 1
            data["jsonld"] = "\n".join(block)
            order.append("jsonld")
            continue
        k, v = line.split(": ", 1)
        data[k] = json.loads(v)
        order.append(k)
        i += 1
    return data, order


def dump_fm(data, order):
    out = []
    for k in order:
        if k not in data:
            continue
        if k == "jsonld":
            out.append("jsonld: |-")
            out += ["  " + l if l else "" for l in data[k].split("\n")]
        else:
            out.append("%s: %s" % (k, json.dumps(data[k], ensure_ascii=False)))
    return "---\n" + "\n".join(out) + "\n---\n"


def ld_strings(obj):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in LD_KEYS and isinstance(v, str) and HAS_WORD.search(v):
                yield v
            else:
                yield from ld_strings(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from ld_strings(v)


def collect():
    keys = []

    def add(k):
        if k and k not in keys:
            keys.append(k)
    for rel in list(PAGES) + list(PARTIALS):
        text = open(os.path.join(SRC, rel)).read()
        fm, body = split_fm(text)
        if fm:
            data, _ = load_fm(fm)
            for k in FM_KEYS:
                if k in data:
                    add(norm(data[k]))
            if "jsonld" in data:
                for s in ld_strings(json.loads(data["jsonld"])):
                    add(norm(s))
        for u in units(body):
            add(u[2])
        for u in attr_units(body):
            add(u[2])
        for u in wa_units(body):
            add(u[2])
    return keys


def load_map():
    if os.path.exists(MAP):
        return json.load(open(MAP))
    return {}


def save_map(m):
    os.makedirs(os.path.dirname(MAP), exist_ok=True)
    with open(MAP, "w") as f:
        json.dump(m, f, ensure_ascii=False, indent=1)
        f.write("\n")


def ar_url(url):
    """English URL -> Arabic URL if that page is translated (keeps #fragments and absolute form)."""
    absolute = url.startswith(SITE)
    path = url[len(SITE):] if absolute else url
    base, frag = (path.split("#", 1) + [""])[:2]
    if base in TRANSLATED_URLS:
        new = "/ar" + base + ("#" + frag if frag else "")
        return (SITE + new) if absolute else new
    return url


GLOBAL_IDS = {SITE + "/#person", SITE + "/#website", SITE + "/#organization", "https://lunovadigital.net/#organization"}


def tr_ld(obj, m, missing):
    if isinstance(obj, dict):
        out = {}
        for k, v in obj.items():
            if k in LD_KEYS and isinstance(v, str) and HAS_WORD.search(v):
                t = m.get(norm(v))
                if t is None:
                    missing.add(norm(v))
                out[k] = t if t is not None else v
            elif k in ("@id", "url", "item") and isinstance(v, str) and v not in GLOBAL_IDS:
                out[k] = ar_url(v)
            elif k == "inLanguage":
                out[k] = "ar"
            else:
                out[k] = tr_ld(v, m, missing)
        if out.get("@type") in ("WebPage", "ProfilePage", "ContactPage", "CollectionPage", "AboutPage") and "inLanguage" not in out:
            out["inLanguage"] = "ar"
        return out
    if isinstance(obj, list):
        return [tr_ld(v, m, missing) for v in obj]
    return obj


def translate_body(body, m, missing):
    edits = []
    for (a, b, key, tokens, lead, trail) in units(body):
        t = m.get(key)
        if t is None:
            missing.add(key)
            continue
        if tokens:
            t = re.sub(r"\{(\d+)\}", lambda mm: tokens[int(mm.group(1))], t)
        edits.append((a, b, lead + t + trail))
    for (a, b, key) in attr_units(body):
        t = m.get(key)
        if t is None:
            missing.add(key)
            continue
        edits.append((a, b, html.escape(html.unescape(t), quote=True) if '"' in t else t))
    for (a, b, key) in wa_units(body):
        t = m.get(key)
        if t is None:
            missing.add(key)
            continue
        edits.append((a, b, urllib.parse.quote(t, safe="")))
    # apply right-to-left; drop edits nested inside a larger edit
    edits.sort(key=lambda e: (e[0], -e[1]))
    kept, last_end = [], -1
    for e in edits:
        if e[0] >= last_end:
            kept.append(e)
            last_end = e[1]
    out = body
    for a, b, t in reversed(kept):
        out = out[:a] + t + out[b:]
    # internal links -> Arabic mirrors
    out = re.sub(r'href="((?:%s)?/[^"]*)"' % re.escape(SITE), lambda mm: 'href="%s"' % ar_url(mm.group(1)), out)
    return out


def tokens_of(s):
    return sorted(re.findall(r"\{\d+\}", s))


def build():
    m = {}
    for k, v in load_map().items():
        if v is None:
            continue
        if tokens_of(k) != tokens_of(v):
            print("  TOKEN MISMATCH (kept English):", k[:90])
            continue
        m[k] = v
    missing = set()
    for rel, url in PAGES.items():
        text = open(os.path.join(SRC, rel)).read()
        fm, body = split_fm(text)
        data, order = load_fm(fm)
        for k in FM_KEYS:
            if k in data:
                t = m.get(norm(data[k]))
                if t is None:
                    missing.add(norm(data[k]))
                else:
                    data[k] = t
        if "jsonld" in data:
            data["jsonld"] = json.dumps(tr_ld(json.loads(data["jsonld"]), m, missing), indent=4, ensure_ascii=False)
        if "waText" in data:
            t = m.get(urllib.parse.unquote(data["waText"]))
            if t:
                data["waText"] = urllib.parse.quote(t, safe="")
        data["permalink"] = "/ar" + url
        data["translationOf"] = url
        data.pop("canonical", None)
        if "listPosts" in data:
            data.pop("listPosts")
        order = order + ["translationOf"]
        out_rel = os.path.join("ar", rel)
        os.makedirs(os.path.dirname(os.path.join(SRC, out_rel)), exist_ok=True)
        with open(os.path.join(SRC, out_rel), "w") as f:
            f.write(dump_fm(data, order) + translate_body(body, m, missing))
    for rel, out in PARTIALS.items():
        body = open(os.path.join(SRC, rel)).read()
        with open(os.path.join(SRC, out), "w") as f:
            f.write(translate_body(body, m, missing))
    print("built %d Arabic pages + %d partials; %d untranslated strings" % (len(PAGES), len(PARTIALS), len(missing)))
    for k in sorted(missing)[:40]:
        print("  MISSING:", k[:110])
    return missing


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
    if cmd == "extract":
        m = load_map()
        keys = collect()
        new = [k for k in keys if k not in m]
        for k in new:
            m[k] = None
        stale = [k for k in m if k not in keys]
        if "--keep-stale" not in sys.argv:
            for k in stale:
                del m[k]
        # keep the file in page order so it reads top to bottom
        m = {k: m[k] for k in keys}
        save_map(m)
        print("%d strings, %d new, %d removed as no longer used: %s" % (len(keys), len(new), len(stale), MAP))
        for k in new:
            print("  NEW:", k[:110])
    elif cmd == "build":
        sys.exit(1 if build() and "--strict" in sys.argv else 0)
    else:
        m = load_map()
        todo = [k for k, v in m.items() if v is None]
        print("%d of %d untranslated" % (len(todo), len(m)))
