/*
  Versionen und Änderungen
  ------------------------
  Die neueste Version steht immer ZUOBERST. Sie erscheint im Footer
  und auf der Seite "Neuigkeiten" (#/neuigkeiten).

  Neue Version eintragen:
    {
      version: "1.4.0",
      datum: "2026-12-20",          // JJJJ-MM-TT
      titel: "Kurzer Titel",
      aenderungen: [
        { art: "neu",    text: "Was ist dazugekommen?" },
        { art: "besser", text: "Was wurde verbessert?" },
        { art: "fix",    text: "Welcher Fehler wurde behoben?" }
      ]
    },

  Faustregel für die Nummer:
    1.4.0 -> 2.0.0  grosser Umbau
    1.3.0 -> 1.4.0  neue Spiele oder Funktionen
    1.3.0 -> 1.3.1  nur Fehler behoben / kleine Verbesserungen
*/
window.VERSIONEN = [
  {
    version: "1.10.1",
    datum: "2026-12-08",
    titel: "Neue Spiele erscheinen sofort",
    aenderungen: [
      { art: "fix", text: "Nach einem Update zeigt der Browser jetzt sofort die neue Spieleliste statt einer zwischengespeicherten alten." }
    ]
  },
  {
    version: "1.10.0",
    datum: "2026-12-08",
    titel: "4 neue Spiele und englische Namen",
    aenderungen: [
      { art: "neu", text: "Star Hunter: Retro-Weltraum-Shooter mit endlosen Wellen, Extras und einem Boss alle 5 Wellen." },
      { art: "neu", text: "Tower Stack: Stockwerke genau aufeinander setzen und den höchsten Turm bis ins Weltall bauen." },
      { art: "neu", text: "Cloud Hopper: Mit Hupfi von Plattform zu Plattform immer höher in den Himmel springen." },
      { art: "neu", text: "Minefield: Der Denksport-Klassiker mit drei Stufen und Bestzeiten." },
      { art: "besser", text: "Alle Spiele haben jetzt englische Namen: Bumpy Ride, Sleigh Rush, Neon Breaker, Puck Duel, Jewel Fever und Snake." },
      { art: "besser", text: "Bumpy Ride: echte Federung mit sichtbaren Federbeinen und ein viel detaillierteres Auto." },
      { art: "fix", text: "Bumpy Ride: Alle Münzen sind jetzt erreichbar (vorher schwebten einige viel zu hoch oder steckten im Boden)." },
      { art: "fix", text: "Bumpy Ride: Felsbrocken rollen jetzt zuverlässig in ihre Grube und blockieren den Weg nicht mehr." },
      { art: "besser", text: "Puck Duel: Der Computer ist auf allen Stufen schwächer. Auf Leicht passt er öfter nicht auf, Tore sind viel leichter möglich." }
    ]
  },
  {
    version: "1.9.0",
    datum: "2026-12-04",
    titel: "Neues Spiel: Holperpiste + Retro-Look",
    aenderungen: [
      { art: "neu", text: "Neues großes Spiel: Holperpiste. Ein Physik-Fahrspiel mit 30 Strecken in 3 Welten, die immer schwieriger werden: Schanzen, Lücken, Wippen, Aufzüge, Fähren, Eis, Boost-Streifen und rollende Felsen." },
      { art: "neu", text: "Holperpiste: bis zu 3 Sterne pro Strecke (Ziel, Bestzeit, alle Münzen) und eine Garage mit 4 Autos, die du mit Sternen freischaltest." },
      { art: "besser", text: "Alle Spiele haben jetzt einen Retro-Look: Pixel-Schriften, grobe Pixel-Grafik, eckige Knöpfe und feine Röhrenbildschirm-Linien." }
    ]
  },
  {
    version: "1.8.0",
    datum: "2026-12-04",
    titel: "Neues Design: Winternacht",
    aenderungen: [
      { art: "neu", text: "Komplett neues, schlichtes und modernes Design mit einem breiten Banner: Nachthimmel, Mond, verschneite Hügel und eine Hütte mit leuchtenden Fenstern." },
      { art: "neu", text: "Ein bisschen Weihnachtszauber: leise fallender Schnee, eine Lichterkette unter der Kopfzeile und ein Countdown bis Heiligabend." },
      { art: "besser", text: "Die Seite lädt und läuft schneller: nur noch eine Schrift, Schnee nur im sichtbaren Banner, kleinere Bilder." },
      { art: "besser", text: "Füllt auch sehr breite Bildschirme, und auf dem Handy ist alles gut bedienbar." },
      { art: "besser", text: "Die Jahreszeit stellt man jetzt unten im Footer unter \"Design\" ein." }
    ]
  },
  {
    version: "1.7.0",
    datum: "2026-12-04",
    titel: "Dunkles Design und Weihnachtsdeko",
    aenderungen: [
      { art: "neu", text: "Playnook ist jetzt immer dunkel. Frühling, Sommer und Herbst zeigen Abendhimmel statt Taghimmel." },
      { art: "neu", text: "Pixel-Weihnachtsbaum mit blinkenden Lichtern und Geschenken neben dem Spiel der Woche." },
      { art: "neu", text: "Schnee auf den Boxen und Kacheln, Baum in der Seitenleiste, Bäume, Geschenke, Schneemann und Zuckerstange im Footer." }
    ]
  },
  {
    version: "1.6.0",
    datum: "2026-12-04",
    titel: "Retro-Pixel-Look",
    aenderungen: [
      { art: "neu", text: "Die ganze Seite sieht jetzt aus wie eine alte Spielkonsole: Pixelschriften, eckige Pixel-Rahmen und Stufen-Schatten." },
      { art: "neu", text: "Die Landschaften der Jahreszeiten, das Logo und die Girlande sind jetzt aus groben Pixeln gebaut." },
      { art: "neu", text: "Schnee, Blüten, Laub und Seifenblasen fallen als Pixel." },
      { art: "neu", text: "Röhrenbildschirm-Effekt mit feinen Linien, blinkende Knöpfe und Sticker." }
    ]
  },
  {
    version: "1.5.0",
    datum: "2026-12-04",
    titel: "Mehr Platz, mehr Spiel",
    aenderungen: [
      { art: "neu", text: "Seitenleiste mit Startseite, Favoriten, Neuigkeiten, allen Kategorien und der aktuellen Jahreszeit." },
      { art: "neu", text: "Neben dem Spiel der Woche: „Neu & heiss“ bzw. „Weiterspielen“ und dein Spielstand mit Runden, Rekorden und Favoriten." },
      { art: "neu", text: "Auf der Spielseite gibt es rechts Vorschläge „Das könnte dir gefallen“ und darunter alle Spiele." },
      { art: "besser", text: "Die Seite nutzt jetzt auch grosse und sehr breite Bildschirme ganz aus." },
      { art: "besser", text: "Das Spiel der Woche erscheint als grosse Karte, die Spielreihen werden immer ganz aufgefüllt." }
    ]
  },
  {
    version: "1.4.0",
    datum: "2026-12-04",
    titel: "Neues Design mit Jahreszeiten",
    aenderungen: [
      { art: "neu", text: "Komplett neues Design im Arcade-Look: dicke Konturen, harte Schatten, Sticker und neue Schriften." },
      { art: "neu", text: "Das Design wechselt mit der Jahreszeit: Weihnachten, Winter, Frühling, Sommer, Herbst und Halloween, jeweils mit eigener Landschaft, Farben und Effekten." },
      { art: "neu", text: "Laufband unter dem Kopf und grosser Playnook-Schriftzug im Footer." },
      { art: "neu", text: "Unten im Footer kannst du jede Jahreszeit selbst ausprobieren." },
      { art: "besser", text: "Im Dunkelmodus leuchten die Schatten in der Farbe der Jahreszeit." }
    ]
  },
  {
    version: "1.3.0",
    datum: "2026-12-04",
    titel: "Neuigkeiten-Seite",
    aenderungen: [
      { art: "neu", text: "Die aktuelle Version steht jetzt unten auf jeder Seite." },
      { art: "neu", text: "Neue Seite „Neuigkeiten“: Hier siehst du alle Versionen und was sich geändert hat." }
    ]
  },
  {
    version: "1.2.1",
    datum: "2026-12-04",
    titel: "Feinschliff für Schlittenflug und Puck-Duell",
    aenderungen: [
      { art: "fix", text: "Schlittenflug: Der Schlitten sinkt nicht mehr von allein nach unten, wenn die Maus über dem Spiel liegt." },
      { art: "besser", text: "Puck-Duell: Die Tastatursteuerung ist ruhiger. Der Schläger fährt sanft an und bremst weich ab." }
    ]
  },
  {
    version: "1.2.0",
    datum: "2026-12-04",
    titel: "Vier neue Spiele",
    aenderungen: [
      { art: "neu", text: "Schlittenflug: Weihnachtsspiel im Retro-Pixel-Look mit 8-Bit-Musik. Wirf die Geschenke in die Kamine!" },
      { art: "neu", text: "Neon-Brecher: Blöcke zertrümmern im Synthwave-Look, mit Leveln und Extras." },
      { art: "neu", text: "Puck-Duell: Air-Hockey gegen den Computer oder zu zweit an einem Gerät." },
      { art: "neu", text: "Juwelenfieber: Juwelen tauschen mit Streifen, Bomben und Regenbogen-Steinen." },
      { art: "neu", text: "Neue Kategorie „Weihnachten“." }
    ]
  },
  {
    version: "1.1.0",
    datum: "2026-12-04",
    titel: "Anmelden und Speichern in der Cloud",
    aenderungen: [
      { art: "neu", text: "Anmelden mit E-Mail oder Google." },
      { art: "neu", text: "Favoriten und Rekorde werden im Konto gespeichert und sind auf allen Geräten da." }
    ]
  },
  {
    version: "1.0.0",
    datum: "2026-12-04",
    titel: "Playnook ist online",
    aenderungen: [
      { art: "neu", text: "Startseite mit Kategorien, Suche und Weihnachts-Design." },
      { art: "neu", text: "Favoriten, zuletzt gespielte Spiele und Rekorde." },
      { art: "neu", text: "Das erste Spiel: Snake mit vier Modi." },
      { art: "neu", text: "Spiele-SDK und Vorlage für eigene Spiele." }
    ]
  }
];
