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
  { id: "action", name: "Action" },
  { id: "arcade", name: "Arcade" },
  { id: "geschick", name: "Geschick" },
  { id: "puzzle", name: "Puzzle" },
  { id: "klassiker", name: "Klassiker" },
  { id: "zwei-spieler", name: "2 Spieler" }
];

window.SPIELE = [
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
