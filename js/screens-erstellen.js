/*
  AROUND – Angebote erstellen
  ---------------------------
  13 Anbieter-Übersicht · C1 Wer bietet an? · C2/14/C3 Formular (Privat, Verein, Unternehmen)
  C4 Vorschau & Prüfung · E2 Anbieter verifizieren · E1 Preise für Anbieter
*/

const ANBIETER_ARTEN = {
  privat: { name: "Privatperson", icon: "haus", text: "Spieleabend, Gartenhilfe, Fahrgemeinschaft. Kostenlos.", preis: "0 €", preisText: "kostenlos", paket: "Kostenlos, bis 2 Angebote gleichzeitig" },
  verein: { name: "Verein", icon: "gruppe", text: "Schnuppertraining, Chor, Treff. 60 € im Jahr.", preis: "60 €", preisText: "pro Jahr", paket: "Vereinspaket 60 € / Jahr" },
  unternehmen: { name: "Unternehmen", icon: "laden", text: "Minijobs und Aushilfen. 25 € pro Anzeige.", preis: "25 €", preisText: "pro Anzeige", paket: "25 € pro Anzeige · 30 Tage sichtbar" },
};

const BILD_AUSWAHL = ["bingo-privat", "vereinsheim-kaffee", "walking-fussball", "gemeinschaftsgarten", "toepfern", "baeckerei", "fruehstueck-cafe", "basteln-kinder"].map((n) => IMG + n + ".jpg");

const VORAUSSETZUNGEN = {
  privat: ["Gut zu Fuß", "Geistig fit", "1. Stock, kein Aufzug", "Begleitung willkommen"],
  verein: ["Gut zu Fuß", "Geistig fit", "Rollstuhlgerecht", "Begleitung willkommen"],
  unternehmen: ["3 Std. stehen", "Kopfrechnen", "Ohne Erfahrung", "Gutes Hören"],
};

// ---------- Übersicht (13 Verein: Übersicht) ----------
function bildschirmErstellen() {
  if (!S.eigeneAngebote.length) return bildschirmErstellenNeu();
  const zusagen = S.eintraege.filter((e) => S.eigeneAngebote.some((a) => a.id === e.angebot) && e.status === "zugesagt").length;
  const live = S.eigeneAngebote.filter((a) => a.status === "live").length;
  const statusTag = { pruefung: `<span class="tag lila">In Prüfung</span>`, live: `<span class="tag gruen">Online</span>`, entwurf: `<span class="tag grau">Entwurf</span>` };
  return `
    ${kopfzeile()}
    <h1 style="margin-bottom:4px">Hallo ${esc(S.ich.vorname)}</h1>
    <p class="untertitel">${esc(S.anbieter?.name || "Deine Angebote")} <span class="tag dunkel">${S.anbieter ? ANBIETER_ARTEN[S.anbieter.typ].name : "Anbieter"}</span></p>
    <div class="kennzahlen">
      <div><b>${live}</b><span>Angebote online</span></div>
      <div><b>${zusagen}</b><span>Zusagen</span></div>
      <div><b>${live * 23 + zusagen * 4}</b><span>Mal angesehen</span></div>
    </div>
    <div class="abschnitt-titel">Deine Angebote</div>
    ${S.eigeneAngebote.map((a) => `
      <div class="box akt">
        <img src="${a.bilder[0]}" alt="">
        <div style="flex:1">
          <h3>${esc(a.titel)}</h3>
          <div class="klein">${KATEGORIE_NAME[a.kategorie]} · ${esc(wannKurz(a))}</div>
          <div style="margin-top:6px;display:flex;gap:6px;align-items:center">${statusTag[a.status]}
            ${a.status === "live" ? `<button class="link-knopf klein" onclick="gehe('detail/${a.id}')">Ansehen</button>` : ""}
            <button class="link-knopf klein" onclick="angebotLoeschen('${a.id}')">Löschen</button></div>
        </div>
      </div>`).join("")}
    <button class="knopf primaer" style="margin-top:10px" onclick="gehe('erstellen-neu')">${icon("plus")} Neues Angebot erstellen</button>
    <button class="link-knopf" style="margin-top:14px" onclick="gehe('preise')">Was kostet das? Preise ansehen</button>`;
}

