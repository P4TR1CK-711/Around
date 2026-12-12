/*
  AROUND – App-Logik
  ------------------
  Die App hat mehrere "Bildschirme". Welcher gerade sichtbar ist, steht in der
  Adresse hinter dem # (zum Beispiel index.html#/kontakte).
  Jeder Bildschirm ist eine Funktion weiter unten, die HTML zurückgibt.
*/

// ---------- Zustand (was sich während der Benutzung ändert) ----------
const zustand = {
  person: "rolf",            // für wen gerade geswipt wird
  kategorie: "aktivitaet",   // Reiter beim Swipen
  aussortiert: new Set(),    // Angebote, die schon geswipt wurden
  aktivitaetenReiter: "offen",
  offenerKontakt: "inge",
  entwurf: neuerEntwurf(),
};

function neuerEntwurf() {
  return {
    titel: "Bingo-Abend",
    beschreibung: "Gemütlicher Bingo-Abend mit Kaffee und Kuchen. Einmal ausprobieren, ohne Mitgliedschaft.",
    teilnehmer: 9,
    ort: "Bürgerhaus Bischmisheim",
    wann: "Do, 22. April · 18 Uhr",
    fuss: true,
    kopf: false,
  };
}

const app = document.getElementById("app");
const menue = document.getElementById("menue");

// ---------- Menüleiste ----------
const MENUE = [
  { route: "swipen", text: "Swipen", icon: "swipe" },
  { route: "erstellen", text: "Erstellen", icon: "plusKreis" },
  { route: "aktivitaeten", text: "Aktivitäten", icon: "party" },
  { route: "kontakte", text: "Kontakte", icon: "kontakte" },
];

function zeichneMenue(aktiv) {
  menue.innerHTML = MENUE.map((m) => `
    <button class="${m.route === aktiv ? "aktiv" : ""}" onclick="gehe('${m.route}')">
      <span class="icon-wrap">${icon(m.icon)}</span>${m.text}
    </button>`).join("");
}

// ---------- Navigation ----------
function gehe(route) { location.hash = "#/" + route; }
function zurueck() { history.length > 1 ? history.back() : gehe("swipen"); }

function zeige() {
  const [route, param] = location.hash.replace("#/", "").split("/");
  const bildschirme = {
    swipen: bildschirmSwipen,
    detail: bildschirmDetail,
    senden: bildschirmSenden,
    gesendet: bildschirmGesendet,
    erstellen: bildschirmErstellen,
    aktivitaeten: bildschirmAktivitaeten,
    kontakte: bildschirmKontakte,
    konto: bildschirmKonto,
  };
  const funktion = bildschirme[route] || bildschirmSwipen;
  app.classList.toggle("swipe-modus", funktion === bildschirmSwipen);
  app.innerHTML = funktion(param);
  app.scrollTop = 0;
  // Unterseiten zeigen den Menüpunkt, zu dem sie gehören
  const zugehoerig = { detail: "swipen", senden: "swipen", gesendet: "swipen", konto: "" };
  zeichneMenue(route in zugehoerig ? zugehoerig[route] : (bildschirme[route] ? route : "swipen"));
  if (funktion === bildschirmSwipen) aktiviereSwipen();
}
window.addEventListener("hashchange", zeige);

// ---------- Kleine Helfer ----------
const angebot = (id) => ANGEBOTE.find((a) => a.id === id);
const person = () => PERSONEN[zustand.person];

function kopfzeile() {
  return `
    <div class="kopfzeile">
      <div class="logo"><img src="assets/img/logo-around.png" alt="AROUND"></div>
      <button class="rund-knopf" onclick="gehe('konto')" aria-label="Mein Konto">${icon("user")}</button>
    </div>`;
}

function tagHtml(text, kategorie) {
  const klasse = kategorie === "ehrenamt" && text === "Ehrenamt" ? "ehrenamt" : "";
  return `<span class="tag ${klasse}">${text}</span>`;
}

