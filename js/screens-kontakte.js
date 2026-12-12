/*
  AROUND – Kontakte, Konto, Partner, Kommune
  ------------------------------------------
  D1 Deine Community · 15 Kontakt im Detail · 19 Partner & Treffpunkte vor Ort (mit Anzeige)
  24 Mein Konto · E3 Kommunen-Dashboard
*/

// ---------- D1 Deine Community ----------
function bildschirmKontakte() {
  const ich = personVon("ich");
  const neu = ["aktivitaet", "job", "ehrenamt"].reduce((s, k) => s + stapelFuer(ich, k).length, 0);
  const karte = (p, untertitel, marke, markeKlasse, ziel) => `
    <button class="box kontakt-karte" onclick="${ziel}">
      ${avatar(p, 52)}
      <div><h3>${p.ich ? `Ich selbst (${esc(p.vorname)})` : esc(p.anrede) + (p.alter ? ", " + p.alter : "")}</h3>
        <span class="klein">${untertitel}</span>
        ${marke ? `<span class="tag ${markeKlasse}">${marke}</span>` : ""}</div>
      <span class="pfeil">${icon("weiter")}</span>
    </button>`;
  return `
    ${kopfzeile()}
    <h1 style="margin-bottom:4px">Für wen suchst du aus?</h1>
    <p class="untertitel">Deine Community. Tippe auf eine Person, um mehr zu sehen.</p>
    ${S.kontakte.map((k) => {
      const p = personVon(k.id);
      const offen = S.eintraege.filter((e) => e.person === p.id && ["vorgeschlagen", "anrufen"].includes(e.status)).length;
      const zu = S.eintraege.filter((e) => e.person === p.id && e.status === "zugesagt").length;
      const marke = istKind(p) ? "Kinder" : offen ? `${offen} ${offen === 1 ? "Vorschlag" : "Vorschläge"} offen` : zu ? `${zu} ${zu === 1 ? "Zusage" : "Zusagen"}` : "";
      return karte(p, kanalText(p), marke, istKind(p) ? "lila" : offen ? "" : "lila", `gehe('kontakt/${p.id}')`);
    }).join("")}
    ${karte(ich, "Für dich: Aktivitäten, Kurse, Ehrenamt", neu ? `Neu: ${neu} Vorschläge` : "", "", "S.swipeFuer='ich';speichern();gehe('swipen')")}
    <button class="hinzufuegen" onclick="gehe('fuer-wen')">${icon("plus")} Person hinzufügen oder einladen</button>
    <button class="link-knopf lila-link" style="margin-top:16px" onclick="gehe('partner')">${icon("ziel")} Partner & Treffpunkte vor Ort ${icon("weiter")}</button>`;
}

