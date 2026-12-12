/*
  AROUND – Speicher
  -----------------
  Alles, was man in der App eingibt (Konto, Kontakte, Zusagen, eigene Angebote),
  wird im Browser gespeichert (localStorage). So ist nach dem Neuladen nichts weg.
  "Mein Konto → Alles zurücksetzen" löscht den Speicher wieder.
*/

const SPEICHER_SCHLUESSEL = "around-prototyp-v2";

function leererZustand() {
  return {
    angemeldet: false,
    ich: null,             // eigenes Profil
    kontakte: [],          // Menschen, für die ich aussuche
    eintraege: [],         // Aktivitäten: gemerkt, vorgeschlagen, zugesagt, abgesagt, bewertet
    eigeneAngebote: [],    // Angebote, die ich erstellt habe
    anbieter: null,        // eigenes Anbieterprofil (Privat, Verein, Unternehmen)
    aussortiert: {},       // pro Person: Angebote, die schon geswipt wurden
    swipeFuer: "ich",      // für wen gerade geswipt wird
    einstellungen: { grosseSchrift: false, kontrast: false, erinnerungen: true },
  };
}

let S = laden();

function laden() {
  try {
    const roh = localStorage.getItem(SPEICHER_SCHLUESSEL);
    if (roh) return { ...leererZustand(), ...JSON.parse(roh) };
  } catch (e) { /* kaputter Speicher: neu anfangen */ }
  return leererZustand();
}

function speichern() {
  try { localStorage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(S)); } catch (e) { /* privat-Modus */ }
}

function allesZuruecksetzen() {
  localStorage.removeItem(SPEICHER_SCHLUESSEL);
  S = leererZustand();
}

// ---------- Personen ----------
// Die Person "ich" ist man selbst. Alle anderen stehen in S.kontakte.
function personVon(id) {
  if (!id || id === "ich") {
    return {
      id: "ich", ich: true,
      vorname: S.ich?.vorname || "Ich", anrede: "Mich selbst", kurzname: "Ich",
      foto: S.ich?.foto || null, interessen: S.ich?.interessen || [], arten: S.ich?.arten || ["aktivitaet", "job", "ehrenamt"],
      kanal: "app",
    };
  }
  const k = S.kontakte.find((x) => x.id === id);
  if (!k) return personVon("ich");
  return { ...k, anrede: anredeVon(k), kurzname: k.vorname };
}

function anredeVon(k) {
  if (["Papa", "Mama", "Oma", "Opa"].includes(k.beziehung)) return `${k.beziehung} ${k.vorname}`;
  return k.vorname;
}

function allePersonen() {
  return [personVon("ich"), ...S.kontakte.map((k) => personVon(k.id))];
}

// ---------- Angebote ----------
function alleAngebote() {
  const eigene = S.eigeneAngebote.filter((a) => a.status === "live");
  return [...eigene, ...ANGEBOTE];
}
function angebotVon(id) { return alleAngebote().find((a) => a.id === id) || S.eigeneAngebote.find((a) => a.id === id); }

// ---------- Einträge (meine Aktivitäten) ----------
// status: gemerkt | vorgeschlagen | zugesagt | abgesagt
function eintragFuer(angebotId, personId) {
  return S.eintraege.find((e) => e.angebot === angebotId && e.person === personId);
}

function eintragSetzen(angebotId, personId, daten) {
  let e = eintragFuer(angebotId, personId);
  if (!e) {
    e = { id: "e" + Date.now() + Math.floor(Math.random() * 1000), angebot: angebotId, person: personId, erstellt: Date.now() };
    S.eintraege.unshift(e);
  }
  Object.assign(e, daten);
  speichern();
  return e;
}

function istVorbei(angebot) {
  return angebot?.datum && angebot.datum < HEUTE;
}

let neueId = () => "x" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
