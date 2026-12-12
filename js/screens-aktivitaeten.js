/*
  AROUND – Aktivitäten
  --------------------
  16 Deine Aktivitäten (Liste) · D3 Kalender · 12 Zusage-Details · D4 Erinnerung
  17 Wie war's? · 03 Bewertung · 18 Rückblick
*/

let aktReiter = "offen";
let aktAnsicht = "liste";
let aktFilter = "alle";
let kalMonat = "2027-04";
let kalTag = null;

function statusText(e) {
  return {
    gemerkt: "Gemerkt", vorgeschlagen: "Vorgeschlagen · Antwort ausstehend", anrufen: "Noch anrufen",
    zugesagt: "Zugesagt", abgesagt: "Abgesagt", bewertet: "Bewertet",
  }[e.status] || e.status;
}

function gruppeVon(e) {
  const a = angebotVon(e.angebot);
  if (["abgesagt", "bewertet"].includes(e.status) || istVorbei(a)) return "vorbei";
  if (e.status === "zugesagt") return "zugesagt";
  return "offen";
}

function sichtbareEintraege() {
  return S.eintraege.filter((e) => angebotVon(e.angebot) && (aktFilter === "alle" || e.person === aktFilter));
}

function filterChips() {
  const personen = allePersonen().filter((p) => p.ich || S.eintraege.some((e) => e.person === p.id));
  if (personen.length < 2) return "";
  return `<div class="filter-chips">
    <button class="${aktFilter === "alle" ? "aktiv" : ""}" onclick="aktFilter='alle';zeige()">Alle</button>
    ${personen.map((p) => `<button class="${aktFilter === p.id ? "aktiv" : ""}" onclick="aktFilter='${p.id}';zeige()"><i style="background:${p.ich ? "var(--orange)" : "var(--lila)"}"></i>${p.ich ? "Ich" : esc(p.anrede)}</button>`).join("")}
  </div>`;
}

function bildschirmAktivitaeten() {
  const umschalter = `<div class="reiter hell">
      <button class="${aktAnsicht === "liste" ? "aktiv" : ""}" onclick="aktAnsicht='liste';zeige()">Liste</button>
      <button class="${aktAnsicht === "kalender" ? "aktiv" : ""}" onclick="aktAnsicht='kalender';zeige()">Kalender</button></div>`;
  if (aktAnsicht === "kalender") return `${kopfzeile()}<h1>Deine Aktivitäten</h1>${umschalter}${filterChips()}${kalenderHtml()}`;

  const alle = sichtbareEintraege();
  const zahl = (g) => alle.filter((e) => gruppeVon(e) === g).length;
  const liste = alle.filter((e) => gruppeVon(e) === aktReiter);
  const leerText = {
    offen: "Noch nichts offen. Swipe nach rechts, um etwas zu merken oder vorzuschlagen.",
    zugesagt: "Noch keine Zusagen.",
    vorbei: "Hier landen vergangene, abgesagte und bewertete Aktivitäten.",
  }[aktReiter];
  return `
    ${kopfzeile()}
    <h1>Deine Aktivitäten</h1>
    ${umschalter}
    ${filterChips()}
    <div class="reiter-unter">
      ${[["offen", `Offen (${zahl("offen")})`], ["zugesagt", `Zugesagt (${zahl("zugesagt")})`], ["vorbei", "Vorbei"]].map(([k, t]) =>
        `<button class="${aktReiter === k ? "aktiv" : ""}" onclick="aktReiter='${k}';zeige()">${t}</button>`).join("")}
    </div>
    ${liste.length ? liste.map(eintragKarte).join("") : `
      <div class="leer klein-leer">${icon("party")}<p>${leerText}</p>
      ${aktReiter === "offen" ? `<button class="knopf primaer" onclick="gehe('swipen')">Jetzt swipen</button>` : ""}</div>`}`;
}

