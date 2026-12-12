/*
  AROUND – Start, Konto und Profil
  --------------------------------
  A1 Start · A2 Konto erstellen · A3 Anmelden · A4 Bestätigen · Rolle wählen
  Für mich selbst: B1 Lesbarkeit · B3 Über mich · B4 Was passt zu dir · B5 Interessen · B6 Vertrauensperson
  Für Angehörige: A5 Für wen · A6 Profil anlegen · Was traut sich X zu · Was passt zu X · A7 Einverständnis
*/

// Entwurf: Eingaben, die noch nicht gespeichert sind
let E = {};

// ---------- A1 Start ----------
function bildschirmStart() {
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    <div class="logo gross"><img src="assets/img/logo-around.png" alt="AROUND"></div>
    <div class="start-bild"><img src="assets/img/vereinsheim-kaffee.jpg" alt=""></div>
    <h1>Gemeinsam Neues entdecken. Direkt um die Ecke.</h1>
    <p class="untertitel">Aktivitäten, kleine Jobs und Ehrenamt für Menschen ab 60. Ausgesucht von dir, entschieden von ihnen.</p>
    <div class="unten-fix">
      <button class="knopf primaer" onclick="E={};gehe('registrieren')">Konto erstellen</button>
      <button class="knopf rand" style="margin-top:10px" onclick="gehe('anmelden')">Ich habe schon ein Konto</button>
    </div>`;
}

// ---------- A2 Konto erstellen ----------
function bildschirmRegistrieren() {
  E.konto = E.konto || { vorname: "", kontakt: "", passwort: "", agb: false };
  const k = E.konto;
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Konto erstellen", "start")}
    <h1>Schön, dass du da bist!</h1>
    ${feld("Vorname", "user", k.vorname, "E.konto.vorname=this.value", 'placeholder="Dein Vorname" autocomplete="given-name"')}
    ${feld("E-Mail oder Handynummer", "mail", k.kontakt, "E.konto.kontakt=this.value", 'placeholder="name@mail.de" autocomplete="email"')}
    <label class="feld"><span class="feld-label">Passwort</span>
      <span class="feld-rahmen">${icon("schloss")}<input type="password" value="${esc(k.passwort)}" oninput="E.konto.passwort=this.value" placeholder="Mindestens 6 Zeichen"></span></label>
    <label class="haken-zeile"><input type="checkbox" ${k.agb ? "checked" : ""} onchange="E.konto.agb=this.checked">
      <span>Ich akzeptiere die Nutzungsbedingungen und den Datenschutz.</span></label>
    <div class="unten-fix">
      <button class="knopf primaer" onclick="kontoWeiter()">Weiter</button>
      <div class="knopf-reihe" style="margin-top:10px">
        <button class="knopf rand klein-knopf" onclick="kontoSchnell('Apple')">Mit Apple</button>
        <button class="knopf rand klein-knopf" onclick="kontoSchnell('Google')">Mit Google</button>
      </div>
    </div>`;
}

function kontoWeiter() {
  const k = E.konto;
  if (!k.vorname.trim()) return meldung("Bitte gib deinen Vornamen ein.");
  if (!k.kontakt.trim()) return meldung("Bitte gib deine E-Mail oder Handynummer ein.");
  if (k.passwort.length < 6) return meldung("Das Passwort braucht mindestens 6 Zeichen.");
  if (!k.agb) return meldung("Bitte akzeptiere die Nutzungsbedingungen.");
  gehe("bestaetigen");
}

function kontoSchnell(anbieter) {
  if (!E.konto.vorname.trim()) return meldung(`Bitte gib zuerst deinen Vornamen ein, dann „Mit ${anbieter}“.`);
  E.konto.kontakt = E.konto.kontakt || `über ${anbieter}`;
  E.konto.agb = true;
  kontoAnlegen();
  gehe("rolle");
}

