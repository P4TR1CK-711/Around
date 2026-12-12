/*
  AROUND – Navigation
  -------------------
  Welcher Bildschirm sichtbar ist, steht in der Adresse hinter dem #,
  z. B. index.html#/kontakte oder index.html#/detail/walking-fussball.
  Jede Route zeigt auf eine Funktion "bildschirm…" in den anderen Dateien.
*/

const app = document.getElementById("app");
const menue = document.getElementById("menue");

const ROUTEN = {
  // Start und Profil (ohne Menüleiste)
  start: bildschirmStart,
  registrieren: bildschirmRegistrieren,
  anmelden: bildschirmAnmelden,
  bestaetigen: bildschirmBestaetigen,
  rolle: bildschirmRolle,
  ich: bildschirmIch,
  "fuer-wen": bildschirmFuerWen,
  person: bildschirmPerson,
  // App mit Menüleiste
  swipen: bildschirmSwipen,
  detail: bildschirmDetail,
  senden: bildschirmSenden,
  gesendet: bildschirmGesendet,
  anruf: bildschirmAnruf,
  erstellen: bildschirmErstellen,
  "erstellen-neu": bildschirmErstellenNeu,
  "erstellen-formular": bildschirmErstellenFormular,
  "erstellen-vorschau": bildschirmErstellenVorschau,
  verifizieren: bildschirmVerifizieren,
  preise: bildschirmPreise,
  aktivitaeten: bildschirmAktivitaeten,
  eintrag: bildschirmEintrag,
  bewerten: bildschirmBewerten,
  rueckblick: bildschirmRueckblick,
  kontakte: bildschirmKontakte,
  kontakt: bildschirmKontakt,
  partner: bildschirmPartner,
  konto: bildschirmKonto,
  "konto-daten": bildschirmKontoDaten,
  kommune: bildschirmKommune,
};

// Routen ohne Anmeldung und ohne Menüleiste
const OHNE_ANMELDUNG = ["start", "registrieren", "anmelden", "bestaetigen"];
const OHNE_MENUE = [...OHNE_ANMELDUNG, "rolle", "ich", "fuer-wen", "person"];

// Zu welchem Menüpunkt gehört eine Unterseite?
const MENUE_ZUORDNUNG = {
  swipen: "swipen", detail: "swipen", senden: "swipen", gesendet: "swipen", anruf: "kontakte",
  erstellen: "erstellen", "erstellen-neu": "erstellen", "erstellen-formular": "erstellen", "erstellen-vorschau": "erstellen", verifizieren: "erstellen", preise: "erstellen",
  aktivitaeten: "aktivitaeten", eintrag: "aktivitaeten", bewerten: "aktivitaeten", rueckblick: "aktivitaeten",
  kontakte: "kontakte", kontakt: "kontakte", partner: "kontakte",
};

const MENUE = [
  { route: "swipen", text: "Swipen", icon: "swipe" },
  { route: "erstellen", text: "Erstellen", icon: "plusKreis" },
  { route: "aktivitaeten", text: "Aktivitäten", icon: "party" },
  { route: "kontakte", text: "Kontakte", icon: "kontakte" },
];

function gehe(route) { location.hash = "#/" + route; }
function zurueck() { history.length > 1 ? history.back() : gehe("swipen"); }

let letzteAdresse = "";

function zeige(positionBehalten) {
  let [route, ...teile] = location.hash.replace("#/", "").split("/");
  // Nicht angemeldet: nur Start und Konto erstellen
  if (!S.angemeldet || !S.ich) {
    if (!OHNE_ANMELDUNG.includes(route)) { route = "start"; history.replaceState(null, "", "#/start"); }
  } else if (!route || route === "start" || !ROUTEN[route]) {
    route = S.einstiegFertig ? "swipen" : "rolle";
    history.replaceState(null, "", "#/" + route);
  }

  const gleicheSeite = letzteAdresse === location.hash;
  const scroll = app.scrollTop;
  letzteAdresse = location.hash;

  document.body.classList.toggle("gross", !!S.einstellungen.grosseSchrift);
  document.body.classList.toggle("kontrast", !!S.einstellungen.kontrast);
  app.classList.toggle("swipe-modus", route === "swipen");

  app.innerHTML = ROUTEN[route](...teile);
  app.scrollTop = positionBehalten || gleicheSeite ? scroll : 0;

  const ohneMenue = OHNE_MENUE.includes(route);
  menue.hidden = ohneMenue;
  if (!ohneMenue) {
    const aktiv = MENUE_ZUORDNUNG[route] || "";
    menue.innerHTML = MENUE.map((m) => `
      <button class="${m.route === aktiv ? "aktiv" : ""}" onclick="gehe('${m.route}')">
        <span class="icon-wrap">${icon(m.icon)}</span>${m.text}
      </button>`).join("");
  }
  if (route === "swipen") aktiviereSwipen();
}

window.addEventListener("hashchange", () => { schliesseBlatt(); zeige(); });

// ---------- Start ----------
// Angebote, die noch in Prüfung sind, gehen nach ein paar Sekunden online
S.eigeneAngebote.filter((a) => a.status === "pruefung").forEach((a) => setTimeout(() => pruefungAbschliessen(a.id), 4000));
// Antworten von Kontakten regelmäßig prüfen
setInterval(antwortenPruefen, 2000);

zeige();
