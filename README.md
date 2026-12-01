# glycodex.de

Statische Website von Glycodex in Deutsch, Englisch, Französisch und Ukrainisch.

- `src/` – Quellen: Seitenvorlagen, Texte in vier Sprachen, CSS, JavaScript
- `werkzeuge/bauen.py` – baut `public/` aus `src/` (nur Python-Standardbibliothek)
- `public/` – die ausgelieferten Seiten
- `nginx/nginx.conf` – Webserver-Konfiguration
- `docker-compose.yml` – Container auf dem VPS (lädt dieses Repo beim Start)
- `archiv/quelle-alt/` – der frühere Generator, nur zum Nachschlagen

Ablauf: in `src/` ändern → `python3 werkzeuge/bauen.py` → prüfen → Pull Request. Neu ausrollen: nach dem Merge das Docker-Projekt `glycodex-web` neu starten.

Details in `CLAUDE.md`.
