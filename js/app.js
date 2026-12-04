/*
  Plattform-Logik
  ---------------
  Einfacher "Router" über den Teil nach dem # in der Adresse:
    #/               -> Startseite
    #/favoriten      -> Favoriten
    #/neuigkeiten    -> Versionen und Änderungen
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
  const svg = (pfad, gefuellt) => `<svg viewBox="0 0 24 24" ${gefuellt ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${pfad}</svg>`;
  const ICON = {
    herz: svg('<path d="M12 20.5s-7.5-4.6-9.4-9.2C1.3 8 3.3 4.5 6.9 4.5c2 0 3.5 1 5.1 3 1.6-2 3.1-3 5.1-3 3.6 0 5.6 3.5 4.3 6.8-1.9 4.6-9.4 9.2-9.4 9.2z"/>', true),
    herzLeer: svg('<path d="M12 20.5s-7.5-4.6-9.4-9.2C1.3 8 3.3 4.5 6.9 4.5c2 0 3.5 1 5.1 3 1.6-2 3.1-3 5.1-3 3.6 0 5.6 3.5 4.3 6.8-1.9 4.6-9.4 9.2-9.4 9.2z"/>'),
    voll: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    play: svg('<path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.6-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8z"/>', true),
    neu: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>'),
    pokal: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>'),
    pfeil: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    stern: svg('<path d="M12 3l2.4 5.1 5.6.7-4.1 3.9 1 5.5L12 15.6 7.1 18.2l1-5.5L4 8.8l5.6-.7z"/>'),
    funke: svg('<path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5z"/><path d="M19 15.5c.3 1.8 1.2 2.7 3 3-1.8.3-2.7 1.2-3 3-.3-1.8-1.2-2.7-3-3 1.8-.3 2.7-1.2 3-3z"/>', true),
    alle: svg('<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>'),
    action: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>'),
    arcade: svg('<path d="M12 4v8M8 20h8a2 2 0 0 0 2-2v-1a3 3 0 0 0-3-3H9a3 3 0 0 0-3 3v1a2 2 0 0 0 2 2z"/><circle cx="12" cy="4" r="2.4"/>'),
    geschick: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>'),
    puzzle: svg('<path d="M10 3h4v2.5a1.5 1.5 0 1 0 3 0V3h4v7h-2.5a1.5 1.5 0 1 0 0 3H21v8h-7v-2.5a1.5 1.5 0 1 0-3 0V21H3v-8h2.5a1.5 1.5 0 1 0 0-3H3V3h7z"/>'),
    klassiker: svg('<path d="M12 3l2.4 5.1 5.6.7-4.1 3.9 1 5.5L12 15.6 7.1 18.2l1-5.5L4 8.8l5.6-.7z"/>'),
    weihnachten: svg('<path d="M12 2l3 5h-2l4 6h-2.5l3.5 5H6l3.5-5H7l4-6H9z"/><path d="M12 18v4"/>'),
    "zwei-spieler": svg('<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0M14 20a4 4 0 0 1 7.5-1.5"/>')
  };
  const KAT_FARBEN = ["#ff4d5e", "#2fd4a3", "#8b7cff", "#ffb547", "#4ea8ff", "#ff6fb5", "#2cc5d6"];
  const katIcon = (id) => ICON[id] || ICON.klassiker;
  const bild = (s, gross) => `<img src="${esc(s.thumbnail)}" alt="" width="${gross ? 480 : 240}" height="${gross ? 480 : 240}" loading="lazy" decoding="async">`;

  /* ---------- Bausteine ---------- */
  function karte(s, i = 0) {
    return `<a class="karte" href="#/spiel/${esc(s.id)}" style="--farbe:${esc(s.farbe || "#ff4d5e")};--i:${i}">
      <span class="karte-bild">${bild(s)}${s.neu ? '<span class="badge">Neu</span>' : ""}</span>
      <span class="karte-text"><b>${esc(s.titel)}</b><small>${esc(s.kategorien.map(katName).slice(0, 2).join(" · "))}</small></span>
    </a>`;
  }
  const baldKarte = () => `<div class="karte bald" aria-hidden="true"><span class="karte-bild">${ICON.funke}<span>Bald mehr</span></span>
    <span class="karte-text"><b>Neue Spiele</b><small>sind in Arbeit</small></span></div>`;
  function raster(liste, mitBald) {
    return `<div class="raster">${liste.map(karte).join("")}${mitBald ? baldKarte() : ""}</div>`;
  }
  function kopfzeile(titel, icon, zusatz = "") {
    return `<div class="abschnitt-kopf"><h2>${icon}<span>${esc(titel)}</span></h2>${zusatz}</div>`;
  }
  function chips() {
    return `<nav class="chips" aria-label="Kategorien">${[{ id: "alle", name: "Alle" }, ...kategorien]
      .map((k) => `<button class="chip${k.id === filterKat ? " an" : ""}" data-kat="${esc(k.id)}" aria-pressed="${k.id === filterKat}">${esc(k.name)}</button>`)
      .join("")}</nav>`;
  }
  const gefiltert = () => spiele.filter((s) => filterKat === "alle" || s.kategorien.includes(filterKat));
  const leerText = '<p class="leer">In dieser Kategorie gibt es noch kein Spiel. Bald!</p>';

  /* ---------- Startseite ---------- */
  function startseite() {
    aktuellesSpiel = null;
    document.title = `${NAME}: Gratis Browserspiele`;
    // Weihnachtsspiele nur in der Weihnachtszeit als Spiel der Woche
    const passt = (s) => D.saison === "weihnachten" || !s.kategorien.includes("weihnachten");
    const held = spiele.find((s) => s.neu && passt(s)) || spiele.find(passt) || spiele[0];
    const zuletzt = S.zuletzt().map(finde).filter(Boolean);
    const favoriten = S.favoriten().map(finde).filter(Boolean);
    let html = "";

    if (held) {
      const fav = S.istFavorit(held.id), rekord = S.rekord(held.id);
      html += `<section class="hero" style="--farbe:${esc(held.farbe || "#ff4d5e")}">
        <div class="hero-himmel" aria-hidden="true"><span class="mond"></span><canvas class="himmel"></canvas>${D.szene()}</div>
        <div class="hero-innen">
          <div class="hero-text">
            <span class="marke">${ICON.funke}${esc(D.feiertagsText())}</span>
            <h1>${esc(held.titel)}</h1>
            <p>${esc(held.beschreibung)}</p>
            <div class="hero-aktionen">
              <a class="knopf-gross" href="#/spiel/${esc(held.id)}">${ICON.play}Jetzt spielen</a>
              <button class="knopf-glas herz${fav ? " an" : ""}" data-fav="${esc(held.id)}" aria-pressed="${fav}">${fav ? ICON.herz : ICON.herzLeer}<span>${fav ? "Gemerkt" : "Merken"}</span></button>
            </div>
            ${rekord ? `<p class="hero-rekord">${ICON.pokal}Dein Rekord: <b>${rekord}</b></p>` : ""}
          </div>
          <a class="hero-bild" href="#/spiel/${esc(held.id)}" aria-label="${esc(held.titel)} spielen">
            <img src="${esc(held.thumbnail)}" alt="" width="480" height="480" fetchpriority="high">
            <span class="hero-play">${ICON.play}</span>
          </a>
        </div>
      </section>`;
    }

    html += `<div class="seite">`;
    if (zuletzt.length) {
      html += `<section class="abschnitt">${kopfzeile("Weiterspielen", ICON.neu)}
        <div class="reihe">${zuletzt.map((s) => `<a class="mini" href="#/spiel/${esc(s.id)}" style="--farbe:${esc(s.farbe || "#ff4d5e")}">
          ${bild(s)}<span><b>${esc(s.titel)}</b><small>${S.rekord(s.id) ? `Rekord ${S.rekord(s.id)}` : esc(katName(s.kategorien[0]))}</small></span>${ICON.play}</a>`).join("")}</div>
      </section>`;
    }

    const liste = gefiltert();
    html += `<section class="abschnitt" id="alle">${kopfzeile("Alle Spiele", ICON.alle, `<span class="zaehler" id="zaehler">${liste.length} ${liste.length === 1 ? "Spiel" : "Spiele"}</span>`)}
      ${chips()}
      <div id="rasterBox">${liste.length ? raster(liste, filterKat === "alle") : leerText}</div>
    </section>`;

    html += `<section class="abschnitt">${kopfzeile("Kategorien", ICON.stern)}<div class="kat-raster">${kategorien.map((k, i) => {
      const n = spiele.filter((s) => s.kategorien.includes(k.id)).length;
      return `<button class="kat-kachel" data-kat="${esc(k.id)}" style="--farbe:${KAT_FARBEN[i % KAT_FARBEN.length]}">
        <span class="kat-icon">${katIcon(k.id)}</span>
        <span><b>${esc(k.name)}</b><small>${n ? `${n} ${n === 1 ? "Spiel" : "Spiele"}` : "Bald"}</small></span>
      </button>`;
    }).join("")}</div></section>`;

    if (favoriten.length) html += `<section class="abschnitt">${kopfzeile("Deine Favoriten", ICON.herz, '<a class="mehr" href="#/favoriten">Alle ansehen' + ICON.pfeil + "</a>")}${raster(favoriten.slice(0, 12), false)}</section>`;
    html += `</div>`;
    inhalt.innerHTML = html;
    D.himmel($(".hero"));
  }

  /* Nur das Raster neu zeichnen, wenn eine Kategorie gewählt wird */
  function kategorieWaehlen(id, scrollen) {
    filterKat = id;
    if (!$("#rasterBox")) { location.hash = "#/"; return; }
    const liste = gefiltert();
    $("#rasterBox").innerHTML = liste.length ? raster(liste, id === "alle") : leerText;
    $("#zaehler").textContent = `${liste.length} ${liste.length === 1 ? "Spiel" : "Spiele"}`;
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
    const favs = S.favoriten().map(finde).filter(Boolean);
    const andere = spiele.filter((s) => !favs.includes(s));
    inhalt.innerHTML = `<div class="seite">
      <header class="seite-kopf"><h1>Deine Favoriten</h1><p>${favs.length ? `${favs.length} gemerkte ${favs.length === 1 ? "Spiel" : "Spiele"}` : "Hier landen die Spiele, die du dir merkst."}</p></header>
      ${favs.length ? raster(favs, false) : `<div class="leer-box">${ICON.herzLeer}<div><b>Noch keine Favoriten</b><p>Klick bei einem Spiel auf <b>Merken</b>, dann erscheint es hier.</p></div><a class="knopf-gross klein" href="#/">Spiele entdecken</a></div>`}
      ${andere.length ? `<section class="abschnitt">${kopfzeile("Entdecken", ICON.funke)}${raster(andere, false)}</section>` : ""}
    </div>`;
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
    try { localStorage.setItem(GESEHEN_KEY, aktuelleVersion); } catch (e) {}
    versionAnzeigen();
    inhalt.innerHTML = `<div class="seite schmal">
      <header class="seite-kopf"><h1>Neuigkeiten</h1><p>Was sich auf ${esc(NAME)} verändert hat. Aktuell: <b>Version ${esc(aktuelleVersion)}</b></p></header>
      <ol class="versionen">${versionen.map((v, i) => `
        <li class="version${i === 0 ? " aktuell" : ""}">
          <div class="version-kopf">
            <span class="version-nr">v${esc(v.version)}</span>
            ${i === 0 ? '<span class="version-marke">Aktuell</span>' : ""}
            <time datetime="${esc(v.datum)}">${esc(datumText(v.datum))}</time>
          </div>
          <h2>${esc(v.titel)}</h2>
          <ul>${(v.aenderungen || []).map((a) => `<li><span class="art art-${esc(a.art)}">${esc(ART[a.art] || a.art)}</span><span>${esc(a.text)}</span></li>`).join("")}</ul>
        </li>`).join("")}
      </ol>
    </div>`;
  }
  versionAnzeigen();

  /* ---------- Spielseite ---------- */
  function spielseite(id) {
    const s = finde(id);
    if (!s) { location.hash = "#/"; return; }
    aktuellesSpiel = id;
    document.title = `${s.titel} – ${NAME}`;
    S.spielGeoeffnet(id);

    const fav = S.istFavorit(id);
    let aehnlich = spiele.filter((x) => x.id !== id && x.kategorien.some((k) => s.kategorien.includes(k)));
    aehnlich = aehnlich.concat(spiele.filter((x) => x.id !== id && !aehnlich.includes(x)));

    inhalt.innerHTML = `<div class="seite">
      <section class="spielbereich" style="--farbe:${esc(s.farbe || "#ff4d5e")}">
        <div class="buehne" id="buehne">
          <button class="cover" id="cover" aria-label="${esc(s.titel)} starten">
            <img class="cover-hg" src="${esc(s.thumbnail)}" alt="">
            <span class="cover-mitte">
              <img class="cover-bild" src="${esc(s.thumbnail)}" alt="" width="180" height="180">
              <span class="cover-titel">${esc(s.titel)}</span>
              <span class="cover-knopf">${ICON.play}Spielen</span>
            </span>
          </button>
        </div>
        <div class="leiste">
          <div class="leiste-titel">
            <img src="${esc(s.thumbnail)}" alt="" width="56" height="56">
            <div>
              <h1>${esc(s.titel)}</h1>
              <p class="kats">${s.kategorien.map((k) => `<a href="#/" data-kat-link="${esc(k)}">${esc(katName(k))}</a>`).join("")}</p>
            </div>
          </div>
          <div class="werte">
            <span class="wert">${ICON.pokal}<span>Rekord<b id="rekord">${S.rekord(id)}</b></span></span>
            <span class="wert">${ICON.neu}<span>Runden<b id="runden">${S.anzahlGespielt(id)}</b></span></span>
            <button class="knopf herz${fav ? " an" : ""}" id="favKnopf" aria-pressed="${fav}">${fav ? ICON.herz : ICON.herzLeer}<span>${fav ? "Gemerkt" : "Merken"}</span></button>
            <button class="knopf" id="neuKnopf" title="Neu laden" aria-label="Neu laden">${ICON.neu}</button>
            <button class="knopf" id="vollKnopf" title="Vollbild" aria-label="Vollbild">${ICON.voll}</button>
          </div>
        </div>
        <div class="info">
          <div><h2>Über das Spiel</h2><p>${esc(s.beschreibung)}</p></div>
          <div><h2>Steuerung</h2><p>${esc(s.steuerung)}</p></div>
        </div>
      </section>
      ${aehnlich.length ? `<section class="abschnitt">${kopfzeile("Mehr Spiele", ICON.funke)}${raster(aehnlich.slice(0, 12), false)}</section>` : ""}
    </div>`;
  }

  /* Spiel erst laden, wenn man auf "Spielen" klickt */
  function spielStarten() {
    const s = finde(aktuellesSpiel);
    const b = $("#buehne");
    if (!s || !b || $("#spielframe")) return;
    b.classList.add("laedt");
    b.insertAdjacentHTML("beforeend", `<span class="lader"><i></i><i></i><i></i></span>
      <iframe id="spielframe" src="${esc(s.url)}" title="${esc(s.titel)}" allow="fullscreen; autoplay; gamepad"></iframe>`);
    const f = $("#spielframe");
    f.addEventListener("load", () => {
      b.classList.remove("laedt");
      b.classList.add("laeuft");
      setTimeout(() => { const c = $("#cover"); if (c) c.remove(); }, 400);
      f.focus();
    }, { once: true });
  }

  /* ---------- Router ---------- */
  function zeichneRoute(ohneScrollen) {
    const h = location.hash;
    const m = h.match(/^#\/spiel\/([\w-]+)/);
    D.himmelAus();
    if (m) spielseite(m[1]);
    else if (h === "#/favoriten") favoritenSeite();
    else if (h === "#/neuigkeiten") neuigkeitenSeite();
    else startseite();
    const route = m ? "" : h === "#/favoriten" ? "favoriten" : h === "#/neuigkeiten" ? "neuigkeiten" : "start";
    for (const a of document.querySelectorAll("[data-route]")) a.toggleAttribute("aria-current", a.dataset.route === route);
    favZahl();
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

  /* ---------- Merken ---------- */
  function merken(knopf, spielId) {
    const an = S.favoritUmschalten(spielId);
    knopf.classList.toggle("an", an);
    knopf.setAttribute("aria-pressed", an);
    knopf.innerHTML = `${an ? ICON.herz : ICON.herzLeer}<span>${an ? "Gemerkt" : "Merken"}</span>`;
    knopf.classList.remove("pop"); void knopf.offsetWidth; knopf.classList.add("pop");
    if (an) { const r = knopf.getBoundingClientRect(); D.konfetti(r.left + r.width / 2, r.top + r.height / 2, 40); }
    meldung(an ? "Zu den Favoriten hinzugefügt" : "Aus den Favoriten entfernt");
    favZahl();
  }

  /* ---------- Klicks ---------- */
  inhalt.addEventListener("click", (e) => {
    const kat = e.target.closest("[data-kat]");
    if (kat) { kategorieWaehlen(kat.dataset.kat, kat.classList.contains("kat-kachel")); return; }

    const katLink = e.target.closest("[data-kat-link]");
    if (katLink) { filterKat = katLink.dataset.katLink; return; } // Link führt zur Startseite mit Filter

    const favHero = e.target.closest("[data-fav]");
    if (favHero) { merken(favHero, favHero.dataset.fav); return; }

    if (e.target.closest("#cover")) { spielStarten(); return; }

    const favK = e.target.closest("#favKnopf");
    if (favK) merken(favK, aktuellesSpiel);
    if (e.target.closest("#neuKnopf")) {
      const f = $("#spielframe");
      if (f) f.src = f.src; else spielStarten();
    }
    if (e.target.closest("#vollKnopf")) {
      const b = $("#buehne");
      spielStarten();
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
          <img src="${esc(s.thumbnail)}" alt="" width="44" height="44"><span><b>${esc(s.titel)}</b><small>${s.kategorien.map((k) => esc(katName(k))).join(" · ")}</small></span></a>`).join("")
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
    if (e.key === "/" && document.activeElement !== sucheFeld && !/input|textarea|select/i.test(document.activeElement.tagName)) {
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
        k.innerHTML = `${fav ? ICON.herz : ICON.herzLeer}<span>${fav ? "Gemerkt" : "Merken"}</span>`;
      }
      const r = $("#rekord"), n = $("#runden");
      if (r) r.textContent = S.rekord(aktuellesSpiel);
      if (n) n.textContent = S.anzahlGespielt(aktuellesSpiel);
      favZahl();
    } else zeichneRoute(true);
  });
  /* Jahreszeit wurde im Footer gewechselt */
  window.addEventListener("saison-geaendert", () => {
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

  zeichneRoute();
}