function meldung(text) {
  document.querySelector(".toast")?.remove();
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  document.querySelector(".handy").appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

// =========================================================
//  SWIPEN
// =========================================================
function stapel() {
  return ANGEBOTE.filter((a) =>
    a.fuer === zustand.person &&
    a.kategorie === zustand.kategorie &&
    !zustand.aussortiert.has(a.id));
}

function karteHtml(a, hinten) {
  return `
    <div class="karte ${hinten ? "hinten" : ""}" data-id="${a.id}">
      <div class="foto">
        <img src="${a.bilder[0]}" alt="">
        <span class="foto-zaehler">${icon("bild").replace("<svg", '<svg style="width:12px;height:12px;vertical-align:-2px"')} 1 / ${a.bilder.length}</span>
      </div>
      <div class="text">
        <div class="tags">${a.tags.map((t) => tagHtml(t, a.kategorie)).join("")}</div>
        <h3>${a.titel}</h3>
        <div class="zeile">${icon("pin")} ${a.ortKurz}</div>
        <div class="zeile">${icon("uhr")} ${a.zeitKurz}</div>
        <div class="weil"><b>Passt zu ${person().name}, weil</b>${a.weil}</div>
      </div>
      <span class="stempel ja">Passt!</span>
      <span class="stempel nein">Eher nicht</span>
    </div>`;
}

function bildschirmSwipen() {
  const p = person();
  const liste = stapel();
  const reiter = [["aktivitaet", "Aktivitäten"], ["job", "Jobs"], ["ehrenamt", "Ehrenamt"]];

  const karten = liste.length
    ? liste.slice(0, 2).reverse().map((a, i, arr) => karteHtml(a, arr.length === 2 && i === 0)).join("")
    : `<div class="leer">
         <h3>Für heute alles gesehen</h3>
         <p>Morgen gibt es neue Vorschläge für ${p.name}.</p>
         <button class="knopf rand" onclick="vonVorne()">Nochmal von vorne</button>
       </div>`;

  return `
    <div class="swipe-kopf"></div>
    <div class="swipe-inhalt">
      ${kopfzeile()}
      <div class="fuer-wen">
        <img src="${p.foto}" alt="">
        <div><div class="klein">Swipe für</div><h2>${p.anrede}</h2></div>
        <button class="rund-knopf" onclick="personWaehlen()" aria-label="Person wechseln" style="color:var(--aubergine)">${icon("runter")}</button>
      </div>
      <div class="reiter">
        ${reiter.map(([k, t]) => `<button class="${zustand.kategorie === k ? "aktiv" : ""}" onclick="kategorie('${k}')">${t}</button>`).join("")}
      </div>
      <div class="stapel" id="stapel">${karten}</div>
      ${liste.length ? `
      <div class="aktionen">
        <button class="aktion nein" onclick="swipe(false)" aria-label="Eher nicht">${icon("x")}</button>
        <button class="aktion info" onclick="gehe('detail/${liste[0].id}')" aria-label="Details">${icon("info")}</button>
        <button class="aktion ja" onclick="swipe(true)" aria-label="Passt">${icon("check")}</button>
      </div>` : ""}
    </div>`;
}

function kategorie(k) { zustand.kategorie = k; zeige(); }
function vonVorne() {
  ANGEBOTE.filter((a) => a.fuer === zustand.person && a.kategorie === zustand.kategorie)
    .forEach((a) => zustand.aussortiert.delete(a.id));
  zeige();
}

function personWaehlen() {
  const el = document.createElement("div");
  el.className = "overlay";
  el.onclick = (e) => { if (e.target === el) el.remove(); };
  el.innerHTML = `
    <div class="blatt">
      <h3>Für wen möchtest du swipen?</h3>
      ${Object.values(PERSONEN).map((p) => `
        <button class="person-wahl ${p.id === zustand.person ? "aktiv" : ""}" onclick="setzePerson('${p.id}')">
          <img src="${p.foto}" alt="">
          <div><b>${p.anrede}, ${p.alter}</b><div class="klein">${p.kanal}</div></div>
        </button>`).join("")}
    </div>`;
  document.querySelector(".handy").appendChild(el);
}
function setzePerson(id) {
  zustand.person = id;
  document.querySelector(".overlay")?.remove();
  zeige();
}

// Swipen per Knopf
function swipe(gefaellt) {
  const karte = document.querySelector(".karte:not(.hinten)");
  if (!karte) return;
  wegfliegen(karte, gefaellt);
}

function wegfliegen(karte, gefaellt) {
  const id = karte.dataset.id;
  karte.classList.remove("zieht");
  karte.style.transform = `translateX(${gefaellt ? 500 : -500}px) rotate(${gefaellt ? 20 : -20}deg)`;
  karte.style.opacity = "0";
  zustand.aussortiert.add(id);
  setTimeout(() => (gefaellt ? gehe("senden/" + id) : zeige()), 280);
}

// Swipen per Finger oder Maus
function aktiviereSwipen() {
  const karte = document.querySelector(".karte:not(.hinten)");
  if (!karte) return;
  let startX = 0, dx = 0, aktiv = false;
  const ja = karte.querySelector(".stempel.ja");
  const nein = karte.querySelector(".stempel.nein");

  karte.addEventListener("pointerdown", (e) => {
    aktiv = true; startX = e.clientX; dx = 0;
    karte.classList.add("zieht");
    karte.setPointerCapture(e.pointerId);
  });
  karte.addEventListener("pointermove", (e) => {
    if (!aktiv) return;
    dx = e.clientX - startX;
    karte.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    ja.style.opacity = Math.max(0, dx / 100);
    nein.style.opacity = Math.max(0, -dx / 100);
  });
  const ende = () => {
    if (!aktiv) return;
    aktiv = false;
    if (Math.abs(dx) > 100) return wegfliegen(karte, dx > 0);
    karte.classList.remove("zieht");
    karte.style.transform = "";
    ja.style.opacity = nein.style.opacity = 0;
    // Nur angetippt, nicht gezogen: Details öffnen
    if (Math.abs(dx) < 5) gehe("detail/" + karte.dataset.id);
  };
  karte.addEventListener("pointerup", ende);
  karte.addEventListener("pointercancel", ende);
}

// =========================================================
//  DETAILS
// =========================================================
function bildschirmDetail(id) {
  const a = angebot(id) || ANGEBOTE[0];
  const p = PERSONEN[a.fuer];
  const kategorieTag = { aktivitaet: "Aktivität", job: "Kleiner Job", ehrenamt: "Ehrenamt" }[a.kategorie];
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    <button class="zurueck" onclick="zurueck()"><span class="rund-knopf">${icon("zurueck")}</span>Details</button>
    <div class="detail-bild"><img id="grossbild" src="${a.bilder[0]}" alt=""></div>
    <div class="mini-bilder">
      ${a.bilder.map((b, i) => `<img src="${b}" class="${i === 0 ? "aktiv" : ""}" onclick="grossbild(this)" alt="">`).join("")}
      <span>${a.bildText}</span>
    </div>
    <div class="tags">${tagHtml(kategorieTag, a.kategorie)}${a.tags.filter((t) => t !== kategorieTag).map((t) => tagHtml(t)).join("")}</div>
    <h1 style="margin-bottom:2px">${a.titel}</h1>
    <div class="klein" style="font-size:15px">${a.anbieter}</div>
    ${infoZeile("kalender", "Wann", a.zeit)}
    ${infoZeile("pin", "Wo", a.ort)}
    ${infoZeile("euro", "Kosten", a.kosten)}
    ${infoZeile("hand", "Voraussetzungen", a.voraussetzungen)}
    <div class="bewertung">★ ${a.bewertung} · Beispieldaten</div>
    <div class="unten-fix">
      <button class="knopf primaer" onclick="zustand.aussortiert.add('${a.id}'); gehe('senden/${a.id}')">Für ${p.name} vorschlagen</button>
    </div>`;
}

function infoZeile(ic, label, text) {
  return `<div class="info-zeile"><span class="icon">${icon(ic)}</span><div><div class="klein">${label}</div>${text}</div></div>`;
}
function grossbild(el) {
  document.getElementById("grossbild").src = el.src;
  document.querySelectorAll(".mini-bilder img").forEach((i) => i.classList.toggle("aktiv", i === el));
}

// =========================================================
//  VORSCHLAG SENDEN
// =========================================================
let gewaehlterKanal = null;

function bildschirmSenden(id) {
  const a = angebot(id) || ANGEBOTE[0];
  const p = PERSONEN[a.fuer];
  // Inge hat kein Smartphone, darum ist dort "Ich rufe an" vorausgewählt
  gewaehlterKanal = p.id === "inge" ? "anruf" : "whatsapp";
  const anrede = p.id === "inge" ? "Oma" : "Papa";
  const kanaele = [["whatsapp", "WhatsApp", "nachricht"], ["sms", "SMS", "nachricht"], ["anruf", "Ich rufe an", "telefon"]];
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    <button class="zurueck" onclick="zurueck()"><span class="rund-knopf">${icon("zurueck")}</span>Vorschlag senden</button>
    <h1>So erfährt ${p.name} davon</h1>
    <div class="box">
      <div class="label">Wie soll ${p.pronomen} es bekommen?</div>
      <div class="chips" id="kanaele">
        ${kanaele.map(([k, t, ic]) => `<button class="chip ${k === gewaehlterKanal ? "aktiv" : ""}" onclick="kanal(this,'${k}')">${icon(ic)} ${t}</button>`).join("")}
      </div>
    </div>
    <div class="box">
      <div class="label">Deine Nachricht</div>
      <textarea rows="3">${anrede}, das wär doch was für dich! Beim ersten Mal komme ich mit.</textarea>
    </div>
    <div class="box schalter-zeile">
      <div><b>Ich komme beim ersten Mal mit</b><div class="klein">${p.name} sieht, dass ${p.pronomen} nicht allein hingeht.</div></div>
      <button class="schalter an" onclick="this.classList.toggle('an')" aria-label="Mitkommen"></button>
    </div>
    <div class="hinweis">${icon("info")}<span>Überraschung „ein bisschen“: ${p.name} sieht Tag, Uhrzeit und Ort – nicht, was genau passiert.</span></div>
    <div class="unten-fix" style="margin-top:20px">
      <button class="knopf primaer" onclick="vorschlagSenden('${a.id}')">Vorschlag senden</button>
    </div>`;
}

function kanal(el, k) {
  gewaehlterKanal = k;
  document.querySelectorAll("#kanaele .chip").forEach((c) => c.classList.toggle("aktiv", c === el));
}

function vorschlagSenden(id) {
  const a = angebot(id);
  const p = PERSONEN[a.fuer];
  // Neuer Eintrag unter "Aktivitäten" (falls noch nicht vorhanden)
  if (!AKTIVITAETEN.some((x) => x.angebot === id)) {
    AKTIVITAETEN.unshift({
      id: "neu-" + id,
      angebot: id,
      titel: a.titel,
      info: a.zeitKurz + " · " + a.ortKurz.split(" · ")[0],
      hinweis: `Vorschlag an ${p.name} gesendet · Antwort ausstehend`,
      person: p.id,
      bild: a.bilder[0],
      status: "offen",
      wartet: true,
    });
  }
  gehe("gesendet/" + id);
}

// =========================================================
//  VORSCHLAG GESENDET
// =========================================================
function bildschirmGesendet(id) {
  const a = angebot(id) || ANGEBOTE[0];
  const p = PERSONEN[a.fuer];
  const eintrag = AKTIVITAETEN.find((x) => x.angebot === id);
  const geantwortet = eintrag && !eintrag.wartet;
  const wort = { whatsapp: "WhatsApp", sms: "SMS", anruf: "Anruf" }[gewaehlterKanal] || "WhatsApp";
  return `
    <div class="erfolg">
      <div class="kreis">${icon(geantwortet ? "herz" : "check")}</div>
      <h1>${geantwortet ? `${p.name} hat zugesagt!` : "Dein Vorschlag ist unterwegs!"}</h1>
      <p>${geantwortet
        ? `${a.titel} steht jetzt bei deinen Aktivitäten. ${p.name} bekommt am Vortag eine Erinnerung.`
        : `${p.name} bekommt gleich deine Nachricht per ${wort}. Wir sagen dir Bescheid, sobald ${p.pronomen} antwortet.`}</p>
      <div class="box status-liste">
        <div class="status"><span class="punkt fertig"></span>Gesendet<span class="rechts">heute, 14:32</span></div>
        <div class="status"><span class="punkt ${geantwortet ? "fertig" : ""}"></span>Von ${p.name} geöffnet<span class="rechts">${geantwortet ? "heute, 14:40" : "noch nicht"}</span></div>
        <div class="status"><span class="punkt ${geantwortet ? "fertig" : ""}"></span>Antwort von ${p.name}<span class="rechts">${geantwortet ? "Zugesagt" : "ausstehend"}</span></div>
      </div>
      ${geantwortet
        ? `<button class="knopf primaer" onclick="zustand.aktivitaetenReiter='zugesagt'; gehe('aktivitaeten')">Zu deinen Aktivitäten</button>`
        : `<button class="knopf primaer" onclick="gehe('swipen')">Weiter swipen</button>
           <button class="knopf rand" style="margin-top:10px" onclick="antwortSimulieren('${id}')">Demo: ${p.name} sagt zu</button>`}
    </div>`;
}

function antwortSimulieren(id) {
  const eintrag = AKTIVITAETEN.find((x) => x.angebot === id);
  if (eintrag) {
    eintrag.wartet = false;
    eintrag.status = "zugesagt";
    eintrag.hinweis = `${PERSONEN[eintrag.person].name} hat zugesagt · Erinnerung kommt am Vortag`;
  }
  zeige();
}

// =========================================================
//  ERSTELLEN (Anbieter stellt ein Angebot ein)
// =========================================================
function bildschirmErstellen() {
  const e = zustand.entwurf;
  return `
    <span class="deko lila"></span><span class="deko orange" style="bottom:0"></span>
    ${kopfzeile()}
    <input type="text" class="titel-feld" value="${e.titel}" oninput="zustand.entwurf.titel=this.value" aria-label="Titel">
    <div class="bild-wahl">
      <img src="assets/img/bingo-privat.jpg" alt="">
      <span class="plus">${icon("plus")}</span>
    </div>
    <div class="box">
      <div class="label">Beschreibung</div>
      <textarea rows="3" oninput="zustand.entwurf.beschreibung=this.value">${e.beschreibung}</textarea>
    </div>
    <div class="box">
      <div class="feld-zeile">${icon("gruppe")}<b>Teilnehmer</b>
        <div class="zaehler"><button onclick="teilnehmer(-1)">−</button><span id="tn">${e.teilnehmer}</span><button class="plus" onclick="teilnehmer(1)">+</button></div>
      </div>
      <div class="feld-zeile">${icon("pin")}<b>Ort</b><span class="wert">${e.ort}</span></div>
      <div class="feld-zeile">${icon("kalender")}<b>Wann</b><span class="wert">${e.wann}</span></div>
    </div>
    <div class="feld-zeile" style="flex-wrap:wrap">
      <span class="klein" style="font-weight:700">Voraussetzungen</span>
      <button class="chip ${e.fuss ? "aktiv" : ""}" onclick="voraussetzung(this,'fuss')">${icon("fuss")} Gut zu Fuß</button>
      <button class="chip ${e.kopf ? "aktiv" : ""}" onclick="voraussetzung(this,'kopf')">${icon("kopf")} Geistig fit</button>
    </div>
    <div class="preis-hinweis">Kostenlos gelistet · Eigene Anzeigen 60 € im Jahr</div>
    <div class="knopf-reihe">
      <button class="knopf rand" onclick="entwurfLoeschen()">Löschen</button>
      <button class="knopf zweit" onclick="veroeffentlichen()">Veröffentlichen</button>
    </div>`;
}

function teilnehmer(d) {
  const e = zustand.entwurf;
  e.teilnehmer = Math.max(1, e.teilnehmer + d);
  document.getElementById("tn").textContent = e.teilnehmer;
}
function voraussetzung(el, k) {
  zustand.entwurf[k] = !zustand.entwurf[k];
  el.classList.toggle("aktiv", zustand.entwurf[k]);
}
function entwurfLoeschen() {
  zustand.entwurf = { ...neuerEntwurf(), titel: "", beschreibung: "" };
  zeige();
  meldung("Entwurf gelöscht");
}
function veroeffentlichen() {
  const e = zustand.entwurf;
  if (!e.titel.trim()) return meldung("Bitte gib einen Titel ein.");
  const id = "eigen-" + Date.now();
  // Das neue Angebot taucht beim Swipen für Inge auf (in der Nähe von Bischmisheim)
  ANGEBOTE.unshift({
    id, fuer: "inge", kategorie: "aktivitaet",
    titel: e.titel, anbieter: "Privat · Patrick", ortKurz: e.ort + " · 0,8 km", ort: e.ort,
    zeitKurz: e.wann, zeit: e.wann, kosten: "Kostenlos",
    tags: ["Einmal ausprobieren", `${e.teilnehmer} Plätze`],
    weil: "sie gern unter Leuten ist. Neu in der Nähe!",
    voraussetzungen: [e.fuss && "Gut zu Fuß", e.kopf && "Geistig fit"].filter(Boolean).join(", ") || "Keine",
    bilder: ["assets/img/bingo-privat.jpg"], bildText: e.beschreibung.slice(0, 40) + "…", bewertung: "Neu auf AROUND",
  });
  zustand.entwurf = neuerEntwurf();
  meldung("Veröffentlicht! Erscheint jetzt beim Swipen für Oma Inge.");
  setTimeout(() => { zustand.person = "inge"; zustand.kategorie = "aktivitaet"; gehe("swipen"); }, 1200);
}

// =========================================================
//  AKTIVITÄTEN
// =========================================================
function bildschirmAktivitaeten() {
  const r = zustand.aktivitaetenReiter;
  const zahl = (s) => AKTIVITAETEN.filter((a) => a.status === s).length;
  const liste = AKTIVITAETEN.filter((a) => a.status === r);
  const reiter = [["offen", `Offen (${zahl("offen")})`], ["zugesagt", `Zugesagt (${zahl("zugesagt")})`], ["vorbei", "Vorbei"]];

  return `
    ${kopfzeile()}
    <div class="titel-zeile">
      <h1>Deine Aktivitäten</h1>
      <button class="knopf-klein" onclick="meldung('Der Kalender kommt im nächsten Schritt.')">${icon("kalender")} Kalender</button>
    </div>
    <div class="reiter hell" style="margin-bottom:14px">
      ${reiter.map(([k, t]) => `<button class="${r === k ? "aktiv" : ""}" onclick="zustand.aktivitaetenReiter='${k}'; zeige()">${t}</button>`).join("")}
    </div>
    ${liste.length ? liste.map(aktivitaetHtml).join("") : `<p class="klein" style="text-align:center;padding:30px">Hier ist gerade nichts.</p>`}`;
}

function aktivitaetHtml(a) {
  const foto = a.personFoto || (a.person && PERSONEN[a.person].foto);
  let unten = "";
  if (a.status === "offen" && a.wartet) {
    unten = `<div class="akt-status grau">${icon("uhr")} Warte auf Antwort</div>`;
  } else if (a.status === "offen") {
    unten = `<div class="akt-knoepfe">
      <button class="ab" onclick="aktStatus('${a.id}','vorbei')">${icon("x")} Absagen</button>
      <button class="zu" onclick="aktStatus('${a.id}','zugesagt')">${icon("check")} Zusagen</button></div>`;
  } else if (a.status === "zugesagt") {
    unten = `<div class="akt-status">${icon("check")} Zugesagt · Erinnerung kommt am Vortag</div>`;
  }
  return `
    <div class="box">
      <div class="akt">
        <img src="${a.bild}" alt="">
        <div>
          <h3>${a.titel}</h3>
          <div class="klein">${a.info}</div>
          <div class="wer">${foto ? `<img src="${foto}" alt="">` : ""}${a.hinweis}</div>
        </div>
      </div>
      ${unten}
    </div>`;
}

function aktStatus(id, status) {
  const a = AKTIVITAETEN.find((x) => x.id === id);
  a.status = status;
  if (status === "vorbei") a.hinweis = "Abgesagt";
  zeige();
  meldung(status === "zugesagt" ? "Zugesagt! Du bekommst am Vortag eine Erinnerung." : "Abgesagt. Wir geben dem Anbieter Bescheid.");
}

// =========================================================
//  KONTAKTE
// =========================================================
function bildschirmKontakte() {
  return `
    ${kopfzeile()}
    <h1>Deine Kontakte</h1>
    ${KONTAKTE.map((k) => {
      const p = PERSONEN[k.person];
      const offen = zustand.offenerKontakt === k.person;
      return `
      <div class="box kontakt ${offen ? "offen" : ""}" onclick="kontaktUmschalten('${k.person}')">
        <div class="kontakt-kopf">
          <img src="${p.foto}" alt="">
          <div><h3 style="font-size:18px">${p.anrede}, ${p.alter}</h3><div class="klein">${offen ? p.kanal : "Nächste: " + k.zugeordnet[0].titel}</div></div>
          <span class="pfeil" style="width:22px">${icon("runter")}</span>
        </div>
        <div class="kontakt-details">
          <div class="naechste">${icon("kalender")} Nächste Aktivität: ${k.naechste}</div>
          <div class="klein" style="font-weight:700">Zugeordnete Aktivitäten</div>
          ${k.zugeordnet.map((z) => `
            <div class="zugeordnet"><span class="icon">${icon("gruppe")}</span><div><b>${z.titel}</b><div class="klein">${z.info}</div></div></div>`).join("")}
          <button class="knopf primaer" style="margin-top:12px;font-size:15px;padding:12px" onclick="event.stopPropagation(); setzePerson('${p.id}'); gehe('swipen')">Für ${p.name} swipen</button>
        </div>
      </div>`;
    }).join("")}
    <button class="hinzufuegen" onclick="meldung('Kontakt hinzufügen kommt im nächsten Schritt.')">${icon("plus")} Kontakt hinzufügen</button>`;
}

function kontaktUmschalten(id) {
  zustand.offenerKontakt = zustand.offenerKontakt === id ? null : id;
  zeige();
}

// =========================================================
//  MEIN KONTO
// =========================================================
function bildschirmKonto() {
  const punkt = (ic, titel, text) => `
    <div class="liste-punkt"><span class="icon" style="color:var(--orange-dunkel);width:22px">${icon(ic)}</span>
      <div><b>${titel}</b><span class="klein">${text}</span></div><span class="pfeil" style="width:18px">${icon("weiter")}</span></div>`;
  return `
    <button class="zurueck" onclick="zurueck()"><span class="rund-knopf">${icon("zurueck")}</span>Mein Konto</button>
    <div class="profil">
      <img src="${ICH.foto}" alt="">
      <div><h2>${ICH.name}</h2><div class="klein">${ICH.rolle}</div></div>
    </div>
    <div class="box">
      <div class="label">Dein Profil</div>
      ${punkt("user", "Persönliche Daten", "Name und Kontaktdaten")}
      ${punkt("herz", "Interessen & Umkreis", "Passende Vorschläge einstellen")}
      ${punkt("kontakte", "Verknüpfte Personen", "Du unterstützt Papa Rolf und Oma Inge")}
    </div>
    <div class="box">
      <div class="label">Einstellungen</div>
      ${punkt("glocke", "Benachrichtigungen", "Erinnerungen und Rückmeldungen")}
      ${punkt("schild", "Datenschutz", "Sichtbarkeit und Freigaben")}
      ${punkt("hilfe", "Hilfe & Kontakt", "Fragen rund um AROUND")}
    </div>
    <button class="knopf rand" onclick="meldung('Abmelden ist im Prototyp ausgeschaltet.')">Abmelden</button>`;
}

// ---------- Start ----------
if (!location.hash) location.hash = "#/swipen";
zeige();
