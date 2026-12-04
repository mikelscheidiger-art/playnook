/*
  Plattform-Logik
  ---------------
  Einfacher "Router" über den Teil nach dem # in der Adresse:
    #/               -> Startseite
    #/favoriten      -> Favoriten
    #/spiel/<id>     -> Spielseite
  So funktioniert alles auch auf GitHub Pages ohne Server-Konfiguration.
*/
{
  const $ = (s) => document.querySelector(s);
  const inhalt = $("#inhalt");
  const spiele = window.SPIELE || [];
  const kategorien = window.KATEGORIEN || [];
  const S = window.Speicher;
  const D = window.Deko;
  const NAME = (window.EINSTELLUNGEN || {}).name || "Playnook";
  for (const el of document.querySelectorAll("[data-name]")) el.textContent = NAME;
  $("#jahr").textContent = new Date().getFullYear();
  D.starten();

  let filterKat = "alle";
  let aktuellesSpiel = null;

  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const finde = (id) => spiele.find((s) => s.id === id);
  const katName = (id) => (kategorien.find((k) => k.id === id) || { name: id }).name;

  /* ---------- Icons ---------- */
  const svg = (inhaltSvg, gefuellt) => `<svg viewBox="0 0 24 24" ${gefuellt ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${inhaltSvg}</svg>`;
  const ICON = {
    herz: svg('<path d="M12 21s-7.5-4.6-9.6-9.3C1 8.4 3.1 4.5 6.9 4.5c2.1 0 3.6 1.1 5.1 3 1.5-1.9 3-3 5.1-3 3.8 0 5.9 3.9 4.5 7.2C19.5 16.4 12 21 12 21z"/>', true),
    voll: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    play: svg('<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/>', true),
    neu: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>'),
    pokal: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>'),
    alle: svg('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
    action: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>'),
    arcade: svg('<path d="M12 4v8M8 20h8a2 2 0 0 0 2-2v-1a3 3 0 0 0-3-3H9a3 3 0 0 0-3 3v1a2 2 0 0 0 2 2z"/><circle cx="12" cy="4" r="2.4"/>'),
    geschick: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>'),
    puzzle: svg('<path d="M10 3h4v2.5a1.5 1.5 0 1 0 3 0V3h4v7h-2.5a1.5 1.5 0 1 0 0 3H21v8h-7v-2.5a1.5 1.5 0 1 0-3 0V21H3v-8h2.5a1.5 1.5 0 1 0 0-3H3V3h7z"/>'),
    klassiker: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    weihnachten: svg('<path d="M12 2l3 5h-2l4 6h-2.5l3.5 5H6l3.5-5H7l4-6H9z"/><path d="M12 18v4"/>'),
    "zwei-spieler": svg('<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0M14 20a4 4 0 0 1 7.5-1.5"/>'),
  };
  const katFarbe = (i) => { const f = D.thema.kat; return f[i % f.length]; };
  const katIcon = (id) => ICON[id] || ICON.klassiker;

  /* ---------- Bausteine ---------- */
  function karte(s, i = 0, gross = false) {
    return `<a class="karte${gross ? " gross" : ""}" href="#/spiel/${esc(s.id)}" style="--farbe:${esc(s.farbe || "#e63946")};--i:${i}">
      <span class="karte-bild"><img src="${esc(s.thumbnail)}" alt="" loading="lazy"><span class="glanz"></span></span>
      ${s.neu ? '<span class="badge">Neu</span>' : ""}
      <span class="name">${esc(s.titel)}</span>
    </a>`;
  }
  function mini(s, zusatz) {
    return `<a class="mini" href="#/spiel/${esc(s.id)}" style="--farbe:${esc(s.farbe || "#e63946")}">
      <img src="${esc(s.thumbnail)}" alt="" loading="lazy">
      <span><b>${esc(s.titel)}</b><small>${zusatz || esc(s.kategorien.map(katName).join(" · "))}</small></span>
      <i class="mini-play">${ICON.play}</i>
    </a>`;
  }
  const platzhalter = (i) => `<div class="platzhalter" style="--i:${i}">${D.platzhalterBild()}<span>Neues Spiel kommt bald</span></div>`;

  function reihe(titel, icon, liste) {
    return `<section class="abschnitt"><h2>${icon}${esc(titel)}</h2><div class="reihe">${liste.map((s, i) => karte(s, i)).join("")}</div></section>`;
  }

  function chips() {
    return `<nav class="chips" aria-label="Kategorien">${[{ id: "alle", name: "Alle Spiele" }, ...kategorien]
      .map((k) => `<button class="chip${k.id === filterKat ? " an" : ""}" data-kat="${esc(k.id)}" aria-pressed="${k.id === filterKat}">${katIcon(k.id)}${esc(k.name)}</button>`)
      .join("")}</nav>`;
  }

  function raster(liste, mitPlatzhaltern, ersteGross) {
    const html = liste.map((s, i) => karte(s, i, ersteGross && i === 0)).join("");
    return `<div class="raster"${mitPlatzhaltern ? " data-fuellen" : ""}>${html}</div>`;
  }

  /* Letzte Reihe des Rasters mit "Kommt bald"-Kisten auffüllen, damit nichts leer wirkt */
  function rasterFuellen() {
    for (const r of document.querySelectorAll(".raster[data-fuellen]")) {
      const spalten = getComputedStyle(r).gridTemplateColumns.split(" ").filter(Boolean).length || 1;
      if (r.dataset.spalten === String(spalten)) continue; // nichts geändert
      r.dataset.spalten = spalten;
      for (const p of r.querySelectorAll(".platzhalter")) p.remove();
      let zellen = 0;
      for (const k of r.children) zellen += k.classList.contains("gross") ? 4 : 1;
      const reihen = Math.max(Math.ceil(zellen / spalten), r.querySelector(".gross") ? 2 : 1);
      const fehlen = reihen * spalten - zellen; // Reihen ganz auffüllen
      let html = "";
      for (let i = 0; i < fehlen; i++) html += platzhalter(r.children.length + i);
      r.insertAdjacentHTML("beforeend", html);
    }
  }
  let fuellTimer;
  window.addEventListener("resize", () => { clearTimeout(fuellTimer); fuellTimer = setTimeout(rasterFuellen, 120); });

  /* ---------- Seitenleiste ---------- */
  function seitenleiste() {
    const box = $("#seitenKats");
    if (!box) return;
    box.innerHTML = kategorien.map((k, i) => {
      const n = spiele.filter((s) => s.kategorien.includes(k.id)).length;
      return `<button type="button" class="seiten-kat" data-kat="${esc(k.id)}" style="--farbe:${katFarbe(i)}"><span class="seiten-kat-icon">${katIcon(k.id)}</span>${esc(k.name)}<small>${n}</small></button>`;
    }).join("");
    const t = D.thema;
    $("#seitenSaison").innerHTML = `<span class="saison-zeichen">${D.saisonFigur() || t.zeichen}</span>
      <b>${esc(t.name)}</b><small>${esc(D.feiertagsText())}</small>
      <a href="#saisonWahl" class="saison-aendern">Jahreszeit ändern</a>`;
  }
  function seitenleisteMarkieren() {
    const h = location.hash;
    const route = h === "#/favoriten" ? "favoriten" : h === "#/neuigkeiten" ? "neuigkeiten" : /^#\/spiel\//.test(h) ? "" : "start";
    for (const a of document.querySelectorAll("[data-route]")) a.classList.toggle("an", a.dataset.route === route);
    for (const k of document.querySelectorAll(".seiten-kat")) k.classList.toggle("an", route === "start" && k.dataset.kat === filterKat);
  }
  const seitenBox = $(".seitenleiste");
  if (seitenBox) seitenBox.addEventListener("click", (e) => {
    const k = e.target.closest("[data-kat]");
    if (k) { if (document.body.classList.contains("startseite")) kategorieWaehlen(k.dataset.kat, true); else { filterKat = k.dataset.kat; location.hash = "#/"; } return; }
    if (e.target.closest(".saison-aendern")) { e.preventDefault(); $("#saisonWahl").scrollIntoView({ behavior: D.ruhig ? "auto" : "smooth", block: "center" }); }
  });

  /* Spielstand-Box */
  function spielstand() {
    const rekorde = spiele.filter((s) => S.rekord(s.id) > 0).length;
    const runden = spiele.reduce((n, s) => n + S.anzahlGespielt(s.id), 0);
    return `<div class="stand">
      <h3>${ICON.pokal}Dein Spielstand</h3>
      <div class="stand-werte">
        <span><b>${runden}</b>Runden</span>
        <span><b>${rekorde}</b>Rekorde</span>
        <span><b>${S.favoriten().length}</b>Favoriten</span>
      </div>
    </div>`;
  }

  /* ---------- Startseite ---------- */
  function startseite() {
    aktuellesSpiel = null;
    document.title = `${NAME}: Gratis Browserspiele`;
    document.body.classList.add("startseite");

    const gefiltert = spiele.filter((s) => filterKat === "alle" || s.kategorien.includes(filterKat));
    const zuletzt = S.zuletzt().map(finde).filter(Boolean);
    const favoriten = S.favoriten().map(finde).filter(Boolean);
    // Weihnachtsspiele nur in der Weihnachtszeit als "Spiel der Woche" zeigen
    const passt = (s) => D.saison === "weihnachten" || !s.kategorien.includes("weihnachten");
    const held = spiele.find((s) => s.neu && passt(s)) || spiele.find(passt) || spiele[0];
    let html = "";

    if (held) {
      const marke = D.feiertagsText() || "Spiel der Woche";
      html += `<div class="oben"><div class="hero-huelle"><section class="hero">
        ${D.szene()}
        <div class="hero-text">
          <span class="marke"><i></i>${esc(marke)}</span>
          <h1>${esc(held.titel)}</h1>
          <p>${esc(held.beschreibung)}</p>
          <div class="hero-aktionen">
            <a class="knopf-gross" href="#/spiel/${esc(held.id)}">${ICON.play}Jetzt spielen</a>
            ${S.rekord(held.id) ? `<span class="hero-rekord">${ICON.pokal}Dein Rekord: <b>${S.rekord(held.id)}</b></span>` : ""}
          </div>
        </div>
        <a class="hero-bild" href="#/spiel/${esc(held.id)}" aria-label="${esc(held.titel)} spielen">
          <img src="${esc(held.thumbnail)}" alt=""><span class="glanz"></span>
          <span class="hero-play">${ICON.play}</span>
        </a>
      </section></div>
      <aside class="seiten-spalte">
        <div class="spalte-box">
          <h3>${zuletzt.length ? ICON.neu + "Weiterspielen" : ICON.action + "Neu &amp; heiss"}</h3>
          <div class="mini-liste">${(zuletzt.length ? zuletzt : spiele.filter((s) => s !== held).sort((a, b) => (b.neu ? 1 : 0) - (a.neu ? 1 : 0))).slice(0, 4)
            .map((s) => mini(s, S.rekord(s.id) ? `Rekord: ${S.rekord(s.id)}` : "")).join("")}</div>
        </div>
        ${D.weihnachtsBox()}
        ${spielstand()}
      </aside></div>`;
    }

    html += `<section class="abschnitt" id="alle"><h2>${filterKat === "alle" ? ICON.alle : katIcon(filterKat)}<span id="rasterTitel">${filterKat === "alle" ? "Alle Spiele" : esc(katName(filterKat))}</span></h2>
      ${chips()}
      <div id="rasterBox">${gefiltert.length ? raster(gefiltert, true, filterKat === "alle") : '<p class="leer">In dieser Kategorie gibt es noch kein Spiel. Bald!</p>'}</div>
    </section>`;

    html += `<section class="abschnitt"><h2>${ICON.klassiker}Kategorien entdecken</h2><div class="kat-raster">${kategorien.map((k, i) => {
      const n = spiele.filter((s) => s.kategorien.includes(k.id)).length;
      return `<button class="kat-kachel" data-kat="${esc(k.id)}" style="--farbe:${katFarbe(i)};--i:${i}">
        <span class="kat-icon">${katIcon(k.id)}</span>
        <span class="kat-name">${esc(k.name)}</span>
        <span class="kat-zahl">${n ? `${n} ${n === 1 ? "Spiel" : "Spiele"}` : "Bald"}</span>
        <span class="glanz"></span>
      </button>`;
    }).join("")}</div></section>`;

    if (favoriten.length) html += `<section class="abschnitt"><h2>${ICON.herz}Deine Favoriten</h2>${raster(favoriten, false)}</section>`;
    inhalt.innerHTML = html;
    D.parallax($(".hero"));
    rasterFuellen();
  }

  /* Nur das Raster neu zeichnen, wenn eine Kategorie gewählt wird */
  function kategorieWaehlen(id, scrollen) {
    filterKat = id;
    if (!document.body.classList.contains("startseite")) { location.hash = "#/"; return; }
    const gefiltert = spiele.filter((s) => id === "alle" || s.kategorien.includes(id));
    $("#rasterBox").innerHTML = gefiltert.length ? raster(gefiltert, true, id === "alle") : '<p class="leer">In dieser Kategorie gibt es noch kein Spiel. Bald!</p>';
    rasterFuellen();
    seitenleisteMarkieren();
    $("#rasterTitel").textContent = id === "alle" ? "Alle Spiele" : katName(id);
    $("#rasterTitel").previousElementSibling.outerHTML = id === "alle" ? ICON.alle : katIcon(id);
    for (const c of document.querySelectorAll(".chip")) {
      c.classList.toggle("an", c.dataset.kat === id);
      c.setAttribute("aria-pressed", c.dataset.kat === id);
    }
    if (scrollen) $("#alle").scrollIntoView({ behavior: D.ruhig ? "auto" : "smooth" });
  }

  /* ---------- Favoriten ---------- */
  function favoritenSeite() {
    aktuellesSpiel = null;
    document.title = `Favoriten – ${NAME}`;
    document.body.classList.remove("startseite");
    const favs = S.favoriten().map(finde).filter(Boolean);
    inhalt.innerHTML = `<section class="abschnitt seite-kopf"><h1>${ICON.herz}Deine Favoriten</h1>
      ${favs.length ? raster(favs, true) : `<div class="leer-box">${ICON.herz}<p>Noch keine Favoriten. Klick bei einem Spiel auf <b>Merken</b>, dann erscheint es hier.</p><a class="knopf-gross klein" href="#/">Spiele entdecken</a></div>`}
    </section>
    <section class="abschnitt"><h2>${ICON.alle}Spiele entdecken</h2>${raster(spiele.filter((s) => !favs.includes(s)), true)}</section>`;
    rasterFuellen();
  }

  /* ---------- Versionen / Neuigkeiten ---------- */
  const versionen = window.VERSIONEN || [];
  const aktuelleVersion = versionen[0] ? versionen[0].version : "";
  const GESEHEN_KEY = "playnook-version-gesehen";
  const ART = { neu: "Neu", besser: "Verbessert", fix: "Behoben" };
  const datumText = (d) => { const [j, m, t] = String(d).split("-").map(Number); return j ? new Date(j, m - 1, t).toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" }) : ""; };
  function versionAnzeigen() {
    const el = $("#version");
    if (!el || !aktuelleVersion) return;
    let gesehen = null;
    try { gesehen = localStorage.getItem(GESEHEN_KEY); } catch (e) {}
    el.innerHTML = `Version ${esc(aktuelleVersion)}${gesehen !== aktuelleVersion ? '<span class="version-neu">Neu</span>' : ""}`;
  }
  function neuigkeitenSeite() {
    aktuellesSpiel = null;
    document.title = `Neuigkeiten – ${NAME}`;
    document.body.classList.remove("startseite");
    try { localStorage.setItem(GESEHEN_KEY, aktuelleVersion); } catch (e) {}
    versionAnzeigen();
    const neustes = spiele.find((s) => s.neu) || spiele[0];
    inhalt.innerHTML = `<div class="news-layout"><section class="abschnitt seite-kopf neuigkeiten">
      <h1>${ICON.klassiker}Neuigkeiten</h1>
      <p class="neuigkeiten-intro">Was sich auf ${esc(NAME)} verändert hat. Aktuell: <b>Version ${esc(aktuelleVersion)}</b></p>
      <ol class="versionen">${versionen.map((v, i) => `
        <li class="version${i === 0 ? " aktuell" : ""}" style="--i:${i}">
          <div class="version-kopf">
            <span class="version-nr">v${esc(v.version)}</span>
            ${i === 0 ? '<span class="version-marke">Aktuell</span>' : ""}
            <time datetime="${esc(v.datum)}">${esc(datumText(v.datum))}</time>
          </div>
          <h2>${esc(v.titel)}</h2>
          <ul>${(v.aenderungen || []).map((a) => `<li><span class="art art-${esc(a.art)}">${esc(ART[a.art] || a.art)}</span><span>${esc(a.text)}</span></li>`).join("")}</ul>
        </li>`).join("")}
      </ol>
    </section>
    <aside class="seiten-spalte news-spalte">
      <div class="spalte-box blick">
        <h3>${ICON.alle}Auf einen Blick</h3>
        <div class="stand-werte">
          <span><b>${spiele.length}</b>Spiele</span>
          <span><b>${kategorien.length}</b>Kategorien</span>
          <span><b>${versionen.length}</b>Versionen</span>
        </div>
      </div>
      ${neustes ? `<div class="spalte-box"><h3>${ICON.action}Zuletzt neu</h3><div class="mini-liste">${spiele.filter((s) => s.neu).slice(0, 4).map((s) => mini(s)).join("")}</div></div>` : ""}
      ${spielstand()}
    </aside></div>`;
  }
  versionAnzeigen();

  /* ---------- Spielseite ---------- */
  function spielseite(id) {
    const s = finde(id);
    if (!s) { location.hash = "#/"; return; }
    aktuellesSpiel = id;
    document.title = `${s.titel} – ${NAME}`;
    document.body.classList.remove("startseite");
    S.spielGeoeffnet(id);

    const fav = S.istFavorit(id);
    let aehnlich = spiele.filter((x) => x.id !== id && x.kategorien.some((k) => s.kategorien.includes(k)));
    if (aehnlich.length < 6) aehnlich = aehnlich.concat(spiele.filter((x) => x.id !== id && !aehnlich.includes(x)));

    inhalt.innerHTML = `<div class="spiel-layout">
      <section class="spielbereich">
        <div class="buehne" id="buehne" style="--farbe:${esc(s.farbe || "#e63946")}">
          <button class="cover" id="cover" aria-label="${esc(s.titel)} starten">
            <img class="cover-hg" src="${esc(s.thumbnail)}" alt="">
            <span class="cover-mitte">
              <img class="cover-bild" src="${esc(s.thumbnail)}" alt="">
              <span class="cover-titel">${esc(s.titel)}</span>
              <span class="cover-knopf">${ICON.play}Spielen</span>
            </span>
          </button>
        </div>
        <div class="leiste">
          <div class="leiste-titel">
            <img src="${esc(s.thumbnail)}" alt="">
            <div>
              <h1>${esc(s.titel)}</h1>
              <p class="kats">${s.kategorien.map((k) => `<a href="#/" data-kat-link="${esc(k)}">${esc(katName(k))}</a>`).join("")}</p>
            </div>
          </div>
          <div class="werte">
            <span class="wert">${ICON.pokal}Rekord<b id="rekord">${S.rekord(id)}</b></span>
            <span class="wert">${ICON.neu}Runden<b id="runden">${S.anzahlGespielt(id)}</b></span>
            <button class="knopf herz${fav ? " an" : ""}" id="favKnopf" aria-pressed="${fav}">${ICON.herz}<span>${fav ? "Favorit" : "Merken"}</span></button>
            <button class="knopf" id="neuKnopf" title="Neu laden">${ICON.neu}<span class="nur-gross">Neu laden</span></button>
            <button class="knopf" id="vollKnopf" title="Vollbild">${ICON.voll}<span class="nur-gross">Vollbild</span></button>
          </div>
        </div>
        <div class="info">
          <div><h2>Über das Spiel</h2><p>${esc(s.beschreibung)}</p></div>
          <div><h2>Steuerung</h2><p>${esc(s.steuerung)}</p></div>
        </div>
      </section>
      <aside class="seiten-spalte spiel-spalte">
        <div class="spalte-box"><h3>${ICON.action}Das könnte dir gefallen</h3>
          <div class="mini-liste">${aehnlich.slice(0, 6).map((x) => mini(x, S.rekord(x.id) ? `Rekord: ${S.rekord(x.id)}` : "")).join("")}</div>
        </div>
      </aside></div>
      <section class="abschnitt"><h2>${ICON.alle}Alle Spiele</h2>${raster(spiele.filter((x) => x.id !== id), true)}</section>`;
    rasterFuellen();
  }

  /* Spiel erst laden, wenn man auf "Spielen" klickt (wie bei Poki) */
  function spielStarten() {
    const s = finde(aktuellesSpiel);
    const b = $("#buehne");
    if (!s || !b) return;
    b.classList.add("laedt");
    b.insertAdjacentHTML("beforeend", `<span class="lader"><i></i><i></i><i></i></span>
      <iframe id="spielframe" src="${esc(s.url)}" title="${esc(s.titel)}" allow="fullscreen; autoplay; gamepad"></iframe>`);
    const f = $("#spielframe");
    f.addEventListener("load", () => {
      b.classList.remove("laedt");
      b.classList.add("laeuft");
      setTimeout(() => { const c = $("#cover"); if (c) c.remove(); }, 500);
      f.focus();
    }, { once: true });
  }

  /* ---------- Router mit Seitenübergang ---------- */
  function zeichneRoute(ohneScrollen) {
    const h = location.hash;
    const m = h.match(/^#\/spiel\/([\w-]+)/);
    if (m) spielseite(m[1]);
    else if (h === "#/favoriten") favoritenSeite();
    else if (h === "#/neuigkeiten") neuigkeitenSeite();
    else startseite();
    favZahl();
    seitenleisteMarkieren();
    if (ohneScrollen !== true) window.scrollTo(0, 0);
  }
  function route() {
    if (document.startViewTransition && !D.ruhig) document.startViewTransition(zeichneRoute);
    else zeichneRoute();
  }
  window.addEventListener("hashchange", route);

  function favZahl() {
    const n = S.favoriten().length;
    const z = $("#favZahl");
    z.textContent = n;
    z.hidden = !n;
  }

  /* ---------- Klicks ---------- */
  inhalt.addEventListener("click", (e) => {
    const kat = e.target.closest("[data-kat]");
    if (kat) { kategorieWaehlen(kat.dataset.kat, kat.classList.contains("kat-kachel")); return; }

    const katLink = e.target.closest("[data-kat-link]");
    if (katLink) { filterKat = katLink.dataset.katLink; return; } // Link führt zur Startseite mit Filter

    if (e.target.closest("#cover")) { spielStarten(); return; }

    const favK = e.target.closest("#favKnopf");
    if (favK) {
      const an = S.favoritUmschalten(aktuellesSpiel);
      favK.classList.toggle("an", an);
      favK.setAttribute("aria-pressed", an);
      favK.querySelector("span").textContent = an ? "Favorit" : "Merken";
      favK.classList.remove("pop"); void favK.offsetWidth; favK.classList.add("pop");
      if (an) { const r = favK.getBoundingClientRect(); D.konfetti(r.left + r.width / 2, r.top + r.height / 2, 40); }
      meldung(an ? "Zu den Favoriten hinzugefügt" : "Aus den Favoriten entfernt");
      favZahl();
    }
    if (e.target.closest("#neuKnopf")) {
      const f = $("#spielframe");
      if (f) f.src = f.src; else spielStarten();
    }
    if (e.target.closest("#vollKnopf")) {
      const b = $("#buehne");
      if (!$("#spielframe")) spielStarten();
      if (document.fullscreenElement) document.exitFullscreen();
      else if (b.requestFullscreen) b.requestFullscreen().catch(() => meldung("Vollbild geht hier leider nicht"));
    }
  });

  /* ---------- Live-Suche mit Vorschlägen ---------- */
  const sucheFeld = $("#suche");
  const liste = $("#vorschlaege");
  let auswahl = -1;
  function treffer(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    return spiele.filter((s) => s.titel.toLowerCase().includes(q) || s.beschreibung.toLowerCase().includes(q) || s.kategorien.some((k) => katName(k).toLowerCase().includes(q)));
  }
  function vorschlaegeZeigen() {
    const q = sucheFeld.value;
    const t = treffer(q);
    auswahl = t.length ? 0 : -1;
    if (!q.trim()) { liste.hidden = true; return; }
    liste.innerHTML = t.length
      ? t.slice(0, 6).map((s, i) => `<a class="vorschlag${i === 0 ? " aktiv" : ""}" href="#/spiel/${esc(s.id)}" role="option">
          <img src="${esc(s.thumbnail)}" alt=""><span><b>${esc(s.titel)}</b><small>${s.kategorien.map((k) => esc(katName(k))).join(" · ")}</small></span></a>`).join("")
      : `<p class="kein-treffer">Kein Spiel gefunden für «${esc(q.trim())}»</p>`;
    liste.hidden = false;
  }
  sucheFeld.addEventListener("input", vorschlaegeZeigen);
  sucheFeld.addEventListener("focus", vorschlaegeZeigen);
  sucheFeld.addEventListener("keydown", (e) => {
    const eintraege = [...liste.querySelectorAll(".vorschlag")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!eintraege.length) return;
      e.preventDefault();
      auswahl = (auswahl + (e.key === "ArrowDown" ? 1 : -1) + eintraege.length) % eintraege.length;
      eintraege.forEach((el, i) => el.classList.toggle("aktiv", i === auswahl));
    } else if (e.key === "Enter" && eintraege[auswahl]) {
      location.hash = eintraege[auswahl].getAttribute("href");
      sucheSchliessen();
    } else if (e.key === "Escape") sucheSchliessen();
  });
  function sucheSchliessen() { liste.hidden = true; sucheFeld.value = ""; sucheFeld.blur(); }
  liste.addEventListener("click", (e) => { if (e.target.closest(".vorschlag")) sucheSchliessen(); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".suche")) liste.hidden = true; });
  // Taste "/" springt in die Suche
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== sucheFeld && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault(); sucheFeld.focus();
    }
  });

  /* ---------- Nachrichten vom Spiel (SDK) ---------- */
  window.addEventListener("message", (e) => {
    const f = $("#spielframe");
    if (!f || e.source !== f.contentWindow) return;   // nur das aktuelle Spiel
    const d = e.data;
    if (!d || d.quelle !== "playnook" || !aktuellesSpiel) return;

    if (d.typ === "start") {
      S.rundeGespielt(aktuellesSpiel);
      zaehlen($("#runden"), S.anzahlGespielt(aktuellesSpiel));
    }
    if (d.typ === "ende") {
      const punkte = Math.max(0, Math.floor(d.punkte));
      if (S.punkteMelden(aktuellesSpiel, punkte) && punkte > 0) {
        meldung(`Neuer Rekord: ${punkte} Punkte!`, true);
        const r = $("#buehne").getBoundingClientRect();
        D.konfetti(r.left + r.width / 2, r.top + r.height / 3, 160);
      }
      zaehlen($("#rekord"), S.rekord(aktuellesSpiel));
    }
  });

  /* Zahl hochzählen lassen */
  function zaehlen(el, ziel) {
    if (!el) return;
    const start = +el.textContent || 0;
    if (D.ruhig || start === ziel) { el.textContent = ziel; return; }
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min(1, (t - t0) / 600);
      el.textContent = Math.round(start + (ziel - start) * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
    el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
  }

  /* Spielstand wurde beim Anmelden/Abmelden ausgetauscht (js/konto.js) */
  window.addEventListener("speicher-geaendert", () => {
    if (aktuellesSpiel) {
      // Spielseite nicht neu zeichnen, sonst würde das laufende Spiel neu starten
      const fav = S.istFavorit(aktuellesSpiel);
      const k = $("#favKnopf");
      if (k) {
        k.classList.toggle("an", fav);
        k.setAttribute("aria-pressed", fav);
        k.querySelector("span").textContent = fav ? "Favorit" : "Merken";
      }
      const r = $("#rekord"), n = $("#runden");
      if (r) r.textContent = S.rekord(aktuellesSpiel);
      if (n) n.textContent = S.anzahlGespielt(aktuellesSpiel);
      favZahl();
    } else zeichneRoute(true);
  });
  /* Jahreszeit wurde im Footer gewechselt: Startseite neu zeichnen */
  window.addEventListener("saison-geaendert", () => {
    seitenleiste();
    if (!aktuellesSpiel) zeichneRoute(true);
    meldung(`Design: ${D.thema.name}`);
  });
  window.addEventListener("playnook-meldung", (e) => meldung(e.detail));

  let toastTimer;
  function meldung(text, gold) {
    const t = $("#toast");
    t.textContent = text;
    t.classList.toggle("gold", !!gold);
    t.classList.add("zeigen");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("zeigen"), 2400);
  }

  seitenleiste();
  zeichneRoute();
}