function angebotLoeschen(id) {
  if (!confirmLeicht("Angebot wirklich löschen?")) return;
  S.eigeneAngebote = S.eigeneAngebote.filter((a) => a.id !== id);
  speichern();
  zeige();
}
// einfache Bestätigung ohne Browser-Dialog
let bestaetigtFuer = null;
function confirmLeicht(text) {
  if (bestaetigtFuer === text) { bestaetigtFuer = null; return true; }
  bestaetigtFuer = text;
  meldung(text + " Zum Bestätigen nochmal tippen.");
  setTimeout(() => (bestaetigtFuer = null), 3000);
  return false;
}

// ---------- C1 Wer bietet an? ----------
function bildschirmErstellenNeu() {
  E.anbieterTyp = E.anbieterTyp || S.anbieter?.typ || "privat";
  const zurueckZiel = E.erstellenAusStart ? "rolle" : (S.eigeneAngebote.length ? "erstellen" : null);
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckZiel ? zurueckLeiste("Angebot erstellen", zurueckZiel) : kopfzeile()}
    <h1>Wer bietet etwas an?</h1>
    ${Object.entries(ANBIETER_ARTEN).map(([k, v]) => `
      <button class="option ${E.anbieterTyp === k ? "aktiv" : ""}" onclick="E.anbieterTyp='${k}';zeige()">
        <span class="option-icon">${icon(v.icon)}</span>
        <div><h3>${v.name}</h3><p>${v.text}</p></div>
        ${E.anbieterTyp === k ? `<span class="haken">${icon("check")}</span>` : ""}
      </button>`).join("")}
    <div class="hinweis">${icon("schild")}<span>Jedes Angebot wird vor dem Start von AROUND geprüft.</span></div>
    <button class="hinweis lila-hinweis" style="margin-top:10px;width:100%" onclick="gehe('preise')">${icon("euro")}<span>Was kostet das? Preise für Verein, Firma, Kommune</span>${icon("weiter")}</button>
    <div class="unten-fix"><button class="knopf primaer" onclick="formularStarten()">Weiter</button></div>`;
}

function formularStarten() {
  const typ = E.anbieterTyp;
  const firma = S.anbieter?.typ === typ ? S.anbieter.name : "";
  E.angebot = {
    id: neueId(), typ, eigenes: true,
    anbieterName: firma || (typ === "privat" ? S.ich.vorname : ""),
    titel: "", beschreibung: "",
    kategorie: typ === "unternehmen" ? "job" : "aktivitaet",
    datum: "2027-04-22", zeit: "18:00", bis: "",
    ort: "", plaetze: 6, kosten: typ === "unternehmen" ? "" : "Kostenlos",
    umfang: "", lohn: "",
    voraussetzungen: [], bilder: [typ === "unternehmen" ? IMG + "baeckerei.jpg" : IMG + "bingo-privat.jpg"],
  };
  E.erstellenAusStart = false;
  gehe("erstellen-formular");
}

// ---------- C2 / 14 / C3 Formular ----------
function bildschirmErstellenFormular() {
  const a = E.angebot;
  if (!a) { gehe("erstellen-neu"); return ""; }
  const art = ANBIETER_ARTEN[a.typ];
  const istFirma = a.typ === "unternehmen";
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Als " + art.name, "erstellen-neu")}
    ${a.typ !== "privat" ? feld(istFirma ? "Name des Unternehmens" : "Name des Vereins", art.icon, a.anbieterName, "E.angebot.anbieterName=this.value", `placeholder="${istFirma ? "z. B. Bäckerei Müller, Homburg" : "z. B. SV Homburg 1910 e.V."}"`) : ""}
    ${feld(istFirma ? "Stelle" : "Titel", "", a.titel, "E.angebot.titel=this.value", `placeholder="${istFirma ? "z. B. Aushilfe im Verkauf (Minijob)" : "z. B. Bingo-Abend bei mir"}"`)}
    <div class="feld-label">Fotos</div>
    <div class="foto-reihe">
      ${a.bilder.map((b, i) => `<span class="foto-klein ${i === 0 ? "aktiv" : ""}"><img src="${b}" alt=""><button onclick="fotoEntfernen(${i})" aria-label="Foto entfernen">${icon("x")}</button></span>`).join("")}
      <button class="foto-plus" onclick="bilderWaehlen()">${icon("plus")}<span>Foto</span></button>
    </div>
    ${!istFirma ? `<div class="feld-label">Art</div>${segment([["aktivitaet", "Aktivität"], ["ehrenamt", "Ehrenamt"]], a.kategorie, "angebotKategorie")}` : ""}
    <div class="box" style="margin-top:12px">
      ${istFirma ? `
        ${feldKlein("Umfang", "uhr", a.umfang, "E.angebot.umfang=this.value", "z. B. 2 × 3 Std. / Woche")}
        ${feldKlein("Lohn", "euro", a.lohn, "E.angebot.lohn=this.value", "z. B. 13,90 € / Std.")}
      ` : `
        <div class="feld-zeile">${icon("kalender")}<b>Wann</b>
          <span class="wert"><input type="date" min="${HEUTE}" value="${a.datum}" onchange="E.angebot.datum=this.value">
          <input type="time" value="${a.zeit}" onchange="E.angebot.zeit=this.value"></span></div>
      `}
      ${feldKlein("Wo", "pin", a.ort, "E.angebot.ort=this.value", a.typ === "privat" ? "Bei mir zu Hause, Adresse erst nach Zusage" : "z. B. Bürgerhaus Bischmisheim")}
      ${!istFirma ? feldKlein("Kosten", "euro", a.kosten, "E.angebot.kosten=this.value", "z. B. Kostenlos") : ""}
    </div>
    ${!istFirma ? `<div class="feld-zeile"><b>Plätze</b>
      <div class="zaehler"><button onclick="plaetze(-1)">−</button><span id="plaetze">${a.plaetze}</span><button class="plus" onclick="plaetze(1)">+</button></div></div>` : ""}
    <div class="feld-label">Voraussetzungen</div>
    ${chips(VORAUSSETZUNGEN[a.typ], a.voraussetzungen, "angebotVoraussetzung")}
    <label class="feld" style="margin-top:12px"><span class="feld-label">Beschreibung</span>
      <textarea rows="3" oninput="E.angebot.beschreibung=this.value" placeholder="Was erwartet die Leute? Was sollen sie mitbringen?">${esc(a.beschreibung)}</textarea></label>
    ${istFirma ? `<p class="preis-hinweis">25 € pro Anzeige · 30 Tage sichtbar</p>` : a.typ === "verein" ? `<p class="preis-hinweis">Vereinspaket 60 € im Jahr · unbegrenzt Angebote</p>` : `<p class="preis-hinweis">Kostenlos gelistet · bis 2 Angebote gleichzeitig</p>`}
    <div class="unten-fix"><button class="knopf primaer" onclick="zurVorschau()">Weiter zur Vorschau</button></div>`;
}

