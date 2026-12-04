/*
  Deko und Effekte
  ----------------
  - Hero-Szene (SVG) mit Parallax: die Ebenen bewegen sich mit der Maus
  - Lichterkette, Schneefall (weicht der Maus aus), Konfetti
  - 3D-Neigung der Spielkacheln
  Alles Weihnachtliche hängt an EINSTELLUNGEN.saison === "weihnachten".
  Wer "weniger Bewegung" im System eingestellt hat, bekommt keine Animationen.
*/
window.Deko = (function () {
  "use strict";
  const saison = (window.EINSTELLUNGEN || {}).saison === "weihnachten";
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const maus = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Zufallszahlen, die bei jedem Laden gleich sind */
  function zufall(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  /* ---------- Hero-Szene ---------- */
  function szene() {
    const r = zufall(42);
    let sterne = "";
    for (let i = 0; i < 90; i++) {
      const x = r() * 1300 - 50, y = r() * 270, g = 0.6 + r() * 1.7;
      const funkelt = i % 3 === 0 ? ` class="funkel" style="animation-delay:${(r() * 4).toFixed(2)}s"` : "";
      sterne += `<circle${funkelt} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${g.toFixed(2)}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
    }
    const hinten = saison ? "#8aa2e0" : "#2c4386";
    const mitte = saison ? "#dce6ff" : "#3a5aa5";
    const vorne = saison ? "#ffffff" : "#4a6cc0";
    const tanne = (x, s, y = 352) => `<use href="#tanne" x="${x - 30 * s}" y="${y - 100 * s}" width="${60 * s}" height="${100 * s}"/>`;
    const baeumeHinten = [[640, .5, 294], [672, .4, 292], [905, .45, 290], [940, .55, 294]].map((b) => tanne(...b)).join("");
    const baeumeVorne = [[40, 1], [92, .75], [134, .9], [1010, .8], [1062, 1.1], [1122, .85], [1170, 1]].map((b) => tanne(...b)).join("");

    return `<svg class="szene" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="mondschein"><stop offset="0" stop-color="#fff6d8" stop-opacity=".5"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
        <linearGradient id="nordlicht" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#2ec4b6" stop-opacity="0"/><stop offset=".4" stop-color="#2ec4b6" stop-opacity=".35"/>
          <stop offset=".7" stop-color="#7b6cff" stop-opacity=".3"/><stop offset="1" stop-color="#7b6cff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="schnuppe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
        <symbol id="tanne" viewBox="0 0 60 100">
          <rect x="26" y="82" width="8" height="18" fill="#5a3a22"/>
          <path d="M30 0 L52 34 H8 Z M30 18 L58 60 H2 Z M30 40 L60 86 H0 Z" fill="#1f7a5c"/>
          <path d="M30 0 L52 34 H30 Z M30 18 L58 60 H30 Z M30 40 L60 86 H30 Z" fill="#165c45"/>
          ${saison ? '<path d="M30 0 L38 12 L33 10 L30 14 L27 10 L22 12 Z M30 18 L41 34 L35 31 L30 36 L25 31 L19 34 Z M30 40 L43 59 L36 56 L30 61 L24 56 L17 59 Z" fill="#fff"/>' : ""}
        </symbol>
      </defs>
      <g data-t="3">${sterne}</g>
      <g data-t="5"><path class="nordlicht" d="M-60 120 C 200 40, 420 160, 700 80 S 1100 60, 1260 110 L1260 170 C 1000 120, 800 200, 600 150 S 100 170, -60 190 Z" fill="url(#nordlicht)"/></g>
      <g data-t="2"><line class="sternschnuppe" x1="0" y1="0" x2="120" y2="0" stroke="url(#schnuppe)" stroke-width="2.5" stroke-linecap="round"/></g>
      <g data-t="8">
        <circle cx="1060" cy="86" r="96" fill="url(#mondschein)"/>
        <circle cx="1060" cy="86" r="34" fill="#fff6d8"/>
        <circle cx="1048" cy="78" r="6" fill="#efe3b8"/><circle cx="1072" cy="96" r="4" fill="#efe3b8"/>
      </g>
      <g data-t="12">
        <path d="M-80 330 C 200 268 400 300 600 288 C 800 276 1000 246 1280 298 L1280 440 L-80 440 Z" fill="${hinten}" opacity=".55"/>
        ${baeumeHinten}
      </g>
      <g data-t="20">
        <path d="M-80 362 C 250 318 500 352 700 340 C 900 328 1050 312 1280 342 L1280 440 L-80 440 Z" fill="${mitte}"/>
        ${baeumeVorne}
        <g transform="translate(180 316)">
          <rect x="0" y="14" width="46" height="34" fill="#8a4b2a"/>
          <path d="M-6 16 L23 -6 L52 16 Z" fill="${saison ? "#ffffff" : "#5a2f1a"}"/>
          <rect class="fenster" x="8" y="24" width="12" height="11" rx="2" fill="#ffcf6b"/>
          <rect x="28" y="28" width="10" height="20" fill="#5a2f1a"/>
          <rect x="34" y="-4" width="6" height="14" fill="#5a2f1a"/>
        </g>
      </g>
      <g data-t="30">
        <path d="M-80 396 C 300 370 600 402 900 386 C 1050 378 1150 392 1280 388 L1280 440 L-80 440 Z" fill="${vorne}"/>
      </g>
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
        bild.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
        bild.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
        bild.style.setProperty("--mx", `${((x + 1) * 50).toFixed(1)}%`);
        bild.style.setProperty("--my", `${((y + 1) * 50).toFixed(1)}%`);
      }
      raf = Math.abs(zx - x) + Math.abs(zy - y) > 0.002 ? requestAnimationFrame(tick) : 0;
    }
  }

  /* 3D-Neigung der Kacheln (eine Funktion für alle, über Event-Delegation) */
  function kachelNeigung() {
    if (ruhig || !maus) return;
    let aktiv = null;
    const zurueck = (k) => { k.style.removeProperty("--rx"); k.style.removeProperty("--ry"); };
    document.addEventListener("pointermove", (e) => {
      const k = e.target.closest ? e.target.closest(".karte, .kat-kachel") : null;
      if (aktiv && aktiv !== k) zurueck(aktiv);
      aktiv = k;
      if (!k) return;
      const r = k.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      k.style.setProperty("--ry", `${((px - 0.5) * 14).toFixed(2)}deg`);
      k.style.setProperty("--rx", `${((0.5 - py) * 14).toFixed(2)}deg`);
      k.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      k.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });
  }

  /* ---------- Geschenk für Platzhalter ---------- */
  const GESCHENK = `<svg class="geschenk" viewBox="0 0 80 80" aria-hidden="true">
    <rect x="10" y="32" width="60" height="42" rx="6" fill="#e63946"/>
    <rect x="10" y="32" width="30" height="42" rx="6" fill="#d62f3d"/>
    <g class="deckel">
      <rect x="6" y="22" width="68" height="16" rx="5" fill="#ff5a66"/>
      <rect x="35" y="22" width="10" height="16" fill="#f4c152"/>
      <path d="M40 22 C 28 6, 14 14, 26 22 Z M40 22 C 52 6, 66 14, 54 22 Z" fill="#f4c152"/>
    </g>
    <rect x="35" y="38" width="10" height="36" fill="#f4c152"/>
  </svg>`;

  /* ---------- Advents-Countdown ---------- */
  function feiertagsText() {
    if (!saison) return null;
    const h = new Date();
    if (h.getMonth() !== 11) return null;
    const t = h.getDate();
    if (t < 23) return `Noch ${24 - t} Tage bis Heiligabend`;
    if (t === 23) return "Morgen ist Heiligabend";
    if (t === 24) return "Heute ist Heiligabend";
    if (t <= 26) return "Frohe Weihnachten!";
    return "Guten Rutsch ins neue Jahr!";
  }

  /* ---------- Lichterkette ---------- */
  function girlande() {
    const svg = document.getElementById("girlande");
    if (!saison || !svg) return;
    const farben = ["#e63946", "#f4c152", "#2ec4b6", "#4cc9f0", "#ff8fab"];
    const zeichne = () => {
      const W = svg.clientWidth || innerWidth, seg = W < 600 ? 90 : 130;
      let draht = "", birnen = "", n = 0;
      for (let x0 = -20; x0 < W; x0 += seg) {
        const x1 = x0 + seg, cx = x0 + seg / 2;
        draht += `M${x0} 3 Q${cx} 22 ${x1} 3 `;
        for (const t of [0.25, 0.5, 0.75]) {
          const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
          const y = (1 - t) ** 2 * 3 + 2 * (1 - t) * t * 22 + t ** 2 * 3;
          const f = farben[n % farben.length];
          birnen += `<g class="birne" style="animation-delay:${((n * 0.37) % 2.4).toFixed(2)}s;color:${f}">
            <rect x="${(x - 2.5).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="5" height="4" rx="1" fill="#3b4256"/>
            <ellipse cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" rx="4.2" ry="6" fill="${f}"/>
            <ellipse cx="${(x - 1.3).toFixed(1)}" cy="${(y + 6).toFixed(1)}" rx="1.2" ry="2" fill="#fff" opacity=".7"/>
          </g>`;
          n++;
        }
      }
      svg.setAttribute("viewBox", `0 0 ${W} 30`);
      svg.innerHTML = `<path d="${draht}" fill="none" stroke="#3b4256" stroke-width="1.5"/>${birnen}`;
    };
    const ro = new ResizeObserver(zeichne);
    ro.observe(svg);
  }

  /* ---------- Schneefall (weicht der Maus aus) ---------- */
  function schnee() {
    const c = document.getElementById("schnee");
    if (!saison || ruhig || !c) return;
    const x = c.getContext("2d");
    let W, H, flocken = [], mx = -999, my = -999;
    function neueFlocke(irgendwo) {
      return { x: Math.random() * W, y: irgendwo ? Math.random() * H : -10, r: 1 + Math.random() * 2.6, v: 18 + Math.random() * 40, phase: Math.random() * 6.3, dx: 0 };
    }
    const groesse = () => {
      const d = window.devicePixelRatio || 1;
      W = innerWidth; H = innerHeight;
      c.width = W * d; c.height = H * d;
      x.setTransform(d, 0, 0, d, 0, 0);
      flocken = Array.from({ length: Math.round(Math.min(90, W / 16)) }, () => neueFlocke(true));
    };
    addEventListener("resize", groesse);
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; });
    groesse();
    let vorher = performance.now();
    function loop(jetzt) {
      const dt = Math.min(0.05, (jetzt - vorher) / 1000); vorher = jetzt;
      if (document.body.classList.contains("startseite")) {
        x.clearRect(0, 0, W, H);
        const bg = getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [0, 0, 0];
        x.fillStyle = (+bg[0] + +bg[1] + +bg[2]) / 3 > 128 ? "#b9cbef" : "#ffffff";
        for (const f of flocken) {
          const ax = f.x - mx, ay = f.y - my, abst = Math.hypot(ax, ay);
          if (abst < 90) f.dx += (ax / (abst + 1)) * 260 * dt;
          f.dx *= 0.94;
          f.y += f.v * dt; f.phase += dt;
          f.x += (Math.sin(f.phase) * 12 + f.dx) * dt;
          if (f.y > H + 10) Object.assign(f, neueFlocke(false));
          x.globalAlpha = 0.35 + f.r / 5;
          x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fill();
        }
        x.globalAlpha = 1;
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
    const farben = ["#e63946", "#f4c152", "#2ec4b6", "#4cc9f0", "#ffffff", "#7b6cff"];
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

  function starten() {
    if (saison) document.body.classList.add("saison-weihnachten");
    girlande();
    schnee();
    kachelNeigung();
  }

  return { saison, ruhig, szene, parallax, GESCHENK, feiertagsText, konfetti, starten };
})();
