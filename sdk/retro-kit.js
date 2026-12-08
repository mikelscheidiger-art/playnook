/*
  Retro-Baukasten für Canvas-Spiele
  ---------------------------------
  Einbinden (nach spiel-sdk.js):
    <script src="../../sdk/retro-kit.js"></script>

  Das Spiel zeichnet in einer festen, kleinen Pixel-Auflösung (z.B. 360 x 640).
  Der Canvas wird ohne Weichzeichnen auf die Fenstergrösse hochgezogen,
  so entsteht der grobe Pixel-Look.

    const L = Retro.leinwand(document.getElementById("c"), 360, 640);
    L.x                      -> 2D-Kontext
    L.pos(ereignis)          -> {x, y} in Spiel-Pixeln (Maus/Finger)
    Retro.text(L.x, "Hallo", 180, 40, { groesse: 16, farbe: "#fff" })
    Retro.sprite([".aa.", "abba"], { a: "#fff", b: "#f00" }, 2) -> Canvas
    Retro.ton.piep(440, 0.1)  Retro.ton.rauschen(0.3)  Retro.ton.umschalten()
    Retro.speicher.lesen("schluessel", 0)  Retro.speicher.schreiben("schluessel", 5)
*/
(function () {
  "use strict";

  function leinwand(c, W, H) {
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    function groesse() {
      const s = Math.min(innerWidth / W, innerHeight / H);
      c.style.width = Math.floor(W * s) + "px";
      c.style.height = Math.floor(H * s) + "px";
    }
    addEventListener("resize", groesse);
    groesse();
    return {
      x, W, H,
      pos(e) {
        const r = c.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
      }
    };
  }

  /* Text mit hartem Pixel-Schatten. schrift: "pixel" (Pixelify Sans) oder "titel" (Press Start 2P) */
  function text(x, s, X, Y, o) {
    o = o || {};
    const gr = o.groesse || 16;
    const fam = o.schrift === "titel" ? "'Press Start 2P'" : "'Pixelify Sans'";
    x.font = (o.dick ? "700 " : "") + gr + "px " + fam + ", monospace";
    x.textAlign = o.ausrichtung || "center";
    x.textBaseline = "middle";
    if (o.schatten !== false) {
      const d = o.schattenAbstand || Math.max(1, Math.round(gr / 8));
      x.fillStyle = o.schatten || "rgba(10,12,30,.85)";
      x.fillText(s, Math.round(X + d), Math.round(Y + d));
    }
    x.fillStyle = o.farbe || "#fff";
    x.fillText(s, Math.round(X), Math.round(Y));
  }

  /* Pixel-Bild aus Textzeilen: jedes Zeichen ist ein Pixel, "." ist durchsichtig */
  function sprite(zeilen, pal, k) {
    k = k || 1;
    const w = Math.max.apply(null, zeilen.map((z) => z.length)), h = zeilen.length;
    const cv = document.createElement("canvas");
    cv.width = w * k; cv.height = h * k;
    const g = cv.getContext("2d");
    zeilen.forEach((z, yy) => {
      for (let xx = 0; xx < z.length; xx++) {
        const ch = z[xx];
        if (ch === "." || ch === " " || !pal[ch]) continue;
        g.fillStyle = pal[ch];
        g.fillRect(xx * k, yy * k, k, k);
      }
    });
    return cv;
  }

  /* Gespeicherte Werte (Rekorde, Einstellungen) */
  const speicher = {
    lesen(k, std) {
      try { const v = localStorage.getItem(k); return v === null ? std : JSON.parse(v); } catch (e) { return std; }
    },
    schreiben(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* privat-Modus */ } }
  };

  /* 8-Bit-Töne mit WebAudio */
  let ac = null, laerm = null;
  const ton = {
    an: speicher.lesen("playnook-ton", true),
    init() {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
      }
      if (ac.state === "suspended") ac.resume();
      return ac;
    },
    umschalten() { ton.an = !ton.an; speicher.schreiben("playnook-ton", ton.an); return ton.an; },
    piep(f, d, typ, vol, f2, verz) {
      if (!ton.an || !ton.init()) return;
      d = d || 0.1;
      const t = ac.currentTime + (verz || 0);
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = typ || "square";
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
      g.gain.setValueAtTime(vol || 0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(t + d + 0.02);
    },
    rauschen(d, vol, freq) {
      if (!ton.an || !ton.init()) return;
      d = d || 0.25;
      if (!laerm) {
        laerm = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const a = laerm.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      }
      const q = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
      q.buffer = laerm;
      f.type = "lowpass"; f.frequency.value = freq || 1800;
      g.gain.setValueAtTime(vol || 0.12, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
      q.connect(f); f.connect(g); g.connect(ac.destination);
      q.start(); q.stop(ac.currentTime + d + 0.02);
    },
    melodie(noten, tempo, typ, vol) {
      (noten || []).forEach((n, i) => { if (n) ton.piep(n, tempo * 0.9, typ || "square", vol || 0.04, null, i * tempo); });
    }
  };

  /* Kleine Hilfen */
  const zufall = (a, b) => a + Math.random() * (b - a);
  const klemmen = (v, a, b) => Math.max(a, Math.min(b, v));

  window.Retro = { leinwand, text, sprite, speicher, ton, zufall, klemmen };
})();
