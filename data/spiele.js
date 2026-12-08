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
    id: "sternenjaeger",
    titel: "Star Hunter",
    beschreibung: "Retro-Weltraum-Shooter: Schiess dich durch endlose Wellen von Käfern, Pfeilen, Untertassen und Felsbrocken. Alle 5 Wellen wartet ein riesiger Boss mit eigenen Angriffsmustern. Sammle Extras für stärkere Waffen, Schilde und Extraleben.",
    steuerung: "Ziehen mit Maus oder Finger oder Pfeiltasten/WASD zum Fliegen. Geschossen wird automatisch. P = Pause, M = Ton.",
    kategorien: ["action", "arcade"],
    thumbnail: "thumbs/sternenjaeger.png",
    url: "games/sternenjaeger/index.html",
    farbe: "#a35cff",
    neu: true
  },
  {
    id: "turmbau",
    titel: "Tower Stack",
    beschreibung: "Bau den höchsten Turm der Welt! Jedes Stockwerk schwingt hin und her. Setz es genau auf das letzte, denn was übersteht, fällt herunter. Perfekte Treffer hintereinander machen den Turm wieder breiter. Vom Sommerhimmel bis ins Weltall.",
    steuerung: "Klick, Tippen oder Leertaste setzt das Stockwerk ab. P = Pause, M = Ton.",
    kategorien: ["geschick", "arcade"],
    thumbnail: "thumbs/turmbau.png",
    url: "games/turmbau/index.html",
    farbe: "#ffb347",
    neu: true
  },
  {
    id: "wolkenhuepfer",
    titel: "Cloud Hopper",
    beschreibung: "Hupfi springt von allein immer höher in den Himmel. Lenk ihn von Plattform zu Plattform, nimm Sprungfedern und Raketen mit und sammle Sterne. Weiter oben warten wandernde Plattformen, morsche Bretter, Wolken für nur einen Sprung und Gewitterwolken.",
    steuerung: "← → oder A/D lenken. Handy: linke oder rechte Bildschirmhälfte gedrückt halten. Wer über den Rand springt, kommt auf der anderen Seite wieder. P = Pause, M = Ton.",
    kategorien: ["geschick", "arcade"],
    thumbnail: "thumbs/wolkenhuepfer.png",
    url: "games/wolkenhuepfer/index.html",
    farbe: "#5ec8ff",
    neu: true
  },
  {
    id: "minenfeld",
    titel: "Minefield",
    beschreibung: "Der Denksport-Klassiker im Retro-Look: Deck alle Felder auf, unter denen keine Mine liegt. Jede Zahl verrät, wie viele Minen daneben versteckt sind. Drei Schwierigkeitsstufen mit Bestzeiten. Das erste Feld ist immer sicher.",
    steuerung: "Klick/Tippen = graben. Rechtsklick oder lange drücken = Fahne. Auf eine Zahl tippen öffnet die Nachbarn, wenn genug Fahnen daneben stehen. F = Fahnen-Modus, R = neues Feld.",
    kategorien: ["puzzle", "klassiker"],
    thumbnail: "thumbs/minenfeld.png",
    url: "games/minenfeld/index.html",
    farbe: "#58b947",
    neu: true
  },
  {
    id: "holperpiste",
    titel: "Bumpy Ride",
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
    titel: "Sleigh Rush",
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
    titel: "Neon Breaker",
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
    titel: "Puck Duel",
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
    titel: "Jewel Fever",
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