// ---------- A4 Code bestätigen ----------
function bildschirmBestaetigen() {
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Fast geschafft", "registrieren")}
    <h1>Bitte bestätige deine ${E.konto?.kontakt?.includes("@") ? "E-Mail" : "Nummer"}</h1>
    <p class="untertitel">Wir haben dir einen 4-stelligen Code an <b>${esc(E.konto?.kontakt)}</b> geschickt.
      <br><span class="klein">Im Prototyp funktioniert jeder Code, z. B. 4 7 1 2.</span></p>
    <div class="code-felder">
      ${[0, 1, 2, 3].map((i) => `<input inputmode="numeric" maxlength="1" class="code" data-i="${i}" oninput="codeEingabe(this)">`).join("")}
    </div>
    <button class="link-knopf" onclick="meldung('Neuer Code ist unterwegs.')">Code erneut senden</button>
    <div class="unten-fix"><button class="knopf primaer" onclick="codePruefen()">Bestätigen</button></div>`;
}

function codeEingabe(el) {
  el.value = el.value.replace(/\D/g, "");
  if (el.value) el.nextElementSibling?.focus();
  if ([...document.querySelectorAll(".code")].every((c) => c.value)) codePruefen();
}
function codePruefen() {
  const code = [...document.querySelectorAll(".code")].map((c) => c.value).join("");
  if (code.length < 4) return meldung("Bitte alle 4 Ziffern eingeben.");
  kontoAnlegen();
  gehe("rolle");
}

function kontoAnlegen() {
  const k = E.konto;
  S.ich = {
    vorname: k.vorname.trim(), kontakt: k.kontakt.trim(),
    wohnort: "", geburtsjahr: "", umkreis: "5 km",
    unterwegs: [], gernDabei: [], begleitung: "Allein okay", interessen: [], arten: ["aktivitaet", "job", "ehrenamt"],
  };
  S.angemeldet = true;
  speichern();
}

// ---------- A3 Anmelden ----------
function bildschirmAnmelden() {
  E.login = E.login || { kontakt: S.ich?.kontakt || "", passwort: "" };
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Anmelden", "start")}
    <h1>Willkommen zurück</h1>
    ${feld("E-Mail oder Handynummer", "mail", E.login.kontakt, "E.login.kontakt=this.value")}
    <label class="feld"><span class="feld-label">Passwort</span>
      <span class="feld-rahmen">${icon("schloss")}<input type="password" oninput="E.login.passwort=this.value"></span></label>
    <button class="link-knopf" onclick="meldung('Wir haben dir einen Link zum Zurücksetzen geschickt.')">Passwort vergessen?</button>
    <div class="hinweis" style="margin-top:16px">${icon("info")}<span><b>Tipp:</b> Angehörige können auch per Anruf oder Link mitmachen. Sie brauchen kein eigenes Konto.</span></div>
    <div class="unten-fix"><button class="knopf primaer" onclick="anmelden()">Anmelden</button></div>`;
}

function anmelden() {
  if (!S.ich) {
    meldung("Auf diesem Gerät gibt es noch kein Konto. Bitte zuerst eins erstellen.");
    return setTimeout(() => gehe("registrieren"), 1400);
  }
  S.angemeldet = true;
  speichern();
  gehe("swipen");
}