function eintragKarte(e) {
  const a = angebotVon(e.angebot);
  const p = personVon(e.person);
  const wer = p.ich ? "Für dich" : `Für ${esc(p.anrede)}`;
  let unten = "";
  if (e.status === "gemerkt") {
    unten = `<div class="akt-knoepfe">
      <button class="ab" onclick="event.stopPropagation();eintragEntfernen('${e.id}')">${icon("x")} Entfernen</button>
      <button class="zu" onclick="event.stopPropagation();eintragZusagen('${e.id}')">${icon("check")} Zusagen</button></div>`;
  } else if (e.status === "vorgeschlagen") {
    unten = `<div class="akt-status grau">${icon("uhr")} Vorgeschlagen per ${e.kanal === "sms" ? "SMS" : "WhatsApp"} · Antwort ausstehend</div>`;
  } else if (e.status === "anrufen") {
    unten = `<div class="akt-knoepfe"><button class="zu" onclick="event.stopPropagation();gehe('anruf/${p.id}')">${icon("telefon")} ${esc(p.vorname)} anrufen</button></div>`;
  } else if (e.status === "zugesagt") {
    unten = `<div class="akt-status">${icon("check")} ${p.ich ? "Zugesagt" : esc(p.vorname) + " hat zugesagt"} · Erinnerung kommt am Vortag</div>`;
  } else if (e.status === "abgesagt") {
    unten = `<div class="akt-status grau">${icon("x")} Abgesagt</div>`;
  } else if (e.status === "bewertet") {
    unten = `<div class="akt-status lila">${icon("stern")} ${esc(e.bewertung?.gefuehl || "Bewertet")}${e.bewertung?.wieder ? " · möchte wieder hin" : ""}</div>`;
  }
  if (gruppeVon(e) === "vorbei" && e.status === "zugesagt") {
    unten = `<div class="akt-knoepfe"><button class="zu" onclick="event.stopPropagation();gehe('bewerten/${e.id}')">${icon("stern")} Wie war's?</button></div>`;
  }
  return `
    <div class="box eintrag" onclick="gehe('eintrag/${e.id}')">
      <div class="akt">
        <img src="${a.bilder[0]}" alt="">
        <div>
          <h3>${esc(a.titel)}</h3>
          <div class="klein">${esc(wannKurz(a))} · ${esc(a.ort.split(",")[0])}</div>
          <div class="wer">${avatar(p, 20)} ${wer}${e.mitkommen ? " · du begleitest" : ""}</div>
        </div>
      </div>
      ${unten}
    </div>`;
}

function eintragEntfernen(id) {
  S.eintraege = S.eintraege.filter((e) => e.id !== id);
  speichern();
  meldung("Entfernt.");
  zeige();
}
function eintragZusagen(id) {
  const e = S.eintraege.find((x) => x.id === id);
  e.status = "zugesagt";
  e.zugesagtAm = Date.now();
  speichern();
  meldung("Zugesagt! Du bekommst am Vortag eine Erinnerung.");
  zeige();
}

// ---------- Kalender (D3) ----------
function kalenderHtml() {
  const [jahr, monat] = kalMonat.split("-").map(Number);
  const ersterTag = new Date(jahr, monat - 1, 1);
  const tage = new Date(jahr, monat, 0).getDate();
  const versatz = (ersterTag.getDay() + 6) % 7; // Montag zuerst
  const termine = sichtbareEintraege().filter((e) => {
    const a = angebotVon(e.angebot);
    return a.datum && a.datum.startsWith(kalMonat) && !["abgesagt"].includes(e.status);
  });
  const proTag = {};
  termine.forEach((e) => { const t = angebotVon(e.angebot).datum; (proTag[t] = proTag[t] || []).push(e); });
  if (!kalTag || !kalTag.startsWith(kalMonat)) {
    kalTag = Object.keys(proTag).sort().find((t) => t >= HEUTE) || (HEUTE.startsWith(kalMonat) ? HEUTE : `${kalMonat}-01`);
  }
  const zellen = [];
  for (let i = 0; i < versatz; i++) zellen.push(`<span></span>`);
  for (let t = 1; t <= tage; t++) {
    const iso = `${kalMonat}-${String(t).padStart(2, "0")}`;
    const punkte = (proTag[iso] || []).slice(0, 3).map((e) => `<i style="background:${e.person === "ich" ? "var(--orange)" : "var(--lila)"}"></i>`).join("");
    zellen.push(`<button class="${iso === kalTag ? "gewaehlt" : ""} ${iso === HEUTE ? "heute" : ""}" onclick="kalTag='${iso}';zeige()">${t}<span class="punkte">${punkte}</span></button>`);
  }
  const tagesListe = (proTag[kalTag] || []).sort((x, y) => (angebotVon(x.angebot).zeit || "").localeCompare(angebotVon(y.angebot).zeit || ""));
  return `
    <div class="box kalender">
      <div class="kal-kopf">
        <button onclick="monatWechseln(-1)" aria-label="Voriger Monat">${icon("zurueck")}</button>
        <b>${MONATE[monat - 1]} ${jahr}</b>
        <button onclick="monatWechseln(1)" aria-label="Nächster Monat">${icon("weiter")}</button>
      </div>
      <div class="kal-raster kal-wochentage">${["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((w) => `<span>${w}</span>`).join("")}</div>
      <div class="kal-raster">${zellen.join("")}</div>
    </div>
    <div class="abschnitt-titel">${datumKurz(kalTag)} <span>${tagesListe.length} ${tagesListe.length === 1 ? "Termin" : "Termine"}</span></div>
    ${tagesListe.length ? tagesListe.map((e) => {
      const a = angebotVon(e.angebot);
      const p = personVon(e.person);
      return `<button class="termin ${e.person === "ich" ? "" : "lila"}" onclick="gehe('eintrag/${e.id}')">
        <b>${a.zeit}</b><div><h3>${esc(a.titel)}</h3><span class="klein">${p.ich ? "Ich" : esc(p.anrede)} · ${statusText(e)}${a.bis ? " · bis " + a.bis + " Uhr" : ""}</span></div></button>`;
    }).join("") : `<p class="klein" style="padding:8px 4px">An diesem Tag ist nichts geplant.</p>`}`;
}

