"""Texte der Körperkarte zum Ausprobieren (Startseite), je Sprache.

Einmal ausführen trägt sie in src/texte/start.json unter "start.199" (Texte für die Seitenlogik, GX.t('bm')) ein.
Danach `node werkzeuge/koerperkarte.js` (statische Fassung ohne JavaScript) und `python3 werkzeuge/bauen.py`.
Englisch, Französisch und Ukrainisch sind Textvorschläge (1.12.2026) und noch nicht abgestimmt.
"""
import json
import pathlib

BM = {
    "de": {
        "dec": ",",
        "lbl": {"cath": "Setzstelle", "sensor": "Tragestelle"},
        "kind": {"cath": "Katheter", "sensor": "Sensor"},
        "modes": ["Bauch", "Arm links", "Arm rechts"],
        "turns": ["Vorne", "Links", "Hinten", "Rechts"],
        "views": {"front": "Vorne", "back": "Hinten", "left": "Linke Seite", "right": "Rechte Seite"},
        "area": {"belly": "Bauchbereich", "arm": "Oberarm"},
        "aria": "{area}, Ansicht {view}",
        "ariaSel": ", gewählt: {name}",
        "ariaCard": "Körperkarte aus der App, mit erfundenen Testdaten",
        "ariaModes": "Körperbereich",
        "ariaTurns": "Ansicht drehen",
        "hint": {
            "belly": "Wischen dreht den Bauch. Tippe auf die Stelle, an der du den Katheter gesetzt hast.",
            "arm": "Wischen dreht den Arm. Tippe auf die Stelle des Sensors. Gestrichelt: Rückseite des Oberarms.",
        },
        "sugHead": "Vorschläge: länger nicht genutzt, nah an deinen üblichen Stellen",
        "take": "Übernehmen",
        "clear": "Entfernen",
        "free": "{n} Tage frei",
        "last": "zuletzt {ago}",
        "today": "heute",
        "yesterday": "gestern",
        "ago": "vor {n} Tagen",
        "nearest": "{d} cm zur nächsten Stelle",
        "selDist": " · {d} cm zur nächsten Stelle der letzten 30 Tage",
        "w": {
            "near": "{d} cm zur Stelle von {ago}.",
            "dev": "{d} cm zu deinem aktuellen {other}. Dexcom nennt mindestens {gap} cm Abstand zwischen Sensor und Katheter.",
            "navel": "{d} cm zum Bauchnabel.",
            "spine": "Direkt an der Wirbelsäule.",
            "armBack": "Dexcom nennt die Rückseite des Oberarms als Tragestelle.",
        },
        "leg": ["bis 3 Tage", "4–13 Tage", "14–30 Tage"],
        "names": {
            "lvl": ["oben", "Mitte", "unten"],
            "lvlFmt": " {l}",
            "side": {"l": "links", "r": "rechts"},
            "belly": {"mid": "Bauchmitte", "side": "Bauch {s}", "waist": "Taille {s}", "back": "Rücken {s}", "butt": "Po oben {s}", "spine": "Rückenmitte"},
            "arm": "Oberarm {s} {face}",
            "face": {"back": "hinten", "front": "vorne", "out": "außen", "in": "innen"},
        },
    },
    "en": {
        "dec": ".",
        "lbl": {"cath": "Insertion site", "sensor": "Wear site"},
        "kind": {"cath": "infusion set", "sensor": "sensor"},
        "modes": ["Belly", "Left arm", "Right arm"],
        "turns": ["Front", "Left", "Back", "Right"],
        "views": {"front": "Front", "back": "Back", "left": "Left side", "right": "Right side"},
        "area": {"belly": "Belly area", "arm": "Upper arm"},
        "aria": "{area}, {view} view",
        "ariaSel": ", selected: {name}",
        "ariaCard": "Body map from the app, with invented test data",
        "ariaModes": "Body area",
        "ariaTurns": "Turn view",
        "hint": {
            "belly": "Swipe to turn the belly. Tap the spot where you inserted the infusion set.",
            "arm": "Swipe to turn the arm. Tap the spot of the sensor. Dashed: back of the upper arm.",
        },
        "sugHead": "Suggestions: not used for a while, close to your usual sites",
        "take": "Use",
        "clear": "Remove",
        "free": "free for {n} days",
        "last": "last used {ago}",
        "today": "today",
        "yesterday": "yesterday",
        "ago": "{n} days ago",
        "nearest": "{d} cm to the nearest site",
        "selDist": " · {d} cm to the nearest site of the last 30 days",
        "w": {
            "near": "{d} cm from the site used {ago}.",
            "dev": "{d} cm from your current {other}. Dexcom states at least {gap} cm between sensor and infusion set.",
            "navel": "{d} cm from the navel.",
            "spine": "Directly on the spine.",
            "armBack": "Dexcom names the back of the upper arm as the wear site.",
        },
        "leg": ["up to 3 days", "4–13 days", "14–30 days"],
        "names": {
            "lvl": ["upper", "middle", "lower"],
            "lvlFmt": ", {l}",
            "side": {"l": "left", "r": "right"},
            "armSide": {"l": "Left", "r": "Right"},
            "belly": {"mid": "Belly centre", "side": "Belly {s}", "waist": "Waist {s}", "back": "Back {s}", "butt": "Upper buttock {s}", "spine": "Centre of back"},
            "arm": "{s} upper arm, {face}",
            "face": {"back": "back", "front": "front", "out": "outer side", "in": "inner side"},
        },
    },
    "fr": {
        "dec": ",",
        "lbl": {"cath": "Site d’insertion", "sensor": "Site de pose"},
        "kind": {"cath": "cathéter", "sensor": "capteur"},
        "modes": ["Ventre", "Bras gauche", "Bras droit"],
        "turns": ["Avant", "Gauche", "Arrière", "Droite"],
        "views": {"front": "Avant", "back": "Arrière", "left": "Côté gauche", "right": "Côté droit"},
        "area": {"belly": "Zone du ventre", "arm": "Haut du bras"},
        "aria": "{area}, vue {view}",
        "ariaSel": ", choisi : {name}",
        "ariaCard": "Carte du corps de l’app, avec des données de test inventées",
        "ariaModes": "Zone du corps",
        "ariaTurns": "Tourner la vue",
        "hint": {
            "belly": "Glisse pour tourner le ventre. Touche l’endroit où tu as posé le cathéter.",
            "arm": "Glisse pour tourner le bras. Touche l’endroit du capteur. En pointillés : l’arrière du bras.",
        },
        "sugHead": "Suggestions : pas utilisées depuis un moment, proches de tes sites habituels",
        "take": "Choisir",
        "clear": "Retirer",
        "free": "libre depuis {n} jours",
        "last": "dernière fois {ago}",
        "today": "aujourd’hui",
        "yesterday": "hier",
        "ago": "il y a {n} jours",
        "nearest": "{d} cm du site le plus proche",
        "selDist": " · {d} cm du site le plus proche des 30 derniers jours",
        "w": {
            "near": "{d} cm du site utilisé {ago}.",
            "dev": "{d} cm de ton {other} actuel. Dexcom indique au moins {gap} cm entre capteur et cathéter.",
            "navel": "{d} cm du nombril.",
            "spine": "Directement sur la colonne vertébrale.",
            "armBack": "Dexcom indique l’arrière du bras comme site de pose.",
        },
        "leg": ["jusqu’à 3 jours", "4–13 jours", "14–30 jours"],
        "names": {
            "lvl": ["haut", "milieu", "bas"],
            "lvlFmt": ", {l}",
            "side": {"l": "à gauche", "r": "à droite"},
            "armSide": {"l": "gauche", "r": "droit"},
            "belly": {"mid": "Milieu du ventre", "side": "Ventre {s}", "waist": "Taille {s}", "back": "Dos {s}", "butt": "Haut de la fesse {s}", "spine": "Milieu du dos"},
            "arm": "Bras {s}, {face}",
            "face": {"back": "arrière", "front": "avant", "out": "extérieur", "in": "intérieur"},
        },
    },
    "uk": {
        "dec": ",",
        "lbl": {"cath": "Місце введення", "sensor": "Місце сенсора"},
        "kind": {"cath": "катетера", "sensor": "сенсора"},
        "modes": ["Живіт", "Ліва рука", "Права рука"],
        "turns": ["Спереду", "Ліворуч", "Ззаду", "Праворуч"],
        "views": {"front": "Спереду", "back": "Ззаду", "left": "Лівий бік", "right": "Правий бік"},
        "area": {"belly": "Ділянка живота", "arm": "Плече"},
        "aria": "{area}, вигляд: {view}",
        "ariaSel": ", вибрано: {name}",
        "ariaCard": "Карта тіла із застосунку, з вигаданими тестовими даними",
        "ariaModes": "Ділянка тіла",
        "ariaTurns": "Повернути вигляд",
        "hint": {
            "belly": "Проведи, щоб повернути живіт. Торкнися місця введення катетера.",
            "arm": "Проведи, щоб повернути руку. Торкнися місця сенсора. Пунктиром: задня сторона плеча.",
        },
        "sugHead": "Пропозиції: давно не використовувались, близько до твоїх звичних місць",
        "take": "Вибрати",
        "clear": "Прибрати",
        "free": "вільне {n} днів",
        "last": "востаннє {ago}",
        "today": "сьогодні",
        "yesterday": "вчора",
        "ago": "{n} днів тому",
        "agoForms": ["{n} день тому", "{n} дні тому", "{n} днів тому"],
        "nearest": "{d} см до найближчого місця",
        "selDist": " · {d} см до найближчого місця за останні 30 днів",
        "w": {
            "near": "{d} см до місця, використаного {ago}.",
            "dev": "{d} см до твого поточного {other}. Dexcom вказує щонайменше {gap} см між сенсором і катетером.",
            "navel": "{d} см до пупка.",
            "spine": "Прямо на хребті.",
            "armBack": "Dexcom називає задню сторону плеча місцем для сенсора.",
        },
        "leg": ["до 3 днів", "4–13 днів", "14–30 днів"],
        "names": {
            "lvl": ["вгорі", "посередині", "внизу"],
            "lvlFmt": ", {l}",
            "side": {"l": "ліворуч", "r": "праворуч"},
            "armSide": {"l": "Ліве", "r": "Праве"},
            "belly": {"mid": "Центр живота", "side": "Живіт {s}", "waist": "Талія {s}", "back": "Спина {s}", "butt": "Верх сідниці {s}", "spine": "Центр спини"},
            "arm": "{s} плече, {face}",
            "face": {"back": "ззаду", "front": "спереду", "out": "зовні", "in": "всередині"},
        },
    },
}

# Der Katheter heißt im Ukrainischen im Hinweis „до твого поточного катетера/сенсора“ (Genitiv),
# im Legendeneintrag aber im Nominativ. Deshalb eigener Eintrag für die Legende.
LEG_OTHER = {
    "de": {"cath": "Katheter", "sensor": "Sensor"},
    "en": {"cath": "Infusion set", "sensor": "Sensor"},
    "fr": {"cath": "Cathéter", "sensor": "Capteur"},
    "uk": {"cath": "Катетер", "sensor": "Сенсор"},
}

if __name__ == "__main__":
    p = pathlib.Path(__file__).resolve().parent.parent / "src/texte/start.json"
    t = json.loads(p.read_text(encoding="utf-8"))
    for lang, bm in BM.items():
        d = json.loads(t["start.199"][lang])
        bm = dict(bm, legOther=LEG_OTHER[lang])
        d["bm"] = bm
        t["start.199"][lang] = json.dumps(d, ensure_ascii=False, separators=(",", ":"))
    p.write_text(json.dumps(t, ensure_ascii=False, indent=1), encoding="utf-8")
    print("bm-Texte eingetragen")
