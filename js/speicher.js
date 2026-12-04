/*
  Speicher
  --------
  Speichert Favoriten, "Zuletzt gespielt" und Highscores im Browser (localStorage).
  Ist man angemeldet, schickt js/konto.js jede Änderung zusätzlich in die Cloud
  (über beimSichern) und lädt beim Anmelden den Spielstand von dort (über ersetzen).
*/
window.Speicher = (function () {
  "use strict";
  var SCHLUESSEL = "playnook-v1";

  function laden() {
    try {
      var d = JSON.parse(localStorage.getItem(SCHLUESSEL));
      if (d && typeof d === "object") return d;
    } catch (e) { /* kein Speicher verfügbar */ }
    return {};
  }

  function vervollstaendigen(d) {
    d = d && typeof d === "object" ? d : {};
    return {
      favoriten: Array.isArray(d.favoriten) ? d.favoriten : [],
      zuletzt: Array.isArray(d.zuletzt) ? d.zuletzt : [],
      rekorde: d.rekorde && typeof d.rekorde === "object" ? d.rekorde : {},
      gespielt: d.gespielt && typeof d.gespielt === "object" ? d.gespielt : {}
    };
  }

  var daten = vervollstaendigen(laden());
  var beobachter = [];

  function sichern(stumm) {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); } catch (e) { /* egal */ }
    if (!stumm) beobachter.forEach(function (f) { f(alle()); });
  }

  function alle() { return JSON.parse(JSON.stringify(daten)); }

  return {
    /* Für die Cloud-Synchronisierung (js/konto.js) */
    alle: alle,
    ersetzen: function (neu) {
      daten = vervollstaendigen(neu);
      sichern(true);
      window.dispatchEvent(new CustomEvent("speicher-geaendert"));
    },
    beimSichern: function (f) { beobachter.push(f); },

    favoriten: function () { return daten.favoriten.slice(); },
    istFavorit: function (id) { return daten.favoriten.indexOf(id) !== -1; },
    favoritUmschalten: function (id) {
      var i = daten.favoriten.indexOf(id);
      if (i === -1) daten.favoriten.unshift(id); else daten.favoriten.splice(i, 1);
      sichern();
      return i === -1;
    },
    zuletzt: function () { return daten.zuletzt.slice(); },
    spielGeoeffnet: function (id) {
      daten.zuletzt = [id].concat(daten.zuletzt.filter(function (x) { return x !== id; })).slice(0, 12);
      sichern();
    },
    rundeGespielt: function (id) {
      daten.gespielt[id] = (daten.gespielt[id] || 0) + 1;
      sichern();
    },
    anzahlGespielt: function (id) { return daten.gespielt[id] || 0; },
    rekord: function (id) { return daten.rekorde[id] || 0; },
    /* gibt true zurück, wenn es ein neuer Rekord ist */
    punkteMelden: function (id, punkte) {
      if (punkte > (daten.rekorde[id] || 0)) {
        daten.rekorde[id] = punkte;
        sichern();
        return true;
      }
      return false;
    }
  };
})();