// ---------- Rolle wählen ----------
function bildschirmRolle() {
  E.rolle = E.rolle || "angehoerige";
  const opt = (w, tag, tagKlasse, titel, text, foto) => `
    <button class="option ${E.rolle === w ? "aktiv" : ""}" onclick="E.rolle='${w}';zeige()">
      <img src="${foto}" alt="">
      <div><span class="tag ${tagKlasse}">${tag}</span><h3>${titel}</h3><p>${text}</p></div>
      ${E.rolle === w ? `<span class="haken">${icon("check")}</span>` : ""}
    </button>`;
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${schritte(1, 3, "Schritt 1 von 3", "start")}
    <h1>Hallo ${esc(S.ich?.vorname)}! Wie möchtest du AROUND nutzen?</h1>
    ${opt("angehoerige", "Für Angehörige", "lila", "Ich suche für jemanden aus", "Für Eltern, Großeltern oder Freunde, die selbst nicht suchen.", "assets/img/lena.jpg")}
    ${opt("selbst", "Für mich selbst", "", "Ich suche für mich selbst aus", "Aktivitäten, kleine Jobs und Ehrenamt in meiner Nähe.", "assets/img/sabine.jpg")}
    ${opt("anbieter", "Anbieter", "dunkel", "Ich biete etwas an", "Für Privatleute, Vereine, Firmen und Gemeinden.", "assets/img/peter.jpg")}
    <p class="klein" style="text-align:center;margin-top:8px">Du kannst später alles nutzen. Das ist nur der Einstieg.</p>
    <div class="unten-fix"><button class="knopf primaer" onclick="rolleWeiter()">Weiter</button></div>`;
}

function rolleWeiter() {
  S.ich.rolle = E.rolle;
  speichern();
  if (E.rolle === "angehoerige") gehe("fuer-wen");
  else if (E.rolle === "selbst") gehe("ich/1");
  else { E.erstellenAusStart = true; gehe("erstellen-neu"); }
}

// =========================================================
//  FÜR MICH SELBST (B1 – B6)
// =========================================================
function bildschirmIch(schritt) {
  const n = Number(schritt) || 1;
  const ich = S.ich;
  const kopf = schritte(n, 5, `Schritt ${n} von 5`, n === 1 ? "rolle" : `ich/${n - 1}`);
  const weiter = (text = "Weiter") => `<div class="unten-fix"><button class="knopf primaer" onclick="ichWeiter(${n})">${text}</button></div>`;
  const deko = `<span class="deko lila"></span><span class="deko orange"></span>`;

  if (n === 1) {
    const e = S.einstellungen;
    return `${deko}${kopf}
      <h1>Wie gut kannst du das hier lesen?</h1>
      <div class="box lesbar">
        <button class="${!e.grosseSchrift ? "aktiv" : ""}" onclick="S.einstellungen.grosseSchrift=false;speichern();zeige()"><span style="font-size:18px">A</span>Normal</button>
        <button class="${e.grosseSchrift ? "aktiv" : ""}" onclick="S.einstellungen.grosseSchrift=true;speichern();zeige()"><span style="font-size:30px">A</span>Groß</button>
      </div>
      <div class="box schalter-zeile"><div>${icon("lautsprecher")} <b>Texte vorlesen lassen</b></div>
        <button class="schalter ${e.vorlesen ? "an" : ""}" onclick="S.einstellungen.vorlesen=!S.einstellungen.vorlesen;speichern();zeige()"></button></div>
      <div class="box schalter-zeile"><div>${icon("kontrast")} <b>Starke Kontraste</b></div>
        <button class="schalter ${e.kontrast ? "an" : ""}" onclick="S.einstellungen.kontrast=!S.einstellungen.kontrast;speichern();zeige()"></button></div>
      <p class="klein">Das kannst du später jederzeit in deinem Profil ändern.</p>
      ${weiter()}`;
  }
  if (n === 2) {
    return `${deko}${kopf}
      <h1>Erzähl uns kurz von dir</h1>
      ${feld("Vorname", "user", ich.vorname, "S.ich.vorname=this.value;speichern()")}
      ${feld("Geburtsjahr", "kalender", ich.geburtsjahr, "S.ich.geburtsjahr=this.value;speichern()", 'inputmode="numeric" placeholder="z. B. 1958"')}
      ${feld("Wohnort", "pin", ich.wohnort, "S.ich.wohnort=this.value;speichern()", 'placeholder="z. B. Homburg-Erbach"')}
      <div class="feld-label">Wie weit darf es weg sein?</div>
      ${segment(UMKREISE.map((u) => [u, u]), ich.umkreis, "ichUmkreis")}
      ${weiter()}`;
  }
  if (n === 3) {
    return `${deko}${kopf}
      <h1>Was passt gut zu dir?</h1>
      <p class="untertitel">Damit wir nur Passendes vorschlagen. Das sieht niemand außer dir.</p>
      <div class="box"><div class="box-titel">${icon("fuss")} Zu Fuß unterwegs</div>${chips(["Längere Strecken", "Kurze Wege", "Mit Rollator", "Rollstuhl"], ich.unterwegs, "ichUnterwegs")}</div>
      <div class="box"><div class="box-titel">${icon("funkeln")} Gern dabei</div>${chips(["Bewegung", "Knobeln & Lernen", "Ruhiges"], ich.gernDabei, "ichGernDabei")}</div>
      <div class="box"><div class="box-titel">${icon("kontakte")} Lieber mit Begleitung?</div>${segment([["Allein okay", "Allein okay"], ["Gern begleitet", "Gern begleitet"]], ich.begleitung, "ichBegleitung")}</div>
      ${weiter()}`;
  }
  if (n === 4) {
    return `${deko}${kopf}
      <h1>Was macht dir Freude?</h1>
      <p class="untertitel">Tippe alles an, was dich interessiert.</p>
      ${chips(INTERESSEN, ich.interessen, "ichInteresse")}
      <div class="feld-label" style="margin-top:18px">Was darf es sein?</div>
      ${chips(["Aktivitäten", "Kleine Jobs", "Ehrenamt"], artenNamen(ich.arten), "ichArt")}
      ${weiter()}`;
  }
  // Schritt 5: Vertrauensperson
  E.vertrauen = E.vertrauen || { name: "", telefon: "" };
  return `${deko}${kopf}
    <h1>Möchtest du jemanden dazuholen?</h1>
    <p class="untertitel">Eine Vertrauensperson kann für dich mitsuchen. Entscheiden tust immer du.</p>
    <div class="box"><b>Zum Beispiel deine Tochter</b><div class="klein">Sie bekommt eine Einladung per WhatsApp.</div></div>
    ${feld("Name", "user", E.vertrauen.name, "E.vertrauen.name=this.value", 'placeholder="Name"')}
    ${feld("Handynummer", "telefon", E.vertrauen.telefon, "E.vertrauen.telefon=this.value", 'inputmode="tel" placeholder="01…"')}
    <div class="unten-fix">
      <button class="knopf primaer" onclick="ichFertig(true)">Einladen und los geht's</button>
      <button class="knopf rand" style="margin-top:10px" onclick="ichFertig(false)">Erst mal überspringen</button>
    </div>`;
}

const ART_NAMEN = { aktivitaet: "Aktivitäten", job: "Kleine Jobs", ehrenamt: "Ehrenamt" };
function artenNamen(arten) { return (arten || []).map((a) => ART_NAMEN[a]); }
function artVonName(n) { return Object.keys(ART_NAMEN).find((k) => ART_NAMEN[k] === n); }

function ichUmkreis(w) { S.ich.umkreis = w; speichern(); zeige(); }
function ichUnterwegs(w) { umschalten(S.ich.unterwegs, w); speichern(); zeige(); }
function ichGernDabei(w) { umschalten(S.ich.gernDabei, w); speichern(); zeige(); }
function ichBegleitung(w) { S.ich.begleitung = w; speichern(); zeige(); }
function ichInteresse(w) { umschalten(S.ich.interessen, w); speichern(); zeige(); }
function ichArt(w) { umschalten(S.ich.arten, artVonName(w)); speichern(); zeige(); }

function ichWeiter(n) {
  if (n === 2 && !S.ich.vorname.trim()) return meldung("Bitte gib deinen Vornamen ein.");
  if (n === 4 && !S.ich.arten.length) return meldung("Wähle mindestens eine Art aus.");
  gehe(`ich/${n + 1}`);
}

function ichFertig(einladen) {
  if (einladen) {
    if (!E.vertrauen.name.trim()) return meldung("Bitte gib einen Namen ein oder überspringe.");
    S.ich.vertrauensperson = { ...E.vertrauen };
    meldung(`Einladung an ${E.vertrauen.name} ist unterwegs.`);
  }
  S.swipeFuer = "ich";
  S.einstiegFertig = true;
  speichern();
  setTimeout(() => gehe("swipen"), einladen ? 900 : 0);
}

// =========================================================
//  FÜR ANGEHÖRIGE (A5, A6, Fähigkeiten, Passung, A7)
// =========================================================
function bildschirmFuerWen() {
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${schritte(2, 3, "Familie & Freunde", S.einstiegFertig ? "kontakte" : "rolle")}
    <h1>Für wen möchtest du Schönes finden?</h1>
    <p class="untertitel">Du kannst mehrere Menschen hinzufügen, zum Beispiel Papa und Oma.</p>
    <button class="option" onclick="personNeu('profil')">
      <span class="option-icon">${icon("user")}</span>
      <div><h3>Ich lege ein Profil an</h3><p>Für alle ohne Smartphone. Du suchst aus, die Person entscheidet per WhatsApp, SMS oder Anruf.</p></div>
      <span class="pfeil">${icon("weiter")}</span>
    </button>
    <button class="option" onclick="personNeu('einladen')">
      <span class="option-icon">${icon("senden")}</span>
      <div><h3>Ich lade die Person ein</h3><p>Sie richtet ihr Konto selbst ein und kann auch selbst stöbern.</p></div>
      <span class="pfeil">${icon("weiter")}</span>
    </button>
    <div class="hinweis">${icon("schild")}<span>Niemand wird ohne Zustimmung angemeldet.</span></div>
    ${S.kontakte.length ? "" : `
    <button class="link-knopf" style="margin-top:18px" onclick="beispieleLaden()">Oder: mit Beispielkontakten starten (Papa Rolf, Oma Inge)</button>`}`;
}

