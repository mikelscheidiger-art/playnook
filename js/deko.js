/*
  Deko, Jahreszeiten und Effekte
  ------------------------------
  Die Seite passt sich automatisch der Jahreszeit an:
    weihnachten  1.–26. Dezember
    winter       27. Dezember – Februar
    fruehling    März – Mai
    sommer       Juni – August
    herbst       September – 14. Oktober und November
    halloween    15.–31. Oktober
  In data/einstellungen.js kann man eine Jahreszeit fest einstellen.
  Besucher können sie unten im Footer ausprobieren (wird im Browser gespeichert).

  Jede Jahreszeit hat: Farben, Hero-Landschaft, fallende Teilchen,
  Girlande, Mütze/Schmuck fürs Logo und einen Begrüssungstext.
  Wer "weniger Bewegung" im System eingestellt hat, bekommt keine Animationen.
*/
window.Deko = (function () {
  "use strict";
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const maus = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const SPEICHER = "playnook-saison";

  /* ---------- Die Jahreszeiten ---------- */
  const THEMEN = {
    weihnachten: {
      name: "Weihnachten", zeichen: "❄", nacht: true,
      teilchen: "schnee", girlande: { art: "lichter", farben: ["#e63946", "#f4c152", "#2ec4b6", "#4cc9f0", "#ff8fab"] },
      kat: ["#e63946", "#1f9e74", "#7b6cff", "#f59e0b", "#3b82f6", "#ec4899", "#0ea5a4"],
      konfetti: ["#e63946", "#f4c152", "#2ec4b6", "#ffffff", "#1f9e74"],
      szene: { sterne: 90, nordlicht: true, schnuppe: true, mond: "#fff6d8", huegel: ["#8aa2e0", "#dce6ff", "#ffffff"], baum: "tanne", schneeBaum: true, haus: "#ffffff", hausWand: "#8a4b2a" }
    },
    winter: {
      name: "Winter", zeichen: "❅", nacht: true,
      teilchen: "schnee", girlande: { art: "lichter", farben: ["#8fd3ff", "#ffffff", "#b9a8ff", "#5aa9ff"] },
      kat: ["#2f6fed", "#7c5cff", "#0ea5c6", "#ec4899", "#14b8a6", "#6366f1", "#f59e0b"],
      konfetti: ["#2f6fed", "#8fd3ff", "#ffffff", "#b9a8ff"],
      szene: { sterne: 60, nordlicht: true, schnuppe: true, mond: "#eef4ff", sichel: true, huegel: ["#9fb2ec", "#e3ebff", "#ffffff"], baum: "tanne", schneeBaum: true, haus: "#ffffff", hausWand: "#4a5b8c" }
    },
    fruehling: {
      name: "Frühling", zeichen: "✿", nacht: true,
      teilchen: "blueten", girlande: { art: "wimpel", farben: ["#ff4f8b", "#ffd23d", "#2fb45a", "#5aa9ff", "#b77bff"] },
      kat: ["#ff4f8b", "#2fb45a", "#7b6cff", "#ffb31a", "#2f9bff", "#ff7a59", "#14b8a6"],
      konfetti: ["#ff4f8b", "#ffd23d", "#2fb45a", "#ffffff", "#b77bff"],
      szene: { sonne: "#ffe066", wolken: true, voegel: true, huegel: ["#a8e6b0", "#6fd384", "#49bd63"], baum: "bluete", blumen: true, haus: "#ff6f91", hausWand: "#fff1e0" }
    },
    sommer: {
      name: "Sommer", zeichen: "☀", nacht: true,
      teilchen: "blasen", girlande: { art: "wimpel", farben: ["#ff5a36", "#ffc93c", "#00b4b8", "#ffffff", "#2f6fed"] },
      kat: ["#ff5a36", "#00a6b4", "#ffb000", "#2f6fed", "#ff4f8b", "#10b981", "#8b5cf6"],
      konfetti: ["#ff5a36", "#ffc93c", "#00b4b8", "#ffffff"],
      szene: { sonne: "#fff1a8", sonneGross: true, wolken: true, meer: true, voegel: true, huegel: ["#ffe2a1", "#ffd27a", "#ffe9b8"], baum: "palme" }
    },
    herbst: {
      name: "Herbst", zeichen: "❦", nacht: true, abend: true,
      teilchen: "blaetter", blattFarben: ["#e8590c", "#f2a81d", "#c0392b", "#d97706", "#a16207"],
      girlande: { art: "wimpel", farben: ["#e8590c", "#f2a81d", "#8c2f39", "#a16207"] },
      kat: ["#e8590c", "#8c2f39", "#d4a017", "#4d7c0f", "#b45309", "#9d174d", "#0f766e"],
      konfetti: ["#e8590c", "#f2a81d", "#8c2f39", "#fff3d6"],
      szene: { sonne: "#ffd08a", tief: true, wolken: true, voegel: true, huegel: ["#c97b52", "#b5543a", "#8f3d2c"], baum: "herbst", haus: "#5a2f1a", hausWand: "#e3b27a" }
    },
    halloween: {
      name: "Halloween", zeichen: "☾", nacht: true,
      teilchen: "blaetter", blattFarben: ["#ff7518", "#7c3aed", "#3b2a5c", "#a3e635"],
      girlande: { art: "wimpel", farben: ["#ff7518", "#1c1430", "#7c3aed", "#a3e635"] },
      kat: ["#ff7518", "#7c3aed", "#65a30d", "#db2777", "#0891b2", "#ca8a04", "#9333ea"],
      konfetti: ["#ff7518", "#7c3aed", "#a3e635", "#1c1430"],
      szene: { sterne: 70, mond: "#ffd9a0", mondGross: true, fledermaeuse: true, huegel: ["#3b2a5c", "#2a1d44", "#1c1430"], baum: "tot", kuerbisse: true, haus: "#1c1430", hausWand: "#3b2a5c" }
    },
    standard: {
      name: "Klassisch", zeichen: "★", nacht: true,
      teilchen: null, girlande: null,
      kat: ["#e63946", "#2ec4b6", "#7b6cff", "#f59e0b", "#3b82f6", "#ec4899", "#10b981"],
      konfetti: ["#e63946", "#f4c152", "#2ec4b6", "#4cc9f0", "#ffffff", "#7b6cff"],
      szene: { sterne: 80, schnuppe: true, mond: "#fff6d8", huegel: ["#2c4386", "#3a5aa5", "#4a6cc0"], baum: "tanne", haus: "#5a2f1a", hausWand: "#8a4b2a" }
    }
  };
  const REIHENFOLGE = ["auto", "weihnachten", "winter", "fruehling", "sommer", "herbst", "halloween", "standard"];

  function nachDatum(d = new Date()) {
    const m = d.getMonth() + 1, t = d.getDate();
    if (m === 12) return t <= 26 ? "weihnachten" : "winter";
    if (m <= 2) return "winter";
    if (m <= 5) return "fruehling";
    if (m <= 8) return "sommer";
    if (m === 10 && t >= 15) return "halloween";
    return "herbst";
  }
  function gewaehlt() {
    let w = null;
    try { w = localStorage.getItem(SPEICHER); } catch (e) {}
    return w && THEMEN[w] ? w : "auto";
  }
  function aktuelleId() {
    const w = gewaehlt();
    if (w !== "auto") return w;
    const e = (window.EINSTELLUNGEN || {}).saison;
    if (e === "") return "standard";
    if (e && THEMEN[e]) return e;
    return nachDatum();
  }
  let id = aktuelleId();
  const thema = () => THEMEN[id];

  /* SVG-Filter, der eine Vektorgrafik in grobe Pixel zerlegt (Retro-Look).
     n = Pixelgrösse in Einheiten der Grafik */
  function pixelFilter(name, n, x, y, w, h) {
    return `<filter id="${name}" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}" color-interpolation-filters="sRGB">
      <feFlood x="${n / 2}" y="${n / 2}" width="1" height="1" flood-color="#000"/>
      <feComposite width="${n}" height="${n}"/>
      <feTile result="raster"/>
      <feComposite in="SourceGraphic" in2="raster" operator="in"/>
      <feMorphology operator="dilate" radius="${n / 2}"/>
    </filter>`;
  }

  /* Zufallszahlen, die bei jedem Laden gleich sind */
  function zufall(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  /* ---------- Hero-Landschaft ---------- */
  const SYMBOLE = (sz) => `
    <symbol id="tanne" viewBox="0 0 60 100">
      <rect x="26" y="82" width="8" height="18" fill="#5a3a22"/>
      <path d="M30 0 L52 34 H8 Z M30 18 L58 60 H2 Z M30 40 L60 86 H0 Z" fill="#1f7a5c"/>
      <path d="M30 0 L52 34 H30 Z M30 18 L58 60 H30 Z M30 40 L60 86 H30 Z" fill="#165c45"/>
      ${sz.schneeBaum ? '<path d="M30 0 L38 12 L33 10 L30 14 L27 10 L22 12 Z M30 18 L41 34 L35 31 L30 36 L25 31 L19 34 Z M30 40 L43 59 L36 56 L30 61 L24 56 L17 59 Z" fill="#fff"/>' : ""}
    </symbol>
    <symbol id="bluete" viewBox="0 0 80 100">
      <path d="M37 100 L39 60 L30 44 M39 62 L50 46" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round" fill="none"/>
      <circle cx="40" cy="34" r="26" fill="#ffb3cf"/><circle cx="22" cy="42" r="17" fill="#ff9cc2"/><circle cx="58" cy="42" r="17" fill="#ffc4da"/>
      <circle cx="40" cy="18" r="16" fill="#ffd1e3"/><circle cx="30" cy="30" r="5" fill="#fff" opacity=".7"/><circle cx="52" cy="24" r="4" fill="#fff" opacity=".7"/>
      <circle cx="26" cy="50" r="3" fill="#ff6fa5"/><circle cx="56" cy="36" r="3" fill="#ff6fa5"/>
    </symbol>
    <symbol id="palme" viewBox="0 0 100 120">
      <path d="M52 120 C 50 90, 46 70, 56 40" stroke="#8a5a32" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M52 120 C 50 90, 46 70, 56 40" stroke="#6d4424" stroke-width="9" stroke-dasharray="3 9" fill="none"/>
      <g fill="#1f9e6a">
        <path d="M56 40 C 36 22, 12 26, 2 44 C 20 34, 38 34, 56 42 Z"/>
        <path d="M56 40 C 76 22, 96 28, 100 46 C 84 36, 70 36, 56 42 Z"/>
        <path d="M56 40 C 52 18, 34 6, 18 10 C 34 16, 46 26, 54 42 Z"/>
        <path d="M56 40 C 64 16, 84 8, 96 16 C 80 18, 66 28, 58 42 Z"/>
      </g>
      <path d="M56 40 C 40 32, 24 34, 10 42 C 26 36, 42 37, 56 42 Z" fill="#16835a"/>
      <circle cx="52" cy="44" r="5" fill="#6d4424"/><circle cx="60" cy="45" r="5" fill="#5a3a1e"/>
    </symbol>
    <symbol id="herbst" viewBox="0 0 80 100">
      <path d="M38 100 L40 56 M40 66 L28 52 M40 62 L52 50" stroke="#4a2c19" stroke-width="6" stroke-linecap="round" fill="none"/>
      <circle cx="40" cy="36" r="27" fill="#e8590c"/><circle cx="22" cy="46" r="16" fill="#f2a81d"/><circle cx="58" cy="46" r="17" fill="#c0392b"/>
      <circle cx="44" cy="18" r="15" fill="#f2a81d"/><circle cx="30" cy="28" r="10" fill="#ffc25a" opacity=".7"/>
    </symbol>
    <symbol id="tot" viewBox="0 0 80 100">
      <path d="M40 100 C 40 80, 36 64, 40 46 C 42 36, 38 26, 30 16 M40 60 C 50 54, 56 44, 66 40 M40 50 C 30 46, 22 40, 14 30 M38 34 C 44 26, 50 22, 56 12 M62 41 C 66 34, 70 30, 76 28 M18 34 C 14 30, 10 30, 6 32" stroke="#120c1f" stroke-width="5" stroke-linecap="round" fill="none"/>
    </symbol>
    <symbol id="kuerbis" viewBox="0 0 40 34">
      <ellipse cx="20" cy="20" rx="18" ry="13" fill="#ff7518"/><ellipse cx="13" cy="20" rx="8" ry="12" fill="#ff8c3a"/><ellipse cx="27" cy="20" rx="8" ry="12" fill="#e8650f"/>
      <rect x="18" y="3" width="4" height="7" rx="1" fill="#4d7c0f"/>
      <path d="M11 16 l4 -4 l4 4 Z M21 16 l4 -4 l4 4 Z M11 24 Q20 31 29 24 L26 25 L24 23 L22 25 L18 25 L16 23 L14 25 Z" fill="#ffe14a"/>
    </symbol>
    <symbol id="blume" viewBox="0 0 20 28">
      <path d="M10 28 V12" stroke="#2f8f4e" stroke-width="2"/>
      <g fill="#fff"><circle cx="10" cy="4" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="4" cy="9" r="4"/><circle cx="7" cy="15" r="4"/><circle cx="13" cy="15" r="4"/></g>
      <circle cx="10" cy="10" r="3.4" fill="#ffd23d"/>
    </symbol>
    <symbol id="fledermaus" viewBox="0 0 40 18">
      <path d="M20 6 C 16 0, 8 0, 0 6 C 6 6, 8 10, 8 14 C 11 11, 14 11, 16 14 L20 10 L24 14 C 26 11, 29 11, 32 14 C 32 10, 34 6, 40 6 C 32 0, 24 0, 20 6 Z" fill="#120c1f"/>
    </symbol>`;

  function szene() {
    const t = thema(), sz = t.szene, r = zufall(42);
    let sterne = "";
    for (let i = 0; i < (sz.sterne || 0); i++) {
      const x = r() * 1300 - 50, y = r() * 270, g = 0.6 + r() * 1.7;
      const funkelt = i % 3 === 0 ? ` class="funkel" style="animation-delay:${(r() * 4).toFixed(2)}s"` : "";
      sterne += `<circle${funkelt} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${g.toFixed(2)}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
    }
    const [h1, h2, h3] = sz.huegel;
    const baum = (x, s, y) => {
      const b = sz.baum, w = b === "palme" ? 100 : b === "tanne" ? 60 : 80, h = b === "palme" ? 120 : 100;
      return `<use href="#${b}" x="${x - (w / 2) * s}" y="${y - h * s}" width="${w * s}" height="${h * s}"/>`;
    };
    const wolke = (x, y, s, klasse = "") => `<g class="wolke ${klasse}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="46" ry="20" fill="#fff"/><ellipse cx="-26" cy="6" rx="30" ry="16" fill="#fff"/><ellipse cx="30" cy="6" rx="32" ry="16" fill="#fff"/><ellipse cx="4" cy="-14" rx="26" ry="18" fill="#fff"/><ellipse cx="0" cy="14" rx="60" ry="6" fill="#000" opacity=".06"/></g>`;

    // Himmel
    let himmel = `<g data-t="3">${sterne}`;
    if (sz.wolken) himmel += wolke(180, 90, 1, "w1") + wolke(560, 60, 0.7, "w2") + wolke(860, 120, 0.9, "w3");
    himmel += "</g>";
    let effekt = '<g data-t="5">';
    if (sz.nordlicht) effekt += `<path class="nordlicht" d="M-60 120 C 200 40, 420 160, 700 80 S 1100 60, 1260 110 L1260 170 C 1000 120, 800 200, 600 150 S 100 170, -60 190 Z" fill="url(#nordlicht)"/>`;
    if (sz.voegel) effekt += `<g class="voegel" fill="none" stroke="${t.nacht ? "#fff" : "#2a2440"}" stroke-width="2.4" stroke-linecap="round"><path d="M640 120 q8 -8 16 0 q8 -8 16 0"/><path d="M690 96 q6 -6 12 0 q6 -6 12 0"/><path d="M610 92 q5 -5 10 0 q5 -5 10 0"/></g>`;
    if (sz.fledermaeuse) effekt += `<g class="fledermaeuse"><use href="#fledermaus" x="760" y="70" width="46" height="21"/><use href="#fledermaus" x="840" y="120" width="34" height="15"/><use href="#fledermaus" x="700" y="140" width="28" height="13"/></g>`;
    effekt += "</g>";
    const schnuppe = sz.schnuppe ? `<g data-t="2"><line class="sternschnuppe" x1="0" y1="0" x2="120" y2="0" stroke="url(#schnuppe)" stroke-width="2.5" stroke-linecap="round"/></g>` : "";

    // Mond oder Sonne
    let gestirn = '<g data-t="8">';
    if (sz.mond) {
      const gr = sz.mondGross ? 58 : 34;
      gestirn += `<circle cx="1060" cy="${sz.mondGross ? 110 : 86}" r="${gr * 2.8}" fill="url(#schein)"/>
        <circle cx="1060" cy="${sz.mondGross ? 110 : 86}" r="${gr}" fill="${sz.mond}"/>`;
      if (sz.sichel) gestirn += `<circle cx="1078" cy="76" r="30" style="fill:var(--himmel-oben)"/>`;
      else gestirn += `<circle cx="${1060 - gr * 0.35}" cy="${(sz.mondGross ? 110 : 86) - gr * 0.25}" r="${gr * 0.18}" fill="#000" opacity=".08"/><circle cx="${1060 + gr * 0.3}" cy="${(sz.mondGross ? 110 : 86) + gr * 0.3}" r="${gr * 0.12}" fill="#000" opacity=".08"/>`;
    }
    if (sz.sonne) {
      const cy = sz.tief ? 230 : 96, gr = sz.sonneGross ? 62 : 46;
      gestirn += `<g class="strahlen" style="transform-origin:1040px ${cy}px">${Array.from({ length: 12 }, (_, i) => `<rect x="1036" y="${cy - gr - 52}" width="8" height="30" rx="4" fill="${sz.sonne}" opacity=".7" transform="rotate(${i * 30} 1040 ${cy})"/>`).join("")}</g>
        <circle cx="1040" cy="${cy}" r="${gr * 2.4}" fill="url(#schein)"/>
        <circle cx="1040" cy="${cy}" r="${gr}" fill="${sz.sonne}" stroke="#16121f" stroke-width="4"/>`;
    }
    gestirn += "</g>";

    // Hintere Ebene
    let hinten = '<g data-t="12">';
    if (sz.meer) {
      hinten += `<rect x="-80" y="262" width="1440" height="200" fill="#1fb6c9"/>
        <rect x="-80" y="262" width="1440" height="10" fill="#7fe3ee"/>
        <g class="wellen" stroke="#ffffff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8">
          <path d="M80 296 q12 -8 24 0 q12 8 24 0"/><path d="M420 284 q12 -8 24 0 q12 8 24 0"/><path d="M760 304 q12 -8 24 0 q12 8 24 0"/><path d="M1080 288 q12 -8 24 0"/>
        </g>
        <g class="segelboot" transform="translate(640 230)"><path d="M0 34 H60 L50 46 H10 Z" fill="#ff5a36" stroke="#16121f" stroke-width="3"/><path d="M30 0 V34 M30 2 L54 30 H30 Z" fill="#fff" stroke="#16121f" stroke-width="3"/></g>
        <path d="M880 266 C 920 236, 1000 236, 1040 266 Z" fill="#ffd27a"/>${baum(960, 0.6, 252)}`;
    } else {
      hinten += `<path d="M-80 330 C 200 268 400 300 600 288 C 800 276 1000 246 1280 298 L1280 440 L-80 440 Z" fill="${h1}" opacity="${t.nacht ? 0.55 : 1}"/>`;
      hinten += [[640, .5, 300], [672, .4, 296], [905, .45, 288], [940, .55, 292]].map((b) => baum(...b)).join("");
    }
    hinten += "</g>";

    // Mittlere Ebene mit Bäumen und Haus
    let mitte = `<g data-t="20"><path d="M-80 362 C 250 318 500 352 700 340 C 900 328 1050 312 1280 342 L1280 440 L-80 440 Z" fill="${h2}"/>`;
    mitte += [[40, 1, 364], [92, .75, 356], [134, .9, 352], [1010, .8, 334], [1062, 1.1, 336], [1122, .85, 340], [1170, 1, 344]].map((b) => baum(...b)).join("");
    if (sz.haus) {
      mitte += `<g transform="translate(180 316)">
        <rect x="0" y="14" width="46" height="34" fill="${sz.hausWand}" stroke="#16121f" stroke-width="2.5"/>
        <path d="M-6 16 L23 -6 L52 16 Z" fill="${sz.haus}" stroke="#16121f" stroke-width="2.5" stroke-linejoin="round"/>
        <rect class="fenster" x="8" y="24" width="12" height="11" rx="2" fill="#ffcf6b" stroke="#16121f" stroke-width="2"/>
        <rect x="28" y="28" width="10" height="20" fill="#5a2f1a" stroke="#16121f" stroke-width="2"/>
        <rect x="34" y="-4" width="6" height="14" fill="#5a2f1a" stroke="#16121f" stroke-width="2"/>
      </g>`;
    }
    if (sz.kuerbisse) mitte += `<use class="kuerbis" href="#kuerbis" x="300" y="330" width="44" height="37"/><use class="kuerbis" href="#kuerbis" x="980" y="318" width="34" height="29"/>`;
    if (sz.blumen) for (let i = 0; i < 16; i++) mitte += `<use href="#blume" x="${(260 + i * 47 + (i % 3) * 9).toFixed(0)}" y="${(352 - (i % 4) * 4).toFixed(0)}" width="${14 + (i % 3) * 3}" height="${20 + (i % 3) * 4}"/>`;
    mitte += "</g>";
    const vorne = `<g data-t="30"><path d="M-80 396 C 300 370 600 402 900 386 C 1050 378 1150 392 1280 388 L1280 440 L-80 440 Z" fill="${h3}"/></g>`;

    return `<svg class="szene" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="schein"><stop offset="0" stop-color="${sz.mond || sz.sonne || "#fff"}" stop-opacity=".55"/><stop offset="1" stop-color="${sz.mond || sz.sonne || "#fff"}" stop-opacity="0"/></radialGradient>
        <linearGradient id="nordlicht" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#2ec4b6" stop-opacity="0"/><stop offset=".4" stop-color="#2ec4b6" stop-opacity=".35"/>
          <stop offset=".7" stop-color="#7b6cff" stop-opacity=".3"/><stop offset="1" stop-color="#7b6cff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="schnuppe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
        ${SYMBOLE(sz)}
        ${pixelFilter("pixel-szene", 5, -100, -60, 1400, 560)}
      </defs>
      <g filter="url(#pixel-szene)">${himmel}${effekt}${schnuppe}${gestirn}${hinten}${mitte}${vorne}</g>
    </svg>`;
  }

  /* Parallax: Ebenen und das Spielbild folgen der Maus */
  function parallax(hero) {
    if (ruhig || !maus || !hero) return;
    const ebenen = [...hero.querySelectorAll("[data-t]")];
    const bild = hero.querySelector(".hero-bild");
    let zx = 0, zy = 0, x = 0, y = 0, raf = 0;
    const los = () => { if (!raf) raf = requestAnimationFrame(tick); };
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      zx = ((e.clientX - r.left) / r.width) * 2 - 1;
      zy = ((e.clientY - r.top) / r.height) * 2 - 1;
      los();
    });
    hero.addEventListener("pointerleave", () => { zx = 0; zy = 0; los(); });
    function tick() {
      x += (zx - x) * 0.08; y += (zy - y) * 0.08;
      for (const el of ebenen) {
        const t = +el.dataset.t;
        el.style.transform = `translate(${(-x * t).toFixed(2)}px, ${(-y * t * 0.4).toFixed(2)}px)`;
      }
      if (bild) {
        bild.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
        bild.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
        bild.style.setProperty("--mx", `${((x + 1) * 50).toFixed(1)}%`);
        bild.style.setProperty("--my", `${((y + 1) * 50).toFixed(1)}%`);
      }
      raf = Math.abs(zx - x) + Math.abs(zy - y) > 0.002 ? requestAnimationFrame(tick) : 0;
    }
  }

  /* Glanzlicht auf den Kacheln folgt der Maus */
  function kachelGlanz() {
    if (ruhig || !maus) return;
    document.addEventListener("pointermove", (e) => {
      const k = e.target.closest ? e.target.closest(".karte, .kat-kachel") : null;
      if (!k) return;
      const r = k.getBoundingClientRect();
      k.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      k.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });
  }

  /* ---------- Platzhalter-Bild: Geschenk an Weihnachten, sonst Wunderkiste ---------- */
  function platzhalterBild() {
    if (id === "weihnachten") return `<svg class="geschenk" viewBox="0 0 80 80" aria-hidden="true">
      <rect x="10" y="32" width="60" height="42" rx="6" fill="#e63946" stroke="#16121f" stroke-width="3"/>
      <rect x="35" y="38" width="10" height="36" fill="#f4c152"/>
      <g class="deckel">
        <rect x="6" y="22" width="68" height="16" rx="5" fill="#ff5a66" stroke="#16121f" stroke-width="3"/>
        <rect x="35" y="23.5" width="10" height="13" fill="#f4c152"/>
        <path d="M40 22 C 28 6, 14 14, 26 22 Z M40 22 C 52 6, 66 14, 54 22 Z" fill="#f4c152" stroke="#16121f" stroke-width="3" stroke-linejoin="round"/>
      </g>
    </svg>`;
    return `<svg class="geschenk" viewBox="0 0 80 80" aria-hidden="true">
      <rect x="12" y="30" width="56" height="44" rx="8" style="fill:var(--rot)" stroke="#16121f" stroke-width="3"/>
      <text x="40" y="64" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="22" fill="#fff">?</text>
      <g class="deckel"><rect x="8" y="20" width="64" height="16" rx="6" style="fill:var(--gold)" stroke="#16121f" stroke-width="3"/></g>
    </svg>`;
  }

  /* ---------- Begrüssung je nach Jahreszeit ---------- */
  function feiertagsText() {
    const h = new Date(), m = h.getMonth() + 1, t = h.getDate();
    if (id === "weihnachten") {
      if (m !== 12) return "Frohe Weihnachten!";
      if (t < 23) return `Noch ${24 - t} Tage bis Heiligabend`;
      if (t === 23) return "Morgen ist Heiligabend";
      if (t === 24) return "Heute ist Heiligabend";
      return "Frohe Weihnachten!";
    }
    if (id === "winter") {
      if (m === 12) return "Guten Rutsch ins neue Jahr!";
      if (m === 1 && t <= 6) return "Frohes neues Jahr!";
      return "Winterzeit ist Spielzeit";
    }
    if (id === "fruehling") return "Der Frühling ist da";
    if (id === "sommer") return "Sommerferien-Modus: an";
    if (id === "herbst") return "Gemütlicher Spieleherbst";
    if (id === "halloween") {
      if (m === 10 && t === 31) return "Heute ist Halloween!";
      if (m === 10 && t < 31) return `Noch ${31 - t} Tage bis Halloween`;
      return "Happy Halloween!";
    }
    return "Spiel der Woche";
  }

  /* ---------- Logo-Schmuck ---------- */
  const SCHMUCK = {
    weihnachten: `<path d="M8 9 C 14 -4, 30 -6, 38 4 L 36 10 C 30 4, 18 4, 12 12 Z" fill="#e63946" stroke="#16121f" stroke-width="2"/>
      <rect x="6" y="8" width="24" height="6" rx="3" fill="#fff" stroke="#16121f" stroke-width="1.5" transform="rotate(-14 18 11)"/>
      <circle class="bommel" cx="39" cy="5" r="4" fill="#fff" stroke="#16121f" stroke-width="1.5"/>`,
    winter: `<path d="M9 12 C 9 0, 35 0, 35 12 Z" fill="#2f6fed" stroke="#16121f" stroke-width="2"/>
      <path d="M13 5 H31 M11 9 H33" stroke="#fff" stroke-width="2"/>
      <rect x="7" y="10" width="30" height="6" rx="3" fill="#8fd3ff" stroke="#16121f" stroke-width="2"/>
      <circle class="bommel" cx="22" cy="-1" r="4.5" fill="#fff" stroke="#16121f" stroke-width="1.5"/>`,
    fruehling: `<g class="bommel" transform="translate(36 6)"><g fill="#fff" stroke="#16121f" stroke-width="1.5"><circle cx="0" cy="-6" r="4.5"/><circle cx="6" cy="-1" r="4.5"/><circle cx="4" cy="6" r="4.5"/><circle cx="-4" cy="6" r="4.5"/><circle cx="-6" cy="-1" r="4.5"/></g><circle r="4" fill="#ffd23d" stroke="#16121f" stroke-width="1.5"/></g>
      <path d="M26 12 C 22 4, 14 4, 12 8 C 18 8, 22 10, 26 12 Z" fill="#2fb45a" stroke="#16121f" stroke-width="1.5"/>`,
    sommer: `<g transform="translate(0 2)"><path d="M6 20 H38" stroke="#16121f" stroke-width="2.5"/><rect x="7" y="17" width="13" height="9" rx="4" fill="#16121f"/><rect x="24" y="17" width="13" height="9" rx="4" fill="#16121f"/><path d="M10 19 l4 0" stroke="#5ad1ff" stroke-width="2" stroke-linecap="round"/><path d="M27 19 l4 0" stroke="#5ad1ff" stroke-width="2" stroke-linecap="round"/></g>`,
    herbst: `<g class="bommel" transform="translate(35 4) rotate(20)"><path d="M0 -9 L3 -3 L9 -5 L6 1 L10 4 L3 5 L2 10 L0 6 L-2 10 L-3 5 L-10 4 L-6 1 L-9 -5 L-3 -3 Z" fill="#e8590c" stroke="#16121f" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 6 V14" stroke="#16121f" stroke-width="1.5"/></g>`,
    halloween: `<path d="M4 12 H40" stroke="#16121f" stroke-width="5" stroke-linecap="round"/><path d="M4 12 H40" stroke="#3b2a5c" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M12 11 L22 -12 C 26 -6, 28 0, 32 11 Z" fill="#3b2a5c" stroke="#16121f" stroke-width="2" stroke-linejoin="round"/>
      <rect x="14" y="6" width="16" height="4" fill="#ff7518"/>`,
    standard: ""
  };

  /* ---------- Girlande unter dem Kopf ---------- */
  let girlandeZeichnen = () => {};
  function girlande() {
    const svg = document.getElementById("girlande");
    if (!svg) return;
    girlandeZeichnen = () => {
      const g = thema().girlande;
      if (!g) { svg.innerHTML = ""; return; }
      const W = svg.clientWidth || innerWidth, seg = W < 600 ? 90 : 130;
      let draht = "", teile = "", n = 0;
      for (let x0 = -20; x0 < W; x0 += seg) {
        const x1 = x0 + seg, cx = x0 + seg / 2;
        draht += `M${x0} 3 Q${cx} 22 ${x1} 3 `;
        const punkte = g.art === "lichter" ? [0.25, 0.5, 0.75] : [0.12, 0.31, 0.5, 0.69, 0.88];
        for (const t of punkte) {
          const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
          const y = (1 - t) ** 2 * 3 + 2 * (1 - t) * t * 22 + t ** 2 * 3;
          const f = g.farben[n % g.farben.length];
          if (g.art === "lichter") {
            teile += `<g class="birne" style="animation-delay:${((n * 0.37) % 2.4).toFixed(2)}s;color:${f}">
              <rect x="${(x - 2.5).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="5" height="4" rx="1" fill="#16121f"/>
              <ellipse cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" rx="4.2" ry="6" fill="${f}" stroke="#16121f" stroke-width="1.2"/>
              <ellipse cx="${(x - 1.3).toFixed(1)}" cy="${(y + 6).toFixed(1)}" rx="1.2" ry="2" fill="#fff" opacity=".7"/></g>`;
          } else {
            teile += `<path class="wimpel" style="animation-delay:${((n * 0.23) % 2).toFixed(2)}s;transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px" d="M${(x - 8).toFixed(1)} ${(y - 1).toFixed(1)} L${(x + 8).toFixed(1)} ${(y - 1).toFixed(1)} L${x.toFixed(1)} ${(y + 17).toFixed(1)} Z" fill="${f}" stroke="#16121f" stroke-width="1.6" stroke-linejoin="round"/>`;
          }
          n++;
        }
      }
      svg.setAttribute("viewBox", `0 0 ${W} 30`);
      svg.innerHTML = `<defs>${pixelFilter("pixel-girlande", 3, -10, -10, W + 20, 60)}</defs><g filter="url(#pixel-girlande)"><path d="${draht}" fill="none" stroke="#16121f" stroke-width="2.5"/>${teile}</g>`;
    };
    new ResizeObserver(() => girlandeZeichnen()).observe(svg);
  }

  /* ---------- Fallende Teilchen (Schnee, Blüten, Laub, Seifenblasen) ---------- */
  function teilchen() {
    const c = document.getElementById("schnee");
    if (ruhig || !c) return;
    const x = c.getContext("2d");
    let W, H, liste = [], mx = -999, my = -999, art = null;
    function neu(irgendwo) {
      const t = thema();
      const auf = art === "blasen";
      return {
        x: Math.random() * W, y: irgendwo ? Math.random() * H : (auf ? H + 20 : -14),
        r: art === "schnee" ? 1 + Math.random() * 2.6 : art === "blasen" ? 4 + Math.random() * 9 : 5 + Math.random() * 5,
        v: (art === "schnee" ? 18 + Math.random() * 40 : art === "blasen" ? -(16 + Math.random() * 26) : 22 + Math.random() * 30),
        phase: Math.random() * 6.3, dx: 0, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 3,
        f: art === "blaetter" ? t.blattFarben[Math.floor(Math.random() * t.blattFarben.length)] : art === "blueten" ? ["#ffb3cf", "#ff8fbf", "#ffd1e3", "#ffffff"][Math.floor(Math.random() * 4)] : null
      };
    }
    function fuellen() {
      art = thema().teilchen;
      const n = art === "schnee" ? Math.min(90, W / 16) : art === "blasen" ? Math.min(22, W / 60) : Math.min(36, W / 38);
      liste = art ? Array.from({ length: Math.round(n) }, () => neu(true)) : [];
    }
    const groesse = () => {
      const d = window.devicePixelRatio || 1;
      W = innerWidth; H = innerHeight;
      c.width = W * d; c.height = H * d;
      x.setTransform(d, 0, 0, d, 0, 0);
      fuellen();
    };
    addEventListener("resize", groesse);
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; });
    addEventListener("saison-geaendert", fuellen);
    groesse();
    let vorher = performance.now();
    function loop(jetzt) {
      const dt = Math.min(0.05, (jetzt - vorher) / 1000); vorher = jetzt;
      x.clearRect(0, 0, W, H);
      if (art && document.body.classList.contains("startseite")) {
        const hell = false; // Seite ist immer dunkel
        for (const f of liste) {
          const ax = f.x - mx, ay = f.y - my, abst = Math.hypot(ax, ay);
          if (abst < 90) f.dx += (ax / (abst + 1)) * 260 * dt;
          f.dx *= 0.94;
          f.y += f.v * dt; f.phase += dt; f.rot += f.vr * dt;
          f.x += (Math.sin(f.phase) * (art === "blaetter" ? 30 : 12) + f.dx) * dt;
          if (f.y > H + 16 || f.y < -30) Object.assign(f, neu(false));
          // Alles als Pixel zeichnen: Position aufs 3-Pixel-Raster runden
          const P = 3, px = Math.round(f.x / P) * P, py = Math.round(f.y / P) * P;
          const block = (dx, dy, farbe) => { x.fillStyle = farbe; x.fillRect(px + dx * P, py + dy * P, P, P); };
          if (art === "schnee") {
            x.globalAlpha = 0.45 + f.r / 6;
            const farbe = hell ? "#9fb3e3" : "#ffffff";
            block(0, 0, farbe);
            if (f.r > 2) { block(-1, 0, farbe); block(1, 0, farbe); block(0, -1, farbe); block(0, 1, farbe); }
          } else if (art === "blasen") {
            x.globalAlpha = 0.7;
            const farbe = hell ? "#00a6b4" : "#9ff3ff", n = f.r > 8 ? 2 : 1;
            for (let i = -n; i <= n; i++) { block(i, -n - 1, farbe); block(i, n + 1, farbe); block(-n - 1, i, farbe); block(n + 1, i, farbe); }
            block(-n, -n, "#ffffff");
          } else {
            // Blatt oder Blütenblatt: kleines Pixel-Kreuz, das beim Fallen kippt
            x.globalAlpha = 0.95;
            const kipp = Math.sin(f.phase * 1.6) > 0;
            block(0, 0, f.f); block(kipp ? 1 : -1, -1, f.f); block(kipp ? -1 : 1, 1, f.f);
            if (f.r > 7) { block(kipp ? 1 : -1, 0, f.f); block(0, kipp ? -1 : 1, f.f); }
            if (art === "blaetter") block(kipp ? -2 : 2, 2, "rgba(60,30,10,.6)");
          }
          x.globalAlpha = 1;
        }
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ---------- Konfetti ---------- */
  let konfettiTeile = [], konfettiLaeuft = false;
  function konfetti(px, py, anzahl = 120) {
    const c = document.getElementById("konfetti");
    if (ruhig || !c) return;
    const x = c.getContext("2d");
    const d = window.devicePixelRatio || 1;
    c.width = innerWidth * d; c.height = innerHeight * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    const farben = thema().konfetti;
    for (let i = 0; i < anzahl; i++) {
      const w = Math.random() * Math.PI * 2, v = 250 + Math.random() * 520;
      konfettiTeile.push({ x: px, y: py, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 380, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, f: farben[i % farben.length], w: 6 + Math.random() * 6, h: 4 + Math.random() * 4, leben: 1.6 + Math.random() * 0.8 });
    }
    if (konfettiLaeuft) return;
    konfettiLaeuft = true;
    let vorher = performance.now();
    (function loop(jetzt) {
      const dt = Math.min(0.05, (jetzt - vorher) / 1000); vorher = jetzt;
      x.clearRect(0, 0, innerWidth, innerHeight);
      konfettiTeile = konfettiTeile.filter((t) => (t.leben -= dt) > 0);
      for (const t of konfettiTeile) {
        t.vy += 900 * dt; t.vx *= 0.985; t.x += t.vx * dt; t.y += t.vy * dt; t.rot += t.vr * dt;
        x.save(); x.translate(t.x, t.y); x.rotate(t.rot); x.globalAlpha = Math.min(1, t.leben);
        x.fillStyle = t.f; x.fillRect(-t.w / 2, -t.h / 2, t.w, t.h * Math.abs(Math.cos(t.rot * 2)) + 1);
        x.restore();
      }
      if (konfettiTeile.length) requestAnimationFrame(loop);
      else { konfettiLaeuft = false; x.clearRect(0, 0, innerWidth, innerHeight); }
    })(vorher);
  }

  /* ---------- Pixel-Figuren (Weihnachtsbaum, Geschenke, Schneemann) ----------
     Jede Figur ist ein Raster aus Zeichen; jedes Zeichen ist eine Farbe.
     "." = leer. Kleinbuchstaben a/b/c sind blinkende Lichter. */
  const FARBEN = {
    G: "#1f9e5a", g: "#16713f", D: "#0f4f2c", S: "#ffd23d", s: "#fff3a0", T: "#6d4424", W: "#ffffff", w: "#cfdcff",
    R: "#e63946", r: "#a51d2a", Y: "#f4c152", B: "#3b82f6", P: "#b77bff", K: "#16121f", O: "#ff8c3a", N: "#2fb45a",
    a: "#ff4f6d", b: "#ffd23d", c: "#4cc9f0"
  };
  function pixelSvg(zeilen, groesse, klasse = "") {
    const h = zeilen.length, w = Math.max(...zeilen.map((z) => z.length));
    let rects = "";
    zeilen.forEach((z, y) => {
      let x = 0;
      while (x < z.length) {
        const ch = z[x];
        if (ch === "." || ch === " ") { x++; continue; }
        if ("abc".includes(ch)) {
          rects += `<rect class="licht l${ch}" x="${x}" y="${y}" width="1" height="1" fill="${FARBEN[ch]}"/>`;
          x++; continue;
        }
        let n = 1;
        while (z[x + n] === ch) n++;  // gleiche Farben zu einem Streifen zusammenfassen
        rects += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${FARBEN[ch] || ch}"/>`;
        x += n;
      }
    });
    return `<svg class="pixel-figur ${klasse}" viewBox="0 0 ${w} ${h}" width="${w * groesse}" height="${h * groesse}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  }
  function baumRaster() {
    const W = 25, mitte = 12, zeilen = [];
    const leer = () => Array(W).fill(".");
    // Stern
    for (const z of ["....s....", "...SSS...", "sSSSSSSSs", "..SSSSS..", ".SS...SS."]) { const r = leer(); [...z].forEach((c, i) => (r[mitte - 4 + i] = c)); zeilen.push(r); }
    // Drei Stufen aus Ästen
    const stufen = [[1, 11, 6], [5, 17, 7], [7, 23, 8], [9, 25, 8]];
    let licht = 0;
    for (const [von, bis, hoehe] of stufen) {
      for (let i = 0; i < hoehe; i++) {
        const breite = Math.round(von + ((bis - von) * i) / (hoehe - 1)) | 1;
        const r = leer(), l = mitte - (breite >> 1);
        for (let x = l; x < l + breite; x++) {
          let c = x > mitte ? "g" : "G";
          if (i === 0 || x === l || x === l + breite - 1) c = x > mitte ? "D" : "g";
          if (i === hoehe - 1 && (x - l) % 3 === 1) c = "W"; // Schnee auf den Ästen
          // Lichterkette als schräge Linie
          if (i > 0 && i < hoehe - 1 && x > l && x < l + breite - 1 && (x + i * 2) % 6 === 0) c = "abc"[licht++ % 3];
          // Kugeln
          if (i > 1 && i < hoehe - 1 && x > l + 1 && x < l + breite - 2 && (x * 7 + i * 5 + von) % 23 === 0) c = ["R", "B", "Y", "P"][(x + i) % 4];
          r[x] = c;
        }
        zeilen.push(r);
      }
    }
    for (let i = 0; i < 3; i++) { const r = leer(); for (let x = mitte - 2; x <= mitte + 2; x++) r[x] = x > mitte ? "r" : "T"; zeilen.push(r); }
    return zeilen.map((r) => r.join(""));
  }
  const GESCHENK = (f, s, b) => [
    `...${b}.${b}...`, `....${b}....`,
    `${f}${f}${f}${f}${b}${f}${f}${f}${f}`, `${f}${f}${f}${f}${b}${f}${f}${f}${s}`,
    `${b}${b}${b}${b}${b}${b}${b}${b}${b}`,
    `${f}${f}${f}${f}${b}${f}${f}${f}${s}`, `${f}${f}${f}${f}${b}${f}${f}${f}${s}`, `${s}${s}${s}${s}${b}${s}${s}${s}${s}`
  ];
  const SCHNEEMANN = [
    "....KKK....", "....KKK....", "...KKKKK...", "..RRRRRRR..", "...WWWWW...", "..WWKWKWW..", "..WWWOOOW..", "...WWWWW...",
    "..RRRRRRR..", "...WRRWW...", ".WWWWKWWWW.", "WWWWWWWWWWW", "WWWWWKWWWWw", "WWWWWWWWWWw", ".WWWWKWWWw.", "..wwwwwww.."
  ];
  const ZUCKERSTANGE = ["..RWR.", ".W...W", ".R...R", "....W.", "....R.", "....W.", "....R.", "....W.", "....R.", "....W."];
  const weihnachtlich = () => id === "weihnachten";
  function figuren() {
    return {
      baum: (g) => pixelSvg(baumRaster(), g, "baum"),
      geschenk: (g, i = 0) => pixelSvg(GESCHENK(...[["R", "r", "Y"], ["B", "P", "W"], ["N", "G", "R"], ["Y", "O", "R"]][i % 4]), g, "geschenk-px"),
      schneemann: (g) => pixelSvg(SCHNEEMANN, g, "schneemann"),
      stange: (g) => pixelSvg(ZUCKERSTANGE, g, "stange")
    };
  }
  /* Box mit Weihnachtsbaum für die Startseite */
  function weihnachtsBox() {
    if (!weihnachtlich()) return "";
    const f = figuren();
    return `<div class="weihnachts-box">
      <div class="weihnachts-szene">
        ${f.geschenk(5, 1)}${f.baum(8)}${f.geschenk(6, 0)}${f.geschenk(4, 2)}
      </div>
      <p>${feiertagsText()}</p>
    </div>`;
  }
  /* Kleine Figur für die Seitenleiste */
  function saisonFigur() {
    const f = figuren();
    if (id === "weihnachten") return f.baum(3);
    if (id === "winter") return f.schneemann(4);
    return "";
  }
  function fussDeko() {
    const el = document.getElementById("fussDeko");
    if (!el) return;
    const f = figuren();
    if (id === "weihnachten") el.innerHTML = `${f.baum(6)}${f.geschenk(5, 0)}${f.geschenk(4, 3)}${f.schneemann(6)}${f.stange(5)}${f.geschenk(5, 1)}${f.baum(4)}`;
    else if (id === "winter") el.innerHTML = `${f.schneemann(6)}${f.baum(4)}${f.schneemann(4)}`;
    else el.innerHTML = "";
  }


  const BAND = {
    weihnachten: ["Frohe Festtage", "Schlittenflug ist da", "Gratis spielen", "Ohne Download", "Ho ho ho"],
    winter: ["Winterzeit ist Spielzeit", "Gratis spielen", "Ohne Download", "Warm bleiben, weiterspielen"],
    fruehling: ["Frühlingsgefühle", "Gratis spielen", "Ohne Download", "Frisch aufgeblüht"],
    sommer: ["Sommerferien", "Gratis spielen", "Ohne Download", "Sonne an, Spiel an"],
    herbst: ["Spieleherbst", "Gratis spielen", "Ohne Download", "Tee und Highscores"],
    halloween: ["Happy Halloween", "Gratis spielen", "Ohne Download", "Süsses oder Saures"],
    standard: ["Gratis spielen", "Ohne Download", "PC, Tablet, Handy", "Neue Spiele kommen"]
  };
  function laufband() {
    const el = document.getElementById("laufband");
    if (!el) return;
    const name = (window.EINSTELLUNGEN || {}).name || "Playnook";
    const teile = [name, ...BAND[id]];
    const runde = teile.map((t) => `<span>${t.replace(/[<>&]/g, "")}</span><i>${thema().zeichen}</i>`).join("");
    el.innerHTML = runde.repeat(3) + runde.repeat(3); // zweimal dasselbe -> nahtlose Schleife
  }

  /* ---------- Jahreszeit anwenden ---------- */
  function anwenden() {
    laufband();
    fussDeko();
    const b = document.body;
    b.dataset.saison = id;
    b.classList.toggle("saison-weihnachten", id === "weihnachten");
    b.classList.toggle("saison-nacht", !!thema().nacht);
    const hut = document.querySelector(".logo .hut");
    if (hut) hut.innerHTML = SCHMUCK[id] || "";
    const logo = document.querySelector(".logo svg");
    if (logo && !logo.querySelector("#pixel-logo")) {
      logo.insertAdjacentHTML("afterbegin", `<defs>${pixelFilter("pixel-logo", 2, -10, -20, 70, 70)}</defs>`);
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("filter", "url(#pixel-logo)");
      for (const k of [...logo.querySelectorAll(":scope > g")]) g.appendChild(k);
      logo.appendChild(g);
    }
    girlandeZeichnen();
    for (const k of document.querySelectorAll("[data-saison-wahl]")) {
      const an = k.dataset.saisonWahl === gewaehlt();
      k.classList.toggle("an", an); k.setAttribute("aria-pressed", an);
    }
  }
  function saisonSetzen(neu) {
    try { if (neu === "auto") localStorage.removeItem(SPEICHER); else localStorage.setItem(SPEICHER, neu); } catch (e) {}
    id = aktuelleId();
    anwenden();
    dispatchEvent(new Event("saison-geaendert"));
  }
  function saisonWahl() {
    const box = document.getElementById("saisonWahl");
    if (!box) return;
    const autoName = `Automatisch (${THEMEN[nachDatum()].name})`;
    box.innerHTML = REIHENFOLGE.map((k) => `<button type="button" class="saison-knopf" data-saison-wahl="${k}">${k === "auto" ? "◐" : THEMEN[k].zeichen} ${k === "auto" ? autoName : THEMEN[k].name}</button>`).join("");
    box.addEventListener("click", (e) => { const k = e.target.closest("[data-saison-wahl]"); if (k) saisonSetzen(k.dataset.saisonWahl); });
  }

  function starten() {
    girlande();
    saisonWahl();
    anwenden();
    teilchen();
    kachelGlanz();
  }

  return {
    ruhig, szene, parallax, weihnachtsBox, saisonFigur, figuren, feiertagsText, konfetti, starten, platzhalterBild, saisonSetzen,
    get saison() { return id; }, get thema() { return thema(); }
  };
})();
