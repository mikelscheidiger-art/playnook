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
├── js/konto.js           Login (E-Mail/Passwort, Google) und Speichern in der Cloud
├── data/supabase.js      Zugangsdaten für Supabase (Project URL + anon Key)
├── data/supabase.sql     Tabelle + Regeln für die Datenbank
├── data/einstellungen.js Name der Seite und Jahreszeit-Design (automatisch oder fest)
├── data/spiele.js        Der Spielekatalog: hier stehen alle Spiele
├── data/versionen.js     Versionen und Änderungen (Seite "Neuigkeiten")
├── sdk/spiel-sdk.js      Verbindung zwischen Spiel und Plattform
├── sdk/retro.css         Gemeinsamer Retro-Look (Röhrenbildschirm-Linien, Pixel-Grafik)
├── sdk/retro-kit.js      Baukasten für Pixel-Spiele (Leinwand, Text, Sprites, 8-Bit-Töne)
├── thumbs/               Vorschaubilder der Spiele (quadratisch)
└── games/
    ├── _vorlage/         Vorlage für neue Spiele
    ├── holperpiste/      Bumpy Ride: Physik-Fahrspiel mit 30 Strecken, 3 Welten und Garage
    ├── sternenjaeger/    Star Hunter: Weltraum-Shooter mit Wellen und Bossen
    ├── turmbau/          Tower Stack: Stockwerke stapeln
    ├── wolkenhuepfer/    Cloud Hopper: endlos nach oben springen
    ├── minenfeld/        Minefield: Minen-Rätsel mit drei Stufen
    ├── snake/            Snake mit vier Modi
    ├── schlittenflug/    Sleigh Rush: Weihnachtsspiel im Retro-Pixel-Look (mit 8-Bit-Musik)
    ├── neon-brecher/     Neon Breaker: Block-Zertrümmerer mit Extras und Leveln
    ├── puck-duell/       Puck Duel: Air-Hockey gegen den Computer oder zu zweit
    └── juwelenfieber/    Jewel Fever: Juwelen-Tauschpuzzle mit Spezialsteinen
```

## Design und Jahreszeiten

Design "Winternacht": dunkel, schlicht und modern, mit einer einzigen Schrift (*Manrope*).
Oben auf der Startseite liegt ein breites Banner mit Nachthimmel, Mond, Hügeln, Bäumen und einer
kleinen Hütte mit warm leuchtenden Fenstern. Darüber fallen Schnee, Blüten, Laub oder Glühwürmchen.

Auf Leistung achtet die Seite so:
- Die Teilchen laufen auf einem einzigen Canvas und nur, solange das Banner sichtbar und der Tab offen ist.
- Die Landschaft ist ein kleines SVG ohne Bilder. Animationen nutzen nur `transform` und `opacity`.
- Bilder laden erst beim Scrollen. Wer "Bewegung reduzieren" eingestellt hat, sieht alles ohne Animation.

Farben und Landschaft wechseln automatisch mit der Jahreszeit:

| Jahreszeit  | Zeitraum                          | Besonderes                                        |
|-------------|-----------------------------------|---------------------------------------------------|
| Weihnachten | 1.–26. Dezember                   | Verschneite Landschaft, Schnee, Lichterkette, Mütze im Logo |
| Winter      | 27. Dezember – Februar            | Verschneite Landschaft in Blau, Schnee            |
| Frühling    | März – Mai                        | Abendhimmel in Rosa, Blüten                       |
| Sommer      | Juni – August                     | Sonnenuntergang, Glühwürmchen                     |
| Herbst      | September – 14. Oktober, November | Abendrot, fallendes Laub                          |
| Halloween   | 15.–31. Oktober                   | Großer Mond, dunkle Nacht, Laub                   |

- **Fest einstellen:** In `data/einstellungen.js` z.B. `saison: "sommer"` setzen. `saison: ""` ergibt das klassische Design ohne Jahreszeit.
- **Ausprobieren:** Unten im Footer unter "Design" kann jeder Besucher eine Jahreszeit wählen (wird im Browser gespeichert).
- Spiele aus der Kategorie *Weihnachten* erscheinen nur in der Weihnachtszeit oben im Banner.
- Alles zu den Jahreszeiten steht in `js/deko.js`, die Farben in `css/stil.css` (Abschnitt "Jahreszeiten").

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

## Version und Neuigkeiten

Unten auf jeder Seite steht die aktuelle Version. Ein Klick darauf öffnet die Seite **Neuigkeiten** (`#/neuigkeiten`)
mit allen Versionen und Änderungen. Besucher, die die neueste Version noch nicht angeschaut haben, sehen dort ein „Neu“-Schild.

