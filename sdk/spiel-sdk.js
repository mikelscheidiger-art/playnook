/*
  Spiel-SDK der Playnook
  ------------------------
  Jedes Spiel bindet diese Datei ein:
    <script src="../../sdk/spiel-sdk.js"></script>

  Danach kann das Spiel der Plattform melden, was passiert:
    SpielSDK.spielGeladen()        -> Spiel ist bereit
    SpielSDK.spielGestartet()      -> eine neue Runde beginnt
    SpielSDK.punkteAktuell(n)      -> aktueller Punktestand (optional)
    SpielSDK.spielVorbei(n)        -> Runde vorbei, n = Endpunktzahl

  Die Nachrichten gehen per postMessage an die Plattform (das Fenster
  rund um den iFrame). Läuft das Spiel alleine (ohne Plattform), passiert nichts.
*/
(function () {
  "use strict";

  function senden(typ, daten) {
    if (window.parent === window) return; // Spiel läuft nicht im iFrame
    var nachricht = { quelle: "playnook", typ: typ };
    if (daten) for (var k in daten) nachricht[k] = daten[k];
    window.parent.postMessage(nachricht, "*");
  }

  window.SpielSDK = {
    version: "1.0.0",
    spielGeladen: function () { senden("geladen"); },
    spielGestartet: function () { senden("start"); },
    punkteAktuell: function (punkte) { senden("punkte", { punkte: Number(punkte) || 0 }); },
    spielVorbei: function (punkte) { senden("ende", { punkte: Number(punkte) || 0 }); }
  };

  window.addEventListener("load", function () { window.SpielSDK.spielGeladen(); });
})();
