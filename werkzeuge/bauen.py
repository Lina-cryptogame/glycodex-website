"""Baut die Website aus src/ nach public/ (nur Python-Standardbibliothek).

  src/seiten/<seite>.html   Vorlage einer Seite. [[seite.NNN]] = Text aus src/texte/<seite>.json,
                            [[@asset:css/x.css]] / [[@asset:js/x.js]] = Datei aus src/css bzw. src/js.
  src/texte/<seite>.json    Alle Texte der Seite, je Schlüssel in de, en, fr, uk.
  src/seiten.json           Wohin jede Seite in jeder Sprache geschrieben wird.
  src/css, src/js           Stylesheets und Skripte. Im Ergebnis mit Hash im Namen (Cache).
  public/assets/img         Bilder. Verweise darauf bekommen beim Bauen ?v=<Hash> angehängt,
                            damit ein ausgetauschtes Bild nicht aus dem Browser-Cache kommt.

Aufruf:  python3 werkzeuge/bauen.py          baut alles
         python3 werkzeuge/bauen.py --pruefen  baut nicht, meldet nur, ob public/ zum Stand in src/ passt
Danach:  nicht mehr benutzte CSS/JS-Dateien in public/assets werden entfernt.
"""
import hashlib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
PUB = os.path.join(ROOT, "public")
LANGS = ["de", "en", "fr", "uk"]
KEY = re.compile(r"\[\[([a-z0-9_-]+\.\d{3})\]\]")
ASSET = re.compile(r"\[\[@asset:(css|js)/([A-Za-z0-9_.-]+)\]\]")
IMG = re.compile(r"/assets/img/([A-Za-z0-9_.-]+)(?:\?v=[0-9a-f]+)?")


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def asset(kind, name, plan):
    data = read(os.path.join(SRC, kind, name)).encode("utf-8")
    h = hashlib.sha256(data).hexdigest()[:12]
    rel = "assets/%s/%s.%s" % (kind, h, kind)
    plan[rel] = data
    return "/" + rel


def img_version(m, cache={}):
    name = m.group(1)
    p = os.path.join(PUB, "assets", "img", name)
    if not os.path.isfile(p):
        return m.group(0)
    if name not in cache:
        cache[name] = hashlib.sha256(open(p, "rb").read()).hexdigest()[:8]
    return "/assets/img/%s?v=%s" % (name, cache[name])


def build():
    pages = json.load(open(os.path.join(SRC, "seiten.json"), encoding="utf-8"))
    plan, problems = {}, []
    for seite, ziele in pages.items():
        tpl = read(os.path.join(SRC, "seiten", seite + ".html"))
        texte = json.load(open(os.path.join(SRC, "texte", seite + ".json"), encoding="utf-8"))
        tpl = ASSET.sub(lambda m: asset(m.group(1), m.group(2), plan), tpl)
        tpl = IMG.sub(img_version, tpl)
        used = set(KEY.findall(tpl))
        for k in sorted(set(texte) - used):
            problems.append("%s: Text %s wird in der Vorlage nicht benutzt" % (seite, k))
        for lang in LANGS:
            def text(m):
                k = m.group(1)
                if k not in texte or lang not in texte[k]:
                    problems.append("%s/%s: Text %s fehlt" % (seite, lang, k))
                    return ""
                return texte[k][lang]
            out = KEY.sub(text, tpl)
            if "[[" in out and re.search(r"\[\[[a-z@]", out):
                problems.append("%s/%s: unbekannter Platzhalter übrig" % (seite, lang))
            plan[ziele[lang]] = out.encode("utf-8")
    return plan, problems


def referenced(plan):
    refs = set()
    for root, _, files in os.walk(PUB):
        for f in files:
            if f.endswith(".html"):
                rel = os.path.relpath(os.path.join(root, f), PUB)
                s = plan[rel].decode("utf-8") if rel in plan else read(os.path.join(root, f))
                refs.update(re.findall(r"/(assets/(?:css|js)/[0-9a-f]{12}\.(?:css|js))", s))
    return refs


def main():
    check = "--pruefen" in sys.argv
    plan, problems = build()
    changed = []
    for rel, data in plan.items():
        p = os.path.join(PUB, rel)
        old = open(p, "rb").read() if os.path.exists(p) else None
        if old != data:
            changed.append(rel)
            if not check:
                os.makedirs(os.path.dirname(p), exist_ok=True)
                with open(p, "wb") as f:
                    f.write(data)
    refs = referenced(plan)
    stale = []
    for kind in ("css", "js"):
        d = os.path.join(PUB, "assets", kind)
        for f in sorted(os.listdir(d)):
            rel = "assets/%s/%s" % (kind, f)
            if re.fullmatch(r"[0-9a-f]{12}\.(css|js)", f) and rel not in refs:
                stale.append(rel)
                if not check:
                    os.remove(os.path.join(d, f))
    for p in problems:
        print("Problem:", p)
    if check:
        print("Abweichend von src/: %s" % (", ".join(changed) or "nichts"))
        print("Nicht mehr benutzt: %s" % (", ".join(stale) or "nichts"))
        sys.exit(1 if (changed or stale or problems) else 0)
    print("Geschrieben: %d Dateien geändert, %d alte Dateien entfernt%s" % (len(changed), len(stale), ", Probleme: %d" % len(problems) if problems else ""))
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