function monatWechseln(d) {
  let [j, m] = kalMonat.split("-").map(Number);
  m += d;
  if (m < 1) { m = 12; j--; } if (m > 12) { m = 1; j++; }
  kalMonat = `${j}-${String(m).padStart(2, "0")}`;
  kalTag = null;
  zeige();
}

// ---------- Eintrag im Detail (12 + D4) ----------
function bildschirmEintrag(id) {
  const e = S.eintraege.find((x) => x.id === id);
  if (!e) { gehe("aktivitaeten"); return ""; }
  const a = angebotVon(e.angebot);
  const p = personVon(e.person);
  const vorbei = gruppeVon(e) === "vorbei";
  const schritt = (ok, titel, text) => `<div class="status"><span class="punkt ${ok ? "fertig" : ""}"></span><div><b>${titel}</b><div class="klein">${text}</div></div></div>`;
  let inhalt = "";
  if (e.status === "zugesagt") {
    inhalt = `
      <div class="erfolg-klein">${icon("herz")}<div><h2>${p.ich ? "Du bist dabei!" : esc(p.vorname) + " hat zugesagt!"}</h2>
        <span class="klein">${esc(a.titel)} · ${esc(wannLang(a))}</span></div></div>
      <div class="box status-liste">
        ${schritt(true, p.ich ? "Erinnerung am Vortag" : `Erinnerung an ${esc(p.vorname)} am Vortag`, `geplant per ${p.ich ? "App" : p.kanal === "anruf" ? "Anruf (du rufst an)" : p.kanal === "sms" ? "SMS" : "WhatsApp"}`)}
        ${schritt(true, "Der Anbieter weiß Bescheid", esc(a.anbieter))}
        ${schritt(vorbei, p.ich ? "Danach fragen wir dich, wie es war" : `Danach fragen wir ${esc(p.vorname)}, wie es war`, "Damit die nächsten Vorschläge noch besser passen")}
      </div>
      ${!p.ich ? `<button class="knopf rand" onclick="erinnerungZeigen('${e.id}')">${icon("glocke")} Erinnerung ansehen</button>` : ""}
      <button class="knopf primaer" style="margin-top:10px" onclick="gehe('bewerten/${e.id}')">${icon("stern")} ${vorbei ? "Wie war's?" : "Nach dem Termin: Wie war's?"}</button>
      <button class="link-knopf" style="margin-top:12px" onclick="absagen('${e.id}')">Doch absagen</button>`;
  } else if (e.status === "bewertet") {
    inhalt = `<div class="box"><b>${esc(e.bewertung.gefuehl)}</b>${e.bewertung.sterne ? `<div class="sterne">${"★".repeat(e.bewertung.sterne)}</div>` : ""}
      ${e.bewertung.text ? `<p>${esc(e.bewertung.text)}</p>` : ""}</div>
      ${!p.ich ? `<button class="knopf primaer" onclick="gehe('rueckblick/${p.id}')">Rückblick für ${esc(p.vorname)}</button>` : ""}`;
  } else if (e.status === "gemerkt") {
    inhalt = `<div class="knopf-reihe"><button class="knopf rand" onclick="eintragEntfernen('${e.id}');gehe('aktivitaeten')">Entfernen</button>
      <button class="knopf primaer" onclick="eintragZusagen('${e.id}')">Zusagen</button></div>`;
  } else if (e.status === "vorgeschlagen") {
    inhalt = `<button class="knopf primaer" onclick="gehe('gesendet/${e.id}')">Status ansehen</button>`;
  } else if (e.status === "anrufen") {
    inhalt = `<button class="knopf primaer" onclick="gehe('anruf/${p.id}')">${icon("telefon")} ${esc(p.vorname)} anrufen</button>`;
  } else {
    inhalt = `<div class="akt-status grau">${icon("x")} Abgesagt</div>`;
  }
  return `
    <span class="deko lila"></span>
    ${zurueckLeiste("Deine Aktivität", "aktivitaeten")}
    <div class="detail-bild"><img src="${a.bilder[0]}" alt=""></div>
    <h1 class="detail-titel">${esc(a.titel)}</h1>
    <div class="wer" style="margin-bottom:8px">${avatar(p, 22)} ${p.ich ? "Für dich" : "Für " + esc(p.anrede)} · ${statusText(e)}</div>
    ${infoZeile("kalender", "Wann", wannLang(a))}
    ${infoZeile("pin", "Wo", `${a.ort} · ${a.entfernung}`)}
    <button class="link-knopf" style="margin:4px 0 14px" onclick="gehe('detail/${a.id}')">Alle Infos zum Angebot ${icon("weiter")}</button>
    ${inhalt}`;
}

