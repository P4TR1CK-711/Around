/*
  AROUND – Beispieldaten für den Prototyp
  ---------------------------------------
  Hier stehen alle Inhalte (Personen, Angebote, Aktivitäten).
  Wenn ihr Texte oder Bilder ändern wollt, reicht es meistens, diese Datei anzupassen.
*/

const IMG = "assets/img/";

// Die Vertrauensperson, die die App benutzt
const ICH = {
  name: "Lena Bauer",
  kurz: "LB",
  rolle: "Vertrauensperson",
  foto: IMG + "lena.jpg",
};

// Personen, für die Lena swipt
const PERSONEN = {
  rolf: {
    id: "rolf",
    anrede: "Papa Rolf",
    name: "Rolf",
    alter: 66,
    foto: IMG + "rolf.jpg",
    kanal: "per WhatsApp · keine App nötig",
    pronomen: "er",
    possessiv: "ihn",
  },
  inge: {
    id: "inge",
    anrede: "Oma Inge",
    name: "Inge",
    alter: 86,
    foto: IMG + "inge.jpg",
    kanal: "per Anruf · kein Smartphone",
    pronomen: "sie",
    possessiv: "sie",
  },
};

// Angebote, die man swipen kann.
// kategorie: "aktivitaet" | "job" | "ehrenamt"
// fuer: für wen das Angebot vorgeschlagen wird
const ANGEBOTE = [
  {
    id: "walking-fussball",
    fuer: "rolf",
    kategorie: "aktivitaet",
    titel: "Walking-Fußball für Ü60",
    anbieter: "SV Homburg 1910 e.V.",
    ortKurz: "SV Homburg · 2,4 km",
    ort: "Sportplatz Homburg-Erbach · 2,4 km",
    zeitKurz: "Do, 15. April · 17:00 Uhr",
    zeit: "Donnerstag, 15. April · 17–18 Uhr",
    kosten: "Probetraining kostenlos",
    tags: ["Einmal ausprobieren", "Kostenlos"],
    weil: "er Fußball mag und wieder fit werden möchte.",
    voraussetzungen: "Gut zu Fuß, kein Vorwissen nötig. Gehen statt rennen, bequeme Schuhe reichen.",
    bilder: [IMG + "walking-fussball.jpg", IMG + "vereinsheim-kaffee.jpg"],
    bildText: "Danach gibt es Kaffee im Vereinsheim",
    bewertung: "4,8 aus 12 Bewertungen",
  },
  {
    id: "repair-cafe",
    fuer: "rolf",
    kategorie: "aktivitaet",
    titel: "Repair-Café: Toaster & Fahrräder",
    anbieter: "Repair-Café Homburg",
    ortKurz: "Repair-Café Homburg · 1,8 km",
    ort: "Mehrgenerationenhaus Homburg · 1,8 km",
    zeitKurz: "Sa, 17. April · 10:00 Uhr",
    zeit: "Samstag, 17. April · 10–13 Uhr",
    kosten: "Kostenlos, Spende willkommen",
    tags: ["Einmal ausprobieren", "Kostenlos"],
    weil: "er gern werkelt und früher Techniker war.",
    voraussetzungen: "Keine. Werkzeug ist vor Ort.",
    bilder: [IMG + "repair-cafe.jpg"],
    bildText: "Gemeinsam reparieren statt wegwerfen",
    bewertung: "4,9 aus 21 Bewertungen",
  },
  {
    id: "platzwart",
    fuer: "rolf",
    kategorie: "job",
    titel: "Platzwart-Hilfe beim SV Homburg",
    anbieter: "SV Homburg 1910 e.V.",
    ortKurz: "Sportplatz Homburg-Erbach · 2,4 km",
    ort: "Sportplatz Homburg-Erbach · 2,4 km",
    zeitKurz: "2–4 Std. pro Woche, Zeit frei wählbar",
    zeit: "2–4 Stunden pro Woche, Zeit frei wählbar",
    kosten: "12 € pro Stunde (Minijob)",
    tags: ["Kleiner Job", "12 € pro Stunde"],
    weil: "er gern draußen ist und anpacken kann.",
    voraussetzungen: "Körperlich fit, gern draußen.",
    bilder: [IMG + "platzwart.jpg"],
    bildText: "Linien ziehen, Rasen pflegen",
    bewertung: "Neu auf AROUND",
  },
  {
    id: "wanderpate",
    fuer: "rolf",
    kategorie: "ehrenamt",
    titel: "Wanderpate für den Seniorentreff",
    anbieter: "Pfälzerwald-Verein Homburg",
    ortKurz: "Pfälzerwald-Verein Homburg · 3 km",
    ort: "Treffpunkt Schlossberg Homburg · 3 km",
    zeitKurz: "Jeden 1. Samstag · 9:30 Uhr",
    zeit: "Jeden 1. Samstag im Monat · 9:30 Uhr",
    kosten: "Ehrenamt, Fahrtkosten werden erstattet",
    tags: ["Ehrenamt", "1× im Monat"],
    weil: "er gern wandert und andere mitnimmt.",
    voraussetzungen: "Gut zu Fuß, Freude an Gesellschaft.",
    bilder: [IMG + "wanderpate.jpg"],
    bildText: "Kleine Runden, große Aussicht",
    bewertung: "4,7 aus 9 Bewertungen",
  },
  {
    id: "bingo-buergerhaus",
    fuer: "inge",
    kategorie: "aktivitaet",
    titel: "Bingo-Abend im Bürgerhaus",
    anbieter: "Bürgerhaus Bischmisheim",
    ortKurz: "Bürgerhaus Bischmisheim · 0,8 km",
    ort: "Bürgerhaus Bischmisheim · 0,8 km",
    zeitKurz: "Do, 22. April · 18:00 Uhr",
    zeit: "Donnerstag, 22. April · 18–20 Uhr",
    kosten: "Kostenlos, Fahrdienst inklusive",
    tags: ["Einmal ausprobieren", "Fahrdienst"],
    weil: "sie gern unter Leuten ist und lacht. Fahrdienst holt sie ab.",
    voraussetzungen: "Keine. Der Fahrdienst holt an der Haustür ab.",
    bilder: [IMG + "bingo-buergerhaus.jpg"],
    bildText: "Kaffee, Kuchen und viel Gelächter",
    bewertung: "4,9 aus 30 Bewertungen",
  },
  {
    id: "wanderung-bliesgau",
    fuer: "inge",
    kategorie: "aktivitaet",
    titel: "Gemütliche Runde im Bliesgau",
    anbieter: "Seniorentreff Bischmisheim",
    ortKurz: "Bliesgau · 4 km",
    ort: "Parkplatz Bliesgau-Halle · 4 km",
    zeitKurz: "Sa, 17. April · 10:00 Uhr",
    zeit: "Samstag, 17. April · 10–11:30 Uhr",
    kosten: "Kostenlos",
    tags: ["Einmal ausprobieren", "Kostenlos"],
    weil: "sie gern an der frischen Luft ist. Kurze Strecke, viele Pausen.",
    voraussetzungen: "Kurze Strecken zu Fuß, Bänke unterwegs.",
    bilder: [IMG + "fruehlingswanderung.jpg"],
    bildText: "Kurze Strecke mit Pausen",
    bewertung: "4,6 aus 8 Bewertungen",
  },
];

