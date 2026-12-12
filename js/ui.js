/*
  AROUND – kleine Bausteine, die viele Bildschirme benutzen
  (Kopfzeile, Zurück-Leiste, Auswahl-Chips, Meldungen, Datumstexte …)
*/

// Text sicher in HTML einsetzen (damit Eingaben nichts kaputt machen)
function esc(t) {
  return String(t ?? "").replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
}

const WOCHENTAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const WOCHENTAGE_LANG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

function datumObj(iso) { const [j, m, t] = iso.split("-").map(Number); return new Date(j, m - 1, t); }
function datumKurz(iso) { const d = datumObj(iso); return `${WOCHENTAGE[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}`; }
function datumLang(iso) { const d = datumObj(iso); return `${WOCHENTAGE_LANG[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}`; }

// "Do, 15. April · 17:00 Uhr" oder "2–4 Std. pro Woche"
function wannKurz(a) {
  if (!a.datum) return a.zeitText || "Termin nach Absprache";
  return `${datumKurz(a.datum)} · ${a.zeit} Uhr`;
}
function wannLang(a) {
  if (!a.datum) return a.zeitText || "Termin nach Absprache";
  return `${datumLang(a.datum)} · ${a.zeit}${a.bis ? "–" + a.bis : ""} Uhr${a.wiederholung ? " · " + a.wiederholung : ""}`;
}

const KATEGORIE_NAME = { aktivitaet: "Aktivität", job: "Kleiner Job", ehrenamt: "Ehrenamt", kinder: "Kinder" };

// ---------- Kopfzeile mit Logo und Profil ----------
function kopfzeile() {
  return `
    <div class="kopfzeile">
      <div class="logo"><img src="assets/img/logo-around.png" alt="AROUND"></div>
      <button class="rund-knopf profil-knopf" onclick="gehe('konto')" aria-label="Mein Konto">${avatar(personVon("ich"), 44)}</button>
    </div>`;
}

// ---------- Zurück-Leiste ----------
function zurueckLeiste(text, ziel) {
  const aktion = ziel ? `gehe('${ziel}')` : "zurueck()";
  return `<button class="zurueck" onclick="${aktion}"><span class="rund-knopf">${icon("zurueck")}</span>${esc(text)}</button>`;
}

// ---------- Schritt-Anzeige ("Schritt 2 von 6") ----------
function schritte(nr, von, text, ziel) {
  const balken = Array.from({ length: von }, (_, i) => `<span class="${i < nr ? "an" : ""}"></span>`).join("");
  return `${zurueckLeiste(text || `Schritt ${nr} von ${von}`, ziel)}<div class="schritt-balken">${balken}</div>`;
}

// ---------- Profilbild oder Anfangsbuchstabe ----------
function avatar(p, groesse = 44) {
  const stil = `width:${groesse}px;height:${groesse}px`;
  if (p.foto) return `<img class="avatar" style="${stil}" src="${esc(p.foto)}" alt="">`;
  const buchstabe = esc((p.vorname || "?").charAt(0).toUpperCase());
  const farbe = p.ich ? "var(--orange)" : "var(--lila)";
  return `<span class="avatar avatar-text" style="${stil};background:${farbe};font-size:${Math.round(groesse * 0.42)}px">${buchstabe}</span>`;
}

// ---------- Chips (mehrfach oder einfach auswählen) ----------
// liste: Texte; gewaehlt: Array oder Text; aufruf: Name einer Funktion, die den Wert umschaltet
function chips(liste, gewaehlt, aufruf, mitHaken = true) {
  const istAn = (w) => (Array.isArray(gewaehlt) ? gewaehlt.includes(w) : gewaehlt === w);
  return `<div class="chips">${liste.map((w) => `
    <button type="button" class="chip ${istAn(w) ? "aktiv" : ""}" onclick="${aufruf}('${esc(w).replace(/'/g, "\\'")}')">
      ${istAn(w) && mitHaken ? icon("check") : ""}${esc(w)}</button>`).join("")}</div>`;
}

// Umschalter mit zwei, drei Möglichkeiten (z. B. WhatsApp | SMS | Anruf)
function segment(liste, wert, aufruf) {
  return `<div class="segment">${liste.map(([w, t]) => `
    <button type="button" class="${w === wert ? "aktiv" : ""}" onclick="${aufruf}('${w}')">${t}</button>`).join("")}</div>`;
}

function feld(label, iconName, wert, aufruf, extra = "") {
  return `
    <label class="feld">
      <span class="feld-label">${label}</span>
      <span class="feld-rahmen">${iconName ? icon(iconName) : ""}
        <input type="text" value="${esc(wert)}" oninput="${aufruf}" ${extra}></span>
    </label>`;
}

function umschalten(liste, wert) {
  const i = liste.indexOf(wert);
  if (i >= 0) liste.splice(i, 1); else liste.push(wert);
}

// ---------- kurze Meldung unten ----------
function meldung(text) {
  document.querySelector(".toast")?.remove();
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  document.querySelector(".handy").appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

// ---------- Benachrichtigung oben (z. B. "Rolf hat zugesagt!") ----------
function benachrichtigung(titel, text, ziel) {
  document.querySelector(".banner")?.remove();
  const el = document.createElement("button");
  el.className = "banner";
  el.innerHTML = `<img src="assets/img/icon-192.png" alt=""><div><b>${esc(titel)}</b><span>${esc(text)}</span></div>`;
  el.onclick = () => { el.remove(); if (ziel) gehe(ziel); };
  document.querySelector(".handy").appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

// ---------- Blatt von unten ----------
function blatt(html) {
  schliesseBlatt();
  const el = document.createElement("div");
  el.className = "overlay";
  el.onclick = (e) => { if (e.target === el) schliesseBlatt(); };
  el.innerHTML = `<div class="blatt">${html}</div>`;
  document.querySelector(".handy").appendChild(el);
}
function schliesseBlatt() { document.querySelector(".overlay")?.remove(); }

// Sterne-Anzeige
function sterne(wert) {
  if (!wert) return `<span class="klein">Neu auf AROUND</span>`;
  return `<span class="sterne">★ ${String(wert).replace(".", ",")}</span>`;
}