function feldKlein(label, ic, wert, aufruf, platzhalter) {
  return `<label class="feld-zeile">${icon(ic)}<b>${label}</b><input class="wert-eingabe" value="${esc(wert)}" oninput="${aufruf}" placeholder="${esc(platzhalter)}"></label>`;
}

function angebotKategorie(k) { E.angebot.kategorie = k; zeige(); }
function angebotVoraussetzung(w) { umschalten(E.angebot.voraussetzungen, w); zeige(); }
function plaetze(d) { E.angebot.plaetze = Math.max(1, E.angebot.plaetze + d); document.getElementById("plaetze").textContent = E.angebot.plaetze; }
function fotoEntfernen(i) { if (E.angebot.bilder.length > 1) { E.angebot.bilder.splice(i, 1); zeige(); } else meldung("Ein Foto braucht jedes Angebot."); }

function bilderWaehlen() {
  blatt(`
    <h3>Foto auswählen</h3>
    <label class="knopf rand" style="margin-bottom:12px">${icon("kamera")} Eigenes Foto hochladen
      <input type="file" accept="image/*" hidden onchange="fotoGewaehlt(this,'angebot');schliesseBlatt()"></label>
    <div class="bild-raster">${BILD_AUSWAHL.map((b) => `<img src="${b}" alt="" onclick="E.angebot.bilder=[ '${b}', ...E.angebot.bilder.filter(x=>x!=='${b}')].slice(0,3);schliesseBlatt();zeige()">`).join("")}</div>`);
}

function zurVorschau() {
  const a = E.angebot;
  if (a.typ !== "privat" && !a.anbieterName.trim()) return meldung("Bitte gib den Namen ein.");
  if (!a.titel.trim()) return meldung("Bitte gib einen Titel ein.");
  if (!a.ort.trim()) return meldung("Bitte gib an, wo es stattfindet.");
  gehe("erstellen-vorschau");
}