function beispieleLaden() {
  BEISPIEL_KONTAKTE.forEach((k) => { if (!S.kontakte.some((x) => x.id === k.id)) S.kontakte.push(JSON.parse(JSON.stringify(k))); });
  S.swipeFuer = "rolf";
  S.einstiegFertig = true;
  speichern();
  meldung("Papa Rolf und Oma Inge sind jetzt in deinen Kontakten.");
  gehe("swipen");
}

function personNeu(art) {
  E.person = {
    id: neueId(), art, vorname: "", nachname: "", beziehung: "Papa", alter: "", wohnort: "", telefon: "", kanal: "whatsapp", foto: null,
    unterwegs: ["Gut zu Fuß"], koerper: "Mittel", kopf: ["Geistig fit"], hinkommen: [],
    interessen: [], arten: ["aktivitaet", "job", "ehrenamt"], umkreis: "10 km", ueberraschung: "Ein bisschen", zustimmung: false,
  };
  gehe("person/1");
}

function bildschirmPerson(schritt) {
  const n = Number(schritt) || 1;
  const p = E.person;
  if (!p) { personNeu("profil"); return ""; }
  const name = esc(p.vorname || "die Person");
  const deko = `<span class="deko lila"></span><span class="deko orange"></span>`;
  const kopf = schritte(n, 4, `Schritt ${n} von 4`, n === 1 ? "fuer-wen" : `person/${n - 1}`);
  const weiter = (text = "Weiter") => `<div class="unten-fix"><button class="knopf primaer" onclick="personWeiter(${n})">${text}</button></div>`;

  if (n === 1) {
    return `${deko}${kopf}
      <div class="profil-kopf">
        <label class="foto-wahl">${p.foto ? `<img src="${p.foto}" alt="">` : `<span>${icon("kamera")}</span>`}
          <input type="file" accept="image/*" onchange="fotoGewaehlt(this)" hidden></label>
        <div><h2>${p.vorname ? esc(p.vorname + " " + p.nachname) : "Neue Person"}</h2><span class="klein orange-text">${icon("kamera")} Foto ${p.foto ? "ändern" : "hinzufügen"}</span></div>
      </div>
      <div class="zwei-spalten">
        ${feld("Vorname", "", p.vorname, "E.person.vorname=this.value", 'placeholder="z. B. Rolf"')}
        ${feld("Nachname", "", p.nachname, "E.person.nachname=this.value", 'placeholder="optional"')}
      </div>
      <div class="feld-label">Wer ist ${name} für dich?</div>
      ${chips(BEZIEHUNGEN, p.beziehung, "personBeziehung")}
      <div class="zwei-spalten">
        ${feld("Alter", "", p.alter, "E.person.alter=this.value", 'inputmode="numeric" placeholder="66"')}
        ${feld("Wohnort", "pin", p.wohnort, "E.person.wohnort=this.value", 'placeholder="Homburg"')}
      </div>
      ${feld("Handynummer", "telefon", p.telefon, "E.person.telefon=this.value", 'inputmode="tel" placeholder="0171 …"')}
      <div class="feld-label">Wie erreicht AROUND ${name} am besten?</div>
      ${segment([["whatsapp", "WhatsApp"], ["sms", "SMS"], ["anruf", "Anruf"]], p.kanal, "personKanal")}
      ${weiter()}`;
  }
  if (n === 2) {
    const gruppe = (titel, ic, liste, feldName, einzeln) => `
      <div class="box"><div class="box-titel">${icon(ic)} ${titel}</div>
      ${einzeln ? segment(liste.map((w) => [w, w]), p[feldName], `personEinzeln_${feldName}`) : chips(liste, p[feldName], `personMehr_${feldName}`)}</div>`;
    return `${deko}${kopf}
      <h1>Was traut sich ${name} zu?</h1>
      <p class="untertitel">${name}${p.alter ? ", " + esc(p.alter) + " Jahre" : ""}${p.wohnort ? " · " + esc(p.wohnort) : ""}</p>
      ${gruppe("Unterwegs", "fuss", ["Gut zu Fuß", "Kurze Strecken", "Rollator", "Rollstuhl"], "unterwegs")}
      ${gruppe("Körperlich", "herz", ["Gemütlich", "Mittel", "Sportlich"], "koerper", true)}
      ${gruppe("Kopf & Sinne", "kopf", ["Geistig fit", "Etwas vergesslich", "Hört schlecht", "Sieht schlecht"], "kopf")}
      ${gruppe("Hinkommen", "auto", ["Hat ein Auto", "Bus & Bahn", "Braucht Fahrdienst"], "hinkommen")}
      <p class="klein">Nur für passende Vorschläge. Anbieter sehen das nicht.</p>
      ${weiter()}`;
  }
  if (n === 3) {
    return `${deko}${kopf}
      <h1>Was passt zu ${name}?</h1>
      <div class="feld-label">Interessen</div>
      ${chips(INTERESSEN, p.interessen, "personInteresse")}
      <div class="feld-label" style="margin-top:14px">Was darf es sein?</div>
      ${chips(["Aktivitäten", "Kleine Jobs", "Ehrenamt"], artenNamen(p.arten), "personArt")}
      <div class="feld-label" style="margin-top:14px">Umkreis</div>
      ${segment(UMKREISE.map((u) => [u, "bis " + u]), p.umkreis, "personUmkreis")}
      <div class="feld-label" style="margin-top:14px">Wie viel Überraschung mag ${name}?</div>
      ${segment([["Alles zeigen", "Alles zeigen"], ["Ein bisschen", "Ein bisschen"], ["Überraschung", "Überraschung"]], p.ueberraschung, "personUeberraschung")}
      <p class="klein" style="margin-top:8px">${{ "Alles zeigen": `${name} sieht alles zum Angebot.`, "Ein bisschen": `${name} sieht Tag, Uhrzeit und Ort.`, "Überraschung": `${name} erfährt nur Tag und Uhrzeit.` }[p.ueberraschung]} Das kann ${name} jederzeit selbst ändern.</p>
      ${weiter()}`;
  }
  // Schritt 4: Einverständnis
  const anrede = ["Papa", "Mama", "Oma", "Opa"].includes(p.beziehung) ? p.beziehung : p.vorname;
  const text = p.art === "einladen"
    ? `Hallo ${anrede}! Ich nutze AROUND und habe dich eingeladen. Dort findest du Aktivitäten, kleine Jobs und Ehrenamt in deiner Nähe. Tippe auf den Link, um mitzumachen. 😊`
    : `Hallo ${anrede}! Ich habe dich bei AROUND eingetragen. Ab und zu schlage ich dir etwas in deiner Nähe vor. Du entscheidest immer selbst. 😊`;
  E.person.einladungText = E.person.einladungText || text;
  return `${deko}${kopf}
    <h1>Frag ${name} kurz, ob ${p.art === "einladen" ? "er oder sie mitmacht" : "das okay ist"}</h1>
    <p class="untertitel">${name} bekommt diese Nachricht. Mit einem Tipp sagt ${name} Ja. Eine App braucht es nicht.</p>
    <div class="chat">
      <div class="blase">${esc(E.person.einladungText)}<div class="chat-link">${icon("link")} around.app/ja/${esc((p.vorname || "person").toLowerCase())}</div>
      <span class="zeit">${esc(S.ich.vorname)} · jetzt</span></div>
    </div>
    <button class="knopf rand" onclick="einladungTeilen()">${icon("senden")} Nachricht per ${{ whatsapp: "WhatsApp", sms: "SMS", anruf: "Telefon besprechen" }[p.kanal]} ${p.kanal === "anruf" ? "" : "senden"}</button>
    <label class="haken-zeile box" style="margin-top:14px"><input type="checkbox" ${p.zustimmung ? "checked" : ""} onchange="E.person.zustimmung=this.checked">
      <span><b>${name} weiß Bescheid und möchte das.</b><br><span class="klein">${name} kann sich jederzeit abmelden.</span></span></label>
    ${weiter("Fertig")}`;
}

