/*
  AROUND – Swipen
  ---------------
  05 Swipen (für mich oder für einen Kontakt) · 06 Details mit Bewertungen
  07 Vorschlag senden · 08 Vorschlag gesendet · D5 Gesprächshilfe für Anrufe
*/

let swipeKategorie = "aktivitaet";

function istKind(p) { return p.beziehung === "Kind"; }

function reiterFuer(p) {
  if (istKind(p)) return [["kinder", "Kinderseite"]];
  return [["aktivitaet", "Aktivitäten"], ["job", "Jobs"], ["ehrenamt", "Ehrenamt"]];
}

// Welche Angebote kommen für diese Person in den Stapel?
function stapelFuer(p, kategorie) {
  const weg = S.aussortiert[p.id] || [];
  const interessen = p.interessen || [];
  return alleAngebote()
    .filter((a) => a.kategorie === kategorie && !weg.includes(a.id) && !eintragFuer(a.id, p.id) && !istVorbei(a))
    .map((a) => ({ a, treffer: (a.passtZu || []).filter((x) => interessen.includes(x)).length + (a.eigenes ? 0.5 : 0) }))
    .sort((x, y) => y.treffer - x.treffer)
    .map((x) => x.a);
}

function passtText(a, p) {
  const treffer = (a.passtZu || []).filter((x) => (p.interessen || []).includes(x));
  const anfang = treffer.length ? `Interesse an ${treffer.join(" & ")} – ` : "";
  return anfang + a.weil;
}

function bildschirmSwipen() {
  const p = personVon(S.swipeFuer);
  const reiter = reiterFuer(p);
  if (!reiter.some(([k]) => k === swipeKategorie)) swipeKategorie = reiter[0][0];
  const liste = stapelFuer(p, swipeKategorie);

  const karten = liste.length
    ? liste.slice(0, 2).reverse().map((a, i, arr) => karteHtml(a, p, arr.length === 2 && i === 0)).join("")
    : `<div class="leer">
         ${icon("funkeln")}
         <h3>Alles angesehen</h3>
         <p>Bald gibt es neue Vorschläge${p.ich ? " für dich" : " für " + esc(p.vorname)}. Schau doch bei den anderen Reitern vorbei.</p>
         <button class="knopf rand" onclick="vonVorne()">Aussortierte nochmal zeigen</button>
       </div>`;

  return `
    <div class="swipe-kopf"></div>
    <div class="swipe-inhalt">
      ${kopfzeile()}
      <button class="fuer-wen" onclick="personWaehlen()">
        ${avatar(p, 44)}
        <div><div class="klein">${p.ich ? "Vorschläge für" : "Swipe für"}</div><h2>${p.ich ? "Dich, " + esc(p.vorname) : esc(p.anrede)}</h2></div>
        <span class="rund-knopf" aria-label="Person wechseln">${icon("runter")}</span>
      </button>
      <div class="reiter">
        ${reiter.map(([k, t]) => `<button class="${swipeKategorie === k ? "aktiv" : ""}" onclick="swipeKategorie='${k}';zeige()">${t}</button>`).join("")}
      </div>
      <div class="stapel" id="stapel">${karten}</div>
      ${liste.length ? `
      <div class="aktionen">
        <button class="aktion nein" onclick="swipe(false)" aria-label="Eher nicht">${icon("x")}</button>
        <button class="aktion info" onclick="gehe('detail/${liste[0].id}')" aria-label="Details">${icon("info")}</button>
        <button class="aktion ja" onclick="swipe(true)" aria-label="${p.ich ? "Merken" : "Vorschlagen"}">${icon("check")}</button>
      </div>` : ""}
    </div>`;
}

