/*
  Konto (Login mit Supabase)
  --------------------------
  - Anmelden mit E-Mail + Passwort oder mit Google
  - Angemeldet: Favoriten, Zuletzt gespielt, Rekorde und Runden werden in der
    Tabelle "spielstaende" gespeichert und sind auf allen Geräten gleich.
  - Nicht angemeldet: alles bleibt wie bisher nur im Browser.
  Die Zugangsdaten stehen in data/supabase.js, die Tabelle in data/supabase.sql.
*/
window.Konto = (function () {
  "use strict";
  var CFG = window.SUPABASE || {};
  var S = window.Speicher;
  var $ = function (s) { return document.querySelector(s); };

  var knopf = $("#kontoKnopf");
  var dialog = $("#kontoDialog");
  var sb = null;          // Supabase-Client
  var benutzer = null;    // angemeldeter Benutzer oder null
  var bereit = false;     // Cloud-Daten geladen, ab jetzt Änderungen hochladen
  var timer = null;
  var modus = "anmelden"; // oder "registrieren"

  if (!CFG.url || !CFG.anonKey || !knopf || !dialog) {
    return { aktiv: false };
  }
  knopf.hidden = false;

  /* ---------- Supabase laden ---------- */
  function bibliothekLaden() {
    return new Promise(function (ok, fehler) {
      if (window.supabase) return ok();
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload = ok;
      s.onerror = function () { fehler(new Error("Supabase konnte nicht geladen werden")); };
      document.head.appendChild(s);
    });
  }

  bibliothekLaden().then(function () {
    sb = window.supabase.createClient(CFG.url, CFG.anonKey, {
      auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true }
    });
    sb.auth.onAuthStateChange(function (ereignis, sitzung) {
      var neu = sitzung ? sitzung.user : null;
      var vorher = benutzer;
      benutzer = neu;
      knopfZeichnen();
      if (neu && (!vorher || vorher.id !== neu.id)) {
        // nicht direkt im Callback auf Supabase warten (sonst kann es hängen)
        setTimeout(function () { cloudLaden(ereignis === "SIGNED_IN"); }, 0);
      }
      if (!neu && vorher) {
        bereit = false;
        S.ersetzen({}); // Daten des abgemeldeten Kontos nicht im Browser lassen
      }
      if (ereignis === "PASSWORD_RECOVERY") passwortNeuZeigen();
    });
    // ?code=... nach Google-Login / Bestätigungs-Mail aus der Adresse entfernen
    if (/[?&]code=/.test(location.search)) {
      setTimeout(function () { history.replaceState(null, "", location.pathname + (location.hash || "#/")); }, 1500);
    }
  }).catch(function (e) {
    console.warn(e);
    knopf.hidden = true;
  });

  /* ---------- Synchronisieren ---------- */
  function zusammenfuehren(lokal, cloud) {
    var max = function (a, b) {
      var r = {}, k;
      for (k in a) r[k] = a[k];
      for (k in b) r[k] = Math.max(r[k] || 0, b[k] || 0);
      return r;
    };
    var ohneDoppelte = function (liste) {
      return liste.filter(function (x, i) { return liste.indexOf(x) === i; });
    };
    return {
      favoriten: ohneDoppelte(cloud.favoriten.concat(lokal.favoriten)),
      zuletzt: ohneDoppelte(lokal.zuletzt.concat(cloud.zuletzt)).slice(0, 12),
      rekorde: max(cloud.rekorde, lokal.rekorde),
      gespielt: max(cloud.gespielt, lokal.gespielt)
    };
  }

  function leer(d) {
    d = d || {};
    return { favoriten: d.favoriten || [], zuletzt: d.zuletzt || [], rekorde: d.rekorde || {}, gespielt: d.gespielt || {} };
  }

  function cloudLaden(begruessen) {
    if (!benutzer) return;
    var id = benutzer.id;
    sb.from("spielstaende").select("daten").eq("user_id", id).maybeSingle().then(function (r) {
      if (!benutzer || benutzer.id !== id) return;
      if (r.error) { console.warn(r.error); meldung("Spielstand konnte nicht geladen werden"); return; }
      var gemischt = zusammenfuehren(leer(S.alle()), leer(r.data && r.data.daten));
      S.ersetzen(gemischt);
      bereit = true;
      hochladen(gemischt);
      if (begruessen) meldung("Angemeldet als " + anzeigeName());
    });
  }

  function hochladen(daten) {
    if (!benutzer || !bereit) return;
    sb.from("spielstaende").upsert({ user_id: benutzer.id, daten: daten, aktualisiert: new Date().toISOString() })
      .then(function (r) { if (r.error) console.warn(r.error); });
  }

  S.beimSichern(function (daten) {
    if (!benutzer || !bereit) return;
    clearTimeout(timer);
    timer = setTimeout(function () { hochladen(daten); }, 800);
  });

  /* ---------- Kopfzeilen-Knopf ---------- */
  function anzeigeName() {
    if (!benutzer) return "";
    var m = benutzer.user_metadata || {};
    return m.name || m.full_name || (benutzer.email || "").split("@")[0];
  }

  function knopfZeichnen() {
    var text = knopf.querySelector("span");
    if (benutzer) {
      text.textContent = anzeigeName();
      knopf.classList.add("angemeldet");
      knopf.setAttribute("aria-label", "Konto: " + anzeigeName());
    } else {
      text.textContent = "Anmelden";
      knopf.classList.remove("angemeldet");
      knopf.setAttribute("aria-label", "Anmelden");
    }
  }

  knopf.addEventListener("click", function () {
    if (benutzer) kontoZeigen(); else formularZeigen("anmelden");
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
  });

  /* ---------- Dialog ---------- */
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

  function inhaltSetzen(html) {
    dialog.innerHTML = '<div class="dialog-innen"><button class="dialog-zu" type="button" aria-label="Schliessen">×</button>' + html + '</div>';
  }

  function formularZeigen(m, hinweis) {
    modus = m;
    var reg = m === "registrieren";
    inhaltSetzen(
      '<h2>' + (reg ? "Konto erstellen" : "Anmelden") + '</h2>' +
      '<p class="dialog-text">Damit deine Favoriten und Rekorde auf allen Geräten gespeichert werden.</p>' +
      '<button class="knopf google" type="button" data-aktion="google">' + GOOGLE + 'Weiter mit Google</button>' +
      '<div class="trenner"><span>oder mit E-Mail</span></div>' +
      '<form id="kontoForm" novalidate>' +
        (reg ? '<label>Name<input name="name" autocomplete="nickname" maxlength="30" placeholder="Wie sollen wir dich nennen?"></label>' : "") +
        '<label>E-Mail<input name="email" type="email" autocomplete="email" required></label>' +
        '<label>Passwort<input name="passwort" type="password" minlength="6" autocomplete="' + (reg ? "new-password" : "current-password") + '" required></label>' +
        '<p class="dialog-fehler" id="kontoFehler" role="alert"' + (hinweis ? "" : " hidden") + '>' + esc(hinweis || "") + '</p>' +
        '<button class="knopf-gross klein" type="submit">' + (reg ? "Konto erstellen" : "Anmelden") + '</button>' +
      '</form>' +
      '<p class="dialog-wechsel">' + (reg
        ? 'Schon ein Konto? <button type="button" data-aktion="anmelden">Anmelden</button>'
        : 'Noch kein Konto? <button type="button" data-aktion="registrieren">Registrieren</button><br><button type="button" data-aktion="vergessen">Passwort vergessen?</button>') +
      '</p>'
    );
    var feld = dialog.querySelector("input");
    if (feld) setTimeout(function () { feld.focus(); }, 50);
  }

  function kontoZeigen() {
    var d = S.alle();
    var rekorde = Object.keys(d.rekorde).length;
    inhaltSetzen(
      '<h2>Hallo ' + esc(anzeigeName()) + '!</h2>' +
      '<p class="dialog-text">' + esc(benutzer.email || "") + '</p>' +
      '<div class="konto-werte"><span><b>' + d.favoriten.length + '</b>Favoriten</span><span><b>' + rekorde + '</b>Rekorde</span>' +
      '<span><b>' + Object.keys(d.gespielt).reduce(function (a, k) { return a + d.gespielt[k]; }, 0) + '</b>Runden</span></div>' +
      '<p class="dialog-text klein">Dein Spielstand wird automatisch gespeichert.</p>' +
      '<button class="knopf" type="button" data-aktion="abmelden">Abmelden</button>'
    );
  }

  function passwortNeuZeigen() {
    inhaltSetzen(
      '<h2>Neues Passwort</h2>' +
      '<form id="passwortForm"><label>Neues Passwort<input name="passwort" type="password" minlength="6" autocomplete="new-password" required></label>' +
      '<p class="dialog-fehler" id="kontoFehler" role="alert" hidden></p>' +
      '<button class="knopf-gross klein" type="submit">Speichern</button></form>'
    );
    if (!dialog.open && dialog.showModal) dialog.showModal();
  }

  function fehler(text) {
    var f = $("#kontoFehler");
    if (!f) return;
    f.textContent = text;
    f.hidden = !text;
  }

  function uebersetzen(e) {
    var m = (e && e.message) || "";
    if (/invalid login/i.test(m)) return "E-Mail oder Passwort stimmt nicht.";
    if (/email not confirmed/i.test(m)) return "Bitte bestätige zuerst deine E-Mail (Link im Postfach).";
    if (/already registered|already been registered/i.test(m)) return "Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.";
    if (/at least 6|password should/i.test(m)) return "Das Passwort braucht mindestens 6 Zeichen.";
    if (/rate limit|too many/i.test(m)) return "Zu viele Versuche. Warte kurz und probier es nochmal.";
    if (/provider is not enabled/i.test(m)) return "Login mit Google ist noch nicht eingerichtet.";
    return m || "Etwas ist schiefgelaufen. Probier es nochmal.";
  }

  var zurueck = function () { return location.origin + location.pathname; };

  function laden(form, an) {
    var b = form && form.querySelector("[type=submit]");
    if (b) { b.disabled = an; b.style.opacity = an ? ".6" : ""; }
  }

  dialog.addEventListener("click", function (e) {
    if (e.target === dialog || e.target.closest(".dialog-zu")) { dialog.close(); return; }
    var a = e.target.closest("[data-aktion]");
    if (!a || !sb) return;
    var aktion = a.dataset.aktion;
    if (aktion === "anmelden" || aktion === "registrieren") formularZeigen(aktion);
    if (aktion === "google") {
      sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: zurueck() } })
        .then(function (r) { if (r.error) fehler(uebersetzen(r.error)); });
    }
    if (aktion === "vergessen") {
      var email = (dialog.querySelector("[name=email]") || {}).value;
      if (!email) { fehler("Gib oben deine E-Mail ein, dann schicken wir dir einen Link."); return; }
      sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: zurueck() }).then(function (r) {
        fehler(r.error ? uebersetzen(r.error) : "Falls es ein Konto gibt, ist jetzt ein Link in deinem Postfach.");
      });
    }
    if (aktion === "abmelden") {
      sb.auth.signOut().then(function () { dialog.close(); meldung("Abgemeldet"); });
    }
  });

  dialog.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!sb) return;
    var form = e.target;
    var w = function (n) { var f = form.querySelector("[name=" + n + "]"); return f ? f.value.trim() : ""; };

    if (form.id === "passwortForm") {
      laden(form, true);
      sb.auth.updateUser({ password: form.passwort.value }).then(function (r) {
        laden(form, false);
        if (r.error) return fehler(uebersetzen(r.error));
        dialog.close();
        meldung("Passwort gespeichert");
      });
      return;
    }

    var email = w("email"), passwort = form.passwort.value;
    if (!/^\S+@\S+\.\S+$/.test(email)) return fehler("Bitte gib eine gültige E-Mail ein.");
    if (passwort.length < 6) return fehler("Das Passwort braucht mindestens 6 Zeichen.");
    fehler("");
    laden(form, true);

    if (modus === "registrieren") {
      sb.auth.signUp({ email: email, password: passwort, options: { data: { name: w("name") || email.split("@")[0] }, emailRedirectTo: zurueck() } })
        .then(function (r) {
          laden(form, false);
          if (r.error) return fehler(uebersetzen(r.error));
          if (r.data && r.data.session) { dialog.close(); return; }
          inhaltSetzen('<h2>Fast geschafft!</h2><p class="dialog-text">Wir haben dir eine E-Mail an <b>' + esc(email) +
            '</b> geschickt. Klick auf den Link darin, dann bist du angemeldet.</p>' +
            '<button class="knopf" type="button" data-aktion="anmelden">Zur Anmeldung</button>');
        });
    } else {
      sb.auth.signInWithPassword({ email: email, password: passwort }).then(function (r) {
        laden(form, false);
        if (r.error) return fehler(uebersetzen(r.error));
        dialog.close();
      });
    }
  });

  function meldung(text) {
    window.dispatchEvent(new CustomEvent("playnook-meldung", { detail: text }));
  }

  return {
    aktiv: true,
    benutzer: function () { return benutzer; }
  };
})();
