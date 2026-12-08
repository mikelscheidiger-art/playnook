/*
  Holperpiste – Physik
  --------------------
  Eine kleine, eigene 2D-Fahrphysik:
    - Karosserie = starrer Körper (Position, Winkel, Drehgeschwindigkeit)
    - Räder = Kreise, über Federn mit der Karosserie verbunden, mit eigenem Drehwinkel
    - Boden = Liniensegmente (statisch) plus bewegliche Körper (Plattformen, Wippen, Brückenbretter)
    - Felsbrocken = rollende Kreise
  Gerechnet wird mit festen Schritten (60 Bilder pro Sekunde, 8 Unterschritte),
  dadurch läuft alles auf jedem Gerät gleich. Die Datei funktioniert auch in Node (für Tests).
*/
(function (root) {
  "use strict";

  const G = 1300;              // Schwerkraft (Pixel/s²)
  const SCHRITTE = 8;
  const DT = 1 / 60;
  const H = DT / SCHRITTE;
  const ZELLE = 160;           // Gitterbreite für die Segmentsuche

  /* ---------- Fahrzeuge ---------- */
  const AUTOS = [
    {
      id: "flitzer", name: "Flitzer", sterne: 0, text: "Der flinke Buggy. Gut in allem.",
      farbe: "#ff4d5e", farbe2: "#ffc861", helm: "#ffffff",
      masse: 6, traeg: 9000, radMasse: 1,
      huelle: [[-68, -4], [-60, -22], [-20, -26], [30, -26], [60, -16], [70, 2], [62, 12], [-62, 12]],
      kopf: [-4, -46, 13],
      raeder: [[-44, 14, 22], [46, 14, 22]],
      feder: 330, daempf: 30, hub: 26,
      moment: 100000, maxW: 50, rueck: 0.55, luft: 7.5, griff: 1.0, wheelie: 0.45,
      werte: { tempo: 3, kraft: 3, griff: 3 }
    },
    {
      id: "brummi", name: "Brummi", sterne: 15, text: "Monstertruck mit Riesenrädern. Federt alles weg.",
      farbe: "#3fb8ff", farbe2: "#ffd166", helm: "#ff7a45",
      masse: 7.5, traeg: 14000, radMasse: 1.4,
      huelle: [[-74, -10], [-66, -30], [-22, -34], [34, -34], [66, -22], [76, -6], [70, 8], [-70, 8]],
      kopf: [-6, -54, 13],
      raeder: [[-52, 24, 33], [54, 24, 33]],
      feder: 300, daempf: 34, hub: 36,
      moment: 118000, maxW: 30, rueck: 0.6, luft: 6, griff: 1.1, wheelie: 0.4,
      werte: { tempo: 3, kraft: 4, griff: 4 }
    },
    {
      id: "rakete", name: "Rakete", sterne: 35, text: "Superschnell, aber rutschig. Nur für Profis.",
      farbe: "#b26bff", farbe2: "#3fe0b0", helm: "#ffd166",
      masse: 5.5, traeg: 8200, radMasse: 0.9,
      huelle: [[-76, 0], [-70, -16], [-28, -20], [-8, -24], [40, -20], [74, -8], [78, 4], [66, 10], [-66, 10]],
      kopf: [-10, -40, 12],
      raeder: [[-48, 12, 20], [50, 12, 20]],
      feder: 420, daempf: 32, hub: 20,
      moment: 76000, maxW: 64, rueck: 0.5, luft: 8.5, griff: 0.88, wheelie: 0.35,
      werte: { tempo: 5, kraft: 3, griff: 2 }
    },
    {
      id: "kraxler", name: "Kraxler", sterne: 55, text: "Bärenstarker Geländewagen. Klettert fast überall hoch.",
      farbe: "#2fbf71", farbe2: "#ffe08a", helm: "#3fb8ff",
      masse: 7, traeg: 12000, radMasse: 1.2,
      huelle: [[-70, -6], [-64, -26], [-30, -30], [-20, -40], [30, -40], [42, -26], [68, -20], [74, -2], [66, 10], [-64, 10]],
      kopf: [4, -58, 12],
      raeder: [[-46, 18, 26], [48, 18, 26]],
      feder: 340, daempf: 34, hub: 30,
      moment: 112000, maxW: 36, rueck: 0.65, luft: 7, griff: 1.3, wheelie: 0.3,
      werte: { tempo: 2, kraft: 5, griff: 5 }
    }
  ];

  /* Punkte auf dem Rand der Karosserie (für die Kollision) */
  function huellePunkte(poly, abstand) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / abstand));
      for (let k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]);
    }
    return out;
  }

  /* Gitter über die statischen Segmente (einmal pro Level) */
  function gitterBauen(level) {
    if (level._gitter) return level._gitter;
    const g = new Map();
    level.segs.forEach((s) => {
      const a = Math.floor((Math.min(s.ax, s.bx) - 40) / ZELLE), b = Math.floor((Math.max(s.ax, s.bx) + 40) / ZELLE);
      for (let i = a; i <= b; i++) { if (!g.has(i)) g.set(i, []); g.get(i).push(s); }
      s.k = -1; s.marke = 0;
    });
    level._gitter = g;
    return g;
  }

  function Welt(level, auto) {
    this.L = level;
    this.A = auto;
    this.gitter = gitterBauen(level);
    this.punkte = huellePunkte(auto.huelle, 15);
    this.marke = 0;
    this.ereignisse = [];
    // Segmente der beweglichen Körper (werden in jedem Unterschritt neu berechnet)
    this.dyn = [];
    level.koerper.forEach((k, i) => k.segs.forEach(() => this.dyn.push({ ax: 0, ay: 0, bx: 0, by: 0, k: i, reib: k.reib || 1, boost: false, marke: 0 })));
    this.kandidatenListe = [];
    this.neustart();
  }

  Welt.prototype.neustart = function () {
    const L = this.L, A = this.A;
    const x = L.startX, y = L.startY - 34 - A.raeder[0][1] - A.raeder[0][2];
    this.Z = {
      t: 0, zeit: 0, gestartet: false, status: "laeuft", tEnde: 0, muenzen: 0, stillT: 0,
      x, y, vx: 0, vy: 0, a: 0, w: 0,
      r: A.raeder.map(([lx, ly]) => ({ x: x + lx, y: y + ly, vx: 0, vy: 0, w: 0, dreh: 0, luft: 1, ber: false })),
      k: L.koerper.map((k) => ({ ox: k.x, oy: k.y, vx: 0, vy: 0, th: k.th || 0, om: 0, aus: false, tAus: 0 })),
      b: L.baelle.map((b) => ({ x: b.x, y: b.y, vx: 0, vy: 0, w: 0, dreh: 0, wach: false, weg: false })),
      m: L.muenzen.map(() => false),
      boostT: 0
    };
    this.ereignisse.length = 0;
    this.dynAktualisieren();
  };

  Welt.prototype.speichern = function () { return JSON.parse(JSON.stringify(this.Z)); };
  Welt.prototype.laden = function (z) { this.Z = JSON.parse(JSON.stringify(z)); this.dynAktualisieren(); };

  /* Weltposition der Segmente beweglicher Körper */
  Welt.prototype.dynAktualisieren = function () {
    let j = 0;
    const L = this.L, Z = this.Z;
    for (let i = 0; i < L.koerper.length; i++) {
      const kd = L.koerper[i], kz = Z.k[i];
      const c = Math.cos(kz.th), s = Math.sin(kz.th);
      for (const [ax, ay, bx, by] of kd.segs) {
        const d = this.dyn[j++];
        d.ax = kz.ox + ax * c - ay * s; d.ay = kz.oy + ax * s + ay * c;
        d.bx = kz.ox + bx * c - by * s; d.by = kz.oy + bx * s + by * c;
      }
    }
  };

  Welt.prototype.kandidaten = function (x, r) {
    const out = this.kandidatenListe; out.length = 0;
    const m = ++this.marke;
    const a = Math.floor((x - r) / ZELLE), b = Math.floor((x + r) / ZELLE);
    for (let i = a; i <= b; i++) {
      const l = this.gitter.get(i);
      if (!l) continue;
      for (const s of l) if (s.marke !== m) { s.marke = m; out.push(s); }
    }
    for (const d of this.dyn) {
      if (Math.max(d.ax, d.bx) < x - r - 2 || Math.min(d.ax, d.bx) > x + r + 2) continue;
      out.push(d);
    }
    return out;
  };

  /* Geschwindigkeit der Oberfläche eines Körpers an einem Punkt */
  Welt.prototype.oberflaeche = function (k, qx, qy, out) {
    const kz = this.Z.k[k];
    out[0] = kz.vx - kz.om * (qy - kz.oy);
    out[1] = kz.vy + kz.om * (qx - kz.ox);
  };

  /* Stoss auf einen beweglichen Körper */
  Welt.prototype.stoss = function (k, qx, qy, jx, jy) {
    const kd = this.L.koerper[k], kz = this.Z.k[k];
    if (kd.typ === "fall") {
      if (!kz.aus) { kz.aus = true; kz.tAus = this.Z.t; this.ereignisse.push({ typ: "knarz", x: qx, y: qy }); }
    } else if (kd.typ === "wippe") {
      kz.om += ((qx - kz.ox) * jy - (qy - kz.oy) * jx) / kd.traeg;
    }
  };

  const tmp = [0, 0];

  /* Kreis (Rad oder Fels) gegen Boden */
  Welt.prototype.kreisBoden = function (o, r, m, I, reibMul, istRad) {
    const segs = this.kandidaten(o.x, r);
    let ber = false, boost = false;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const ex = s.bx - s.ax, ey = s.by - s.ay, l2 = ex * ex + ey * ey;
      if (l2 < 1e-6) continue;
      let u = ((o.x - s.ax) * ex + (o.y - s.ay) * ey) / l2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = s.ax + ex * u, qy = s.ay + ey * u;
      const dx = o.x - qx, dy = o.y - qy, d2 = dx * dx + dy * dy;
      if (d2 >= r * r) continue;
      const d = Math.sqrt(d2);
      let nx, ny;
      if (d > 1e-6) { nx = dx / d; ny = dy / d; } else { const l = Math.sqrt(l2); nx = ey / l; ny = -ex / l; }
      const pen = r - d;
      o.x += nx * pen; o.y += ny * pen;
      let sx = 0, sy = 0;
      if (s.k >= 0) { this.oberflaeche(s.k, qx, qy, tmp); sx = tmp[0]; sy = tmp[1]; }
      const rvx = o.vx - sx, rvy = o.vy - sy;
      const vn = rvx * nx + rvy * ny;
      let jn = 0;
      if (vn < 0) {
        jn = -vn * 1.05 * m;
        o.vx += nx * jn / m; o.vy += ny * jn / m;
        if (istRad && vn < -420) this.ereignisse.push({ typ: "landung", x: qx, y: qy, staerke: -vn });
      }
      const tx = -ny, ty = nx;
      const vt = rvx * tx + rvy * ty - o.w * r;
      const kt = 1 / m + r * r / I;
      let jt = -vt / kt;
      const lim = (s.reib * reibMul) * jn;
      if (jt > lim) jt = lim; else if (jt < -lim) jt = -lim;
      o.vx += tx * jt / m; o.vy += ty * jt / m;
      o.w -= jt * r / I;
      if (s.k >= 0) this.stoss(s.k, qx, qy, -(nx * jn + tx * jt), -(ny * jn + ty * jt));
      ber = true;
      if (s.boost) boost = true;
    }
    return boost ? 2 : ber ? 1 : 0;
  };

  /* Ein Bild weiterrechnen. gas/bremse: true/false */
  Welt.prototype.schritt = function (gas, bremse) {
    const Z = this.Z;
    const aktiv = Z.status === "laeuft";
    if (!aktiv) { gas = false; bremse = false; }
    if (aktiv && (gas || bremse)) Z.gestartet = true;
    for (let i = 0; i < SCHRITTE; i++) this.unterschritt(gas, bremse);
    if (aktiv && Z.gestartet) Z.zeit += DT;
    this.pruefen();
  };

  Welt.prototype.unterschritt = function (gas, bremse) {
    const Z = this.Z, A = this.A, L = this.L;
    const M = A.masse, I = A.traeg, mR = A.radMasse;
    Z.t += H;

    /* bewegliche Körper */
    for (let i = 0; i < L.koerper.length; i++) {
      const kd = L.koerper[i], kz = Z.k[i];
      if (kd.typ === "bewegt") {
        const w = 2 * Math.PI / kd.periode, ph = w * Z.t + kd.phase;
        kz.ox = kd.x + kd.ax * Math.sin(ph); kz.oy = kd.y + kd.ay * Math.sin(ph);
        kz.vx = kd.ax * w * Math.cos(ph); kz.vy = kd.ay * w * Math.cos(ph);
      } else if (kd.typ === "fall") {
        if (kz.aus && Z.t - kz.tAus > kd.verzug) { kz.vy += G * H; kz.oy += kz.vy * H; kz.om = kd.dreh; kz.th += kz.om * H; }
      } else if (kd.typ === "wippe") {
        kz.om *= 1 - 0.8 * H;
        kz.th += kz.om * H;
        if (kz.th < kd.min) { kz.th = kd.min; if (kz.om < 0) kz.om = 0; }
        if (kz.th > kd.max) { kz.th = kd.max; if (kz.om > 0) kz.om = 0; }
      }
    }
    this.dynAktualisieren();

    /* Schwerkraft */
    Z.vy += G * H;
    const c = Math.cos(Z.a), s = Math.sin(Z.a);
    const dxx = -s, dxy = c, pxx = c, pxy = s;
    let reaktion = 0, amBoden = false;
    const ruheHub = M * G / (Z.r.length * A.feder); // Vorspannung je Rad

    /* Federn und Motor */
    for (let i = 0; i < Z.r.length; i++) {
      const R = Z.r[i], [lx, ly, rr] = A.raeder[i];
      R.vy += G * H;
      const rx = lx * c - ly * s, ry = lx * s + ly * c;
      const ax = Z.x + rx, ay = Z.y + ry;
      const vax = Z.vx - Z.w * ry, vay = Z.vy + Z.w * rx;
      const ex = R.x - ax, ey = R.y - ay;
      const sd = ex * dxx + ey * dxy, sp = ex * pxx + ey * pxy;
      const rvx = R.vx - vax, rvy = R.vy - vay;
      const vd = rvx * dxx + rvy * dxy, vp = rvx * pxx + rvy * pxy;
      const KP = 42000, CP = 300;
      // Feder mit Vorspannung: in Ruhe trägt sie das Auto, ohne einzusinken.
      // Dämpfer: beim Ausfedern (vd > 0) stärker als beim Einfedern, wie bei echten Stossdämpfern.
      let Fd = -A.feder * (sd - ruheHub) - A.daempf * (vd > 0 ? 1.35 : 0.75) * vd;
      const einMax = A.hub * 0.85;
      if (sd > A.hub) Fd -= KP * (sd - A.hub) + CP * 0.3 * vd;
      else if (sd < -einMax + 8) {
        // Gummipuffer: wird zum Ende des Federwegs schnell härter
        const t = Math.min(1, (-einMax + 8 - sd) / 8);
        Fd += A.feder * 6 * t * t * 8 * t;
        if (sd < -einMax) Fd -= KP * (sd + einMax) + CP * 0.3 * vd;
      }
      const Fp = -KP * sp - CP * vp;
      const Fx = Fd * dxx + Fp * pxx, Fy = Fd * dxy + Fp * pxy;
      R.vx += Fx / mR * H; R.vy += Fy / mR * H;
      Z.vx -= Fx / M * H; Z.vy -= Fy / M * H;
      Z.w += (rx * -Fy - ry * -Fx) / I * H;

      // Motor
      const Iw = 0.5 * mR * rr * rr;
      if (gas) {
        const T = A.moment * Math.max(0, 1 - R.w / A.maxW);
        R.w += T / Iw * H; reaktion += T;
      } else if (bremse) {
        if (R.w > 1.5) { R.w -= Math.min(R.w, 1400 * H); }
        else {
          const T = -A.moment * A.rueck * Math.max(0, 1 + R.w / (A.maxW * 0.45));
          R.w += T / Iw * H; reaktion += T;
        }
      } else {
        R.w *= 1 - 0.25 * H;
      }
      if (R.luft < 0.12) amBoden = true;
    }
    Z.w -= reaktion * A.wheelie / I * H;

    /* Steuern in der Luft */
    if (!amBoden && (gas || bremse)) {
      Z.w += (gas ? -1 : 1) * A.luft * H;
    }
    if (Z.w > 7) Z.w = 7; else if (Z.w < -7) Z.w = -7;
    Z.w *= 1 - 0.15 * H;

    /* Bewegen */
    Z.x += Z.vx * H; Z.y += Z.vy * H; Z.a += Z.w * H;
    for (const R of Z.r) { R.x += R.vx * H; R.y += R.vy * H; R.dreh += R.w * H; }

    /* Räder gegen Boden */
    let boost = false;
    for (let i = 0; i < Z.r.length; i++) {
      const R = Z.r[i], rr = A.raeder[i][2];
      const k = this.kreisBoden(R, rr, mR, 0.5 * mR * rr * rr, A.griff, true);
      if (k) { R.luft = 0; R.ber = true; } else { R.luft += H; R.ber = false; }
      if (k === 2) boost = true;
    }
    if (boost) {
      const ca = Math.cos(Z.a), sa = Math.sin(Z.a);
      const B = 2600 * H;
      Z.vx += ca * B; Z.vy += sa * B;
      for (const R of Z.r) { R.vx += ca * B; R.vy += sa * B; }
      if (Z.boostT <= 0) this.ereignisse.push({ typ: "boost" });
      Z.boostT = 0.3;
    }
    if (Z.boostT > 0) Z.boostT -= H;

    /* Karosserie gegen Boden */
    const c2 = Math.cos(Z.a), s2 = Math.sin(Z.a);
    const RAD = 5;
    for (const [lx, ly] of this.punkte) {
      const rx = lx * c2 - ly * s2, ry = lx * s2 + ly * c2;
      const px = Z.x + rx, py = Z.y + ry;
      const segs = this.kandidaten(px, RAD);
      for (let i = 0; i < segs.length; i++) {
        const sg = segs[i];
        const ex = sg.bx - sg.ax, ey = sg.by - sg.ay, l2 = ex * ex + ey * ey;
        if (l2 < 1e-6) continue;
        let u = ((px - sg.ax) * ex + (py - sg.ay) * ey) / l2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const qx = sg.ax + ex * u, qy = sg.ay + ey * u;
        const dx = px - qx, dy = py - qy, d2 = dx * dx + dy * dy;
        if (d2 >= RAD * RAD) continue;
        const d = Math.sqrt(d2);
        let nx, ny;
        if (d > 1e-6) { nx = dx / d; ny = dy / d; } else { const l = Math.sqrt(l2); nx = ey / l; ny = -ex / l; }
        const pen = RAD - d;
        Z.x += nx * pen * 0.6; Z.y += ny * pen * 0.6;
        let sx = 0, sy = 0;
        if (sg.k >= 0) { this.oberflaeche(sg.k, qx, qy, tmp); sx = tmp[0]; sy = tmp[1]; }
        const vpx = Z.vx - Z.w * ry - sx, vpy = Z.vy + Z.w * rx - sy;
        const vn = vpx * nx + vpy * ny;
        if (vn >= 0) continue;
        const rn = rx * ny - ry * nx;
        const jn = -1.2 * vn / (1 / M + rn * rn / I);
        Z.vx += nx * jn / M; Z.vy += ny * jn / M; Z.w += rn * jn / I;
        const tx = -ny, ty = nx;
        const vt = vpx * tx + vpy * ty;
        const rt = rx * ty - ry * tx;
        let jt = -vt / (1 / M + rt * rt / I);
        const lim = 0.5 * jn;
        if (jt > lim) jt = lim; else if (jt < -lim) jt = -lim;
        Z.vx += tx * jt / M; Z.vy += ty * jt / M; Z.w += rt * jt / I;
        if (sg.k >= 0) this.stoss(sg.k, qx, qy, -(nx * jn + tx * jt), -(ny * jn + ty * jt));
        if (vn < -500) this.ereignisse.push({ typ: "rumms", x: qx, y: qy, staerke: -vn });
      }
    }

    /* Felsbrocken */
    for (let i = 0; i < L.baelle.length; i++) {
      const bd = L.baelle[i], b = Z.b[i];
      if (b.weg) continue;
      if (!b.wach) { if (Z.x > bd.x - bd.wecken) { b.wach = true; b.vx = bd.vx || 0; } else continue; }
      const mb = bd.m, Ib = 0.4 * mb * bd.r * bd.r;
      b.vy += G * H;
      b.x += b.vx * H; b.y += b.vy * H; b.dreh += b.w * H;
      this.kreisBoden(b, bd.r, mb, Ib, 0.9, false);
      if (b.y > L.killY + 400) { b.weg = true; continue; }
      // gegen Räder
      for (let j = 0; j < Z.r.length; j++) {
        const R = Z.r[j], rr = A.raeder[j][2];
        const dx = R.x - b.x, dy = R.y - b.y, d = Math.hypot(dx, dy), min = rr + bd.r;
        if (d >= min || d < 1e-6) continue;
        const nx = dx / d, ny = dy / d, pen = min - d;
        const ga = mb / (mb + mR);
        R.x += nx * pen * ga; R.y += ny * pen * ga; b.x -= nx * pen * (1 - ga); b.y -= ny * pen * (1 - ga);
        const vn = (R.vx - b.vx) * nx + (R.vy - b.vy) * ny;
        if (vn < 0) {
          const j2 = -1.2 * vn / (1 / mR + 1 / mb);
          R.vx += nx * j2 / mR; R.vy += ny * j2 / mR; b.vx -= nx * j2 / mb; b.vy -= ny * j2 / mb;
        }
      }
      // gegen Karosserie
      for (const [lx, ly] of this.punkte) {
        const rx = lx * c2 - ly * s2, ry = lx * s2 + ly * c2;
        const px = Z.x + rx, py = Z.y + ry;
        const dx = px - b.x, dy = py - b.y, d = Math.hypot(dx, dy), min = bd.r + 4;
        if (d >= min || d < 1e-6) continue;
        const nx = dx / d, ny = dy / d, pen = min - d;
        Z.x += nx * pen * 0.5; Z.y += ny * pen * 0.5; b.x -= nx * pen * 0.5; b.y -= ny * pen * 0.5;
        const vpx = Z.vx - Z.w * ry - b.vx, vpy = Z.vy + Z.w * rx - b.vy;
        const vn = vpx * nx + vpy * ny;
        if (vn >= 0) continue;
        const rn = rx * ny - ry * nx;
        const j2 = -1.2 * vn / (1 / M + rn * rn / I + 1 / mb);
        Z.vx += nx * j2 / M; Z.vy += ny * j2 / M; Z.w += rn * j2 / I;
        b.vx -= nx * j2 / mb; b.vy -= ny * j2 / mb;
      }
      // gegen Kopf
      const [kx, ky, kr] = A.kopf;
      const hx = Z.x + kx * c2 - ky * s2, hy = Z.y + kx * s2 + ky * c2;
      if (Z.status === "laeuft" && Math.hypot(hx - b.x, hy - b.y) < kr + bd.r) this.crash("fels");
    }
  };

  Welt.prototype.crash = function (grund) {
    const Z = this.Z;
    if (Z.status !== "laeuft") return;
    Z.status = "crash"; Z.grund = grund; Z.tEnde = Z.t;
    this.ereignisse.push({ typ: "crash", x: Z.x, y: Z.y });
  };

  Welt.prototype.kopfPos = function () {
    const Z = this.Z, [kx, ky, kr] = this.A.kopf, c = Math.cos(Z.a), s = Math.sin(Z.a);
    return [Z.x + kx * c - ky * s, Z.y + kx * s + ky * c, kr];
  };

  /* Nach jedem Bild: Kopf, Absturz, Ziel, Münzen */
  Welt.prototype.pruefen = function () {
    const Z = this.Z, L = this.L;
    if (Z.status === "laeuft") {
      const [hx, hy, hr] = this.kopfPos();
      const segs = this.kandidaten(hx, hr);
      for (const s of segs) {
        const ex = s.bx - s.ax, ey = s.by - s.ay, l2 = ex * ex + ey * ey;
        if (l2 < 1e-6) continue;
        let u = ((hx - s.ax) * ex + (hy - s.ay) * ey) / l2; u = u < 0 ? 0 : u > 1 ? 1 : u;
        const qx = s.ax + ex * u, qy = s.ay + ey * u;
        if ((hx - qx) ** 2 + (hy - qy) ** 2 < hr * hr) { this.crash("kopf"); break; }
      }
    }
    const kb = L.kill[Math.max(0, Math.min(L.kill.length - 1, Math.floor(Z.x / 200)))];
    if (Z.status === "laeuft" && Z.y > kb) {
      Z.status = "absturz"; Z.tEnde = Z.t; this.ereignisse.push({ typ: "absturz" });
    }
    if (Z.status === "laeuft") {
      const kopfueber = Math.cos(Z.a) < -0.1, langsam = Math.hypot(Z.vx, Z.vy) < 40;
      Z.stillT = kopfueber && langsam ? Z.stillT + DT : 0;
      if (Z.stillT > 1.2) this.crash("kopfueber");
    }
    if (Z.status === "laeuft" && Z.x > L.zielX) {
      Z.status = "ziel"; Z.tEnde = Z.t; this.ereignisse.push({ typ: "ziel" });
    }
    if (Z.status === "laeuft" || Z.status === "ziel") {
      for (let i = 0; i < L.muenzen.length; i++) {
        if (Z.m[i]) continue;
        const [mx, my] = L.muenzen[i];
        let nah = Math.hypot(mx - Z.x, my - Z.y) < 58;
        for (const R of Z.r) if (Math.hypot(mx - R.x, my - R.y) < 44) nah = true;
        if (nah) { Z.m[i] = true; Z.muenzen++; this.ereignisse.push({ typ: "muenze", x: mx, y: my }); }
      }
    }
  };

  const api = { Welt, AUTOS, G, DT };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Physik = api;
})(typeof window !== "undefined" ? window : globalThis);