function karteHtml(a, p, hinten) {
  const tagKlasse = a.kategorie === "ehrenamt" ? "ehrenamt" : a.kategorie === "job" ? "" : "";
  return `
    <div class="karte ${hinten ? "hinten" : ""}" data-id="${a.id}">
      <div class="foto">
        <img src="${a.bilder[0]}" alt="">
        ${a.bilder.length > 1 ? `<span class="foto-zaehler">1 / ${a.bilder.length}</span>` : ""}
        ${a.eigenes ? `<span class="foto-marke">Neu</span>` : ""}
      </div>
      <div class="text">
        <div class="tags">${a.tags.map((t, i) => `<span class="tag ${i === 0 ? tagKlasse : ""}">${esc(t)}</span>`).join("")}</div>
        <h3>${esc(a.titel)}</h3>
        <div class="zeile">${icon("pin")} ${esc(a.ort.split(",")[0])} · ${esc(a.entfernung)}</div>
        <div class="zeile">${icon("uhr")} ${esc(wannKurz(a))}</div>
        <div class="weil"><b>Passt zu ${p.ich ? "dir" : esc(p.vorname)}, weil</b>${esc(passtText(a, p))}</div>
      </div>
      <span class="stempel ja">${p.ich ? "Merken" : "Passt!"}</span>
      <span class="stempel nein">Eher nicht</span>
    </div>`;
}

function vonVorne() {
  S.aussortiert[S.swipeFuer] = [];
  speichern();
  zeige();
}

function personWaehlen() {
  blatt(`
    <h3>Für wen suchst du aus?</h3>
    ${allePersonen().map((p) => `
      <button class="person-wahl ${p.id === S.swipeFuer ? "aktiv" : ""}" onclick="setzeSwipePerson('${p.id}')">
        ${avatar(p, 44)}
        <div><b>${p.ich ? "Mich selbst (" + esc(p.vorname) + ")" : esc(p.anrede) + (p.alter ? ", " + p.alter : "")}</b>
        <div class="klein">${p.ich ? "Für dich: Aktivitäten, Jobs, Ehrenamt" : kanalText(p)}</div></div>
      </button>`).join("")}
    <button class="hinzufuegen" style="margin-top:10px" onclick="schliesseBlatt();gehe('fuer-wen')">${icon("plus")} Person hinzufügen</button>`);
}

function kanalText(p) {
  if (istKind(p)) return "Kinderseite – nur geprüfte Anbieter";
  return { whatsapp: "Antwortet per WhatsApp-Link", sms: "Antwortet per SMS-Link", anruf: "Kein Smartphone – du rufst an" }[p.kanal] || "";
}

function setzeSwipePerson(id) {
  S.swipeFuer = id;
  speichern();
  schliesseBlatt();
  gehe("swipen");
  zeige();
}

// ---------- Swipen per Knopf oder Finger ----------
function swipe(gefaellt) {
  const karte = document.querySelector(".karte:not(.hinten)");
  if (karte) wegfliegen(karte, gefaellt);
}

function wegfliegen(karte, gefaellt) {
  const id = karte.dataset.id;
  const p = personVon(S.swipeFuer);
  karte.classList.remove("zieht");
  karte.style.transform = `translateX(${gefaellt ? 500 : -500}px) rotate(${gefaellt ? 20 : -20}deg)`;
  karte.style.opacity = "0";
  if (!gefaellt) {
    S.aussortiert[p.id] = [...(S.aussortiert[p.id] || []), id];
    speichern();
    return setTimeout(zeige, 260);
  }
  if (p.ich) {
    eintragSetzen(id, "ich", { status: "gemerkt" });
    meldung("Gemerkt! Unter „Aktivitäten“ kannst du zusagen.");
    return setTimeout(zeige, 260);
  }
  setTimeout(() => gehe(`senden/${id}/${p.id}`), 260);
}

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
    if (Math.abs(dx) > 90) return wegfliegen(karte, dx > 0);
    karte.classList.remove("zieht");
    karte.style.transform = "";
    ja.style.opacity = nein.style.opacity = 0;
    if (Math.abs(dx) < 6) gehe("detail/" + karte.dataset.id);
  };
  karte.addEventListener("pointerup", ende);
  karte.addEventListener("pointercancel", ende);
}

// =========================================================
//  DETAILS (06) mit Bewertungen (Seite 03)
// =========================================================
const BEISPIEL_BEWERTUNGEN = [
  { sterne: 5, text: "Sehr herzlich aufgenommen worden. Komme wieder!", wer: "Teilnehmerin, 71" },
  { sterne: 4, text: "Gut organisiert, nette Leute. Parkplätze sind knapp.", wer: "Angehöriger" },
];