Bei jeder Änderung einen neuen Eintrag **zuoberst** in `data/versionen.js` einfügen.
Danach in `index.html` die Zahl hinter `?v=` bei allen Dateien auf die neue Version setzen
(z.B. `data/spiele.js?v=1.10.1`). So laden Browser die neuen Dateien sofort und nicht eine alte, zwischengespeicherte Version.

Der Eintrag sieht so aus:

```js
{
  version: "1.4.0",
  datum: "2026-12-20",
  titel: "Kurzer Titel",
  aenderungen: [
    { art: "neu",    text: "Was ist dazugekommen?" },
    { art: "besser", text: "Was wurde verbessert?" },
    { art: "fix",    text: "Welcher Fehler wurde behoben?" }
  ]
},
```

Faustregel: neue Spiele oder Funktionen = mittlere Zahl erhöhen (1.3.0 → 1.4.0), nur Fehler behoben = letzte Zahl (1.3.0 → 1.3.1).

## Login und Speichern in der Cloud (Supabase)

Ohne Einrichtung ist das Login ausgeschaltet, alles wird nur im Browser gespeichert.

1. Auf [supabase.com](https://supabase.com) kostenlos ein Projekt erstellen.
2. **SQL Editor → New query**: Inhalt von `data/supabase.sql` einfügen → **Run**.
3. **Project Settings → API**: *Project URL* und *anon public* Key in `data/supabase.js` eintragen.
   (Niemals den `service_role`/`secret` Key verwenden!)
4. **Authentication → URL Configuration**: *Site URL* und *Redirect URLs* auf
   `https://<dein-name>.github.io/playnook/` setzen (für lokales Testen zusätzlich z.B. `http://127.0.0.1:5500/`).
5. Optional **Google-Login**: In der Google Cloud Console einen OAuth-Client (Web) erstellen,
   als Redirect-URI `https://<projekt>.supabase.co/auth/v1/callback` eintragen und
   Client-ID + Secret in Supabase unter **Authentication → Providers → Google** einfügen.

Beim Anmelden werden die Daten aus dem Browser mit dem Konto zusammengeführt
(Favoriten vereint, jeweils der höhere Rekord gewinnt).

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

### Retro-Look

Alle Spiele sehen gleich retro aus. Dafür im `<head>` einbinden:

```html
<link rel="stylesheet" href="../../sdk/retro.css">
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Pixelify+Sans:wght@400..700&display=swap" rel="stylesheet">
```

`retro.css` legt feine Röhrenbildschirm-Linien über das Spiel und zeichnet Canvas-Grafik mit harten Pixeln.
Spielnamen sind englisch (z.B. "Star Hunter"), der Ordnername darf deutsch bleiben.
Für Pixel-Spiele mit fester Auflösung hilft `sdk/retro-kit.js` (siehe Kommentar in der Datei und z.B. `games/turmbau/`).
Für Überschriften `"Press Start 2P"`, für Text `"Pixelify Sans"` verwenden. Für grobe Pixel den Canvas
in kleinerer Auflösung zeichnen (z.B. halbe Grösse) und per CSS strecken.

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
- [x] Eigene grössere Spiele hinzufügen (Sleigh Rush, Neon Breaker, Puck Duel, Jewel Fever, Bumpy Ride, Star Hunter, Tower Stack, Cloud Hopper, Minefield)
- [x] **Phase 3a:** Accounts mit Supabase, Favoriten und Rekorde auf allen Geräten
- [ ] **Phase 3b:** Highscore-Ranglisten
- [ ] **Phase 4:** GitHub Actions, eigene Domain, Docker für das Backend
- [ ] **Phase 5:** PWA (als App installierbar), Statistiken
