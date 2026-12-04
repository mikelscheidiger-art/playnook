# Playnook

Meine eigene Spieleplattform, ähnlich wie Poki. Alle Spiele laufen direkt im Browser.

## Ordnerstruktur

```
playnook/
├── index.html            Die Plattform (Startseite + Spielseite)
├── css/stil.css          Aussehen der Plattform
├── js/app.js             Logik: Startseite, Suche, Kategorien, Spielseite
├── js/deko.js            Hero-Szene mit Parallax, Lichterkette, Schnee, Konfetti, 3D-Kacheln
├── js/speicher.js        Favoriten, Zuletzt gespielt, Rekorde (im Browser)
├── data/einstellungen.js Name der Seite und Saison-Design (Weihnachten an/aus)
├── data/spiele.js        Der Spielekatalog: hier stehen alle Spiele
├── sdk/spiel-sdk.js      Verbindung zwischen Spiel und Plattform
├── thumbs/               Vorschaubilder der Spiele (quadratisch)
└── games/
    ├── _vorlage/         Vorlage für neue Spiele
    └── snake/            Beispielspiel
```

## Weihnachts-Design ausschalten

In `data/einstellungen.js` `saison: ""` setzen. Dann verschwinden Lichterkette, Schnee, Mütze und Geschenke.

## Lokal starten

Doppelklick auf `index.html` reicht. Noch besser geht es mit der VS-Code-Erweiterung **Live Server**:
Rechtsklick auf `index.html` → "Open with Live Server". Dann lädt die Seite bei jeder Änderung neu.

## Ein neues Spiel hinzufügen

1. Ordner `games/_vorlage/` kopieren und umbenennen, z.B. `games/weltraum-jagd/`
2. Dein Spiel in `games/weltraum-jagd/index.html` bauen
3. Vorschaubild speichern: `thumbs/weltraum-jagd.png` (quadratisch, z.B. 512×512)
4. Eintrag in `data/spiele.js` hinzufügen:

```js
{
  id: "weltraum-jagd",
  titel: "Weltraum-Jagd",
  beschreibung: "Worum geht es?",
  steuerung: "Wie spielt man?",
  kategorien: ["action"],
  thumbnail: "thumbs/weltraum-jagd.png",
  url: "games/weltraum-jagd/index.html",
  farbe: "#5b6cff",
  neu: true
}
```

Fertig. Das Spiel erscheint automatisch auf der Startseite, in seinen Kategorien und in der Suche.

## Das SDK

Jedes Spiel bindet `sdk/spiel-sdk.js` ein und meldet damit der Plattform, was passiert:

```html
<script src="../../sdk/spiel-sdk.js"></script>
```

```js
SpielSDK.spielGestartet();     // neue Runde beginnt -> Runden werden gezählt
SpielSDK.spielVorbei(punkte);  // Runde vorbei -> Rekord wird gespeichert
SpielSDK.punkteAktuell(punkte) // optional, während dem Spiel
```

## Grössere Spiele mit Phaser oder Godot

- **Phaser:** In `index.html` Phaser per `<script src="https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js"></script>` laden,
  das SDK einbinden und bei Start/Game Over `SpielSDK.spielGestartet()` / `SpielSDK.spielVorbei(punkte)` aufrufen.
- **Godot:** Projekt → Exportieren → "Web". Den exportierten Ordner nach `games/<id>/` kopieren.
  Punkte meldest du aus GDScript mit
  `JavaScriptBridge.eval("SpielSDK.spielVorbei(%d)" % punkte)`
  (vorher `<script src="../../sdk/spiel-sdk.js"></script>` in die exportierte HTML-Datei einfügen).
  Hinweis: Godot 4 braucht je nach Einstellung spezielle Header (Threads). Beim Export "Thread Support" ausschalten,
  dann läuft es auch auf GitHub Pages.

## Online stellen mit GitHub Pages

1. Neues Repository auf github.com erstellen, z.B. `playnook` (Public)
2. Alle Dateien hochladen (inkl. der Datei `.nojekyll`, sonst wird der Ordner `_vorlage` ignoriert)
3. Settings → Pages → Source: Branch `main`, Ordner `/ (root)` → Save
4. Nach 1–2 Minuten online unter `https://<dein-name>.github.io/playnook/`

Mit Git:

```bash
git init
git add .
git commit -m "Playnook: erste Version"
git branch -M main
git remote add origin https://github.com/<dein-name>/playnook.git
git push -u origin main
```

## Fahrplan

- [x] **Phase 1:** Plattform mit Startseite, Kategorien, Suche, Spielseite, Favoriten, Rekorden
- [x] **Phase 2:** SDK für Spiele
- [ ] Eigene grössere Spiele hinzufügen
- [ ] **Phase 3:** Backend (Accounts, Highscore-Ranglisten, Favoriten auf allen Geräten)
      → `js/speicher.js` und `data/spiele.js` durch API-Aufrufe ersetzen
- [ ] **Phase 4:** GitHub Actions, eigene Domain, Docker für das Backend
- [ ] **Phase 5:** PWA (als App installierbar), Statistiken