// ---------- 15 Kontakt im Detail ----------
function bildschirmKontakt(id) {
  const k = S.kontakte.find((x) => x.id === id);
  if (!k) { gehe("kontakte"); return ""; }
  const p = personVon(id);
  const eintraege = S.eintraege.filter((e) => e.person === id && !["abgesagt"].includes(e.status));
  const kommend = eintraege
    .filter((e) => e.status === "zugesagt" && angebotVon(e.angebot)?.datum >= HEUTE)
    .sort((x, y) => angebotVon(x.angebot).datum.localeCompare(angebotVon(y.angebot).datum));
  const naechste = kommend[0] && angebotVon(kommend[0].angebot);
  const profilInfos = [
    ...(k.unterwegs || []), k.koerper, ...(k.kopf || []), ...(k.hinkommen || []),
  ].filter(Boolean);
  return `
    <span class="deko lila"></span>
    ${zurueckLeiste("Deine Kontakte", "kontakte")}
    <div class="profil-kopf">${avatar(p, 72)}<div><h2>${esc(p.anrede)}${p.alter ? ", " + p.alter : ""}</h2>
      <span class="klein">${kanalText(p)}${k.wohnort ? " · " + esc(k.wohnort) : ""}</span></div></div>
    ${naechste ? `<div class="naechste">${icon("kalender")} Nächste Aktivität: ${datumKurz(naechste.datum)} · ${esc(naechste.titel)}</div>` : ""}
    <div class="knopf-reihe">
      <button class="knopf primaer" onclick="S.swipeFuer='${id}';speichern();gehe('swipen')">Für ${esc(k.vorname)} swipen</button>
      ${k.kanal === "anruf" || k.telefon ? `<button class="knopf rand" onclick="gehe('anruf/${id}')">${icon("telefon")} Anrufen</button>` : ""}
    </div>
    <div class="abschnitt-titel">Zugeordnete Aktivitäten</div>
    ${eintraege.length ? eintraege.map((e) => {
      const a = angebotVon(e.angebot);
      return `<button class="zugeordnet" onclick="gehe('eintrag/${e.id}')"><span class="icon">${icon("gruppe")}</span>
        <div><b>${esc(a.titel)}</b><div class="klein">${esc(wannKurz(a))} · ${statusText(e)}</div></div></button>`;
    }).join("") : `<p class="klein">Noch nichts. Swipe für ${esc(k.vorname)} und schick einen Vorschlag.</p>`}
    <div class="abschnitt-titel">Was passt zu ${esc(k.vorname)}</div>
    <div class="box">
      <div class="tags">${(k.interessen || []).map((i) => `<span class="tag lila">${esc(i)}</span>`).join("") || `<span class="klein">Noch keine Interessen</span>`}</div>
      <p class="klein" style="margin-top:8px">${esc(profilInfos.join(" · "))}${k.umkreis ? " · bis " + esc(k.umkreis) : ""} · Überraschung: ${esc(k.ueberraschung || "Ein bisschen")}</p>
    </div>
    <div class="knopf-reihe">
      <button class="knopf rand" onclick="kontaktBearbeiten('${id}')">${icon("stift")} Bearbeiten</button>
      <button class="knopf rand" onclick="gehe('rueckblick/${id}')">${icon("diagramm")} Rückblick</button>
    </div>
    <button class="link-knopf" style="margin-top:14px;color:var(--grau)" onclick="kontaktEntfernen('${id}')">${icon("muell")} Kontakt entfernen</button>`;
}

function kontaktBearbeiten(id) {
  E.person = JSON.parse(JSON.stringify(S.kontakte.find((k) => k.id === id)));
  E.person.alter = E.person.alter ? String(E.person.alter) : "";
  gehe("person/1");
}

function kontaktEntfernen(id) {
  if (!confirmLeicht("Kontakt wirklich entfernen?")) return;
  S.kontakte = S.kontakte.filter((k) => k.id !== id);
  S.eintraege = S.eintraege.filter((e) => e.person !== id);
  if (S.swipeFuer === id) S.swipeFuer = "ich";
  speichern();
  gehe("kontakte");
}

// ---------- 19 Partner & Treffpunkte vor Ort ----------
function bildschirmPartner() {
  return `
    <span class="deko lila"></span>
    ${zurueckLeiste("Deine Kontakte", "kontakte")}
    <h1 style="margin-bottom:4px">Partner vor Ort</h1>
    <p class="untertitel">Treffpunkte und Hilfe beim Einstieg</p>
    ${PARTNER.map((p) => `
      <div class="box partner">
        <div class="box-titel">${icon("pin")} ${esc(p.name)}</div>
        <div class="klein">${esc(p.text)}</div>
        <p style="margin:6px 0">${esc(p.info)}</p>
        <button class="link-knopf lila-link" onclick="meldung('Sprechzeiten: Di und Do, 10–12 Uhr.')">Sprechzeiten ansehen ${icon("weiter")}</button>
      </div>`).join("")}
    <div class="lizenz"><img src="assets/img/icon-192.png" alt=""><div><b>AROUND-Partner</b><span>Lizenz aktiv · Demo</span></div></div>
    <p class="klein" style="margin:6px 0 14px">Lizenzzeichen für teilnehmende Einrichtungen. Zu finden bei Apotheken, Arztpraxen, Seniorentreffs, Mehrgenerationenhäusern und Kitas.</p>
    <div class="anzeige">
      <div><span class="tag">Anzeige</span> <b class="klein">Lokale Apotheke · Muster</b></div>
      <h3>Pflanzliche Pflege</h3>
      <p>Sortiment und Öffnungszeiten bei deiner Apotheke ansehen.</p>
      <span class="klein">Muster ohne Werbepartnerschaft</span>
    </div>`;
}