// Aus dem Entwurf ein richtiges Angebot machen
function angebotAusEntwurf(a) {
  const job = a.typ === "unternehmen";
  return {
    id: a.id, eigenes: true, typ: a.typ, status: "pruefung", kategorie: a.kategorie,
    titel: a.titel.trim(), anbieter: a.typ === "privat" ? `Privat · ${S.ich.vorname}` : a.anbieterName.trim(), anbieterTyp: a.typ,
    ort: a.ort.trim(), entfernung: "in deiner Nähe",
    datum: job ? null : a.datum, zeit: a.zeit, bis: a.bis, zeitText: job ? (a.umfang || "nach Absprache") : null,
    kosten: job ? (a.lohn || "Lohn nach Absprache") : (a.kosten || "Kostenlos"),
    tags: job ? ["Kleiner Job", a.lohn || "Minijob"] : [a.kategorie === "ehrenamt" ? "Ehrenamt" : "Einmal ausprobieren", a.kosten || "Kostenlos"],
    passtZu: [], weil: a.beschreibung ? a.beschreibung.slice(0, 80) : "ein neues Angebot ganz in deiner Nähe",
    beschreibung: a.beschreibung, voraussetzungen: a.voraussetzungen.join(", ") || "Keine",
    bilder: a.bilder, bildText: "Neu auf AROUND", bewertung: null, anzahlBewertungen: 0, plaetze: job ? null : a.plaetze,
  };
}

// ---------- C4 Vorschau & Prüfung ----------
function bildschirmErstellenVorschau() {
  const a = E.angebot;
  if (!a) { gehe("erstellen"); return ""; }
  const fertig = angebotAusEntwurf(a);
  const brauchtPruefung = a.typ !== "privat" && !(S.anbieter?.typ === a.typ && S.anbieter?.verifiziert);
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Vorschau", "erstellen-formular")}
    <h1>So sehen Angehörige dein Angebot</h1>
    <div class="stapel vorschau">${karteHtml(fertig, { ich: false, vorname: "Rolf", interessen: [] }, false)}</div>
    <div class="hinweis" style="margin-top:14px">${icon("schild")}<span>Wir prüfen dein Angebot, meist in unter 24 Stunden.${brauchtPruefung ? " Vorher bestätigen wir einmalig, wer du bist." : ""}</span></div>
    <div class="unten-fix knopf-reihe">
      <button class="knopf rand" onclick="gehe('erstellen-formular')">Bearbeiten</button>
      <button class="knopf primaer" onclick="${brauchtPruefung ? "gehe('verifizieren')" : "einreichen()"}">${brauchtPruefung ? "Weiter" : "Zur Prüfung senden"}</button>
    </div>`;
}

function einreichen() {
  const a = angebotAusEntwurf(E.angebot);
  if (E.angebot.typ !== "privat") {
    S.anbieter = { ...(S.anbieter || {}), typ: E.angebot.typ, name: E.angebot.anbieterName.trim() };
  } else if (!S.anbieter) {
    S.anbieter = { typ: "privat", name: S.ich.vorname, verifiziert: true };
  }
  if (a.typ === "privat" && S.eigeneAngebote.filter((x) => x.typ === "privat" && x.status !== "entwurf").length >= 2) {
    return meldung("Als Privatperson gehen 2 Angebote gleichzeitig. Lösch eins oder wechsel zum Vereinspaket.");
  }
  S.eigeneAngebote.unshift(a);
  speichern();
  E.angebot = null;
  // Prüfung im Prototyp: nach ein paar Sekunden ist das Angebot online
  setTimeout(() => pruefungAbschliessen(a.id), 6000);
  gehe("erstellen");
  meldung("Eingereicht! Wir prüfen dein Angebot.");
}

function pruefungAbschliessen(id) {
  const a = S.eigeneAngebote.find((x) => x.id === id);
  if (!a || a.status !== "pruefung") return;
  a.status = "live";
  speichern();
  benachrichtigung("Dein Angebot ist online!", `${a.titel} erscheint jetzt beim Swipen.`, "erstellen");
  if (location.hash.includes("erstellen")) zeige(true);
}

// ---------- E2 Anbieter verifizieren ----------
function bildschirmVerifizieren() {
  if (!E.angebot) { gehe("erstellen"); return ""; }
  const typ = E.angebot.typ;
  E.pruefung = E.pruefung || { identitaet: false, register: false, zeugnis: false, zahlung: false, iban: "" };
  const v = E.pruefung;
  const zeile = (k, titel, text, knopf) => `
    <div class="pruef-zeile ${v[k] ? "ok" : ""}">
      <span class="pruef-icon">${icon(v[k] ? "check" : "uhr")}</span>
      <div><b>${titel}</b><span class="klein">${text}</span></div>
      ${v[k] ? `<span class="tag gruen">${k === "zeugnis" ? "In Prüfung" : "Geprüft"}</span>` : `<button class="knopf-klein" onclick="E.pruefung.${k}=true;zeige()">${knopf}</button>`}
    </div>`;
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Schritt 2 von 3 · Prüfung", "erstellen-vorschau")}
    <h1>Wir prüfen jeden Anbieter</h1>
    <p class="untertitel">Damit Familien AROUND vertrauen können. Dauert meist unter 24 Stunden.</p>
    <div class="box">
      ${zeile("identitaet", "Identität", `Ausweis per Video-Ident (${esc(S.ich.vorname)})`, "Starten")}
      ${zeile("register", typ === "verein" ? "Vereinsregister" : "Handelsregister", esc(E.angebot.anbieterName || "Name"), "Prüfen")}
      ${typ === "verein" ? zeile("zeugnis", "Erweitertes Führungszeugnis", "Pflicht für Kinder- und Seniorenangebote", "Hochladen") : ""}
      ${zeile("zahlung", "Zahlung", `SEPA-Lastschrift · ${ANBIETER_ARTEN[typ].paket}`, "Einrichten")}
    </div>
    <div class="box siegel">${icon("schild")}<div><b>Siegel „Geprüfter Anbieter“</b><span class="klein">Erscheint auf jedem Angebot. Nach Beschwerden sperren wir sofort.</span></div></div>
    <div class="unten-fix"><button class="knopf primaer" onclick="verifiziert()">Zur Prüfung senden</button></div>`;
}