function personBeziehung(w) { E.person.beziehung = w; zeige(); }
function personKanal(w) { E.person.kanal = w; zeige(); }
function personInteresse(w) { umschalten(E.person.interessen, w); zeige(); }
function personArt(w) { umschalten(E.person.arten, artVonName(w)); zeige(); }
function personUmkreis(w) { E.person.umkreis = w; zeige(); }
function personUeberraschung(w) { E.person.ueberraschung = w; zeige(); }
function personEinzeln_koerper(w) { E.person.koerper = w; zeige(); }
function personMehr_unterwegs(w) { umschalten(E.person.unterwegs, w); zeige(); }
function personMehr_kopf(w) { umschalten(E.person.kopf, w); zeige(); }
function personMehr_hinkommen(w) { umschalten(E.person.hinkommen, w); zeige(); }

// Foto vom Handy wählen und klein rechnen (damit es in den Speicher passt)
function fotoGewaehlt(input, ziel = "person") {
  const datei = input.files?.[0];
  if (!datei) return;
  const leser = new FileReader();
  leser.onload = () => {
    const bild = new Image();
    bild.onload = () => {
      const c = document.createElement("canvas");
      const s = Math.min(bild.width, bild.height);
      c.width = c.height = 240;
      c.getContext("2d").drawImage(bild, (bild.width - s) / 2, (bild.height - s) / 2, s, s, 0, 0, 240, 240);
      const daten = c.toDataURL("image/jpeg", 0.8);
      if (ziel === "person") E.person.foto = daten;
      else if (ziel === "ich") { S.ich.foto = daten; speichern(); }
      else if (ziel === "angebot") E.angebot.bilder = [daten, ...(E.angebot.bilder || [])].slice(0, 3);
      zeige();
    };
    bild.src = leser.result;
  };
  leser.readAsDataURL(datei);
}