// ---------- 24 Mein Konto ----------
function bildschirmKonto() {
  const ich = personVon("ich");
  const e = S.einstellungen;
  const punkt = (ic, titel, text, aktion) => `
    <button class="liste-punkt" onclick="${aktion}"><span class="punkt-icon">${icon(ic)}</span>
      <div><b>${titel}</b><span class="klein">${text}</span></div><span class="pfeil">${icon("weiter")}</span></button>`;
  const schalter = (ic, titel, text, schluessel) => `
    <div class="liste-punkt"><span class="punkt-icon">${icon(ic)}</span>
      <div><b>${titel}</b><span class="klein">${text}</span></div>
      <button class="schalter ${e[schluessel] ? "an" : ""}" onclick="S.einstellungen.${schluessel}=!S.einstellungen.${schluessel};speichern();zeige(true)" aria-label="${titel}"></button></div>`;
  const kontakteText = S.kontakte.length ? "Du unterstützt " + S.kontakte.map((k) => personVon(k.id).anrede).join(" und ") : "Noch niemand verknüpft";
  return `
    ${zurueckLeiste("Mein Konto")}
    <div class="profil-kopf">
      <label class="foto-wahl">${avatar(ich, 72)}<input type="file" accept="image/*" hidden onchange="fotoGewaehlt(this,'ich')"></label>
      <div><h2>${esc(S.ich.vorname)}</h2><span class="klein">${{ angehoerige: "Vertrauensperson", selbst: "Entdeckt für sich selbst", anbieter: "Anbieter" }[S.ich.rolle] || "Mitglied"} · ${esc(S.ich.kontakt)}</span></div>
    </div>
    <div class="box">
      <div class="label">Dein Profil</div>
      ${punkt("user", "Persönliche Daten", "Name, Wohnort und Umkreis", "gehe('konto-daten')")}
      ${punkt("herz", "Interessen & Vorlieben", (S.ich.interessen || []).slice(0, 3).join(", ") || "Passende Vorschläge einstellen", "gehe('ich/3')")}
      ${punkt("kontakte", "Verknüpfte Personen", kontakteText, "gehe('kontakte')")}
      ${punkt("laden", "Meine Angebote", S.eigeneAngebote.length ? `${S.eigeneAngebote.length} Angebot(e)` : "Selbst etwas anbieten", "gehe('erstellen')")}
    </div>
    <div class="box">
      <div class="label">Einstellungen</div>
      ${schalter("glocke", "Benachrichtigungen", "Erinnerungen und Rückmeldungen", "erinnerungen")}
      ${schalter("schrift", "Große Schrift", "Alles etwas größer", "grosseSchrift")}
      ${schalter("kontrast", "Starke Kontraste", "Dunklere Schrift, klarere Rahmen", "kontrast")}
      ${punkt("schild", "Datenschutz", "Sichtbarkeit und Freigaben", "datenschutz()")}
      ${punkt("hilfe", "Hilfe & Kontakt", "Partner vor Ort, Telefon-Hilfe", "gehe('partner')")}
    </div>
    <div class="box">
      <div class="label">Für Anbieter und Kommunen</div>
      ${punkt("euro", "Preise für Anbieter", "Privat, Verein, Unternehmen, Kommune", "gehe('preise')")}
      ${punkt("diagramm", "Kommunen-Dashboard", "Beispiel: Stadt Homburg", "gehe('kommune')")}
    </div>
    <button class="knopf rand" onclick="abmelden()">${icon("ausgang")} Abmelden</button>
    <button class="link-knopf" style="margin:14px auto 0;color:var(--grau)" onclick="zuruecksetzen()">Alles zurücksetzen (Prototyp neu starten)</button>`;
}

