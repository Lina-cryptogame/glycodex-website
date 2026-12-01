"""Einmaliges Übernehmen einer alten Seite (Vorlage + Laufzeit + vorgerenderte Fassung) in den neuen Generator.

Was passiert:
  1. Für jede Sprache wird die Vorlage der alten Seite (<template id="gx-tpl">) in statisches HTML umgewandelt.
     Platzhalter bekommen ihren Ausgangswert (so sieht die Seite ohne JavaScript aus) und eine Markierung für
     die kleine Laufzeit gx.js: data-bind, data-if, data-on, data-ref, data-for.
  2. Die vier Sprachfassungen werden nebeneinandergelegt. Was sich unterscheidet, wird ein Text-Schlüssel [[tNNN]].
  3. Ergebnis: src/seiten/<seite>.html (eine Vorlage) und src/texte/<seite>.json (alle Texte in vier Sprachen).

Aufruf: python3 werkzeuge/uebernehmen.py start   (braucht die alten Seiten in public/ und die Ausgangswerte,
        siehe werkzeuge/uebernehmen_werte.py)
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from htmlbaum import El, Text, Raw, parse, html, inner, attr_esc, attr_html, nm, VOID  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ["de", "en", "fr", "uk"]
SEITEN = {
    # Seite: (Pfad je Sprache, CSS-Quelle, Seitenlogik)
    "start": ({"de": "index.html", "en": "en/index.html", "fr": "fr/index.html", "uk": "uk/index.html"}, "start.css", "start.js"),
    "teams": ({l: ("" if l == "de" else l + "/") + "diabetes-teams/index.html" for l in LANGS}, "unterseite.css", "seite.js"),
    "partner": ({"de": "partnerschaften/index.html", "en": "en/partnerships/index.html", "fr": "fr/partnerships/index.html", "uk": "uk/partnerships/index.html"}, "unterseite.css", "seite.js"),
    "impressum": ({l: ("" if l == "de" else l + "/") + "impressum/index.html" for l in LANGS}, "recht.css", "seite.js"),
    "datenschutz": ({l: ("" if l == "de" else l + "/") + "datenschutz/index.html" for l in LANGS}, "recht.css", "seite.js"),
}
HOLE = re.compile(r"\{\{\s*([^}]+?)\s*\}\}")


def lookup(path, scope):
    if path == "true":
        return True
    if path == "false":
        return False
    v = scope
    for part in path.split("."):
        if v is None:
            return None
        v = v.get(part) if isinstance(v, dict) else None
    return v


def sval(v):
    if v is None or v == "__fn":
        return ""
    if v is True:
        return "true"
    if v is False:
        return "false"
    return str(v)


def fill(s, scope, esc):
    return HOLE.sub(lambda m: esc(sval(lookup(m.group(1), scope))), s)


def text_esc(v):
    return v.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def hole(s):
    m = re.fullmatch(r"\s*\{\{\s*([^}]+?)\s*\}\}\s*", s or "")
    return m.group(1) if m else None


def convert(nodes, scope):
    """Wandelt Vorlagen-Knoten in statische Knoten mit Markierungen um. Gibt eine Liste zurück."""
    out = []
    for n in nodes:
        if isinstance(n, (Raw,)):
            out.append(n)
        elif isinstance(n, Text):
            if "{{" in n.raw:  # Text mit Platzhalter ohne eigenes Element: in <span> einpacken
                sp = El("span", [("data-bind", json.dumps({"#text": n.raw}, ensure_ascii=False))])
                sp.kids = [Text(fill(n.raw, scope, text_esc))]
                out.append(sp)
            else:
                out.append(n)
        elif n.tag == "sc-if":
            name = hole(dict(n.attrs).get("value")) or "false"
            on = bool(lookup(name, scope))
            for k in convert(n.kids, scope):
                if isinstance(k, Text):
                    if not k.raw.strip():
                        out.append(k)
                        continue
                    sp = El("span", [])
                    sp.kids = [k]
                    k = sp
                if isinstance(k, El):  # verschachtelte Bedingungen: data-if="a&b"
                    a = dict(k.attrs)
                    if "data-if" in a:
                        k.attrs = [(x, name + "&" + y if x == "data-if" else y) for x, y in k.attrs]
                    else:
                        k.attrs.append(("data-if", name))
                    if not on and "hidden" not in a:
                        k.attrs.append(("hidden", None))
                out.append(k)
        elif n.tag == "sc-for":
            a = dict(n.attrs)
            lname, var = hole(a.get("list")), a.get("as", "item")
            items = lookup(lname, scope) or []
            for i, it in enumerate(items):
                sc = dict(scope)
                sc[var] = it
                for k in convert(n.kids, sc):
                    if isinstance(k, El):
                        k.attrs += [("data-for", lname), ("data-as", var), ("data-i", str(i))]
                    out.append(k)
        else:
            el = El(n.tag, [], n.selfclose)
            binds, ons = {}, []
            for k, v in n.attrs:
                if k.startswith("hint-"):
                    continue
                if k == "ref":
                    el.attrs.append(("data-ref", hole(v)))
                elif re.match(r"on[a-z]", k):
                    ons.append("%s:%s" % (k[2:].lower(), hole(v)))
                elif v is not None and "{{" in v:
                    binds[k] = v
                    el.attrs.append((k, fill(v, scope, lambda x: x)))
                else:
                    el.attrs.append((k, v))
            kids = n.kids
            if len(kids) == 1 and isinstance(kids[0], Text) and "{{" in kids[0].raw:
                binds["#text"] = kids[0].raw
                el.kids = [Text(fill(kids[0].raw, scope, text_esc))]
            else:
                el.kids = convert(kids, scope)
            if binds:
                el.attrs.append(("data-bind", json.dumps(binds, ensure_ascii=False)))
            if ons:
                el.attrs.append(("data-on", " ".join(ons)))
            out.append(el)
    return out


def find(node, pred):
    if isinstance(node, El):
        if pred(node):
            return node
        for k in node.kids:
            r = find(k, pred)
            if r is not None:
                return r
    return None


def page_doc(src, defaults, strings, css_src, js_src):
    """Ganze Seite einer Sprache: Kopf bleibt, Inhalt statisch, neue Skripte."""
    full = parse(src)
    tpl_raw = re.search(r'<template id="gx-tpl">(.*?)</template>', src, re.S).group(1)
    static = convert(parse(tpl_raw).kids, defaults)
    body = find(full, lambda e: e.tag == "body")
    head = find(full, lambda e: e.tag == "head")
    for el in head.kids:
        if isinstance(el, El) and el.tag == "link" and dict(el.attrs).get("rel") == "stylesheet" and "/assets/css/" in (dict(el.attrs).get("href") or ""):
            el.attrs = [(k, "[[@asset:css/%s]]" % css_src if k == "href" else v) for k, v in el.attrs]
    kids = []
    for k in body.kids:
        if isinstance(k, El) and k.tag == "div" and dict(k.attrs).get("id") == "gx-app":
            kids += static
        elif isinstance(k, El) and k.tag == "template":
            continue
        elif isinstance(k, El) and k.tag == "script" and ("gx-runtime" in (dict(k.attrs).get("src") or "") or "/assets/js/" in (dict(k.attrs).get("src") or "")):
            continue
        else:
            kids.append(k)
    while kids and isinstance(kids[-1], Text) and not kids[-1].raw.strip():
        kids.pop()
    t = El("script", [("type", "application/json"), ("id", "gx-t")])
    t.kids = [Text(json.dumps(strings, ensure_ascii=False))]
    kids += [Text("\n"), t, Text("\n"), El("script", [("src", "[[@asset:js/gx.js]]")]), Text("\n"),
             El("script", [("src", "[[@asset:js/%s]]" % js_src)]), Text("\n")]
    body.kids = kids
    return full


class Align:
    def __init__(self, prefix):
        self.prefix, self.n, self.texts = prefix, 0, {}

    def key(self, vals):
        self.n += 1
        k = "%s.%03d" % (self.prefix, self.n)
        self.texts[k] = dict(zip(LANGS, vals))
        return "[[%s]]" % k

    def same_shape(self, nodes):
        a = nodes[0]
        for b in nodes[1:]:
            if type(a) is not type(b):
                return False
            if isinstance(a, El) and (a.tag != b.tag or len(a.kids) != len(b.kids)):
                return False
        return True

    def kids(self, lists):
        if all(len(x) == len(lists[0]) for x in lists) and all(self.same_shape(list(t)) for t in zip(*lists)):
            return "".join(self.node(list(t)) for t in zip(*lists))
        return self.kids_diff(lists)

    @staticmethod
    def sig(n):
        if isinstance(n, El):  # mit erstem Kind-Element, damit gleichartige Hüllen richtig zugeordnet werden
            first = next((k for k in n.kids if isinstance(k, El)), None)
            return n.tag + "." + (dict(n.attrs).get("class") or "") + (">" + first.tag + "." + (dict(first.attrs).get("class") or "") if first else "")
        return "T" if isinstance(n, Text) and n.raw.strip() else "t"

    def kids_diff(self, lists):
        """Einzelne Blöcke fehlen in manchen Sprachen (z. B. Hinweis „nur auf Deutsch“): gleiche Teile weiter
        einzeln zuordnen, abweichende Teile als eigenen Text. Geht nur, wenn en/fr/uk unter sich gleich gebaut sind."""
        import difflib
        sigs = [[self.sig(k) for k in x] for x in lists]
        if any(sg != sigs[1] for sg in sigs[2:]):
            return None
        out = ""
        for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=sigs[0], b=sigs[1], autojunk=False).get_opcodes():
            if op == "equal":
                for d in range(i2 - i1):
                    out += self.node([lists[0][i1 + d]] + [x[j1 + d] for x in lists[1:]])
            else:
                vals = ["".join(html(k) for k in lists[0][i1:i2])] + ["".join(html(k) for k in x[j1:j2]) for x in lists[1:]]
                out += vals[0] if len(set(vals)) == 1 else self.key(vals)
        return out

    def attrs(self, els):
        keys = []
        for e in els:
            for k, _ in e.attrs:
                if k not in keys:
                    keys.append(k)
        out = ""
        for k in keys:
            vals = [dict(e.attrs).get(k, "\0") if k in dict(e.attrs) else "\0" for e in els]
            present = [k in dict(e.attrs) for e in els]
            if all(present) and len(set(vals)) == 1:
                v = vals[0]
                out += attr_html(k, v)
            elif all(present) and None not in vals:
                single = ['"' in v and "'" not in v for v in vals]
                if all(single):
                    out += " %s='%s'" % (nm(k), self.key([v.replace("&", "&amp;") for v in vals]))
                elif not any(single):
                    out += ' %s="%s"' % (nm(k), self.key([attr_esc(v) for v in vals]))
                else:
                    out += self.key([attr_html(k, v) for v in vals])
            else:
                out += self.key(["" if not p else attr_html(k, v) for p, v in zip(present, vals)])
        return out

    def node(self, nodes):
        a = nodes[0]
        if isinstance(a, (Text, Raw)):
            vals = [n.raw for n in nodes]
            return vals[0] if len(set(vals)) == 1 else self.key(vals)
        t = nm(a.tag)
        at = self.attrs(nodes)
        if a.selfclose:
            return "<%s%s/>" % (t, at)
        if a.tag in VOID:
            return "<%s%s>" % (a.tag, at)
        mark = (self.n, dict(self.texts))
        body = self.kids([n.kids for n in nodes])
        if body is None:
            self.n, self.texts = mark  # Versuch verwerfen, keine verwaisten Texte  # Aufbau weicht ab: ganzer Inhalt als ein Text
            vals = [inner(n) for n in nodes]
            body = vals[0] if len(set(vals)) == 1 else self.key(vals)
        return "<%s%s>%s</%s>" % (t, at, body, t)


def page_strings(js):
    sfx = re.search(r"mail\.subj \+ '([^']*)'", js)
    asks = dict(re.findall(r"(ask[A-Z][A-Za-z]*): ask\('([^']*)'", js))
    return {"mailSuffix": sfx.group(1) if sfx else "", **asks}


def main(seite):
    paths, css_src, js_src = SEITEN[seite]
    defaults = json.load(open(os.path.join(ROOT, "build-tmp", "werte-%s.json" % seite), encoding="utf-8"))
    docs = {}
    for l in LANGS:
        src = open(os.path.join(ROOT, "public", paths[l]), encoding="utf-8").read()
        js_file = re.search(r'src="/assets/js/([0-9a-f]+\.js)"', src).group(1)
        js = open(os.path.join(ROOT, "public", "assets", "js", js_file), encoding="utf-8").read()
        docs[l] = page_doc(src, defaults[l], page_strings(js), css_src, js_src)
    al = Align(seite)
    tpl = al.kids([docs[l].kids for l in LANGS])
    assert tpl is not None, "Seitenaufbau unterscheidet sich zwischen den Sprachen"
    os.makedirs(os.path.join(ROOT, "src", "seiten"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "src", "texte"), exist_ok=True)
    open(os.path.join(ROOT, "src", "seiten", seite + ".html"), "w", encoding="utf-8").write(tpl)
    json.dump(al.texts, open(os.path.join(ROOT, "src", "texte", seite + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    os.makedirs(os.path.join(ROOT, "build-tmp"), exist_ok=True)
    for l in LANGS:  # erwartete Ausgabe zum Gegenprüfen
        open(os.path.join(ROOT, "build-tmp", "erwartet-%s-%s.html" % (seite, l)), "w", encoding="utf-8").write(html(docs[l]))
    print("%s: %d Texte, Vorlage %d Zeichen" % (seite, len(al.texts), len(tpl)))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "start")