function verifiziert() {
  const v = E.pruefung;
  const typ = E.angebot.typ;
  if (!v.identitaet || !v.register || !v.zahlung || (typ === "verein" && !v.zeugnis)) return meldung("Bitte erledige zuerst alle Punkte.");
  S.anbieter = { typ, name: E.angebot.anbieterName.trim(), verifiziert: true, paket: ANBIETER_ARTEN[typ].paket };
  E.pruefung = null;
  einreichen();
}

// ---------- E1 Preise für Anbieter ----------
function bildschirmPreise() {
  const reihe = (ic, titel, text, preis, einheit, beliebt) => `
    <div class="preis-karte ${beliebt ? "beliebt" : ""}">
      <span class="option-icon">${icon(ic)}</span>
      <div><h3>${titel} ${beliebt ? `<span class="tag orange-voll">Beliebt</span>` : ""}</h3><p class="klein">${text}</p></div>
      <div class="preis"><b>${preis}</b><span>${einheit}</span></div>
    </div>`;
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Preise für Anbieter")}
    <h1>Was kostet AROUND?</h1>
    <p class="untertitel">Für Senioren und Familien ist AROUND immer kostenlos. Anbieter zahlen je nach Art.</p>
    ${reihe("user", "Privatperson", "Nachbarschaftsangebote, bis 2 gleichzeitig", "0 €", "kostenlos")}
    ${reihe("gruppe", "Verein", "Unbegrenzt Angebote, Vereinsprofil, Statistik", "60 €", "pro Jahr", true)}
    ${reihe("laden", "Unternehmen", "Minijobs & Firmen-Ehrenamt, 30 Tage sichtbar", "25 €", "pro Anzeige")}
    ${reihe("gebaeude", "Kommune", "Quartiers-Dashboard, eigene Angebote, Berichte", "1.200 €", "pro Jahr")}
    <div class="hinweis lila-hinweis">${icon("euro")}<span>Bezahlte Events (z. B. Kurs 15 €): 10 % Provision, nur wenn jemand teilnimmt.</span></div>
    <button class="link-knopf" style="margin-top:12px" onclick="gehe('kommune')">${icon("diagramm")} Beispiel: Kommunen-Dashboard ansehen</button>
    <div class="unten-fix"><button class="knopf primaer" onclick="E.anbieterTyp='verein';gehe('erstellen-neu')">Vereinspaket nutzen (60 €/Jahr)</button></div>`;
}
