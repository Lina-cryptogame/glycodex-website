# Glycodex – Website

Statische Website von Glycodex unter https://glycodex.de, in Deutsch, Englisch, Französisch und Ukrainisch. Sie stellt die App vor: für Menschen mit Typ-1-Diabetes, für Diabetes-Teams und für Partner aus der Medizintechnik. Ziel jeder Seite: verstehen, Vertrauen fassen, Kontakt aufnehmen.

Dieses Repo ist öffentlich. Keine Zugangsdaten, keine privaten Notizen und keine persönlichen Gesundheitsangaben über das hinaus, was schon auf der Website steht.

## Feste Regeln

- Glycodex gibt **keine Therapie- oder Dosisempfehlungen** und ist kein Medizinprodukt. Keine Heilversprechen, keine erfundenen Zahlen, Zitate oder Stimmen von Nutzerinnen.
- Die App wird nicht zum Download angeboten. Nichts darf das andeuten.
- Abgestimmte Texte nicht eigenmächtig umschreiben. Änderungsvorschläge ausdrücklich als Textvorschlag kennzeichnen. Änderungen an einer Sprache in allen vier Sprachen nachziehen oder sagen, welche noch fehlen.
- Barrierefreiheit: WCAG 2.1 AA, Text mindestens 4,5:1, Touch-Ziele mindestens 44 px, Inhalte ohne JavaScript lesbar, `prefers-reduced-motion` beachten.
- Kontakt läuft per E-Mail. Der zweistufige Hinweis vor dem Öffnen des Mailprogramms („E-Mail schreiben“ / „Erst einmal weiter informieren“) bleibt.

## Zusammenarbeit mit Lina

- Sprache: Deutsch, kurz und einheitlich.
- Bei größeren oder mehrdeutigen Änderungen zuerst Fragen stellen, dann bauen.
- Wenn etwas unbekannt oder nicht geprüft ist, das vorher sagen statt zu raten.
- Jede Änderung auf einem eigenen Branch, Pull Request nach `main`. Nie direkt nach `main` pushen. Lina mergt selbst.

## Gestaltung

- Apple-nah, ruhig, warm, nie klinisch-kalt. Schrift Google Sans (selbst gehostet, `public/assets/fonts/`).
- Wortmarke „Glyco“ + „**dex**“ in Indigo, nie in Versalien. Logo: der Tropfen mit grünem Zielband und Kurve.
- Markenfarben wie in der App: Indigo `#5b57d9` (dunkel `#8e8bff`), Zielbereich-Grün `#2fb35a`. Helles und dunkles Thema sind gleichwertig.
- Motive: konzentrische Indigo-Ringe (nie hinter Text mit zu wenig Kontrast) und das grüne Zielband.
- Bewegung mit `cubic-bezier(.32,.72,0,1)`.

## Aufbau

- `public/`: die ausgelieferten Seiten. CSS und JS liegen mit Hash-Namen unter `public/assets/css/` und `public/assets/js/`, Bilder unter `public/assets/img/`.
- `nginx/nginx.conf`: Webserver mit strenger CSP (`script-src 'self'`). Inline-Skripte werden blockiert, JavaScript gehört in Dateien. Neue externe Quellen brauchen eine Änderung der CSP.
- `public/assets/stats.js`: Besucherstatistik über `stats.glycodex.de` (Umami, Projekt `glycodex-stats` auf dem VPS).

### Generator (seit Dezember 2026)

Alle Seiten entstehen aus `src/`. **Nie die erzeugten Dateien in `public/` direkt ändern**, sondern die Quelle, dann bauen. Ausnahme: `public/404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest` und Bilder liegen direkt in `public/`.

