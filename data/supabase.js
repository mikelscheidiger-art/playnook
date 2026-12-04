/*
  Supabase (Login + Speichern in der Cloud)
  -----------------------------------------
  Trage hier die Werte aus deinem Supabase-Projekt ein:
  Supabase → Project Settings → API (bzw. "Data API" / "API Keys")
    url:     Project URL, z.B. "https://abcdefgh.supabase.co"
    anonKey: der "anon public" bzw. "publishable" Key

  Der anon/publishable Key darf öffentlich im Code stehen. Er erlaubt nur das,
  was die Regeln (Row Level Security) in der Datenbank zulassen.
  NIEMALS den "service_role" / "secret" Key hier eintragen!

  Bleiben die Felder leer, ist das Login ausgeschaltet und alles wird
  wie bisher nur im Browser gespeichert.
*/
window.SUPABASE = {
  url: "https://abyswoaqcjtkhffwbjiz.supabase.co",
  anonKey: "sb_publishable_WrmDQRk2cSU2Ov0gbVQZcA_t5b1Oovk"
};
