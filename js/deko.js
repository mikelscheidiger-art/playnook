/*
  Deko und Jahreszeiten
  ---------------------
  Das Design passt sich automatisch der Jahreszeit an:
    weihnachten  1.–26. Dezember
    winter       27. Dezember – Februar
    fruehling    März – Mai
    sommer       Juni – August
    herbst       September – 14. Oktober und November
    halloween    15.–31. Oktober
  Fest einstellen: in data/einstellungen.js z.B. saison: "sommer".
  Besucher können die Jahreszeit unten im Footer wählen (wird im Browser gespeichert).

  Was eine Jahreszeit ändert: Farben (css/stil.css, Abschnitt "Jahreszeiten"),
  den Himmel im Hero, die fallenden Teilchen und den Begrüssungstext.

  Auf gute Leistung geachtet:
  - Der Himmel (Sterne und Schnee) ist ein einziges Canvas im Hero.
  - Es wird nur gezeichnet, solange der Hero sichtbar und der Tab offen ist.
  - Wer "weniger Bewegung" eingestellt hat, bekommt ein ruhiges Standbild.
*/
window.Deko = (function () {
  "use strict";
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SPEICHER = "playnook-saison";

  const THEMEN = {
    weihnachten: { name: "Weihnachten", teilchen: "schnee", konfetti: ["#ff4d5e", "#ffc861", "#ffffff", "#2fd4a3"] },
    winter:      { name: "Winter",      teilchen: "schnee", konfetti: ["#5aa9ff", "#bfe3ff", "#ffffff", "#a78bfa"] },
    fruehling:   { name: "Frühling",    teilchen: "blueten", konfetti: ["#ff6fa5", "#ffd56b", "#7ee0a1", "#ffffff"] },
    sommer:      { name: "Sommer",      teilchen: "gluehen", konfetti: ["#ff7a45", "#ffd166", "#4fd1c5", "#ffffff"] },
    herbst:      { name: "Herbst",      teilchen: "blaetter", farben: ["#ff8a3d", "#ffc15a", "#d9482b", "#b7791f"], konfetti: ["#ff8a3d", "#ffc15a", "#d9482b", "#ffffff"] },
    halloween:   { name: "Halloween",   teilchen: "blaetter", farben: ["#ff7a1a", "#8b5cf6", "#b6f04a"], konfetti: ["#ff7a1a", "#8b5cf6", "#b6f04a", "#ffffff"] },
    standard:    { name: "Klassisch",   teilchen: null, konfetti: ["#7c8cff", "#ffc861", "#ff4d5e", "#ffffff"] }
  };
  const REIHENFOLGE = ["weihnachten", "winter", "fruehling", "sommer", "herbst", "halloween", "standard"];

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

  /* ---------- Begrüssung ---------- */
  function feiertagsText() {
    const h = new Date(), m = h.getMonth() + 1, t = h.getDate();
    if (id === "weihnachten") {
      if (m !== 12 || t > 24) return "Frohe Weihnachten";
      if (t === 24) return "Heute ist Heiligabend";
      if (t === 23) return "Morgen ist Heiligabend";
      return `Noch ${24 - t} Tage bis Heiligabend`;
    }
    if (id === "winter") return m === 12 ? "Guten Rutsch ins neue Jahr" : (m === 1 && t <= 6 ? "Frohes neues Jahr" : "Winterzeit ist Spielzeit");
    if (id === "fruehling") return "Der Frühling ist da";
    if (id === "sommer") return "Sommerabend-Modus";
    if (id === "herbst") return "Gemütlicher Spieleherbst";
    if (id === "halloween") return m === 10 && t < 31 ? `Noch ${31 - t} Tage bis Halloween` : "Happy Halloween";
    return "Spiel der Woche";
  }

  /* ---------- Landschaft im Hero (leichtes SVG, Farben kommen aus dem CSS) ---------- */
  function huegelY(x, punkte) {
    for (let i = 1; i < punkte.length; i++) {
      const [x0, y0] = punkte[i - 1], [x1, y1] = punkte[i];
      if (x <= x1) { const t = (x - x0) / (x1 - x0), s = (1 - Math.cos(t * Math.PI)) / 2; return y0 + (y1 - y0) * s; }
    }
    return punkte[punkte.length - 1][1];
  }
  function baeume(liste, punkte) {
    let d = "", kappe = "";
    const r = (n) => Math.round(n * 10) / 10;
    for (const [x, h] of liste) {
      const y = r(huegelY(x, punkte) + 4), w = h * 0.62;
      d += `M${x} ${r(y - h)}L${r(x + w * 0.42)} ${r(y - h * 0.5)}H${r(x + w * 0.24)}L${r(x + w * 0.56)} ${r(y - h * 0.08)}H${r(x + w * 0.1)}V${y}H${r(x - w * 0.1)}V${r(y - h * 0.08)}H${r(x - w * 0.56)}L${r(x - w * 0.24)} ${r(y - h * 0.5)}H${r(x - w * 0.42)}Z`;
      kappe += `M${x} ${r(y - h)}L${r(x + w * 0.2)} ${r(y - h * 0.76)}L${r(x + w * 0.06)} ${r(y - h * 0.8)}L${x} ${r(y - h * 0.72)}L${r(x - w * 0.06)} ${r(y - h * 0.8)}L${r(x - w * 0.2)} ${r(y - h * 0.76)}Z`;
    }
    return { d, kappe };
  }
  function szene() {
    const mitte = [[0, 262], [420, 236], [900, 252], [1320, 226], [1600, 240]];
    const vorne = [[0, 318], [520, 300], [1050, 314], [1600, 296]];
    const b1 = baeume([[70, 58], [118, 76], [160, 52], [1240, 64], [1290, 84], [1338, 60], [1500, 70], [1548, 54]], mitte);
    const b2 = baeume([[30, 96], [96, 122], [1452, 110], [1530, 136], [1590, 92]], vorne);
    const hy = Math.round(huegelY(660, mitte));
    // Die Szene ist 1600 breit; links und rechts kommt je eine gespiegelte Kopie dazu,
    // damit auch sehr breite Bildschirme ohne Verzerrung gefüllt sind (Kanten passen nahtlos).
    const schicht = (inhalt) => `<g>${inhalt}</g><g transform="matrix(-1 0 0 1 0 0)">${inhalt}</g><g transform="matrix(-1 0 0 1 3200 0)">${inhalt}</g>`;
    return `<svg class="landschaft" viewBox="-800 0 3200 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><radialGradient id="schein"><stop offset="0" style="stop-color:var(--fenster);stop-opacity:.45"/><stop offset="1" style="stop-color:var(--fenster);stop-opacity:0"/></radialGradient></defs>
      ${schicht(`
        <path class="h3" d="M0 214C200 160 380 196 560 172C760 144 940 182 1120 158C1300 134 1460 166 1600 148V360H0Z"/>
        <path class="h2" d="M0 262C220 236 300 236 420 236S760 252 900 252S1180 226 1320 226S1520 240 1600 240V360H0Z"/>
        <path class="baum" d="${b1.d}"/><path class="kappe" d="${b1.kappe}"/>`)}
      <g transform="translate(630 ${hy - 36})">
        <circle class="fenster-schein" cx="30" cy="26" r="56" fill="url(#schein)"/>
        <path class="huette-wand" d="M4 16H60V40H4ZM46 -2H54V12H46Z"/>
        <path class="huette-dach" d="M-4 18L32 -4L68 18Z"/>
        <path class="kappe" d="M-4 18L32 -4L68 18L62 18L32 2L2 18Z"/>
        <rect class="fenster" x="12" y="22" width="12" height="10" rx="1"/>
        <rect class="fenster f2" x="36" y="22" width="12" height="10" rx="1"/>
      </g>
      ${schicht(`
        <path class="h1" d="M0 318C260 300 380 300 520 300S900 314 1050 314S1420 296 1600 296V360H0Z"/>
        <path class="baum" d="${b2.d}"/><path class="kappe" d="${b2.kappe}"/>`)}
    </svg>`;
  }

  /* ---------- Himmel: Sterne und Teilchen auf einem Canvas ---------- */
  let himmelStopp = null;
  function himmel(hero) {
    if (himmelStopp) himmelStopp();
    const c = hero && hero.querySelector(".himmel");
    if (!c) return;
    const x = c.getContext("2d");
    const art = thema().teilchen;
    let W = 0, H = 0, sterne = [], teile = [], sichtbar = true, raf = 0, vorher = 0;

    function neuesTeil(irgendwo) {
      const t = { x: Math.random() * W, y: irgendwo ? Math.random() * H : -10, p: Math.random() * 6.3 };
      if (art === "schnee") Object.assign(t, { r: 0.8 + Math.random() * 2.2, v: 14 + Math.random() * 30 });
      else if (art === "gluehen") Object.assign(t, { y: irgendwo ? Math.random() * H : H + 10, r: 1.2 + Math.random() * 1.6, v: -(6 + Math.random() * 12) });
      else Object.assign(t, {
        r: 3 + Math.random() * 3, v: 18 + Math.random() * 22, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 2,
        f: art === "blueten" ? ["#ffc2da", "#ff9cc4", "#ffe3ee"][Math.floor(Math.random() * 3)] : thema().farben[Math.floor(Math.random() * thema().farben.length)]
      });
      return t;
    }
    function groesse() {
      const d = Math.min(1.5, window.devicePixelRatio || 1);
      W = c.clientWidth; H = c.clientHeight;
      c.width = Math.round(W * d); c.height = Math.round(H * d);
      x.setTransform(d, 0, 0, d, 0, 0);
      sterne = Array.from({ length: Math.round(Math.min(120, W / 12)) }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.6, r: Math.random() * 1.1 + 0.4, p: Math.random() * 6.3, s: 0.6 + Math.random() * 1.6 }));
      const n = art === "schnee" ? Math.min(90, W / 16) : art === "gluehen" ? Math.min(28, W / 50) : art ? Math.min(26, W / 55) : 0;
      teile = Array.from({ length: Math.round(n) }, () => neuesTeil(true));
    }
    function zeichnen(zeit, dt) {
      x.clearRect(0, 0, W, H);
      x.fillStyle = "#fff";
      for (const s of sterne) {
        x.globalAlpha = 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(s.p + zeit * s.s));
        x.fillRect(s.x, s.y, s.r * 1.5, s.r * 1.5);
      }
      for (const t of teile) {
        t.p += dt; t.y += t.v * dt;
        if (art === "schnee") {
          t.x += Math.sin(t.p * 0.8) * 10 * dt;
          x.globalAlpha = 0.4 + t.r / 5; x.fillStyle = "#fff";
          x.beginPath(); x.arc(t.x, t.y, t.r, 0, 6.29); x.fill();
        } else if (art === "gluehen") {
          t.x += Math.sin(t.p * 1.3) * 14 * dt;
          const a = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t.p * 2.2));
          x.fillStyle = "#ffe28a";
          x.globalAlpha = a * 0.22; x.beginPath(); x.arc(t.x, t.y, t.r * 4, 0, 6.29); x.fill();
          x.globalAlpha = a; x.beginPath(); x.arc(t.x, t.y, t.r, 0, 6.29); x.fill();
        } else {
          t.x += Math.sin(t.p) * 22 * dt; t.rot += t.vr * dt;
          x.save(); x.translate(t.x, t.y); x.rotate(t.rot); x.scale(1, 0.5 + 0.5 * Math.abs(Math.sin(t.p * 1.4)));
          x.globalAlpha = 0.9; x.fillStyle = t.f;
          x.beginPath(); x.ellipse(0, 0, t.r, t.r * 0.6, 0, 0, 6.29); x.fill();
          x.restore();
        }
        if (t.y > H + 12 || t.y < -14) Object.assign(t, neuesTeil(false));
      }
      x.globalAlpha = 1;
    }
    function schleife(jetzt) {
      const dt = Math.min(0.05, Math.max(0, (jetzt - vorher) / 1000)); vorher = jetzt;
      zeichnen(jetzt / 1000, dt);
      raf = requestAnimationFrame(schleife);
    }
    function starten() { if (!raf && sichtbar && !document.hidden && !ruhig) { vorher = performance.now(); raf = requestAnimationFrame(schleife); } }
    function anhalten() { cancelAnimationFrame(raf); raf = 0; }
    const ro = new ResizeObserver(() => { groesse(); if (ruhig) zeichnen(0, 0); });
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; if (sichtbar) starten(); else anhalten(); });
    io.observe(c);
    const sichtWechsel = () => (document.hidden ? anhalten() : starten());
    document.addEventListener("visibilitychange", sichtWechsel);
    groesse();
    if (ruhig) zeichnen(0, 0); else starten();
    himmelStopp = () => { anhalten(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", sichtWechsel); himmelStopp = null; };
  }
  /* Beim Verlassen der Startseite: Himmel anhalten */
  function himmelAus() { if (himmelStopp) himmelStopp(); }

  /* ---------- Konfetti (nur bei Rekorden und Favoriten) ---------- */
  let konfettiTeile = [], konfettiLaeuft = false;
  function konfetti(px, py, anzahl = 120) {
    const c = document.getElementById("konfetti");
    if (ruhig || !c) return;
    const x = c.getContext("2d");
    const d = Math.min(1.5, window.devicePixelRatio || 1);
    c.width = innerWidth * d; c.height = innerHeight * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    const farben = thema().konfetti;
    for (let i = 0; i < anzahl; i++) {
      const w = Math.random() * Math.PI * 2, v = 250 + Math.random() * 500;
      konfettiTeile.push({ x: px, y: py, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 360, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, f: farben[i % farben.length], w: 6 + Math.random() * 5, h: 4 + Math.random() * 4, leben: 1.5 + Math.random() * 0.8 });
    }
    if (konfettiLaeuft) return;
    konfettiLaeuft = true;
    let vorher = performance.now();
    (function loop(jetzt) {
      const dt = Math.min(0.05, Math.max(0, (jetzt - vorher) / 1000)); vorher = jetzt;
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

  /* ---------- Jahreszeit anwenden und wählen ---------- */
  function anwenden() {
    document.documentElement.dataset.saison = id;
    const wahl = document.getElementById("saisonWahl");
    if (wahl) wahl.value = gewaehlt();
  }
  function saisonSetzen(neu) {
    try { if (neu === "auto") localStorage.removeItem(SPEICHER); else localStorage.setItem(SPEICHER, neu); } catch (e) {}
    id = aktuelleId();
    anwenden();
    dispatchEvent(new Event("saison-geaendert"));
  }
  function starten() {
    const wahl = document.getElementById("saisonWahl");
    if (wahl) {
      wahl.innerHTML = `<option value="auto">Automatisch (${THEMEN[nachDatum()].name})</option>` +
        REIHENFOLGE.map((k) => `<option value="${k}">${THEMEN[k].name}</option>`).join("");
      wahl.addEventListener("change", () => saisonSetzen(wahl.value));
    }
    anwenden();
  }
  anwenden(); // so früh wie möglich, damit die Farben nicht springen

  return {
    ruhig, szene, himmel, himmelAus, feiertagsText, konfetti, starten, saisonSetzen,
    get saison() { return id; }, get thema() { return thema(); }
  };
})();