function bildschirmKontoDaten() {
  const ich = S.ich;
  return `
    ${zurueckLeiste("Persönliche Daten", "konto")}
    <h1>Deine Daten</h1>
    ${feld("Vorname", "user", ich.vorname, "S.ich.vorname=this.value;speichern()")}
    ${feld("E-Mail oder Handynummer", "mail", ich.kontakt, "S.ich.kontakt=this.value;speichern()")}
    ${feld("Geburtsjahr", "kalender", ich.geburtsjahr, "S.ich.geburtsjahr=this.value;speichern()", 'inputmode="numeric"')}
    ${feld("Wohnort", "pin", ich.wohnort, "S.ich.wohnort=this.value;speichern()")}
    <div class="feld-label">Wie weit darf es weg sein?</div>
    ${segment(UMKREISE.map((u) => [u, u]), ich.umkreis, "kontoUmkreis")}
    <div class="unten-fix"><button class="knopf primaer" onclick="meldung('Gespeichert.');gehe('konto')">Speichern</button></div>`;
}
function kontoUmkreis(w) { S.ich.umkreis = w; speichern(); zeige(true); }

function datenschutz() {
  blatt(`
    <h3>Datenschutz bei AROUND</h3>
    <div class="liste-text">
      <p>${icon("schild")} Niemand wird ohne Zustimmung angemeldet.</p>
      <p>${icon("user")} Anbieter sehen nur den Vornamen – und erst nach einer Zusage.</p>
      <p>${icon("herz")} Angaben wie „Hört schlecht“ nutzt AROUND nur für passende Vorschläge.</p>
      <p>${icon("gebaeude")} Kommunen sehen nur anonymisierte Zahlen. Server in Deutschland.</p>
    </div>
    <button class="knopf rand" onclick="schliesseBlatt()">Verstanden</button>`);
}

function abmelden() {
  S.angemeldet = false;
  speichern();
  gehe("start");
}

function zuruecksetzen() {
  if (!confirmLeicht("Alle Eingaben löschen?")) return;
  allesZuruecksetzen();
  E = {};
  gehe("start");
  zeige(true);
}

// ---------- E3 Kommunen-Dashboard ----------
function bildschirmKommune() {
  const stadtteile = [["Homburg-Mitte", 388], ["Erbach", 301], ["Bruchhof-Sanddorf", 214], ["Einöd", 152], ["Kirrberg", 109], ["Jägersburg", 72]];
  const max = stadtteile[0][1];
  const nutzung = [["Aktivitäten", 62, "var(--orange)"], ["Kleine Jobs", 21, "var(--lila)"], ["Ehrenamt", 17, "var(--aubergine)"]];
  return `
    ${zurueckLeiste("Kommunen-Dashboard")}
    <div class="dash-kopf"><div><span class="klein">Kommunen-Lizenz · Beispiel</span><h2>Stadt Homburg</h2></div><span class="tag lila">April 2027</span></div>
    <h1 style="font-size:22px">Wie gut erreicht AROUND die Menschen 50+ in Homburg?</h1>
    <div class="kpi-raster">
      <div class="kpi"><b>412</b><span>aktive Menschen 50+</span><i>+18 % zum Vormonat</i></div>
      <div class="kpi"><b>1.236</b><span>Teilnahmen</span><i>64 % mit Familie</i></div>
      <div class="kpi"><b>58</b><span>Angebote</span><i>von 31 Anbietern</i></div>
      <div class="kpi"><b>71 %</b><span>kommen wieder</span><i>Ø Bewertung 4,6 / 5</i></div>
    </div>
    <div class="box"><div class="label">Teilnahmen nach Stadtteil</div>
      ${stadtteile.map(([n, w]) => `<div class="balken-zeile"><span>${n}</span><div class="balken"><i style="width:${(w / max) * 100}%"></i></div><b>${w}</b></div>`).join("")}
    </div>
    <div class="box"><div class="label">Was wird genutzt?</div>
      <div class="stapel-balken">${nutzung.map(([n, w, f]) => `<i style="width:${w}%;background:${f}"></i>`).join("")}</div>
      <div class="legende">${nutzung.map(([n, w, f]) => `<span><i style="background:${f}"></i>${n} ${w} %</span>`).join("")}</div>
    </div>
    <div class="hinweis lila-hinweis">${icon("schild")}<span>Nur anonymisierte Daten · DSGVO-konform · Server in Deutschland</span></div>
    <button class="knopf primaer" style="margin-top:14px" onclick="meldung('Der Quartiersbericht wird als PDF erstellt.')">Bericht für den Stadtrat</button>`;
}
