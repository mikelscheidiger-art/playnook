/*
  Bumpy Ride (Ordner: holperpiste) – Spiel (Grafik, Menüs, Steuerung, Ton, Speicherstand)
  Physik: physik.js · Strecken: level.js
*/
(() => {
  "use strict";
  const { Welt, AUTOS, DT } = window.Physik;
  const LV = window.Level;
  const $ = (s) => document.querySelector(s);
  const c = $("#c"), x = c.getContext("2d");

  const STERN = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z"/></svg>';
  const SCHLOSS = '<svg class="schloss" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" stroke="none"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const TON_AN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h4l5-4v13l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const TON_AUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h4l5-4v13l-5-4H4z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>';

  /* ---------- Speicherstand ---------- */
  const KEY = "holperpiste-v1";
  let S = { level: {}, auto: "flitzer", ton: true };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* leer */ }
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* voll */ } };
  const info = (i) => S.level[i] || {};
  const sterneVon = (i) => { const l = info(i); return (l.ziel ? 1 : 0) + (l.zeit ? 1 : 0) + (l.alle ? 1 : 0); };
  const sterneGesamt = () => { let n = 0; for (let i = 0; i < LV.anzahl; i++) n += sterneVon(i); return n; };
  const frei = (i) => i === 0 || !!info(i - 1).ziel;
  const punkteGesamt = () => { let n = 0; for (let i = 0; i < LV.anzahl; i++) n += info(i).punkte || 0; return n; };
  const autoDef = () => AUTOS.find((a) => a.id === S.auto && sterneGesamt() >= a.sterne) || AUTOS[0];

  /* ---------- Themen der Welten ---------- */
  const THEMEN = [
    { himmel: ["#5dbbff", "#9fd8ff", "#e6f6ff"], sonne: "#fff7c9", berge: "#a9cde6", berge2: "#86bfa3", huegel: "#5fae5a",
      boden: ["#8d5c36", "#5b3a22"], schicht: "rgba(60,35,15,.35)", rand: "#4cb84f", rand2: "#86db6c", staub: "rgba(196,160,112,", deko: ["baum", "baum", "busch", "blume", "baum2"], wolken: true },
    { himmel: ["#ff7b54", "#ffb067", "#ffe0a0"], sonne: "#fff1b8", berge: "#e88d5c", berge2: "#c96a43", huegel: "#b45a33",
      boden: ["#d38c4c", "#8c4b26"], schicht: "rgba(110,50,20,.3)", rand: "#f2c47b", rand2: "#ffe2ad", staub: "rgba(232,190,135,", deko: ["kaktus", "kaktus", "stein", "kaktus2", "busch2"], wolken: true },
    { himmel: ["#0a1434", "#1b2d66", "#3a5aa0"], mond: true, berge: "#2b4280", berge2: "#3b5694", huegel: "#4d68a8",
      boden: ["#eaf1ff", "#a9bbdf"], schicht: "rgba(90,120,180,.25)", rand: "#ffffff", rand2: "#d9e8ff", staub: "rgba(255,255,255,", deko: ["tanne", "tanne", "tanne2", "schneemann", "tanne"], nacht: true }
  ];

  /* ---------- Ton ---------- */
  let ac = null, motor = null;
  function tonStart() {
    if (ac || !S.ton) return;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
      o.type = "sawtooth"; o2.type = "square"; o2.detune.value = -1200;
      f.type = "lowpass"; f.frequency.value = 420; f.Q.value = 3;
      g.gain.value = 0;
      o.connect(f); o2.connect(f); f.connect(g); g.connect(ac.destination);
      o.start(); o2.start();
      motor = { o, o2, f, g };
    } catch (e) { ac = null; }
  }
  function klang(typ) {
    if (!ac || !S.ton) return;
    const t = ac.currentTime;
    const ton = (freq, dauer, art = "sine", vol = 0.15, bis = null, start = 0) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = art; o.frequency.setValueAtTime(freq, t + start);
      if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + start + dauer);
      g.gain.setValueAtTime(vol, t + start); g.gain.exponentialRampToValueAtTime(0.001, t + start + dauer);
      o.connect(g); g.connect(ac.destination); o.start(t + start); o.stop(t + start + dauer + 0.02);
    };
    const rauschen = (dauer, vol, freq = 800) => {
      const n = ac.sampleRate * dauer, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = "lowpass"; f.frequency.value = freq; g.gain.value = vol;
      s.buffer = buf; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t);
    };
    if (typ === "muenze") { ton(988, 0.08, "square", 0.06); ton(1319, 0.18, "square", 0.06, null, 0.07); }
    if (typ === "landung") rauschen(0.18, 0.25, 300);
    if (typ === "rumms") rauschen(0.12, 0.2, 600);
    if (typ === "crash") { rauschen(0.5, 0.5, 1200); ton(300, 0.4, "sawtooth", 0.12, 60); }
    if (typ === "absturz") ton(600, 0.9, "triangle", 0.15, 80);
    if (typ === "boost") { ton(300, 0.35, "sawtooth", 0.06, 1200); rauschen(0.3, 0.12, 2500); }
    if (typ === "knarz") ton(180, 0.25, "sawtooth", 0.05, 120);
    if (typ === "ziel") [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.3, "square", 0.07, null, i * 0.11));
    if (typ === "stern") ton(1200, 0.25, "triangle", 0.12, 1800);
    if (typ === "klick") ton(700, 0.05, "square", 0.04);
  }

  /* ---------- Bildschirm ---------- */
  // Retro: die Welt wird absichtlich in grober Auflösung gezeichnet und dann pixelig vergrößert
  let W = 0, Hh = 0, dpr = 1;
  function groesse() {
    W = innerWidth; Hh = innerHeight;
    const pixel = Math.max(2, Math.min(4, Math.round(Math.min(W, Hh) / 260)));
    dpr = 1 / pixel;
    c.width = Math.ceil(W * dpr); c.height = Math.ceil(Hh * dpr);
    x.imageSmoothingEnabled = false;
  }
  addEventListener("resize", groesse);
  groesse();

  /* ---------- Zufall (für Deko, immer gleich pro Level) ---------- */
  function zufall(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* Deko entlang des Bodens erzeugen */
  function dekoBauen(L) {
    if (L._deko) return L._deko;
    const r = zufall(L.nr * 977 + 13), th = THEMEN[L.welt], out = [];
    for (const k of L.ketten) {
      if (k.stil !== "boden") continue;
      for (let i = 0; i < k.pts.length - 1; i++) {
        const [ax, ay] = k.pts[i], [bx, by] = k.pts[i + 1];
        const dx = bx - ax;
        if (dx < 10 || Math.abs((by - ay) / dx) > 0.35) continue;
        let pos = ax + r() * 60;
        while (pos < bx) {
          if (pos > 0 && Math.abs(pos - L.zielX) > 200 && r() < 0.55) {
            const y = ay + (by - ay) * (pos - ax) / dx;
            out.push({ x: pos, y, typ: th.deko[Math.floor(r() * th.deko.length)], s: 0.7 + r() * 0.6, h: r() });
          }
          pos += 90 + r() * 260;
        }
      }
    }
    L._deko = out;
    return out;
  }

  /* ---------- Zustand ---------- */
  let modus = "menu";          // menu | levels | garage | spiel
  let welt = null, levelNr = 0, A = AUTOS[0];
  let demoLevel = 0, demoT = 0;
  let kamera = { x: 0, y: 0, z: 1 };
  let schuetteln = 0, pausiert = false, endeT = 0, endeGezeigt = false, gestartetGemeldet = false;
  let teilchen = [];
  let weltTab = 0;
  const eingabe = { gas: false, bremse: false, tasten: { gas: false, bremse: false }, zeiger: new Map(), pedal: { gas: false, bremse: false } };

  function eingabeAuswerten() {
    let g = eingabe.tasten.gas || eingabe.pedal.gas, b = eingabe.tasten.bremse || eingabe.pedal.bremse;
    for (const v of eingabe.zeiger.values()) { if (v === "gas") g = true; else b = true; }
    eingabe.gas = g; eingabe.bremse = b;
  }

  /* ---------- Bildschirme umschalten ---------- */
  const SCREENS = ["menu", "levels", "garage"];
  function zeige(m) {
    modus = m;
    SCREENS.forEach((s) => { $("#" + s).hidden = s !== m; });
    const spiel = m === "spiel";
    $("#hud").hidden = !spiel;
    $("#pedale").hidden = !spiel || !touchGeraet();
    $("#tipp").hidden = true;
    $("#pause").hidden = true;
    $("#ergebnis").hidden = true;
    pausiert = false;
    document.querySelectorAll(".sterne-zahl").forEach((e) => { e.textContent = sterneGesamt() + " / " + LV.anzahl * 3; });
    if (m === "levels") levelsZeichnen();
    if (m === "garage") garageZeichnen();
    if (!spiel) { welt = null; demoLevel = Math.max(0, Math.min(LV.anzahl - 1, weltTab * 10)); }
  }
  const touchGeraet = () => matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;

  function tonKnopf() { $("#tonBtn").innerHTML = S.ton ? TON_AN : TON_AUS; }
  tonKnopf();
  function tonUmschalten() {
    S.ton = !S.ton; sichern(); tonKnopf();
    if (!S.ton && motor) motor.g.gain.value = 0;
    if (S.ton) tonStart();
  }

  /* ---------- Levelauswahl ---------- */
  const LV_FARBEN = [["#3fa34d", "#2f8f5b", "#3a9b7a", "#4a9f3f", "#2e8b57"], ["#e07b39", "#d0623a", "#c9783f", "#e0913a", "#c75c3a"], ["#3a6fd8", "#4a5fd0", "#3a86d8", "#5a5fd0", "#2f74c8"]];
  function weltFrei(w) { return frei(w * 10); }
  function levelsZeichnen() {
    $("#welten").innerHTML = LV.WELTEN.map((w, i) => {
      const zu = !weltFrei(i);
      let st = 0; for (let j = i * 10; j < i * 10 + 10; j++) st += sterneVon(j);
      return `<button class="welt-tab${i === weltTab ? " an" : ""}${zu ? " zu" : ""}" data-welt="${i}"><b>${i + 1}. ${w.name}</b><small>${zu ? "Schließe Welt " + i + " ab" : "★ " + st + " / 30 · " + w.text}</small></button>`;
    }).join("");
    let h = "";
    for (let j = weltTab * 10; j < Math.min(LV.anzahl, weltTab * 10 + 10); j++) {
      const L = LV.DEFS[j], f = frei(j), n = sterneVon(j);
      if (!f) { h += `<button class="lv zu" disabled aria-label="Gesperrt">${SCHLOSS}</button>`; continue; }
      const sterne = [0, 1, 2].map((k) => STERN.replace("<svg", `<svg class="${k < n ? "an" : ""}"`)).join("");
      h += `<button class="lv" data-lv="${j}" style="--farbe:${LV_FARBEN[weltTab][j % 5]}"><b>${j - weltTab * 10 + 1}</b><small>${L.name}</small><span class="st">${sterne}</span></button>`;
    }
    $("#levelRaster").innerHTML = h;
    demoLevel = weltTab * 10;
  }
  $("#welten").addEventListener("click", (e) => {
    const b = e.target.closest("[data-welt]"); if (!b) return;
    const w = +b.dataset.welt;
    if (!weltFrei(w)) { toast("Schließe zuerst Welt " + w + " ab!"); return; }
    weltTab = w; klang("klick"); levelsZeichnen();
  });
  $("#levelRaster").addEventListener("click", (e) => { const b = e.target.closest("[data-lv]"); if (b) starten(+b.dataset.lv); });

  /* ---------- Garage ---------- */
  function garageZeichnen() {
    const st = sterneGesamt();
    $("#autos").innerHTML = AUTOS.map((a) => {
      const zu = st < a.sterne, an = autoDef().id === a.id;
      const balken = (n) => [1, 2, 3, 4, 5].map((k) => `<span class="${k <= n ? "an" : ""}"></span>`).join("");
      return `<div class="auto-karte${an ? " an" : ""}${zu ? " zu" : ""}">
        <canvas width="160" height="100" data-auto="${a.id}"></canvas>
        <h3>${zu ? "???" : a.name}</h3>
        <p>${zu ? "Sammle " + a.sterne + " Sterne, um dieses Auto freizuschalten." : a.text}</p>
        <div class="werte"><div>Tempo<i>${balken(a.werte.tempo)}</i></div><div>Kraft<i>${balken(a.werte.kraft)}</i></div><div>Griff<i>${balken(a.werte.griff)}</i></div></div>
        ${zu ? `<button class="k klein glas" disabled>${STERN.replace("<svg", '<svg style="color:#ffc94a"')} ${a.sterne} Sterne</button>`
            : an ? `<button class="k klein gruen" disabled>Ausgewählt</button>` : `<button class="k klein gelb" data-waehlen="${a.id}">Wählen</button>`}
      </div>`;
    }).join("");
    document.querySelectorAll("canvas[data-auto]").forEach((cv) => {
      const a = AUTOS.find((q) => q.id === cv.dataset.auto), g = cv.getContext("2d");
      g.setTransform(0.65, 0, 0, 0.65, 80, 52);
      autoZeichnen(g, a, ruhePose(a), 0);
    });
  }
  $("#autos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-waehlen]"); if (!b) return;
    S.auto = b.dataset.waehlen; sichern(); klang("klick"); garageZeichnen();
  });
  function ruhePose(a) {
    return { x: 0, y: 0, a: 0, raeder: a.raeder.map(([lx, ly]) => ({ x: lx, y: ly + 7, dreh: 0.4 })) };
  }

  /* ---------- Spiel starten ---------- */
  function starten(nr) {
    levelNr = nr;
    A = autoDef();
    const L = LV.level(nr);
    welt = new Welt(L, A);
    dekoBauen(L);
    teilchen = [];
    endeT = 0; endeGezeigt = false; gestartetGemeldet = false; schuetteln = 0;
    kamera = { x: welt.Z.x + 200, y: welt.Z.y - 60, z: 1 };
    zeige("spiel");
    welt.Z.status = "laeuft";
    $("#hudNr").textContent = "Level " + (L.welt + 1) + "-" + (nr % 10 + 1);
    $("#hudName").textContent = L.name;
    const t = $("#tipp");
    t.textContent = touchGeraet() ? "Tippe auf Gas zum Losfahren" : "→ Gas   ← Bremse   (oder D / A)";
    t.hidden = false;
    hudAktualisieren();
    tonStart();
  }
  function neustart() { if (welt) starten(levelNr); }

  /* ---------- Ergebnis ---------- */
  function fertig() {
    const Z = welt.Z, L = welt.L;
    endeGezeigt = true;
    const box = $("#ergebnisKarte");
    if (Z.status === "ziel") {
      const zeit = Z.zeit, alle = Z.muenzen === L.muenzen.length, zeitOk = zeit <= L.par;
      const alt = info(levelNr), vorherSterne = sterneGesamt();
      const punkte = 1000 + Z.muenzen * 150 + Math.max(0, Math.round((L.par * 1.6 - zeit) * 40));
      const neu = { ziel: true, zeit: alt.zeit || zeitOk, alle: alt.alle || alle, beste: Math.min(alt.beste || 1e9, zeit), punkte: Math.max(alt.punkte || 0, punkte) };
      const rekord = !alt.beste || zeit < alt.beste;
      S.level[levelNr] = neu; sichern();
      SpielSDK.spielVorbei(punkteGesamt());
      const naechstes = levelNr + 1 < LV.anzahl;
      const s = (an, txt) => `<div>${STERN.replace("<svg", `<svg class="${an ? "an" : ""}"`)}<small>${txt}</small></div>`;
      box.innerHTML = `<h2>Geschafft!</h2><p>${L.name}</p>
        <div class="gross-sterne">${s(true, "Im Ziel")}${s(zeitOk, "Unter " + L.par + " s")}${s(alle, "Alle Münzen")}</div>
        <div class="zahlen"><span>⏱ ${zeit.toFixed(2)} s</span><span>🪙 ${Z.muenzen} / ${L.muenzen.length}</span></div>
        ${rekord && alt.beste ? '<span class="rekord">Neue Bestzeit!</span>' : alt.beste ? `<p style="margin-top:8px">Bestzeit: ${alt.beste.toFixed(2)} s</p>` : ""}
        <div class="knoepfe">
          <button class="k glas klein" data-aktion="levels">Strecken</button>
          <button class="k glas klein" data-aktion="neu">Nochmal</button>
          ${naechstes ? '<button class="k gelb klein" data-aktion="naechstes">Weiter</button>' : ""}
        </div>`;
      [true, zeitOk, alle].forEach((an, i) => { if (an) setTimeout(() => klang("stern"), 250 + i * 250); });
      const nachher = sterneGesamt();
      const neuesAuto = AUTOS.find((a) => a.sterne > vorherSterne && a.sterne <= nachher);
      if (neuesAuto) setTimeout(() => toast("Neues Auto freigeschaltet: " + neuesAuto.name + "!"), 1200);
      if (!naechstes) setTimeout(() => toast("Du hast alle Strecken geschafft! 🏆"), 1400);
    } else {
      SpielSDK.spielVorbei(punkteGesamt());
      const texte = { kopf: ["Autsch!", "Kopf voran in den Boden."], fels: ["Bonk!", "Der Felsbrocken war schneller."], kopfueber: ["Umgekippt!", "Das Auto liegt auf dem Dach."], absturz: ["Abgestürzt!", "Das war ein tiefer Fall."] };
      const [t1, t2] = texte[Z.status === "absturz" ? "absturz" : Z.grund] || texte.kopf;
      box.innerHTML = `<div class="aua">${Z.status === "absturz" ? "🕳️" : "💥"}</div><h2>${t1}</h2><p>${t2}</p>
        <div class="knoepfe">
          <button class="k glas klein" data-aktion="levels">Strecken</button>
          <button class="k gelb" data-aktion="neu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5"/></svg>Nochmal</button>
        </div>`;
    }
    $("#ergebnis").hidden = false;
    $("#pedale").hidden = true;
    const prim = box.querySelector(".k.gelb"); if (prim && !touchGeraet()) prim.focus({ preventScroll: true });
  }

  function aktion(a) {
    klang("klick");
    if (a === "weiter") { pausiert = false; $("#pause").hidden = true; }
    if (a === "neu") neustart();
    if (a === "levels") { weltTab = LV.level(levelNr).welt; zeige("levels"); }
    if (a === "naechstes") { if (levelNr + 1 < LV.anzahl) { if ((levelNr + 1) % 10 === 0) weltTab = (levelNr + 1) / 10; starten(levelNr + 1); } }
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-aktion]"); if (b) aktion(b.dataset.aktion); });

  function pause(an) {
    if (modus !== "spiel" || !welt || welt.Z.status !== "laeuft") return;
    pausiert = an;
    $("#pause").hidden = !an;
    $("#pauseText").textContent = LV.level(levelNr).name;
    if (an && !touchGeraet()) $("#pause .k.gelb").focus({ preventScroll: true });
  }

  let toastTimer = 0;
  function toast(t) {
    document.querySelectorAll(".toast").forEach((e) => e.remove());
    const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => d.remove(), 2600);
  }

  /* ---------- Knöpfe ---------- */
  $("#spielenBtn").addEventListener("click", () => { klang("klick"); tonStart(); let n = 0; while (n + 1 < LV.anzahl && frei(n + 1)) n++; weltTab = Math.floor(n / 10); zeige("levels"); });
  $("#garageBtn").addEventListener("click", () => { klang("klick"); tonStart(); zeige("garage"); });
  $("#tonBtn").addEventListener("click", tonUmschalten);
  document.querySelectorAll("[data-zurueck]").forEach((b) => b.addEventListener("click", () => { klang("klick"); zeige("menu"); }));
  $("#pauseBtn").addEventListener("click", () => pause(!pausiert));
  $("#neuBtn").addEventListener("click", () => { klang("klick"); neustart(); });

  /* ---------- Eingabe ---------- */
  const GAS = ["ArrowRight", "d", "D", "ArrowUp", "w", "W"], BREMSE = ["ArrowLeft", "a", "A", "ArrowDown", "s", "S"];
  addEventListener("keydown", (e) => {
    tonStart();
    if (GAS.includes(e.key)) { eingabe.tasten.gas = true; e.preventDefault(); }
    if (BREMSE.includes(e.key)) { eingabe.tasten.bremse = true; e.preventDefault(); }
    if (e.key === " ") e.preventDefault();
    if (modus === "spiel") {
      if (e.key === "r" || e.key === "R") neustart();
      if (e.key === "p" || e.key === "P" || e.key === "Escape") pause(!pausiert);
      if (endeGezeigt && (e.key === " " || e.key === "Enter")) {
        const prim = $("#ergebnisKarte .k.gelb"); if (prim && document.activeElement !== prim) prim.click();
      }
    } else if (e.key === "Escape" && modus !== "menu") zeige("menu");
    if (e.key === "m" || e.key === "M") tonUmschalten();
    eingabeAuswerten();
  });
  addEventListener("keyup", (e) => {
    if (GAS.includes(e.key)) eingabe.tasten.gas = false;
    if (BREMSE.includes(e.key)) eingabe.tasten.bremse = false;
    eingabeAuswerten();
  });
  addEventListener("blur", () => { eingabe.tasten.gas = eingabe.tasten.bremse = false; eingabe.zeiger.clear(); eingabe.pedal.gas = eingabe.pedal.bremse = false; eingabeAuswerten(); });

  // Pedale
  for (const [id, art] of [["#pedGas", "gas"], ["#pedBremse", "bremse"]]) {
    const el = $(id);
    const an = (e) => { e.preventDefault(); tonStart(); eingabe.pedal[art] = true; el.classList.add("an"); try { el.setPointerCapture(e.pointerId); } catch (_) {} eingabeAuswerten(); };
    const aus = () => { eingabe.pedal[art] = false; el.classList.remove("an"); eingabeAuswerten(); };
    el.addEventListener("pointerdown", an);
    el.addEventListener("pointerup", aus); el.addEventListener("pointercancel", aus); el.addEventListener("lostpointercapture", aus);
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  // Auf die Spielfläche tippen: rechte Hälfte = Gas, linke = Bremse
  c.addEventListener("pointerdown", (e) => {
    window.focus(); tonStart();
    if (modus !== "spiel" || pausiert || endeGezeigt) return;
    eingabe.zeiger.set(e.pointerId, e.clientX > W / 2 ? "gas" : "bremse");
    eingabeAuswerten();
  });
  const zeigerWeg = (e) => { eingabe.zeiger.delete(e.pointerId); eingabeAuswerten(); };
  addEventListener("pointerup", zeigerWeg); addEventListener("pointercancel", zeigerWeg);
  addEventListener("contextmenu", (e) => { if (modus === "spiel") e.preventDefault(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); });

  /* ---------- HUD ---------- */
  let hudZeitAlt = "";
  function hudAktualisieren() {
    if (!welt) return;
    const Z = welt.Z, L = welt.L;
    const p = Math.max(0, Math.min(1, (Z.x - L.startX) / (L.zielX - L.startX)));
    $("#balken").style.width = (p * 100).toFixed(1) + "%";
    $("#balkenPunkt").style.left = (p * 100).toFixed(1) + "%";
    $("#hudMuenzen").textContent = Z.muenzen + "/" + L.muenzen.length;
    const zt = Z.zeit.toFixed(1);
    if (zt !== hudZeitAlt) { $("#hudZeit").textContent = zt; hudZeitAlt = zt; }
  }

  /* ---------- Teilchen ---------- */
  function teil(px, py, vx, vy, farbe, gr, leben, art = 0) { if (teilchen.length < 400) teilchen.push({ x: px, y: py, vx, vy, farbe, gr, leben, max: leben, art }); }
  function ereignisseVerarbeiten() {
    const th = THEMEN[welt.L.welt];
    for (const e of welt.ereignisse) {
      klang(e.typ);
      if (e.typ === "muenze") for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, v = 120 + Math.random() * 200; teil(e.x, e.y, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? "#ffe27a" : "#fff", 3 + Math.random() * 3, 0.5, 1); }
      if (e.typ === "landung") { for (let i = 0; i < 14; i++) teil(e.x + (Math.random() - 0.5) * 30, e.y, (Math.random() - 0.5) * 360, -Math.random() * 160, th.staub + "0.8)", 6 + Math.random() * 8, 0.6); schuetteln = Math.max(schuetteln, Math.min(10, e.staerke / 120)); }
      if (e.typ === "crash") { schuetteln = 16; const [hx, hy] = welt.kopfPos(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; teil(hx, hy, Math.cos(a) * 220, Math.sin(a) * 220, i % 2 ? "#ffe27a" : "#ff6b6b", 6, 0.8, 2); } }
      if (e.typ === "ziel") { for (let i = 0; i < 90; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 300 + Math.random() * 600; teil(welt.L.zielX, welt.Z.y - 60, Math.cos(a) * v, Math.sin(a) * v, ["#ff4d5e", "#ffc94a", "#2fbf71", "#3fb8ff", "#b26bff"][i % 5], 5 + Math.random() * 5, 1.8, 3); } }
    }
    welt.ereignisse.length = 0;
  }
  function staubAusRaedern() {
    const Z = welt.Z, th = THEMEN[welt.L.welt];
    Z.r.forEach((R, i) => {
      if (!R.ber) return;
      const r = A.raeder[i][2], slip = Math.abs(R.w * r - Math.hypot(R.vx, R.vy));
      const v = Math.abs(R.vx);
      if ((v > 260 && Math.random() < 0.35) || (slip > 160 && Math.random() < 0.7)) {
        teil(R.x - Math.sign(R.vx || 1) * r * 0.6, R.y + r * 0.8, -R.vx * 0.15 + (Math.random() - 0.5) * 60, -40 - Math.random() * 80, th.staub + "0.7)", 5 + Math.random() * 7, 0.5 + Math.random() * 0.3);
      }
    });
    if (Z.boostT > 0) for (let i = 0; i < 2; i++) { const ca = Math.cos(Z.a), sa = Math.sin(Z.a); teil(Z.x - ca * 70, Z.y - sa * 70 - 4, -ca * 400 + (Math.random() - 0.5) * 80, -sa * 400 + (Math.random() - 0.5) * 80, Math.random() < 0.5 ? "#ffd56b" : "#ff7a45", 6 + Math.random() * 6, 0.35); }
  }
  function teilchenBewegen(dt) {
    for (const p of teilchen) {
      p.leben -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.art === 3) { p.vy += 900 * dt; p.vx *= 1 - 1.2 * dt; } else if (p.art === 0) { p.vy += 120 * dt; p.vx *= 1 - 2 * dt; } else { p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; }
    }
    teilchen = teilchen.filter((p) => p.leben > 0);
  }

  /* ---------- Spielschleife ---------- */
  let vorher = performance.now(), rest = 0;
  function loop(jetzt) {
    const dt = Math.min(0.1, (jetzt - vorher) / 1000); vorher = jetzt;
    if (modus === "spiel" && welt && !pausiert) {
      rest += dt;
      let n = 0;
      while (rest >= DT && n < 6) {
        welt.schritt(eingabe.gas, eingabe.bremse);
        rest -= DT; n++;
        ereignisseVerarbeiten();
        staubAusRaedern();
      }
      if (rest > DT) rest = 0;
      const Z = welt.Z;
      if (Z.gestartet && !gestartetGemeldet) { gestartetGemeldet = true; SpielSDK.spielGestartet(); $("#tipp").hidden = true; }
      if (Z.status !== "laeuft" && !endeGezeigt) { endeT += dt; if (endeT > (Z.status === "ziel" ? 1.1 : 0.9)) fertig(); }
      hudAktualisieren();
    } else if (modus !== "spiel") {
      demoT += dt;
    }
    teilchenBewegen(pausiert ? 0 : dt);
    motorTon();
    zeichnen(dt);
    requestAnimationFrame(loop);
  }

  function motorTon() {
    if (!motor) return;
    const t = ac.currentTime;
    let ziel = 0, f = 40;
    if (modus === "spiel" && welt && !pausiert && S.ton) {
      const Z = welt.Z;
      const w = Z.r.reduce((s, R) => s + Math.abs(R.w), 0) / Z.r.length;
      f = 38 + w * 2.6 + (eingabe.gas ? 18 : 0);
      ziel = Z.status === "laeuft" ? (eingabe.gas || eingabe.bremse ? 0.07 : 0.035) : 0;
    }
    motor.o.frequency.setTargetAtTime(f, t, 0.05);
    motor.o2.frequency.setTargetAtTime(f, t, 0.05);
    motor.f.frequency.setTargetAtTime(300 + f * 6, t, 0.05);
    motor.g.gain.setTargetAtTime(ziel, t, 0.08);
  }

  /* ================= Zeichnen ================= */
  function zeichnen(dt) {
    const L = welt ? welt.L : LV.level(demoLevel);
    const th = THEMEN[L.welt];
    // Kamera
    const basis = W < Hh ? Math.min(W / 680, Hh / 620) : Math.min(W / 1000, Hh / 600);
    let zx, zy, zz;
    if (welt) {
      const Z = welt.Z;
      const sp = Math.hypot(Z.vx, Z.vy);
      zx = Z.x + Math.max(-150, Math.min(260, Z.vx * 0.32)) + 80;
      zy = Z.y - 40 + Math.max(-100, Math.min(140, Z.vy * 0.15));
      zz = 1 - Math.min(0.2, sp / 5000);
    } else {
      const lang = Math.max(1500, L.zielX - 600);
      zx = 600 + ((demoT * 90) % lang);
      const gy = bodenUnter(L, zx);
      zy = (gy === null ? 0 : gy) - 120; zz = 1;
      if (Math.abs(zx - kamera.x) > 500) { kamera.x = zx; kamera.y = zy; }
    }
    if (window.__kam) { kamera = Object.assign({}, window.__kam); zx = kamera.x; zy = kamera.y; zz = kamera.z; }
    const k = 1 - Math.exp(-dt * 5);
    kamera.x += (zx - kamera.x) * k; kamera.y += (zy - kamera.y) * k; kamera.z += (zz - kamera.z) * k;
    const s = basis * kamera.z;
    schuetteln *= Math.exp(-dt * 7);
    const sx = (Math.random() - 0.5) * schuetteln, sy = (Math.random() - 0.5) * schuetteln;
    const links = kamera.x - W / 2 / s, rechts = kamera.x + W / 2 / s, oben = kamera.y - Hh / 2 / s, unten = kamera.y + Hh / 2 / s;

    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    hintergrund(th, L);

    // Welt-Transformation
    x.setTransform(dpr * s, 0, 0, dpr * s, dpr * (W / 2 - kamera.x * s + sx), dpr * (Hh / 2 - kamera.y * s + sy));
    const t = performance.now() / 1000;
    dekoZeichnen(L, th, links, rechts);
    startZiel(L, th, t);
    bodenZeichnen(L, th, links, rechts, unten);
    const Z = welt ? welt.Z : null;
    koerperZeichnen(L, Z, th, links, rechts);
    muenzenZeichnen(L, Z, t, links, rechts);
    felsenZeichnen(L, Z);
    if (welt) autoZeichnen(x, A, Z, t, Z.status !== "laeuft" && Z.status !== "ziel");
    teilchenZeichnen();
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (th.nacht) { /* leichte Vignette */ }
  }

  function bodenUnter(L, px) {
    let best = null;
    for (const sg of L.segs) {
      const a = Math.min(sg.ax, sg.bx), b = Math.max(sg.ax, sg.bx);
      if (b - a < 1 || px < a || px > b) continue;
      const y = sg.ay + (sg.by - sg.ay) * (px - sg.ax) / (sg.bx - sg.ax);
      if (best === null || y < best) best = y;
    }
    return best;
  }

  /* Himmel, Sonne/Mond, Berge in mehreren Ebenen */
  const sternFeld = Array.from({ length: 90 }, (_, i) => { const r = zufall(i * 31 + 7); return [r(), r() * 0.7, 0.5 + r() * 1.4, r() * 6]; });
  function hintergrund(th, L) {
    const g = x.createLinearGradient(0, 0, 0, Hh);
    g.addColorStop(0, th.himmel[0]); g.addColorStop(0.55, th.himmel[1]); g.addColorStop(1, th.himmel[2]);
    x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    const t = performance.now() / 1000;
    if (th.nacht) {
      x.fillStyle = "#fff";
      for (const [a, b, r, ph] of sternFeld) { x.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + ph)); x.beginPath(); x.arc(a * W, b * Hh, r, 0, 7); x.fill(); }
      x.globalAlpha = 1;
      // Polarlicht
      x.save(); x.globalAlpha = 0.18;
      for (let i = 0; i < 3; i++) {
        const gg = x.createLinearGradient(0, Hh * 0.05, 0, Hh * 0.45);
        gg.addColorStop(0, "rgba(80,255,180,0)"); gg.addColorStop(0.5, i === 1 ? "#7affc9" : "#5ad1ff"); gg.addColorStop(1, "rgba(80,255,180,0)");
        x.fillStyle = gg; x.beginPath(); x.moveTo(0, Hh * 0.3);
        for (let px = 0; px <= W + 20; px += 20) x.lineTo(px, Hh * (0.18 + i * 0.05) + Math.sin(px * 0.006 + t * 0.4 + i * 2) * 30 - kamera.x * 0.0);
        x.lineTo(W, Hh * 0.45); x.lineTo(0, Hh * 0.45); x.fill();
      }
      x.restore();
      const mx = W * 0.78, my = Hh * 0.2, mr = Math.min(W, Hh) * 0.06;
      x.fillStyle = "rgba(255,255,230,.12)"; x.beginPath(); x.arc(mx, my, mr * 2.2, 0, 7); x.fill();
      x.fillStyle = "#fffbe6"; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill();
    } else {
      const sxp = W * 0.8, syp = Hh * 0.2, sr = Math.min(W, Hh) * 0.07;
      x.fillStyle = "rgba(255,255,220,.25)"; x.beginPath(); x.arc(sxp, syp, sr * 2, 0, 7); x.fill();
      x.fillStyle = th.sonne; x.beginPath(); x.arc(sxp, syp, sr, 0, 7); x.fill();
    }
    if (th.wolken) {
      x.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 6; i++) {
        const breite = W + 400;
        const px = ((i * 397 - kamera.x * 0.08 - t * 12) % breite + breite) % breite - 200;
        const py = Hh * (0.08 + (i % 3) * 0.09);
        const g2 = 0.7 + (i % 3) * 0.25;
        wolke(px, py, g2 * Math.max(0.7, W / 1400));
      }
    }
    // Berge (Parallaxe)
    const ebene = (farbe, faktor, hoehe, basisY, f1, f2, seed) => {
      x.fillStyle = farbe; x.beginPath(); x.moveTo(0, Hh);
      const off = kamera.x * faktor;
      for (let px = 0; px <= W + 16; px += 16) {
        const wx = (px + off) / Math.max(1, W / 1400);
        const y = basisY - hoehe * (0.55 + 0.3 * Math.sin(wx * f1 + seed) + 0.15 * Math.sin(wx * f2 + seed * 3));
        x.lineTo(px, y);
      }
      x.lineTo(W, Hh); x.fill();
    };
    const vy = Math.max(-80, Math.min(80, -kamera.y * 0.05));
    ebene(th.berge, 0.08, Hh * 0.32, Hh * 0.72 + vy, 0.0026, 0.0071, 1.3);
    if (th.nacht) {
      // Schneekappen
    }
    ebene(th.berge2, 0.18, Hh * 0.22, Hh * 0.82 + vy * 1.5, 0.0041, 0.011, 4.1);
    ebene(th.huegel, 0.32, Hh * 0.14, Hh * 0.92 + vy * 2, 0.006, 0.017, 2.2);
  }
  function wolke(px, py, g) {
    x.beginPath();
    x.arc(px, py, 26 * g, 0, 7); x.arc(px + 30 * g, py - 12 * g, 32 * g, 0, 7); x.arc(px + 66 * g, py, 24 * g, 0, 7);
    x.rect(px, py, 66 * g, 24 * g);
    x.fill();
  }

  /* Boden */
  function sichtbar(pts, links, rechts) {
    let lo = 0, hi = pts.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (pts[m][0] < links) lo = m + 1; else hi = m; }
    let a = Math.max(0, lo - 1), b = a;
    while (b < pts.length - 1 && pts[b][0] <= rechts) b++;
    return [a, b];
  }
  function bodenZeichnen(L, th, links, rechts, unten) {
    const tief = unten + 60;
    for (const k of L.ketten) {
      const pts = k.pts;
      if (pts.length < 2 || pts[pts.length - 1][0] < links - 50 || pts[0][0] > rechts + 50) continue;
      const [a, b] = sichtbar(pts, links - 40, rechts + 40);
      x.beginPath();
      x.moveTo(pts[a][0], Math.max(tief, pts[a][1]));
      for (let i = a; i <= b; i++) x.lineTo(pts[i][0], Math.min(pts[i][1], tief + 400));
      x.lineTo(pts[b][0], Math.max(tief, pts[b][1] > tief ? pts[b][1] : tief));
      x.closePath();
      let minY = Infinity; for (let i = a; i <= b; i++) minY = Math.min(minY, pts[i][1]);
      const g = x.createLinearGradient(0, minY, 0, minY + 700);
      const eis = k.stil === "eis";
      g.addColorStop(0, eis ? "#cfefff" : th.boden[0]); g.addColorStop(1, eis ? "#7fb3e0" : th.boden[1]);
      x.fillStyle = g; x.fill();
      // Erdschicht unter der Oberfläche
      x.save(); x.clip();
      x.strokeStyle = th.schicht; x.lineWidth = 70; x.lineJoin = "round";
      oberkante(pts, a, b, 26); x.stroke();
      if (!eis) {
        x.fillStyle = "rgba(0,0,0,.08)";
        for (let i = a; i < b; i++) {
          const [px, py] = pts[i];
          if (Math.floor(px / 44) % 3 === 0) { x.beginPath(); x.arc(px + 10, py + 60 + (px % 50), 6 + (px % 7), 0, 7); x.fill(); }
        }
      }
      x.restore();
      // Rasen / Sand / Schnee / Eis / Turbo oben drauf
      x.lineCap = "round"; x.lineJoin = "round";
      if (k.stil === "boost") {
        x.strokeStyle = "#2a2f4a"; x.lineWidth = 16; oberkante(pts, a, b, 0); x.stroke();
        const t = performance.now() / 1000;
        x.fillStyle = "#ffd56b";
        for (let i = a; i < b; i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
          if (Math.abs(bx - ax) < 1) continue;
          for (let px = ax + ((t * 220) % 50); px < bx - 10; px += 50) {
            const py = ay + (by - ay) * (px - ax) / (bx - ax);
            x.beginPath(); x.moveTo(px - 10, py - 6); x.lineTo(px + 6, py); x.lineTo(px - 10, py + 6); x.lineTo(px - 4, py); x.closePath(); x.fill();
          }
        }
      } else if (eis) {
        x.strokeStyle = "#e9fbff"; x.lineWidth = 12; oberkante(pts, a, b, 0); x.stroke();
        x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 3; oberkante(pts, a, b, -3); x.stroke();
      } else {
        x.strokeStyle = th.rand; x.lineWidth = 16; oberkante(pts, a, b, 2); x.stroke();
        x.strokeStyle = th.rand2; x.lineWidth = 5; oberkante(pts, a, b, -4); x.stroke();
      }
    }
  }
  function oberkante(pts, a, b, dy) {
    x.beginPath();
    let offen = false;
    for (let i = a; i <= b; i++) {
      const [px, py] = pts[i];
      const vor = pts[i - 1];
      const wand = vor && Math.abs(vor[0] - px) < 0.5 && Math.abs(vor[1] - py) > 200;
      if (!offen || wand) { x.moveTo(px, py + dy); offen = true; } else x.lineTo(px, py + dy);
      const nach = pts[i + 1];
      if (nach && Math.abs(nach[0] - px) < 0.5 && Math.abs(nach[1] - py) > 200) offen = false;
    }
  }

  /* Deko: Bäume, Kakteen, Tannen ... */
  function dekoZeichnen(L, th, links, rechts) {
    for (const d of L._deko || dekoBauen(L)) {
      if (d.x < links - 150 || d.x > rechts + 150) continue;
      x.save(); x.translate(d.x, d.y + 6); x.scale(d.s, d.s);
      dekoTeil(d.typ, d.h, th);
      x.restore();
    }
  }
  function dekoTeil(typ, h, th) {
    if (typ === "baum" || typ === "baum2") {
      x.fillStyle = "#7a4a2a"; x.fillRect(-7, -70, 14, 70);
      x.fillStyle = typ === "baum" ? "#3f9a45" : "#58b14a";
      x.beginPath(); x.arc(0, -96, 42, 0, 7); x.arc(-28, -74, 28, 0, 7); x.arc(28, -74, 28, 0, 7); x.fill();
      x.fillStyle = "rgba(255,255,255,.15)"; x.beginPath(); x.arc(-12, -108, 18, 0, 7); x.fill();
    } else if (typ === "busch") {
      x.fillStyle = "#3d8f44"; x.beginPath(); x.arc(-16, -14, 18, 0, 7); x.arc(10, -20, 22, 0, 7); x.arc(30, -10, 14, 0, 7); x.fill();
    } else if (typ === "blume") {
      x.strokeStyle = "#3d8f44"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -26); x.stroke();
      x.fillStyle = h < 0.5 ? "#ff6fa5" : "#ffd23f"; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(Math.cos(i * 1.256) * 7, -26 + Math.sin(i * 1.256) * 7, 5, 0, 7); x.fill(); }
      x.fillStyle = "#fff3b0"; x.beginPath(); x.arc(0, -26, 4, 0, 7); x.fill();
    } else if (typ === "kaktus" || typ === "kaktus2") {
      x.fillStyle = typ === "kaktus" ? "#3f9a5a" : "#55a866";
      const r = (px, py, w, hh) => { x.beginPath(); x.roundRect(px, py, w, hh, w / 2); x.fill(); };
      r(-10, -90, 20, 92); r(-34, -62, 16, 34); r(-34, -40, 30, 14); r(18, -74, 16, 30); r(6, -56, 28, 14);
    } else if (typ === "stein") {
      x.fillStyle = "#b9754a"; x.beginPath(); x.moveTo(-36, 0); x.lineTo(-26, -30); x.lineTo(4, -40); x.lineTo(30, -22); x.lineTo(38, 0); x.fill();
      x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.moveTo(-24, -28); x.lineTo(4, -38); x.lineTo(0, -20); x.fill();
    } else if (typ === "busch2") {
      x.strokeStyle = "#a8743f"; x.lineWidth = 3;
      for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(i * 9, -22 - Math.abs(i) * -2); x.stroke(); }
    } else if (typ === "tanne" || typ === "tanne2") {
      x.fillStyle = "#5a3b2a"; x.fillRect(-6, -24, 12, 24);
      const gr = typ === "tanne" ? 1 : 0.75;
      for (let i = 0; i < 3; i++) {
        const y0 = -24 - i * 34 * gr, b0 = (46 - i * 12) * gr;
        x.fillStyle = "#1f5f55"; x.beginPath(); x.moveTo(-b0, y0); x.lineTo(0, y0 - 56 * gr); x.lineTo(b0, y0); x.fill();
        x.fillStyle = "#fff"; x.beginPath(); x.moveTo(-b0 * 0.45, y0 - 30 * gr); x.lineTo(0, y0 - 56 * gr); x.lineTo(b0 * 0.45, y0 - 30 * gr); x.lineTo(0, y0 - 36 * gr); x.fill();
      }
    } else if (typ === "schneemann") {
      x.fillStyle = "#fff"; x.beginPath(); x.arc(0, -24, 24, 0, 7); x.arc(0, -62, 17, 0, 7); x.fill();
      x.fillStyle = "#2a2f4a"; x.fillRect(-13, -84, 26, 6); x.fillRect(-9, -104, 18, 22);
      x.fillStyle = "#ff8a3d"; x.beginPath(); x.moveTo(2, -64); x.lineTo(20, -60); x.lineTo(2, -58); x.fill();
      x.fillStyle = "#2a2f4a"; x.beginPath(); x.arc(-5, -68, 2.5, 0, 7); x.arc(6, -68, 2.5, 0, 7); x.fill();
      x.fillStyle = "#ff4d5e"; x.fillRect(-16, -48, 32, 7);
    }
  }

  /* Start-Schild und Ziel-Flagge */
  function startZiel(L, th, t) {
    // Startschild
    x.save(); x.translate(40, 0);
    x.fillStyle = "#7a4a2a"; x.fillRect(-5, -110, 10, 110);
    x.fillStyle = "#fff"; x.beginPath(); x.roundRect(-58, -150, 116, 50, 10); x.fill();
    x.strokeStyle = "#7a4a2a"; x.lineWidth = 4; x.stroke();
    x.fillStyle = "#2a2f4a"; x.font = "20px 'Press Start 2P', monospace"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText("START", 0, -124);
    x.restore();
    // Ziel
    const gy = bodenUnter(L, L.zielX) ?? 0;
    x.save(); x.translate(L.zielX, gy);
    // Schachbrett auf dem Boden
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? "#fff" : "#2a2f4a"; x.fillRect(-12 + j * 12, -2 + i * 12, 12, 12); }
    for (const sx of [-140, 140]) {
      x.fillStyle = "#e6e9f5"; x.fillRect(sx - 6, -260, 12, 260);
    }
    // Banner
    x.fillStyle = "#ff4d5e"; x.beginPath(); x.roundRect(-150, -280, 300, 54, 12); x.fill();
    x.fillStyle = "#fff"; x.font = "28px 'Press Start 2P', monospace"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText("ZIEL", 0, -252);
    // wehende Flagge
    x.translate(140, -260);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const w1 = Math.sin(t * 6 - i * 0.8) * 4;
      x.fillStyle = (i + j) % 2 ? "#fff" : "#2a2f4a";
      x.fillRect(6 + i * 14, j * 14 + w1, 14, 14);
    }
    x.restore();
  }

  /* Bewegliche Teile */
  function koerperZeichnen(L, Z, th, links, rechts) {
    L.koerper.forEach((kd, i) => {
      const kz = Z ? Z.k[i] : { ox: kd.x, oy: kd.y, th: kd.th || 0 };
      if (kz.ox < links - 400 || kz.ox > rechts + 400) return;
      const b = kd.breite;
      if (kd.typ === "wippe") {
        // Stütze
        x.fillStyle = "#4a4f6a";
        x.beginPath(); x.moveTo(kz.ox - 26, kz.oy + 600); x.lineTo(kz.ox - 12, kz.oy + 10); x.lineTo(kz.ox + 12, kz.oy + 10); x.lineTo(kz.ox + 26, kz.oy + 600); x.fill();
      }
      if (kd.typ === "bewegt") {
        x.strokeStyle = "rgba(40,45,70,.35)"; x.lineWidth = 4; x.setLineDash([10, 10]);
        x.beginPath(); x.moveTo(kd.x - kd.ax, kd.y - kd.ay + 13); x.lineTo(kd.x + kd.ax, kd.y + kd.ay + 13); x.stroke(); x.setLineDash([]);
      }
      x.save(); x.translate(kz.ox, kz.oy); x.rotate(kz.th);
      if (kd.typ === "fall") {
        x.fillStyle = "#b5773d"; x.beginPath(); x.roundRect(-b / 2, 0, b, 16, 4); x.fill();
        x.fillStyle = "#8c5629"; x.fillRect(-b / 2, 11, b, 5);
        x.fillStyle = "#5a3a22"; x.beginPath(); x.arc(-b / 2 + 8, 6, 2.5, 0, 7); x.arc(b / 2 - 8, 6, 2.5, 0, 7); x.fill();
      } else if (kd.typ === "bewegt") {
        x.fillStyle = th.nacht ? "#7f93c9" : L.welt === 1 ? "#c4744a" : "#8a8fa8";
        x.beginPath(); x.roundRect(-b / 2, 0, b, 26, 8); x.fill();
        x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(-b / 2 + 4, 18, b - 8, 6);
        x.fillStyle = th.rand; x.beginPath(); x.roundRect(-b / 2, -3, b, 10, 5); x.fill();
        x.fillStyle = "#ffd56b"; for (let px = -b / 2 + 20; px < b / 2 - 10; px += 40) { x.beginPath(); x.arc(px, 14, 3, 0, 7); x.fill(); }
      } else if (kd.typ === "wippe") {
        x.fillStyle = "#c98a45"; x.beginPath(); x.roundRect(-b / 2, 0, b, 18, 6); x.fill();
        x.fillStyle = "#a36a32"; x.fillRect(-b / 2 + 2, 12, b - 4, 6);
        x.fillStyle = "#ffd56b"; for (let px = -b / 2 + 14; px < b / 2; px += 46) x.fillRect(px, 3, 20, 4);
        x.fillStyle = "#2a2f4a"; x.beginPath(); x.arc(0, 9, 8, 0, 7); x.fill();
      }
      x.restore();
    });
  }

  function muenzenZeichnen(L, Z, t, links, rechts) {
    L.muenzen.forEach(([mx, my], i) => {
      if ((Z && Z.m[i]) || mx < links - 40 || mx > rechts + 40) return;
      const sc = Math.abs(Math.cos(t * 3 + mx * 0.01));
      const yy = my + Math.sin(t * 2.5 + i) * 4;
      x.save(); x.translate(mx, yy); x.scale(Math.max(0.15, sc), 1);
      x.fillStyle = "#e09a1b"; x.beginPath(); x.arc(0, 0, 18, 0, 7); x.fill();
      x.fillStyle = "#ffc94a"; x.beginPath(); x.arc(0, -1, 16, 0, 7); x.fill();
      x.fillStyle = "#fff3b0"; x.beginPath(); x.arc(-5, -6, 5, 0, 7); x.fill();
      x.fillStyle = "#e09a1b"; x.font = "900 18px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("★", 0, 1);
      x.restore();
    });
  }

  function felsenZeichnen(L, Z) {
    L.baelle.forEach((bd, i) => {
      const b = Z ? Z.b[i] : { x: bd.x, y: bd.y, dreh: 0, weg: false };
      if (b.weg) return;
      x.save(); x.translate(b.x, b.y); x.rotate(b.dreh);
      const schnee = L.welt === 2;
      x.fillStyle = schnee ? "#f4f8ff" : "#8d6e5a";
      x.beginPath();
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, rr = bd.r * (schnee ? 1 : 0.92 + 0.08 * Math.sin(k * 2.7)); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      x.closePath(); x.fill();
      x.fillStyle = schnee ? "#d6e4f8" : "#6e5242";
      x.beginPath(); x.arc(bd.r * 0.3, bd.r * 0.25, bd.r * 0.28, 0, 7); x.arc(-bd.r * 0.35, -bd.r * 0.1, bd.r * 0.18, 0, 7); x.fill();
      x.restore();
    });
  }

  /* Auto zeichnen (auch für die Garage) */
  const NUMMER = { flitzer: 7, brummi: 4, rakete: 1, kraxler: 9 };
  function linie(g, ax, ay, bx, by) { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
  /* Schraubenfeder als Zickzack zwischen zwei Punkten */
  function federZeichnen(g, ax, ay, bx, by, breite, n) {
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    g.beginPath(); g.moveTo(ax, ay);
    for (let i = 1; i < n * 2; i++) {
      const u = i / (n * 2), o = (i % 2 ? 1 : -1) * breite / 2;
      g.lineTo(ax + dx * u + nx * o, ay + dy * u + ny * o);
    }
    g.lineTo(bx, by); g.stroke();
  }
  function autoZeichnen(g, a, Z, t, kaputt) {
    const c0 = Math.cos(Z.a), s0 = Math.sin(Z.a);
    const welt = (lx, ly) => [Z.x + lx * c0 - ly * s0, Z.y + lx * s0 + ly * c0];
    const rad = (i) => (Z.r ? Z.r[i] : Z.raeder[i]);
    const hl = a.huelle;
    let minX = 0, maxX = 0, minY = 0, maxY = 0;
    for (const [px, py] of hl) { minX = Math.min(minX, px); maxX = Math.max(maxX, px); minY = Math.min(minY, py); maxY = Math.max(maxY, py); }
    const mitteY = (minY + maxY) / 2;
    g.lineCap = "round"; g.lineJoin = "round";

    // 1) Schwingen (hinter der Karosserie): Drehpunkt am Rahmen, Ende an der Radnabe
    a.raeder.forEach(([lx, , r], i) => {
      const R = rad(i), innen = lx < 0 ? 1 : -1;
      const [px, py] = welt(lx + innen * (r + 12), maxY - 4);
      g.strokeStyle = "#1c1f30"; g.lineWidth = 10; linie(g, px, py, R.x, R.y);
      g.strokeStyle = "#6a7290"; g.lineWidth = 4; linie(g, px, py, R.x, R.y);
      g.fillStyle = "#1c1f30"; g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill();
    });

    // 2) Überrollbügel und Fahrer (hinter der Karosserie)
    g.save(); g.translate(Z.x, Z.y); g.rotate(Z.a);
    const [kx, ky, kr] = a.kopf;
    g.strokeStyle = "#1c1f30"; g.lineWidth = 7;
    g.beginPath(); g.moveTo(kx - 20, minY + 4); g.lineTo(kx - 17, ky - kr - 3); g.lineTo(kx + 4, ky - kr - 6); g.stroke();
    g.strokeStyle = "#c9cfe3"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(kx - 20, minY + 4); g.lineTo(kx - 17, ky - kr - 3); g.lineTo(kx + 4, ky - kr - 6); g.stroke();
    // Körper und Arme zum Lenkrad
    g.fillStyle = "#2b3150"; g.beginPath(); g.roundRect(kx - 10, ky + 8, 20, 30, 8); g.fill();
    g.fillStyle = a.farbe2; g.fillRect(kx - 10, ky + 14, 20, 4);
    g.strokeStyle = "#1c1f30"; g.lineWidth = 3; g.beginPath(); g.arc(kx + 22, ky + 22, 6, 0, 7); g.stroke();
    g.strokeStyle = "#2b3150"; g.lineWidth = 7; linie(g, kx + 3, ky + 16, kx + 19, ky + 21);
    g.fillStyle = "#ffd0a8"; g.beginPath(); g.arc(kx + 19, ky + 21, 3.5, 0, 7); g.fill();
    // Kopf mit Helm, Streifen und Visier
    g.fillStyle = "#ffd0a8"; g.beginPath(); g.arc(kx, ky, kr - 1, 0, 7); g.fill();
    g.fillStyle = a.helm; g.beginPath(); g.arc(kx, ky - 1, kr + 1, Math.PI * 0.92, Math.PI * 2.12); g.closePath(); g.fill();
    g.fillStyle = a.farbe; g.fillRect(kx - 3, ky - kr - 1, 6, kr - 1);
    g.fillStyle = "#1c2140"; g.beginPath(); g.roundRect(kx + 1, ky - 4, kr + 1, 7, 3); g.fill();
    g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(kx + 4, ky - 3, 5, 2);
    if (kaputt) {
      g.strokeStyle = "#ffffff"; g.lineWidth = 2;
      for (const ox of [5, 11]) { linie(g, kx + ox - 2, ky - 2, kx + ox + 2, ky + 2); linie(g, kx + ox + 2, ky - 2, kx + ox - 2, ky + 2); }
    }
    // Windschutzscheibe mit Rahmen und Spiegel
    g.fillStyle = "rgba(190,230,255,.55)"; g.strokeStyle = "#1c1f30"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(kx + 18, ky + 26); g.lineTo(kx + 26, ky + 2); g.lineTo(kx + 32, ky + 4); g.lineTo(kx + 30, ky + 26); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(kx + 25, ky + 8, 2, 8);
    g.fillStyle = "#1c1f30"; g.fillRect(kx + 30, ky + 6, 7, 4);

    // 3) Karosserie
    const grad = g.createLinearGradient(0, minY, 0, maxY);
    grad.addColorStop(0, hell(a.farbe, 0.3)); grad.addColorStop(0.55, a.farbe); grad.addColorStop(1, hell(a.farbe, -0.35));
    g.fillStyle = grad; g.strokeStyle = "#141a33"; g.lineWidth = 3.5;
    g.beginPath(); hl.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip();
    // Radkästen (dunkel), damit man in die Federung sieht
    for (const [lx, ly, r] of a.raeder) { g.fillStyle = "#1c1f30"; g.beginPath(); g.arc(lx, ly + 2, r + 7, Math.PI, 0); g.fill(); }
    // Streifen, Glanz, Unterboden
    g.fillStyle = a.farbe2; g.fillRect(minX - 5, mitteY - 3, maxX - minX + 10, 6);
    g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(minX - 5, minY, maxX - minX + 10, 4);
    g.fillStyle = "rgba(10,14,30,.45)"; g.fillRect(minX - 5, maxY - 5, maxX - minX + 10, 6);
    // Tür mit Griff
    g.strokeStyle = "rgba(20,26,51,.55)"; g.lineWidth = 2;
    g.strokeRect(kx - 15, minY + 7, 34, maxY - minY - 13);
    g.fillStyle = "#141a33"; g.fillRect(kx + 11, minY + 10, 6, 3);
    // Nieten
    g.fillStyle = "rgba(20,26,51,.5)";
    for (let nx = minX + 10; nx < maxX - 6; nx += 14) g.fillRect(nx, maxY - 9, 2, 2);
    g.restore();
    // Startnummer
    const nrX = kx + 1;
    g.fillStyle = "#ffffff"; g.strokeStyle = "#141a33"; g.lineWidth = 2;
    g.beginPath(); g.arc(nrX, mitteY, 8, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#141a33"; g.font = "700 12px 'Pixelify Sans', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(String(NUMMER[a.id] || 1), nrX, mitteY + 1);
    // Scheinwerfer vorne, Rücklicht und Auspuff hinten
    const vorne = hl.reduce((m, p) => (p[0] > m[0] ? p : m), hl[0]);
    g.fillStyle = "#141a33"; g.beginPath(); g.arc(vorne[0] - 7, vorne[1] - 5, 6.5, 0, 7); g.fill();
    g.fillStyle = "#fff6b0"; g.beginPath(); g.arc(vorne[0] - 7, vorne[1] - 5, 4.5, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.fillRect(vorne[0] - 9, vorne[1] - 8, 2, 2);
    const hinten = hl.reduce((m, p) => (p[0] < m[0] ? p : m), hl[0]);
    g.fillStyle = "#ff3b4e"; g.fillRect(hinten[0] + 1, hinten[1] - 8, 5, 6);
    g.fillStyle = "#3a3f58"; g.fillRect(hinten[0] - 10, maxY - 6, 16, 6);
    g.fillStyle = "#141a33"; g.fillRect(hinten[0] - 12, maxY - 6, 3, 6);
    g.restore();

    // 5) Räder vorne drauf: Reifen mit Profil, Flanke, Felge mit Speichen und Schrauben
    a.raeder.forEach(([, , r], i) => {
      const R = rad(i);
      g.save(); g.translate(R.x, R.y); g.rotate(R.dreh);
      g.fillStyle = "#15172a"; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      g.fillStyle = "#2f3450";
      const n = Math.round(r * 0.7);
      for (let k = 0; k < n; k++) { g.save(); g.rotate(k * Math.PI * 2 / n); g.fillRect(r - 5, -2.5, 5, 5); g.restore(); }
      g.fillStyle = "#23263d"; g.beginPath(); g.arc(0, 0, r * 0.76, 0, 7); g.fill();
      g.fillStyle = hell(a.farbe2, -0.35); g.beginPath(); g.arc(0, 0, r * 0.58, 0, 7); g.fill();
      g.fillStyle = a.farbe2;
      for (let k = 0; k < 5; k++) { g.save(); g.rotate(k * 1.2566); g.fillRect(-2.5, 0, 5, r * 0.55); g.restore(); }
      g.beginPath(); g.arc(0, 0, r * 0.58, 0, 7); g.lineWidth = 2.5; g.strokeStyle = a.farbe2; g.stroke();
      g.fillStyle = "#3a3f58"; g.beginPath(); g.arc(0, 0, r * 0.2, 0, 7); g.fill();
      g.fillStyle = "#c9cfe3";
      for (let k = 0; k < 5; k++) { const w = k * 1.2566 + 0.63; g.fillRect(Math.cos(w) * r * 0.32 - 1, Math.sin(w) * r * 0.32 - 1, 2, 2); }
      g.restore();
    });
    // 4) Federbeine: Dämpfer und Schraubenfeder vom Rahmen zur Radnabe (über dem Rad, damit man das Einfedern sieht)
    a.raeder.forEach(([lx, , r], i) => {
      const R = rad(i), innen = lx < 0 ? 1 : -1;
      const [ox, oy] = welt(lx + innen * 8, minY + 6);
      const dx = R.x - ox, dy = R.y - oy, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      // Dämpfer: dickes Rohr oben, dünne Kolbenstange unten
      const rohr = Math.min(l * 0.55, 18);
      g.strokeStyle = "#1c1f30"; g.lineWidth = 8; linie(g, ox, oy, ox + ux * rohr, oy + uy * rohr);
      g.strokeStyle = "#ff9a3c"; g.lineWidth = 4; linie(g, ox, oy, ox + ux * rohr, oy + uy * rohr);
      g.strokeStyle = "#d9dfef"; g.lineWidth = 3; linie(g, ox + ux * rohr, oy + uy * rohr, R.x, R.y);
      // Feder (wird beim Einfedern sichtbar enger)
      g.strokeStyle = "#141a33"; g.lineWidth = 4.5; federZeichnen(g, ox + ux * 4, oy + uy * 4, R.x - ux * 7, R.y - uy * 7, 12, 6);
      g.strokeStyle = "#ffe14d"; g.lineWidth = 2.2; federZeichnen(g, ox + ux * 4, oy + uy * 4, R.x - ux * 7, R.y - uy * 7, 12, 6);
      g.fillStyle = "#141a33"; g.beginPath(); g.arc(ox, oy, 4, 0, 7); g.fill();
      // Nabe vorne drauf
      g.fillStyle = "#141a33"; g.beginPath(); g.arc(R.x, R.y, r * 0.24, 0, 7); g.fill();
      g.fillStyle = "#c9cfe3"; g.beginPath(); g.arc(R.x, R.y, r * 0.13, 0, 7); g.fill();
    });

  }
  function hell(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const z = f > 0 ? 255 : 0, a = Math.abs(f);
    r = Math.round(r + (z - r) * a); gg = Math.round(gg + (z - gg) * a); b = Math.round(b + (z - b) * a);
    return `rgb(${r},${gg},${b})`;
  }

  function teilchenZeichnen() {
    for (const p of teilchen) {
      const a = Math.max(0, p.leben / p.max);
      x.globalAlpha = p.art === 3 ? 1 : a;
      x.fillStyle = p.farbe;
      if (p.art === 3) { x.save(); x.translate(p.x, p.y); x.rotate(p.leben * 8); x.fillRect(-p.gr / 2, -p.gr / 4, p.gr, p.gr / 2); x.restore(); }
      else if (p.art === 2) { x.font = `900 ${p.gr * 4}px sans-serif`; x.textAlign = "center"; x.fillText("★", p.x, p.y); }
      else { x.beginPath(); x.arc(p.x, p.y, p.gr * (p.art === 0 ? 1.4 - a * 0.4 : a), 0, 7); x.fill(); }
    }
    x.globalAlpha = 1;
  }

  /* ---------- Los ---------- */
  zeige("menu");
  requestAnimationFrame(loop);
  // Für Tests: window.__hp
  window.__hp = { starten, zeige, S, get welt() { return welt; }, eingabe, eingabeAuswerten };
})();