function bildschirmDetail(id) {
  const a = angebotVon(id);
  if (!a) return `${zurueckLeiste("Details")}<p>Dieses Angebot gibt es nicht mehr.</p>`;
  const p = personVon(S.swipeFuer);
  const e = eintragFuer(a.id, p.id);
  const eigeneBewertungen = S.eintraege.filter((x) => x.angebot === a.id && x.bewertung?.sterne).map((x) => ({ sterne: x.bewertung.sterne, text: x.bewertung.text || "Ohne Kommentar", wer: "Deine Bewertung" }));
  const bewertungen = [...eigeneBewertungen, ...(a.anzahlBewertungen ? BEISPIEL_BEWERTUNGEN : [])];

  let knoepfe;
  if (e) {
    knoepfe = `<button class="knopf rand" onclick="gehe('eintrag/${e.id}')">Status ansehen: ${statusText(e)}</button>`;
  } else if (p.ich) {
    knoepfe = `<div class="knopf-reihe">
      <button class="knopf rand" onclick="merken('${a.id}')">${icon("lesezeichen")} Merken</button>
      <button class="knopf primaer" onclick="selbstZusagen('${a.id}')">${a.kategorie === "job" ? "Interesse melden" : "Ich bin dabei"}</button></div>`;
  } else {
    knoepfe = `<button class="knopf primaer" onclick="gehe('senden/${a.id}/${p.id}')">Für ${esc(p.vorname)} vorschlagen</button>`;
  }

  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Details")}
    <div class="detail-bild"><img id="grossbild" src="${a.bilder[0]}" alt=""></div>
    <div class="mini-bilder">
      ${a.bilder.map((b, i) => `<img src="${b}" class="${i === 0 ? "aktiv" : ""}" onclick="grossbild(this)" alt="">`).join("")}
      <span>${esc(a.bildText || "")}</span>
    </div>
    <div class="tags"><span class="tag ${a.kategorie === "ehrenamt" ? "ehrenamt" : "lila"}">${KATEGORIE_NAME[a.kategorie]}</span>${a.tags.filter((t) => t !== KATEGORIE_NAME[a.kategorie]).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
    <h1 class="detail-titel">${esc(a.titel)}</h1>
    <div class="anbieter-zeile">${esc(a.anbieter)} <span class="geprueft">${icon("schild")} Geprüfter Anbieter</span></div>
    ${infoZeile("kalender", "Wann", wannLang(a))}
    ${infoZeile("pin", "Wo", `${a.ort} · ${a.entfernung}`)}
    ${infoZeile("euro", "Kosten", a.kosten)}
    ${infoZeile("hand", "Voraussetzungen", a.voraussetzungen)}
    ${a.plaetze ? infoZeile("gruppe", "Plätze", `noch ${a.plaetze} frei`) : ""}
    ${a.beschreibung ? `<p style="margin:10px 0">${esc(a.beschreibung)}</p>` : ""}
    <div class="abschnitt-titel">Bewertungen ${a.bewertung ? `<span>${sterne(a.bewertung)} · ${a.anzahlBewertungen + eigeneBewertungen.length} Bewertungen</span>` : ""}</div>
    ${bewertungen.length ? bewertungen.map((b) => `
      <div class="bewertung-karte"><div class="sterne">${"★".repeat(b.sterne)}<span class="grau">${"★".repeat(5 - b.sterne)}</span></div>
      <p>${esc(b.text)}</p><span class="klein">${esc(b.wer)} · öffentlich, ohne Namen</span></div>`).join("")
      : `<p class="klein">Noch keine Bewertungen. Nach der Teilnahme kannst du bewerten.</p>`}
    <div class="unten-fix">${knoepfe}</div>`;
}

function infoZeile(ic, label, text) {
  return `<div class="info-zeile"><span class="icon">${icon(ic)}</span><div><div class="klein">${label}</div>${esc(text)}</div></div>`;
}
function grossbild(el) {
  document.getElementById("grossbild").src = el.src;
  document.querySelectorAll(".mini-bilder img").forEach((i) => i.classList.toggle("aktiv", i === el));
}

function merken(id) {
  eintragSetzen(id, "ich", { status: "gemerkt" });
  meldung("Gemerkt! Du findest es unter „Aktivitäten“.");
  zurueck();
}
function selbstZusagen(id) {
  const e = eintragSetzen(id, "ich", { status: "zugesagt", zugesagtAm: Date.now() });
  gehe("eintrag/" + e.id);
  meldung("Super, du bist dabei!");
}

// =========================================================
//  VORSCHLAG SENDEN (07)
// =========================================================
function bildschirmSenden(angebotId, personId) {
  const a = angebotVon(angebotId);
  const p = personVon(personId);
  if (!a || p.ich) { gehe("swipen"); return ""; }
  const anrede = ["Papa", "Mama", "Oma", "Opa"].includes(p.beziehung) ? p.beziehung : p.vorname;
  E.senden = E.senden?.angebot === angebotId && E.senden?.person === personId ? E.senden : {
    angebot: angebotId, person: personId, kanal: p.kanal || "whatsapp", mitkommen: true,
    nachricht: `${anrede}, das wär doch was für dich! Beim ersten Mal komme ich mit.`,
  };
  const s = E.senden;
  const ueberraschungInfo = {
    "Alles zeigen": `${p.vorname} sieht alle Infos zum Angebot.`,
    "Ein bisschen": `Überraschung „ein bisschen“: ${p.vorname} sieht Tag, Uhrzeit und Ort – nicht, was genau passiert.`,
    "Überraschung": `Überraschung: ${p.vorname} sieht nur Tag und Uhrzeit.`,
  }[p.ueberraschung || "Ein bisschen"];
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Vorschlag senden")}
    <h1>So erfährt ${esc(p.vorname)} davon</h1>
    <div class="mini-angebot">${`<img src="${a.bilder[0]}" alt="">`}<div><b>${esc(a.titel)}</b><span class="klein">${esc(wannKurz(a))}</span></div></div>
    <div class="box">
      <div class="label">Wie soll ${esc(p.vorname)} es bekommen?</div>
      <div class="chips">
        ${[["whatsapp", "WhatsApp", "nachricht"], ["sms", "SMS", "nachricht"], ["anruf", "Ich rufe an", "telefon"]].map(([k, t, ic]) =>
          `<button class="chip ${k === s.kanal ? "aktiv" : ""}" onclick="E.senden.kanal='${k}';zeige()">${icon(ic)} ${t}</button>`).join("")}
      </div>
    </div>
    ${s.kanal !== "anruf" ? `
    <div class="box">
      <div class="label">Deine Nachricht</div>
      <textarea rows="3" oninput="E.senden.nachricht=this.value">${esc(s.nachricht)}</textarea>
    </div>` : `
    <div class="box"><div class="label">Gesprächshilfe</div><p>Wir zeigen dir gleich eine Gesprächshilfe. Du trägst danach ein, was ${esc(p.vorname)} gesagt hat.</p></div>`}
    <div class="box schalter-zeile">
      <div><b>Ich komme beim ersten Mal mit</b><div class="klein">${esc(p.vorname)} sieht, dass ${esc(p.vorname)} nicht allein hingeht.</div></div>
      <button class="schalter ${s.mitkommen ? "an" : ""}" onclick="E.senden.mitkommen=!E.senden.mitkommen;zeige()" aria-label="Mitkommen"></button>
    </div>
    <div class="hinweis">${icon("info")}<span>${esc(ueberraschungInfo)}</span></div>
    <div class="unten-fix">
      <button class="knopf primaer" onclick="vorschlagSenden()">${s.kanal === "anruf" ? "Zur Gesprächshilfe" : "Vorschlag senden"}</button>
    </div>`;
}

function vorschlagSenden() {
  const s = E.senden;
  const p = personVon(s.person);
  const e = eintragSetzen(s.angebot, s.person, {
    status: s.kanal === "anruf" ? "anrufen" : "vorgeschlagen",
    kanal: s.kanal, nachricht: s.nachricht, mitkommen: s.mitkommen, gesendetAm: Date.now(),
  });
  E.senden = null;
  if (s.kanal === "anruf") return gehe("anruf/" + p.id);
  gehe("gesendet/" + e.id);
}

// =========================================================
//  VORSCHLAG GESENDET (08)
// =========================================================
function bildschirmGesendet(eintragId) {
  const e = S.eintraege.find((x) => x.id === eintragId);
  if (!e) { gehe("aktivitaeten"); return ""; }
  const a = angebotVon(e.angebot);
  const p = personVon(e.person);
  const fertig = e.status !== "vorgeschlagen";
  const zu = e.status === "zugesagt";
  const zeit = (t) => t ? new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : "";
  const kanal = { whatsapp: "WhatsApp", sms: "SMS" }[e.kanal] || "Nachricht";
  return `
    <div class="erfolg">
      <div class="kreis ${fertig && !zu ? "grau" : ""}">${icon(zu ? "herz" : fertig ? "x" : "senden")}</div>
      <h1>${zu ? `${esc(p.vorname)} hat zugesagt!` : fertig ? `${esc(p.vorname)} hat abgesagt` : "Dein Vorschlag ist unterwegs!"}</h1>
      <p>${zu ? `${esc(a.titel)} steht jetzt in deinen Aktivitäten.`
        : fertig ? "Kein Problem – such einfach etwas anderes aus."
        : `${esc(p.vorname)} bekommt gleich deine Nachricht per ${kanal}. Wir sagen dir Bescheid, sobald ${esc(p.vorname)} antwortet.`}</p>
      <div class="box status-liste">
        <div class="status"><span class="punkt fertig"></span>Gesendet<span class="rechts">heute, ${zeit(e.gesendetAm)}</span></div>
        <div class="status"><span class="punkt ${e.geoeffnetAm || fertig ? "fertig" : "laeuft"}"></span>Von ${esc(p.vorname)} geöffnet<span class="rechts">${e.geoeffnetAm ? "heute, " + zeit(e.geoeffnetAm) : "noch nicht"}</span></div>
        <div class="status"><span class="punkt ${fertig ? "fertig" : ""}"></span>Antwort von ${esc(p.vorname)}<span class="rechts">${zu ? "Zugesagt" : fertig ? "Abgesagt" : "ausstehend"}</span></div>
      </div>
      ${zu ? `<button class="knopf primaer" onclick="gehe('eintrag/${e.id}')">Details zur Zusage</button>`
        : `<button class="knopf primaer" onclick="gehe('swipen')">Weiter swipen</button>`}
      <button class="knopf rand" style="margin-top:10px" onclick="vorschauNachricht('${e.id}')">So sieht ${esc(p.vorname)} die Nachricht</button>
    </div>`;
}

// Vorschau der Nachricht, die der Kontakt bekommt (09/10) – nur zum Anschauen
function vorschauNachricht(eintragId) {
  const e = S.eintraege.find((x) => x.id === eintragId);
  const a = angebotVon(e.angebot);
  const p = personVon(e.person);
  const u = p.ueberraschung || "Ein bisschen";
  blatt(`
    <h3>Vorschau: Nachricht an ${esc(p.vorname)}</h3>
    <p class="klein" style="margin-bottom:10px">${esc(p.vorname)} braucht keine App. Ein Tipp auf den Link öffnet eine einfache Seite ohne Anmeldung.</p>
    <div class="chat">
      <div class="blase">${esc(e.nachricht || "")}
        <div class="chat-karte"><b>${esc(S.ich.vorname)} hat etwas für dich ausgesucht</b>
          <span>${u === "Alles zeigen" ? esc(a.titel) + " · " : ""}${esc(wannKurz(a))}${u !== "Überraschung" ? " · " + esc(a.ort.split(",")[0]) : ""}</span>
          <span class="chat-link">${icon("link")} around.app/r/${esc(p.vorname.toLowerCase())}</span></div>
      </div>
    </div>
    <p class="klein">Auf der Seite kann ${esc(p.vorname)} mit einem Tipp zusagen, einen anderen Tag wählen oder „Lieber nicht“ sagen.</p>
    <button class="knopf rand" style="margin-top:12px" onclick="schliesseBlatt()">Schließen</button>`);
}

// Antworten von Kontakten (im Prototyp: nach ein paar Sekunden kommt eine Zusage)
function antwortenPruefen() {
  const jetzt = Date.now();
  let geaendert = false;
  S.eintraege.forEach((e) => {
    if (e.status !== "vorgeschlagen") return;
    if (!e.geoeffnetAm && jetzt - e.gesendetAm > 4000) { e.geoeffnetAm = e.gesendetAm + 4000; geaendert = true; }
    if (jetzt - e.gesendetAm > 10000) {
      e.status = "zugesagt";
      e.zugesagtAm = jetzt;
      geaendert = true;
      const p = personVon(e.person);
      const a = angebotVon(e.angebot);
      benachrichtigung(`${p.vorname} hat zugesagt!`, `${a?.titel} · ${a ? wannKurz(a) : ""}`, "eintrag/" + e.id);
    }
  });
  if (geaendert) {
    speichern();
    const route = location.hash.split("/")[1];
    if (["gesendet", "aktivitaeten", "eintrag", "kontakte", "kontakt"].includes(route)) zeige(true);
  }
}

// =========================================================
//  GESPRÄCHSHILFE FÜR ANRUFE (D5)
// =========================================================
function bildschirmAnruf(personId) {
  const p = personVon(personId);
  const offen = S.eintraege.filter((e) => e.person === p.id && e.status === "anrufen");
  return `
    <span class="deko lila"></span><span class="deko orange"></span>
    ${zurueckLeiste("Anruf bei " + p.vorname)}
    <div class="profil-kopf">${avatar(p, 64)}<div><h2>${esc(p.anrede)}${p.alter ? ", " + p.alter : ""}</h2><span class="klein">${kanalText(p)}</span></div></div>
    <a class="knopf primaer" href="tel:${esc((p.telefon || "").replace(/\s/g, ""))}">${icon("telefon")} ${esc(p.vorname)} anrufen${p.telefon ? " · " + esc(p.telefon) : ""}</a>
    <div class="hinweis" style="margin:16px 0">${icon("info")}<span>Gesprächshilfe: Lies ${esc(p.vorname)} deine Favoriten vor und trag die Antwort ein.</span></div>
    ${offen.length ? offen.map((e) => {
      const a = angebotVon(e.angebot);
      return `<div class="box">
        <div class="akt"><img src="${a.bilder[0]}" alt=""><div><h3>${esc(a.titel)}</h3><div class="klein">${esc(wannKurz(a))} · ${esc(a.entfernung)}</div></div></div>
        <div class="akt-knoepfe">
          <button class="ab" onclick="anrufAntwort('${e.id}',false)">${icon("x")} Lieber nicht</button>
          <button class="zu" onclick="anrufAntwort('${e.id}',true)">${icon("check")} ${esc(p.vorname)} sagt Ja</button>
        </div></div>`;
    }).join("") : `<p class="klein" style="text-align:center;padding:20px">Gerade gibt es nichts zu besprechen. Swipe für ${esc(p.vorname)} und wähle „Ich rufe an“.</p>`}
    <p class="klein" style="margin-top:12px">Pilot-Idee: Ein Telefon-Assistent ruft ${esc(p.vorname)} an und liest die Vorschläge vor.</p>
    <div class="unten-fix"><button class="knopf rand" onclick="S.swipeFuer='${p.id}';gehe('swipen')">Weiter für ${esc(p.vorname)} swipen</button></div>`;
}

function anrufAntwort(id, ja) {
  const e = S.eintraege.find((x) => x.id === id);
  e.status = ja ? "zugesagt" : "abgesagt";
  if (ja) e.zugesagtAm = Date.now();
  speichern();
  meldung(ja ? "Eingetragen: Zusage! Wir erinnern am Vortag." : "Eingetragen: lieber nicht.");
  zeige();
}
