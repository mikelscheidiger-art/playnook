/*
  Speicher
  --------
  Speichert Favoriten, "Zuletzt gespielt" und Highscores im Browser (localStorage).
  In Phase 3 ersetzt du die Innereien durch Aufrufe an dein Backend –
  der Rest der Plattform muss dann nicht geändert werden.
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

  var daten = laden();
  daten.favoriten = daten.favoriten || [];
  daten.zuletzt = daten.zuletzt || [];
  daten.rekorde = daten.rekorde || {};
  daten.gespielt = daten.gespielt || {};

  function sichern() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); } catch (e) { /* egal */ }
  }

  return {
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