function einladungTeilen() {
  const p = E.person;
  if (p.kanal === "anruf") return meldung(`Ruf ${p.vorname || "die Person"} an und erzähl kurz von AROUND.`);
  const text = E.person.einladungText + " around.app/ja/" + (p.vorname || "").toLowerCase();
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else meldung("Nachricht ist vorbereitet.");
}

function personWeiter(n) {
  const p = E.person;
  if (n === 1 && !p.vorname.trim()) return meldung("Bitte gib einen Vornamen ein.");
  if (n === 3 && !p.arten.length) return meldung("Wähle mindestens eine Art aus.");
  if (n < 4) return gehe(`person/${n + 1}`);
  if (!p.zustimmung) return meldung(`Bitte bestätige, dass ${p.vorname} Bescheid weiß.`);
  const bearbeitet = S.kontakte.findIndex((k) => k.id === p.id);
  const kontakt = { ...p, vorname: p.vorname.trim(), alter: p.alter ? Number(p.alter) : "" };
  delete kontakt.einladungText;
  if (bearbeitet >= 0) S.kontakte[bearbeitet] = kontakt; else S.kontakte.push(kontakt);
  S.swipeFuer = p.id;
  S.einstiegFertig = true;
  speichern();
  E.person = null;
  meldung(`${kontakt.vorname} ist jetzt in deiner Community.`);
  gehe("swipen");
}
