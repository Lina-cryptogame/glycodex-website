"""Kleiner HTML-Baum zum Lesen und unveränderten Zurückschreiben von Seiten (nur Standardbibliothek)."""
from html.parser import HTMLParser

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
# html.parser schreibt Namen klein. Für gut lesbare Quellen die SVG-Schreibweise wiederherstellen
# (Browser korrigieren das ohnehin, die Darstellung ändert sich nicht).
SVG_CASE = {n.lower(): n for n in ["viewBox", "preserveAspectRatio", "linearGradient", "radialGradient", "gradientUnits",
                                    "gradientTransform", "maskUnits", "maskContentUnits", "clipPath", "clipPathUnits",
                                    "patternUnits", "textPath", "foreignObject", "markerWidth", "markerHeight", "refX", "refY",
                                    "feGaussianBlur", "stdDeviation", "feOffset", "feBlend", "feColorMatrix", "feMerge",
                                    "feMergeNode", "feFlood", "feComposite", "pathLength", "startOffset", "textLength"]}


def nm(n):
    return SVG_CASE.get(n, n)


class El:
    __slots__ = ("tag", "attrs", "kids", "selfclose")

    def __init__(self, tag, attrs, selfclose=False):
        self.tag, self.attrs, self.kids, self.selfclose = tag, list(attrs), [], selfclose


class Text:
    __slots__ = ("raw",)

    def __init__(self, raw):
        self.raw = raw


class Raw:  # Doctype, Kommentar: unverändert
    __slots__ = ("raw",)

    def __init__(self, raw):
        self.raw = raw


class _P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.root = El("#root", [])
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        el = El(tag, [(k, v) for k, v in attrs])
        self.stack[-1].kids.append(el)
        if tag not in VOID:
            self.stack.append(el)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].kids.append(El(tag, [(k, v) for k, v in attrs], selfclose=True))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def _text(self, raw):
        k = self.stack[-1].kids
        if k and isinstance(k[-1], Text):
            k[-1].raw += raw
        else:
            k.append(Text(raw))

    def handle_data(self, d):
        self._text(d)

    def handle_entityref(self, name):
        self._text("&%s;" % name)

    def handle_charref(self, name):
        self._text("&#%s;" % name)

    def handle_comment(self, d):
        self.stack[-1].kids.append(Raw("<!--%s-->" % d))

    def handle_decl(self, d):
        self.stack[-1].kids.append(Raw("<!%s>" % d))


def parse(s):
    p = _P()
    p.feed(s)
    p.close()
    return p.root


def attr_esc(v):
    return v.replace("&", "&amp;").replace('"', "&quot;")


def attr_html(k, v):
    """Ein Attribut. JSON-Werte (data-bind) in einfachen Anführungszeichen, damit sie lesbar bleiben."""
    if v is None:
        return " %s" % nm(k)
    if '"' in v and "'" not in v:
        return " %s='%s'" % (nm(k), v.replace("&", "&amp;"))
    return ' %s="%s"' % (nm(k), attr_esc(v))


def attrs_html(attrs):
    return "".join(attr_html(k, v) for k, v in attrs)


def html(node):
    if isinstance(node, (Text, Raw)):
        return node.raw
    if node.tag == "#root":
        return "".join(html(k) for k in node.kids)
    if node.selfclose:
        return "<%s%s/>" % (nm(node.tag), attrs_html(node.attrs))
    if node.tag in VOID:
        return "<%s%s>" % (node.tag, attrs_html(node.attrs))
    t = nm(node.tag)
    return "<%s%s>%s</%s>" % (t, attrs_html(node.attrs), "".join(html(k) for k in node.kids), t)


def inner(node):
    return "".join(html(k) for k in node.kids)