function absagen(id) {
  if (!confirmLeicht("Wirklich absagen?")) return;
  const e = S.eintraege.find((x) => x.id === id);
  e.status = "abgesagt";
  speichern();
  meldung("Abgesagt. Der Anbieter bekommt Bescheid, der Platz wird frei.");
  gehe("aktivitaeten");
}

function erinnerungZeigen(id) {
  const e = S.eintraege.find((x) => x.id === id);
  const a = angebotVon(e.angebot);
  const p = personVon(e.person);
  const vortag = a.datum ? datumKurz(new Date(datumObj(a.datum).getTime() - 864e5).toISOString().slice(0, 10)) : "am Vortag";
  blatt(`
    <h3>Erinnerung an ${esc(p.vorname)}</h3>
    <p class="klein" style="margin-bottom:10px">Kommt ${esc(vortag)} um 10 Uhr per ${p.kanal === "sms" ? "SMS" : "WhatsApp"}, im Namen von ${esc(S.ich.vorname)}.</p>
    <div class="chat"><div class="blase"><b>Hallo ${esc(p.vorname)}, morgen ist ${esc(a.titel)}!</b><br>
      ${esc(wannLang(a))}<br>${esc(a.ort)}<br>${e.mitkommen ? esc(S.ich.vorname) + " kommt mit." : ""}</div></div>
    <p class="klein">Sagt ${esc(p.vorname)} ab, bekommst du sofort Bescheid und der Platz wird frei.</p>
    <button class="knopf rand" style="margin-top:12px" onclick="schliesseBlatt()">Schließen</button>`);
}

