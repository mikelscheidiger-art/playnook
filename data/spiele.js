/*
  Spielekatalog
  -------------
  Hier stehen alle Spiele der Plattform. Für ein neues Spiel:
    1. Den Ordner games/_vorlage/ kopieren und umbenennen, z.B. games/mein-spiel/
    2. Vorschaubild nach thumbs/mein-spiel.svg (oder .png / .webp, quadratisch)
    3. Hier unten einen Eintrag hinzufügen

  In Phase 3 kommt diese Liste aus dem Backend (z.B. GET /api/spiele).
*/
window.KATEGORIEN = [
  { id: "weihnachten", name: "Weihnachten" },
  { id: "action", name: "Action" },
  { id: "arcade", name: "Arcade" },
  { id: "geschick", name: "Geschick" },
  { id: "puzzle", name: "Puzzle" },
  { id: "klassiker", name: "Klassiker" },
  { id: "zwei-spieler", name: "2 Spieler" }
];

window.SPIELE = [
  {
    id: "holperpiste",
    titel: "Holperpiste",
    beschreibung: "Das große Fahrspiel im Retro-Look: Steuer dein kleines Auto über Hügel, Schanzen, Lücken, Wippen, Aufzüge und rollende Felsen, ohne dich zu überschlagen. 30 Strecken in 3 Welten (Grüne Hügel, Wüstencanyon, Frostgipfel), die immer kniffliger werden. Sammle Sterne und schalte in der Garage neue Autos frei!",
    steuerung: "→ / D = Gas, ← / A = Bremse und Rückwärts (in der Luft: Auto drehen). R = Neustart, P = Pause, M = Ton. Handy: Pedale unten links und rechts.",
    kategorien: ["action", "geschick", "arcade"],
    thumbnail: "thumbs/holperpiste.png",
    url: "games/holperpiste/index.html",
    farbe: "#ff7a45",
    neu: true
  },
  {
    id: "schlittenflug",
    titel: "Schlittenflug",
    beschreibung: "Heiligabend im Pixel-Look: Flieg den Schlitten über das verschneite Dorf und wirf die Geschenke genau in die Kamine. Häuser mit Stern warten auf dich! Weich Krähen, Schneebällen, Uhrtürmen und Blitzen aus. Mit 8-Bit-Weihnachtsmusik.",
    steuerung: "Pfeiltasten hoch/runter oder Maus/Finger zum Fliegen. Leertaste, Klick oder Tippen = Geschenk abwerfen. P = Pause, M = Ton.",
    kategorien: ["weihnachten", "arcade", "geschick"],
    thumbnail: "thumbs/schlittenflug.png",
    url: "games/schlittenflug/index.html",
    farbe: "#e0333f",
    neu: true
  },
  {
    id: "neon-brecher",
    titel: "Neon-Brecher",
    beschreibung: "Zertrümmere leuchtende Blöcke in einer Synthwave-Welt. Fang Extras wie Multiball, Laser und Feuerball und kämpf dich durch immer schwierigere Level.",
    steuerung: "Maus, Finger oder Pfeiltasten. Klick oder Leertaste startet den Ball (und feuert den Laser). P = Pause.",
    kategorien: ["arcade", "geschick", "klassiker"],
    thumbnail: "thumbs/neon-brecher.svg",
    url: "games/neon-brecher/index.html",
    farbe: "#ff3df2",
    neu: true
  },
  {
    id: "puck-duell",
    titel: "Puck-Duell",
    beschreibung: "Air-Hockey auf Eis: Spiel gegen den Computer in drei Stärken oder zu zweit an einem Gerät. Wer zuerst 7 Tore schiesst, gewinnt.",
    steuerung: "1 Spieler: Maus, Finger oder WASD. 2 Spieler: Blau mit WASD, Rot mit den Pfeiltasten. Auf dem Tablet können beide gleichzeitig tippen.",
    kategorien: ["zwei-spieler", "action", "geschick"],
    thumbnail: "thumbs/puck-duell.svg",
    url: "games/puck-duell/index.html",
    farbe: "#39a7ff",
    neu: true
  },
  {
    id: "juwelenfieber",
    titel: "Juwelenfieber",
    beschreibung: "Tausche funkelnde Juwelen und bilde Reihen aus drei oder mehr. Baue Streifen, Bomben und Regenbogen-Juwelen für riesige Kettenreaktionen. Du hast 90 Sekunden!",
    steuerung: "Juwel anklicken und mit dem Nachbarn tauschen oder einfach in die Richtung wischen. P = Pause.",
    kategorien: ["puzzle"],
    thumbnail: "thumbs/juwelenfieber.png",
    url: "games/juwelenfieber/index.html",
    farbe: "#ffa23a",
    neu: true
  },
  {
    id: "snake",
    titel: "Snake",
    beschreibung: "Der Klassiker, neu aufgelegt: Friss Äpfel, jag die seltenen Goldäpfel und werde immer länger. Vier Modi: Klassisch, Ohne Wände, Hindernisse und Zeitrennen, jeweils in drei Tempos.",
    steuerung: "Pfeiltasten oder WASD. Auf dem Handy: wischen. P oder Esc = Pause.",
    kategorien: ["arcade", "klassiker"],
    thumbnail: "thumbs/snake.svg",
    url: "games/snake/index.html",
    farbe: "#2bb673",
    neu: true
  }
  /*
  ,{
    id: "mein-spiel",
    titel: "Mein Spiel",
    beschreibung: "Worum geht es?",
    steuerung: "Wie spielt man?",
    kategorien: ["action"],
    thumbnail: "thumbs/mein-spiel.svg",
    url: "games/mein-spiel/index.html",
    farbe: "#ff5d73",
    neu: true
  }
  */
];