- `src/seiten.json`: welche Seite in welcher Sprache wohin geschrieben wird: `start`, `teams` (Diabetes-Teams), `partner` (Partnerschaften), `impressum`, `datenschutz`.
- `src/seiten/<seite>.html`: eine Vorlage für alle Sprachen. `[[start.012]]` ist ein Text, `[[@asset:css/start.css]]` eine Datei aus `src/`.
- `src/texte/<seite>.json`: alle Texte der Seite, je Schlüssel in `de`, `en`, `fr`, `uk` nebeneinander. Textänderungen hier in allen vier Sprachen nachziehen.
- `src/css/`, `src/js/`: Stylesheets (`start.css`, `unterseite.css` für Diabetes-Teams und Partnerschaften, `recht.css` für Impressum und Datenschutz) und Skripte. Beim Bauen bekommen sie einen Hash im Namen.
- Impressum und Datenschutz sind inhaltlich deutsch. Der Rechtstext steht deshalb direkt in der Vorlage, nur Kopf, Fuß und der Hinweis „nur auf Deutsch“ sind übersetzt.
- `src/js/gx.js`: kleine Laufzeit. Die Seite ist fertiges HTML und ohne JavaScript lesbar. `gx.js` macht die markierten Stellen lebendig: `data-bind` (Attribute/Text aus `renderVals()`), `data-if` (ein-/ausblenden), `data-on` (Ereignisse), `data-ref`, `data-for`. Seitenlogik: `src/js/start.js` (Startseite mit Körperkarte), `src/js/seite.js` (alle Unterseiten). Sprachabhängige Texte der Logik stehen in `<script id="gx-t">` und kommen über `GX.t()`.
- Bauen: `python3 werkzeuge/bauen.py`. Prüfen ohne zu schreiben: `python3 werkzeuge/bauen.py --pruefen` (meldet Abweichungen zwischen `src/` und `public/`). Nicht mehr benutzte CSS/JS-Dateien entfernt das Bauen selbst.
- App-Bilder unter `public/assets/img/`: je Ansicht hell (`uebersicht.webp`) und dunkel (`uebersicht-dunkel.webp`), 780 × 1688 px, aus der aktuellen App im Neumorph-Look mit erfundenen Testdaten. Im HTML stehen beide (`class="shot-h"` / `"shot-d"`), das CSS zeigt die zum Thema passende. Bildverweise bekommen beim Bauen `?v=<Hash>` (Bilder werden 30 Tage gecacht). Nach dem Austausch eines Bildes deshalb immer bauen.
- Körperkarte zum Ausprobieren (Startseite): Logik in `src/js/start.js` (`gxBodyLib`, wie in der App), Texte je Sprache in `werkzeuge/koerperkarte_texte.py`. Nach Änderungen `python3 werkzeuge/koerperkarte_texte.py`, dann `node werkzeuge/koerperkarte.js` (statische Fassung ohne JavaScript zwischen `<!--koerperkarte-->` und `<!--/koerperkarte-->`), dann bauen.
- Neue Seite: Vorlage in `src/seiten/`, Texte in `src/texte/`, Eintrag in `src/seiten.json`, bauen. `werkzeuge/uebernehmen*.py` waren für die einmalige Umstellung aus dem alten Aufbau und werden nicht mehr gebraucht.
- `archiv/quelle-alt/`: der frühere Generator. Läuft nicht mehr, nur zum Nachschlagen.

## Prüfen vor dem PR

- Lokal ausliefern, z. B. `python3 -m http.server -d public 8080`, und mit Playwright ansehen: Handy (390 px) und Desktop (1280 px), hell und dunkel, alle Sprachen der geänderten Seite.
- Keine Konsolenfehler, keine 404, Links und Sprachumschalter funktionieren.

## Ausrollen

- Läuft auf dem Hostinger-VPS (Docker Manager, Projekt `glycodex-web`) mit nginx hinter Traefik.
- Der Container lädt beim Start den Stand von `main` (`public/` und `nginx/`). **Update = Merge, dann Neustart des Projekts `glycodex-web`.** Mit dem Hostinger-Connector: `vps_docker_restart` mit dem Projektnamen `glycodex-web`.