// ---------- Wie war's? (17 / 03) ----------
function bildschirmBewerten(id) {
  const e = S.eintraege.find((x) => x.id === id);
  if (!e) { gehe("aktivitaeten"); return ""; }
  const a = angebotVon(e.angebot);
  const p = personVon(e.person);
  E.bewertung = E.bewertung?.id === id ? E.bewertung : { id, gefuehl: "", wieder: false, mehr: false, sterne: 0, text: "" };
  const b = E.bewertung;
  const name = p.ich ? "dir" : esc(p.vorname);
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Nach der Teilnahme")}
    <div class="mini-angebot"><img src="${a.bilder[0]}" alt=""><div><b>${esc(a.titel)}</b><span class="klein">${esc(a.anbieter)}</span></div></div>
    <h1>${p.ich ? "Wie war's?" : `Wie hat es ${esc(p.vorname)} gefallen?`}</h1>
    <div class="gefuehle">
      ${[["Super", "😄"], ["Ganz okay", "🙂"], ["Nicht meins", "😕"]].map(([t, emo]) =>
        `<button class="${b.gefuehl === t ? "aktiv" : ""}" onclick="E.bewertung.gefuehl='${t}';zeige()"><span>${emo}</span>${t}</button>`).join("")}
    </div>
    <div class="box">
      <label class="haken-zeile"><input type="checkbox" ${b.wieder ? "checked" : ""} onchange="E.bewertung.wieder=this.checked"><span>${p.ich ? "Ich möchte" : esc(p.vorname) + " möchte"} gerne wieder hingehen</span></label>
      <label class="haken-zeile"><input type="checkbox" ${b.mehr ? "checked" : ""} onchange="E.bewertung.mehr=this.checked"><span>Mehr in diese Richtung vorschlagen</span></label>
    </div>
    <div class="feld-label">Aktivität öffentlich bewerten (freiwillig)</div>
    <div class="sterne-wahl">${[1, 2, 3, 4, 5].map((n) => `<button class="${n <= b.sterne ? "an" : ""}" onclick="E.bewertung.sterne=${n};zeige()" aria-label="${n} Sterne">★</button>`).join("")}</div>
    <textarea rows="2" placeholder="Kurzer Kommentar (öffentlich, ohne Namen)" oninput="E.bewertung.text=this.value">${esc(b.text)}</textarea>
    <p class="klein" style="margin-top:6px">Die Passung für ${name} bleibt privat${p.ich ? "" : " bei dir und " + esc(p.vorname)}.</p>
    <div class="unten-fix"><button class="knopf primaer" onclick="bewertungSpeichern()">Feedback speichern</button></div>`;
}

function bewertungSpeichern() {
  const b = E.bewertung;
  if (!b.gefuehl) return meldung("Wie war es? Tippe auf ein Gesicht.");
  const e = S.eintraege.find((x) => x.id === b.id);
  e.status = "bewertet";
  e.bewertung = { gefuehl: b.gefuehl, wieder: b.wieder, mehr: b.mehr, sterne: b.sterne, text: b.text.trim() };
  // Mehr in diese Richtung: Interessen der Person ergänzen
  const a = angebotVon(e.angebot);
  if (b.mehr && a.passtZu?.length) {
    const ziel = e.person === "ich" ? S.ich : S.kontakte.find((k) => k.id === e.person);
    if (ziel) a.passtZu.forEach((x) => { ziel.interessen = ziel.interessen || []; if (!ziel.interessen.includes(x)) ziel.interessen.push(x); });
  }
  speichern();
  E.bewertung = null;
  meldung("Danke! Die nächsten Vorschläge passen jetzt noch besser.");
  if (e.person !== "ich") gehe("rueckblick/" + e.person); else gehe("aktivitaeten");
}

// ---------- Rückblick (18) ----------
function bildschirmRueckblick(personId) {
  const p = personVon(personId);
  const eintraege = S.eintraege.filter((e) => e.person === p.id);
  const letzte = eintraege.find((e) => e.status === "bewertet");
  const a = letzte && angebotVon(letzte.angebot);
  const zusagen = eintraege.filter((e) => ["zugesagt", "bewertet"].includes(e.status));
  const anbieter = new Set(zusagen.map((e) => angebotVon(e.angebot)?.anbieter)).size;
  const gut = letzte?.bewertung?.gefuehl === "Super";
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Rückblick", "aktivitaeten")}
    <h1>${letzte ? `Das hat ${esc(p.vorname)} ${gut ? "gefallen" : "gesagt"}` : `${esc(p.vorname)}s Monat`}</h1>
    ${letzte ? `<div class="box akt"><img src="${a.bilder[0]}" alt=""><div><h3>${esc(a.titel)}</h3>
      <div class="wer">${avatar(p, 20)} „${esc(letzte.bewertung.gefuehl)}“${letzte.bewertung.wieder ? " · möchte wieder hin" : ""}</div></div></div>` : ""}
    <div class="box"><div class="label">${esc(p.vorname)}s Monat</div>
      <div class="kennzahlen">
        <div><b>${eintraege.length}</b><span>Vorschläge</span></div>
        <div><b>${zusagen.length}</b><span>Zusagen</span></div>
        <div><b>${anbieter}</b><span>Neue Anbieter</span></div>
      </div></div>
    ${letzte ? `<div class="hinweis">${icon("funkeln")}<span><b>Nächster Schritt</b><br>${gut ? `${esc(a.anbieter)} bietet ein Probe-Abo an. ${esc(p.vorname)} kann Mitglied werden, wenn ${esc(p.vorname)} möchte.` : "Wir schlagen beim nächsten Mal etwas anderes vor."}</span></div>
    <h2 class="passung">Passung für ${esc(p.vorname)}: ${gut ? "sehr gut" : letzte.bewertung.gefuehl === "Ganz okay" ? "gut" : "eher nicht"}</h2>
    <p>${letzte.bewertung.wieder ? esc(p.vorname) + " möchte wieder hin. " : ""}${letzte.bewertung.mehr ? "Ähnliche Angebote folgen." : ""}</p>` : `<p class="klein">Sobald ${esc(p.vorname)} an etwas teilgenommen hat, siehst du hier den Rückblick.</p>`}
    <div class="unten-fix"><button class="knopf primaer" onclick="S.swipeFuer='${p.id}';speichern();gehe('swipen')">Neue Vorschläge für ${esc(p.vorname)}</button></div>`;
}
