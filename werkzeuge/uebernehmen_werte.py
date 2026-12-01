"""Hilfsschritt für werkzeuge/uebernehmen.py: liest die Ausgangswerte der alten Seitenlogik aus dem Browser.

Die alte Seite muss noch im alten Aufbau in public/ liegen. Braucht Playwright (pip install playwright; playwright install chromium).
Aufruf: python3 werkzeuge/uebernehmen_werte.py start
Ergebnis: build-tmp/werte-<seite>.json
"""
import asyncio
import functools
import http.server
import json
import os
import sys
import threading

from playwright.async_api import async_playwright

sys.path.insert(0, os.path.dirname(__file__))
from uebernehmen import SEITEN, LANGS, ROOT  # noqa: E402

JS = """() => { const c = new Component(); c.state = {}; const v = c.renderVals();
 const ser = (x) => typeof x === 'function' ? '__fn' : Array.isArray(x) ? x.map((i) => { const o = {}; for (const k in i) o[k] = ser(i[k]); return o; }) : x;
 const o = {}; for (const k in v) o[k] = ser(v[k]); return o; }"""


async def capture(seite, port):
    paths = SEITEN[seite][0]
    out = {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        for l in LANGS:
            url = "http://127.0.0.1:%d/%s" % (port, paths[l].replace("index.html", ""))
            await pg.goto(url)
            await pg.wait_for_timeout(800)
            out[l] = await pg.evaluate(JS)
        await b.close()
    return out


def main(seite):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.join(ROOT, "public"))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        data = asyncio.run(capture(seite, srv.server_address[1]))
    finally:
        srv.shutdown()
    os.makedirs(os.path.join(ROOT, "build-tmp"), exist_ok=True)
    json.dump(data, open(os.path.join(ROOT, "build-tmp", "werte-%s.json" % seite), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Ausgangswerte gespeichert:", seite)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "start")