// Aktivitäten unter "Aktivitäten" (Status: offen | zugesagt | vorbei)
const AKTIVITAETEN = [
  {
    id: "a1",
    titel: "Bingo-Abend bei Patrick",
    info: "Do, 22. April · 18 Uhr · Saarbrücken · noch 3 Plätze",
    hinweis: "Für Oma Inge · du begleitest",
    person: "inge",
    bild: IMG + "bingo-privat.jpg",
    status: "offen",
  },
  {
    id: "a2",
    titel: "Walking-Fußball, danach Kaffee",
    info: "Do, 15. April · 17 Uhr · Homburg-Erbach",
    hinweis: "Rolf hat zugesagt – kommst du mit?",
    person: "rolf",
    bild: IMG + "vereinsheim-kaffee.jpg",
    status: "offen",
  },
  {
    id: "a3",
    titel: "Frühlingswanderung im Bliesgau",
    info: "Sa, 17. April · 10 Uhr",
    hinweis: "Für Sabine",
    personFoto: IMG + "sabine.jpg",
    bild: IMG + "fruehlingswanderung.jpg",
    status: "zugesagt",
  },
  {
    id: "a4",
    titel: "Repair-Café Homburg",
    info: "Sa, 20. März · 10 Uhr",
    hinweis: "Mit Papa Rolf · hat ihm gefallen",
    person: "rolf",
    bild: IMG + "repair-cafe.jpg",
    status: "vorbei",
  },
];

// Kontakte unter "Kontakte"
const KONTAKTE = [
  {
    person: "inge",
    naechste: "Do, 22. April 2027",
    zugeordnet: [
      { titel: "Bingo-Abend im Bürgerhaus", info: "Do, 22. April · 18 Uhr · Bischmisheim" },
      { titel: "Seniorenchor „Frohsinn“", info: "Mi, 28. April · 10 Uhr · Pfarrheim" },
    ],
  },
  {
    person: "rolf",
    naechste: "Do, 15. April 2027",
    zugeordnet: [
      { titel: "Walking-Fußball für Ü60", info: "Do, 15. April · 17 Uhr · Homburg-Erbach" },
    ],
  },
];
