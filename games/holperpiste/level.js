/*
  Bumpy Ride – Level
  -------------------
  Jedes Level wird mit einem kleinen Baukasten von links nach rechts gebaut.
  Der "Stift" startet bei x = 0 und wandert mit jedem Teil weiter:

    b.flach(laenge)                    gerade Strecke
    b.hang(laenge, hoehe)              weicher Hang (hoehe > 0 = bergauf, < 0 = bergab)
    b.rampe(laenge, hoehe)             gerade Rampe
    b.schanze(laenge, hoehe)           Sprungschanze (wird zum Ende steiler)
    b.huegel(laenge, hoehe, anzahl)    Hügelkette
    b.tal(laenge, tiefe)               Mulde
    b.buckel(anzahl, hoehe, breite, abstand)   kleine Buckel
    b.stufe(hoehe)                     senkrechte Stufe (hoch oder runter)
    b.treppe(anzahl, hoehe, breite)    Treppe
    b.luecke(laenge, dy)               Abgrund (dy = Höhenunterschied der Landung, + = tiefer)
    b.bruecke(laenge, bretter)         Brücke aus Brettern, die herunterfallen
    b.plattform(laenge, breite, ax, ay, periode, phase)   bewegte Plattform über einem Abgrund
    b.wippe(laenge, winkel)            Wippe über einer Grube
    b.boost(laenge)                    Turbo-Streifen
    b.eis(true/false)                  rutschiger Boden an / aus
    b.fels(dx, radius, weckDx)         rollender Felsbrocken (wacht auf, wenn das Auto an x + weckDx vorbeifährt)
    b.felsgrube(grube, hangL, hangH, [[pos, r], ...])   Grube, dahinter ein Hang mit Felsen
    b.aufzug(laenge, dy, 0, periode)         Aufzug über einem Abgrund (dy < 0 = nach oben), so breit wie der Abgrund
    b.faehre(laenge, breite, periode)        Fähre, die über einen Abgrund pendelt
    b.muenzen(dx, anzahl, abstand, ueber)      Münzen über dem Boden
    b.bogen(dx, anzahl, breite, hoehe, ueber)  Münzen im Bogen (für Sprünge)
    b.ziel()                           Ziellinie

  par = Zielzeit in Sekunden für den Zeit-Stern.
*/
(function (root) {
  "use strict";

  const TIEF = 1600;

  function Bauer() {
    this.x = 0; this.y = 0;
    this.ketten = [];
    this.segs = [];
    this.koerper = [];
    this.baelle = [];
    this.muenzWunsch = [];
    this.bogenWunsch = [];
    this.muenzListe = [];
    this.stil = "boden";
    this.zielX = 0;
    this.kette = null;
    this.tiefe = [];
    this.neueKette([[-500, -900], [-500, 0], [0, 0]]);
  }

  Bauer.prototype.neueKette = function (pts) {
    this.kette = { stil: this.stil, pts: pts.slice() };
    this.ketten.push(this.kette);
  };
  Bauer.prototype.p = function (x, y) {
    const pts = this.kette.pts, l = pts[pts.length - 1];
    if (l && Math.abs(l[0] - x) < 0.01 && Math.abs(l[1] - y) < 0.01) return;
    pts.push([x, y]);
    this.x = x; this.y = y;
    const bin = Math.floor(x / 200);
    if (bin >= 0) this.tiefe[bin] = Math.max(this.tiefe[bin] ?? -Infinity, y);
  };
  Bauer.prototype.stilWechsel = function (stil) {
    if (stil === this.stil) return;
    this.stil = stil;
    this.neueKette([[this.x, this.y]]);
  };
  Bauer.prototype.kurve = function (l, f) {
    const x0 = this.x, y0 = this.y, n = Math.max(2, Math.ceil(l / 22));
    for (let i = 1; i <= n; i++) { const u = i / n; this.p(x0 + l * u, y0 + f(u)); }
    return this;
  };

  Bauer.prototype.flach = function (l) { this.p(this.x + l, this.y); return this; };
  Bauer.prototype.hang = function (l, h) { return this.kurve(l, (u) => -h * (1 - Math.cos(Math.PI * u)) / 2); };
  Bauer.prototype.rampe = function (l, h) { this.p(this.x + l, this.y - h); return this; };
  Bauer.prototype.schanze = function (l, h) { return this.kurve(l, (u) => -h * u * u); };
  Bauer.prototype.huegel = function (l, h, n = 1) { return this.kurve(l, (u) => -h * (1 - Math.cos(2 * Math.PI * n * u)) / 2); };
  Bauer.prototype.tal = function (l, t, n = 1) { return this.kurve(l, (u) => t * (1 - Math.cos(2 * Math.PI * n * u)) / 2); };
  Bauer.prototype.stufe = function (h) { if (h > 0) this.p(this.x + h * 0.5, this.y - h); else this.p(this.x, this.y - h); return this; };
  Bauer.prototype.treppe = function (n, h, b) { for (let i = 0; i < n; i++) { this.stufe(h); this.flach(b); } return this; };
  Bauer.prototype.buckel = function (n, h, b, abstand) {
    for (let i = 0; i < n; i++) { this.rampe(b * 0.3, h); this.flach(b * 0.4); this.rampe(b * 0.3, -h); if (i < n - 1) this.flach(abstand); }
    return this;
  };
  Bauer.prototype.luecke = function (l, dy = 0) {
    this.kette.pts.push([this.x, this.y + TIEF]);
    const x = this.x + l, y = this.y + dy;
    this.neueKette([[x, y + TIEF], [x, y]]);
    this.x = x; this.y = y;
    return this;
  };
  Bauer.prototype.platte = function (breite, dicke) {
    const b = breite / 2;
    return [[-b, 0, b, 0], [b, 0, b, dicke], [b, dicke, -b, dicke], [-b, dicke, -b, 0]];
  };
  Bauer.prototype.bruecke = function (l, n, verzug = 0.32) {
    const x0 = this.x, y0 = this.y;
    this.luecke(l, 0);
    const w = l / n;
    for (let i = 0; i < n; i++) {
      this.koerper.push({ typ: "fall", x: x0 + w * (i + 0.5), y: y0, segs: this.platte(w - 4, 16), verzug, dreh: (i % 2 ? 0.6 : -0.6), breite: w - 4 });
    }
    return this;
  };
  Bauer.prototype.plattform = function (l, breite, ax = 0, ay = 0, periode = 3, phase = 0, dy = 0) {
    const x0 = this.x, y0 = this.y;
    this.luecke(l, dy);
    this.koerper.push({ typ: "bewegt", x: x0 + l / 2, y: y0 + dy / 2, ax, ay, periode, phase, segs: this.platte(breite, 26), breite });
    return this;
  };
  /* Aufzug: fährt zwischen der Höhe vorher und der Höhe danach (dy < 0 = nach oben) */
  Bauer.prototype.aufzug = function (l, dy, _breite, periode = 4) {
    const x0 = this.x, y0 = this.y, breite = l - 24;
    this.luecke(l, dy);
    this.koerper.push({ typ: "bewegt", x: x0 + l / 2, y: y0 + dy / 2, ax: 0, ay: dy / 2, periode, phase: -Math.PI / 2, segs: this.platte(breite, 26), breite });
    return this;
  };
  /* Fähre: pendelt waagrecht von Rand zu Rand */
  Bauer.prototype.faehre = function (l, breite = 220, periode = 4) {
    const x0 = this.x, y0 = this.y;
    this.luecke(l, 0);
    const ax = l / 2 - breite / 2 - 12;
    this.koerper.push({ typ: "bewegt", x: x0 + l / 2, y: y0, ax, ay: 0, periode, phase: -Math.PI / 2, segs: this.platte(breite, 26), breite });
    return this;
  };
  Bauer.prototype.wippe = function (l, winkel = 0.2) {
    const x0 = this.x, y0 = this.y;
    const L = l + 70;
    this.luecke(l, 0);
    const py = y0 - (L / 2) * Math.sin(winkel);
    this.koerper.push({ typ: "wippe", x: x0 + l / 2, y: py, th: -winkel, min: -winkel, max: winkel, traeg: 22 * L * L / 12, segs: this.platte(L, 18), breite: L });
    return this;
  };
  Bauer.prototype.boost = function (l) { const s = this.stil; this.stilWechsel("boost"); this.flach(l); this.stilWechsel(s === "boost" ? "boden" : s); return this; };
  Bauer.prototype.eis = function (an = true) { this.stilWechsel(an ? "eis" : "boden"); return this; };
  /* Felsbrocken bei x + dx. Er wacht auf, sobald das Auto an x + weckDx vorbeifährt. */
  Bauer.prototype.fels = function (dx, r = 44, weckDx = -600, vx = 0) { this.baelle.push({ dx: this.x + dx, r, wecken: dx - weckDx, vx, m: r * r / 260 }); return this; };
  /* Grube mit Schanze davor und einem Hang dahinter, von dem Felsen herunterrollen */
  Bauer.prototype.felsgrube = function (grube, hangL, hangH, felsen) {
    this.schanze(180, 40).luecke(grube, 40);
    const vorGrube = -(grube + 180);
    for (const [pos, r] of felsen) this.fels(pos * hangL, r, vorGrube - 2000, -160); // mit Schwung, damit sie sicher in die Grube rollen
    this.hang(hangL, hangH);
    return this;
  };
  /* Münzen werden erst in fertig() auf den Boden gesetzt, damit sie immer erreichbar sind:
     höchstens 85 Pixel über dem Boden (das Auto sammelt bis ca. 100 Pixel Höhe ein). */
  Bauer.prototype.muenzen = function (dx, n, abstand = 70, ueber = 70) {
    for (let i = 0; i < n; i++) this.muenzWunsch.push([this.x + dx + i * abstand, Math.min(ueber, 85)]);
    return this;
  };
  /* Münzbogen über einen Sprung: von der Absprunghöhe zur Landehöhe, mit flachem Bogen
     wie die echte Flugbahn des Autos (es springt nur 30 bis 70 Pixel hoch). */
  Bauer.prototype.bogen = function (dx, n, breite, hoehe, ueber = 60) {
    this.bogenWunsch.push({ x0: this.x + dx, n, breite, hoehe: Math.min(hoehe, 45), ueber: Math.min(ueber, 55) });
    return this;
  };
  Bauer.prototype.ziel = function () {
    this.zielX = this.x + 120;
    this.flach(2200);
    this.p(this.x, this.y - 900);
    return this;
  };

  /* Bodenhöhe an einer Stelle (für Münzen und Felsen) */
  Bauer.prototype.bodenY = function (x) {
    let best = null;
    const pruefe = (ax, ay, bx, by) => {
      const a = Math.min(ax, bx), b = Math.max(ax, bx);
      if (b - a < 1 || x < a || x > b) return;
      if (Math.abs(by - ay) > (b - a) * 3) return; // Wände zählen nicht als Boden
      const y = ay + (by - ay) * (x - ax) / (bx - ax);
      if (best === null || y < best) best = y;
    };
    for (const s of this.segs) pruefe(s.ax, s.ay, s.bx, s.by);
    // Brückenbretter, Plattformen und Wippen (in ihrer Ausgangslage) sind auch Boden
    if (best === null) {
      for (const k of this.koerper) {
        const c = Math.cos(k.th || 0), sn = Math.sin(k.th || 0);
        for (const [ax, ay, bx, by] of k.segs) {
          pruefe(k.x + ax * c - ay * sn, k.y + ax * sn + ay * c, k.x + bx * c - by * sn, k.y + bx * sn + by * c);
        }
      }
    }
    return best;
  };

  Bauer.prototype.fertig = function (info) {
    const reib = { boden: 1, boost: 1, eis: 0.22 };
    for (const k of this.ketten) {
      for (let i = 0; i < k.pts.length - 1; i++) {
        const [ax, ay] = k.pts[i], [bx, by] = k.pts[i + 1];
        this.segs.push({ ax, ay, bx, by, reib: reib[k.stil], boost: k.stil === "boost" });
      }
    }
    // Absturzhöhe je Abschnitt: tiefster Boden in der Nähe + 600
    const kill = [];
    let tiefste = -Infinity;
    for (let i = 0; i < this.tiefe.length; i++) {
      let m = -Infinity;
      for (let j = i - 6; j <= i + 6; j++) if (this.tiefe[j] !== undefined) m = Math.max(m, this.tiefe[j]);
      kill.push(m + 600);
      if (this.tiefe[i] !== undefined) tiefste = Math.max(tiefste, this.tiefe[i]);
    }
    // Nächster Boden links oder rechts von x (für Bögen über Lücken)
    const bodenNah = (x) => {
      let y = this.bodenY(x);
      for (let d = 20; y === null && d < 1400; d += 20) { y = this.bodenY(x - d); if (y === null) y = this.bodenY(x + d); }
      return y === null ? 0 : y;
    };
    for (const bw of this.bogenWunsch) {
      const g0 = bodenNah(bw.x0), g1 = bodenNah(bw.x0 + bw.breite);
      for (let i = 0; i < bw.n; i++) {
        const u = bw.n > 1 ? i / (bw.n - 1) : 0.5, x = bw.x0 + bw.breite * u;
        let basis = g0 + (g1 - g0) * u;
        const hier = this.bodenY(x);
        if (hier !== null && hier < basis) basis = hier; // Rampe unter der Münze
        this.muenzListe.push([x, basis - bw.ueber - bw.hoehe * Math.sin(Math.PI * u)]);
      }
    }
    for (const [x, ueber] of this.muenzWunsch) {
      let y = this.bodenY(x);
      for (let d = 20; y === null && d < 1200; d += 20) y = this.bodenY(x - d);
      this.muenzListe.push([x, (y === null ? 0 : y) - ueber]);
    }
    const baelle = this.baelle.map((b) => {
      const y = this.bodenY(b.dx);
      return { x: b.dx, y: (y === null ? 0 : y) - b.r - 2, r: b.r, m: b.m, wecken: b.wecken, vx: b.vx };
    });
    return Object.assign({
      ketten: this.ketten, segs: this.segs, koerper: this.koerper, baelle, muenzen: this.muenzListe,
      zielX: this.zielX, killY: tiefste + 650, kill, startX: 140, startY: 0
    }, info);
  };

  /* ---------- Welten ---------- */
  const WELTEN = [
    { id: "wiese", name: "Grüne Hügel", text: "Sanfte Hügel, erste Sprünge" },
    { id: "wueste", name: "Wüstencanyon", text: "Schluchten, Plattformen, Felsbrocken" },
    { id: "eis", name: "Frostgipfel", text: "Glatteis und eisige Abgründe" }
  ];

  /* ---------- Die Level ---------- */
  const DEFS = [];
  const L = (welt, name, par, bau) => DEFS.push({ welt, name, par, bau });

  /* Welt 1: Grüne Hügel */
  L(0, "Erste Runde", 8, (b) => {
    b.flach(500).muenzen(0, 3, 80, 60);
    b.huegel(1400, 50, 3).muenzen(-1300, 4, 330, 80);
    b.flach(200).hang(600, 110).flach(300).muenzen(-250, 3, 90, 60).hang(600, -110);
    b.flach(300).ziel();
  });
  L(0, "Buckelpiste", 15, (b) => {
    b.flach(500);
    b.buckel(6, 22, 90, 130).muenzen(-1200, 4, 300, 90);
    b.flach(300).huegel(1200, 80, 2).muenzen(-900, 3, 300, 110);
    b.flach(200).buckel(4, 30, 110, 160).flach(300).ziel();
  });
  L(0, "Kleiner Sprung", 8, (b) => {
    b.flach(600).schanze(260, 60).luecke(200, 20).bogen(-260, 3, 200, 60, 70);
    b.flach(500).huegel(900, 60, 2).flach(300);
    b.schanze(300, 80).luecke(280, 30).bogen(-330, 4, 260, 90, 70);
    b.flach(400).ziel();
  });
  L(0, "Treppauf", 14, (b) => {
    b.flach(500).treppe(5, 16, 140).muenzen(-650, 3, 200, 70);
    b.flach(200).hang(500, -80).flach(300);
    b.treppe(4, 22, 130).flach(300).hang(700, -100).muenzen(-500, 3, 120, 60);
    b.flach(200).ziel();
  });
  L(0, "Achterbahn", 13, (b) => {
    b.flach(400).huegel(2400, 170, 4).muenzen(-2400 + 300, 4, 600, 70);
    b.flach(200).tal(700, 180).muenzen(-350, 1, 0, 60);
    b.flach(200).hang(600, 140).flach(200).hang(600, -140).flach(300).ziel();
  });
  L(0, "Die Wippe", 9, (b) => {
    b.flach(600).wippe(320, 0.18).muenzen(160, 2, 80, 70);
    b.flach(400).huegel(800, 60, 2).flach(300);
    b.wippe(380, 0.22).flach(200).muenzen(-120, 2, 80, 70);
    b.hang(600, 120).flach(200).hang(500, -120).flach(200).ziel();
  });
  L(0, "Turbo", 7, (b) => {
    b.flach(400).boost(240).flach(200).schanze(240, 60).luecke(460, 40).bogen(-500, 5, 460, 110, 70);
    b.flach(400).huegel(800, 70, 2).flach(200);
    b.boost(200).flach(100).schanze(260, 80).luecke(560, 60).bogen(-600, 5, 560, 130, 70);
    b.flach(400).ziel();
  });
  L(0, "Wackelbrücke", 8, (b) => {
    b.flach(600).bruecke(400, 6).muenzen(-320, 3, 110, 60);
    b.flach(300).huegel(900, 60, 2).flach(300);
    b.bruecke(560, 8, 0.25).muenzen(-480, 4, 120, 60);
    b.flach(300).hang(400, 60).flach(300).ziel();
  });
  L(0, "Steiler Hang", 12, (b) => {
    b.flach(500).hang(800, 300).muenzen(-500, 3, 160, 60).flach(200);
    b.buckel(3, 26, 110, 140).flach(200);
    b.hang(500, -150).schanze(200, 40).luecke(300, 120).bogen(-340, 3, 280, 60, 60);
    b.flach(300).hang(700, 220).flach(300).hang(700, -220).flach(200).ziel();
  });
  L(0, "Wiesen-Finale", 16, (b) => {
    b.flach(500).huegel(900, 70, 2).boost(200).schanze(220, 50).luecke(380, 30).bogen(-420, 4, 380, 90, 70);
    b.flach(300).wippe(340, 0.2).flach(300).treppe(4, 20, 130).flach(200);
    b.bruecke(480, 7).flach(300).hang(600, 160).buckel(3, 26, 100, 140).flach(100);
    b.hang(600, -160).schanze(260, 70).luecke(420, 40).bogen(-460, 5, 420, 110, 70);
    b.flach(300).ziel();
  });

  /* Welt 2: Wüstencanyon */
  L(1, "Sandmeer", 15, (b) => {
    b.flach(500).huegel(3200, 200, 5).muenzen(-3200 + 320, 5, 640, 75);
    b.flach(200).tal(800, 160).flach(300).schanze(220, 50).luecke(380, 50).bogen(-420, 4, 380, 90, 70).flach(400).ziel();
  });
  L(1, "Schwebefels", 18, (b) => {
    b.flach(600).faehre(560, 220, 3.6).bogen(-460, 3, 360, 30, 70);
    b.flach(400).huegel(800, 90, 2).flach(300);
    b.aufzug(460, -140, 210, 3.6).bogen(-380, 3, 300, 60, 70);
    b.flach(300).hang(500, -140).flach(200).ziel();
  });
  L(1, "Canyonsprung", 8, (b) => {
    b.flach(400).hang(500, -120).boost(260).schanze(260, 70).luecke(640, 120).bogen(-700, 6, 640, 150, 70);
    b.flach(400).huegel(700, 80, 2).flach(200);
    b.boost(240).schanze(260, 90).luecke(720, 60).bogen(-780, 6, 720, 160, 70);
    b.flach(400).ziel();
  });
  L(1, "Steinschlag", 21, (b) => {
    b.flach(500).hang(500, 80).flach(800);
    b.felsgrube(240, 800, 240, [[0.8, 44]]).flach(300).muenzen(-250, 3, 90, 60);
    b.hang(600, -240).flach(800).felsgrube(260, 900, 300, [[0.7, 50], [0.95, 40]]).flach(300);
    b.hang(700, -300).flach(300).ziel();
  });
  L(1, "Fahrstuhl", 23, (b) => {
    b.flach(500).faehre(620, 220, 4).bogen(-500, 3, 380, 30, 70);
    b.flach(300).buckel(3, 26, 100, 160).flach(300);
    b.aufzug(440, -180, 200, 4).bogen(-360, 2, 240, 90, 70);
    b.flach(260).aufzug(440, -180, 200, 3.6).flach(300).hang(800, 360).flach(300).ziel();
  });
  L(1, "Doppelwippe", 10, (b) => {
    b.flach(600).wippe(360, 0.24).flach(240).wippe(400, 0.26).muenzen(-300, 3, 90, 70);
    b.flach(400).huegel(900, 100, 2).flach(300);
    b.wippe(420, 0.28).flach(160).wippe(420, 0.28).flach(300).ziel();
  });
  L(1, "Zerfallene Brücke", 7, (b) => {
    b.flach(500).boost(160).flach(100).bruecke(900, 12, 0.18).muenzen(-800, 5, 160, 60);
    b.flach(300).hang(500, 120).flach(200).hang(400, -120).flach(200);
    b.bruecke(700, 10, 0.12).flach(200).schanze(200, 40).luecke(300, 40).flach(400).ziel();
  });
  L(1, "Klippen", 20, (b) => {
    b.flach(500).stufe(22).flach(260).stufe(24).flach(260).stufe(24).flach(300).muenzen(-240, 2, 90, 60);
    b.stufe(-80).flach(260).stufe(-80).flach(300).hang(600, 200).flach(200);
    b.stufe(24).flach(280).stufe(26).flach(300).schanze(200, 40).luecke(360, 200).bogen(-400, 3, 340, 50, 70);
    b.flach(300).treppe(5, 22, 150).flach(400).ziel();
  });
  L(1, "Felslawine", 22, (b) => {
    b.flach(900).felsgrube(240, 800, 200, [[0.6, 40], [0.9, 50]]).flach(300);
    b.hang(500, -200).aufzug(440, -160, 200, 3.6).flach(300).muenzen(-250, 3, 90, 60);
    b.felsgrube(260, 1000, 320, [[0.5, 44], [0.8, 52], [1, 40]]).flach(300);
    b.hang(800, -320).flach(300).ziel();
  });
  L(1, "Wüsten-Finale", 25, (b) => {
    b.flach(500).boost(240).schanze(260, 80).luecke(560, 80).bogen(-620, 5, 560, 150, 70);
    b.flach(300).faehre(560, 220, 3.6).flach(300).wippe(400, 0.26).flach(300);
    b.felsgrube(240, 800, 240, [[0.8, 48]]).flach(300).hang(600, -240).bruecke(700, 10, 0.15);
    b.flach(200).stufe(24).flach(260).stufe(24).flach(260).aufzug(440, -160, 200, 3.6).flach(300);
    b.huegel(1200, 160, 2).flach(300).ziel();
  });

  /* Welt 3: Frostgipfel */
  L(2, "Glatteis", 10, (b) => {
    b.flach(500).eis().flach(600).huegel(900, 50, 2).eis(false).flach(300).muenzen(-1300, 4, 300, 70);
    b.hang(500, 120).eis().flach(400).hang(600, -120).eis(false).flach(300);
    b.eis().huegel(1000, 70, 2).eis(false).flach(300).ziel();
  });
  L(2, "Eisrutsche", 8, (b) => {
    b.flach(400).hang(400, 120).eis().hang(1200, -380).flach(200).eis(false).schanze(200, 50).luecke(480, 120).bogen(-520, 5, 480, 120, 60);
    b.flach(300).hang(600, 160).eis().hang(1000, -300).eis(false).flach(200).ziel();
  });
  L(2, "Gletscherspalten", 10, (b) => {
    b.flach(500).eis().flach(300).eis(false).schanze(160, 30).luecke(260, 30).eis().flach(300).eis(false).schanze(180, 40).luecke(320, 40);
    b.flach(300).huegel(700, 80, 2).boost(200).schanze(220, 60).luecke(560, 60).bogen(-600, 5, 560, 120, 60);
    b.eis().flach(400).eis(false).schanze(200, 50).luecke(380, 50).flach(400).ziel();
  });
  L(2, "Eisaufzug", 18, (b) => {
    b.flach(500).aufzug(440, -160, 200, 3.6).bogen(-360, 2, 200, 60, 70);
    b.eis().flach(300).eis(false).aufzug(440, -160, 200, 3.2);
    b.flach(260).faehre(600, 210, 3.6).flach(300).eis().hang(800, -320).eis(false).flach(300).ziel();
  });
  L(2, "Schneebälle", 20, (b) => {
    b.flach(900).felsgrube(240, 800, 220, [[0.7, 46], [0.95, 40]]).flach(300);
    b.eis().hang(700, -220).eis(false).flach(800).felsgrube(260, 1000, 300, [[0.5, 56], [0.85, 48]]).flach(300).muenzen(-250, 3, 90, 60);
    b.eis().hang(900, -300).eis(false).flach(400).ziel();
  });
  L(2, "Kippeis", 11, (b) => {
    b.flach(500).muenzen(-300, 3, 80, 60).eis().flach(300).eis(false).wippe(400, 0.26).eis().flach(200).eis(false).wippe(440, 0.28);
    b.flach(300).huegel(800, 100, 2).muenzen(-700, 3, 260, 140).eis().flach(300).eis(false).wippe(460, 0.3).flach(200).wippe(460, 0.3).flach(300).ziel();
  });
  L(2, "Lawinenpass", 27, (b) => {
    b.flach(900).felsgrube(240, 800, 240, [[0.6, 50], [0.9, 44]]).flach(200);
    b.eis().hang(900, -240).eis(false).boost(240).schanze(280, 90).luecke(640, 90).bogen(-700, 6, 640, 180, 60);
    b.flach(1500).felsgrube(260, 1000, 320, [[0.5, 56], [0.8, 50], [1, 44]]).flach(300);
    b.eis().hang(800, -320).eis(false).flach(300).ziel();
  });
  L(2, "Himmelsleiter", 29, (b) => {
    b.flach(400).treppe(5, 22, 150).muenzen(-700, 4, 150, 60).flach(200).aufzug(440, -160, 200, 3.4);
    b.flach(200).treppe(4, 24, 150).eis().flach(260).eis(false).aufzug(460, -180, 200, 3.8);
    b.flach(260).treppe(4, 24, 160).flach(300).hang(900, -400).muenzen(-700, 3, 200, 70).flach(300).ziel();
  });
  L(2, "Bruchkante", 11, (b) => {
    b.flach(500).eis().flach(300).eis(false).bruecke(600, 9, 0.12).muenzen(-500, 4, 120, 60).eis().flach(300).eis(false);
    b.faehre(600, 220, 3.6).flach(200).bruecke(500, 8, 0.1).flach(200);
    b.wippe(420, 0.28).eis().flach(300).eis(false).boost(200).schanze(240, 70).luecke(560, 70).bogen(-600, 5, 560, 130, 60).flach(400).ziel();
  });
  L(2, "Gipfelsturm", 27, (b) => {
    b.flach(900).felsgrube(240, 900, 260, [[0.7, 52]]).flach(200).eis().huegel(900, 80, 2).eis(false);
    b.boost(240).schanze(260, 80).luecke(600, 80).bogen(-660, 6, 600, 160, 60);
    b.flach(300).aufzug(440, -140, 200, 3.4).flach(200).wippe(440, 0.28).flach(200);
    b.treppe(4, 24, 150).flach(500).bruecke(600, 9, 0.16).flach(200).eis().hang(800, -300).eis(false);
    b.faehre(620, 220, 3.6).flach(800).felsgrube(260, 1000, 340, [[0.6, 56], [0.9, 46]]).flach(300).hang(700, -340).flach(300).ziel();
  });

  const cache = [];
  function level(i) {
    if (!cache[i]) {
      const d = DEFS[i], b = new Bauer();
      d.bau(b);
      cache[i] = b.fertig({ nr: i, welt: d.welt, name: d.name, par: d.par });
    }
    return cache[i];
  }

  const api = { WELTEN, anzahl: DEFS.length, level, DEFS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Level = api;
})(typeof window !== "undefined" ? window : globalThis);
