/*
  AROUND – Inhalte des Prototyps
  ------------------------------
  Hier stehen alle Angebote, Beispielkontakte und Partner.
  Texte ändern = nur diese Datei anpassen.

  Der Prototyp spielt im Pilotzeitraum April 2027 (Homburg und Saarbrücken-Bischmisheim).
*/

const IMG = "assets/img/";

// "Heute" im Prototyp (damit Kalender und Termine zusammenpassen)
const HEUTE = "2027-04-12";

// ---------- Angebote zum Swipen ----------
// kategorie: aktivitaet | job | ehrenamt | kinder
// datum: JJJJ-MM-TT (oder null bei regelmäßigen Angeboten)
// passtZu: Stichworte, mit denen AROUND erklärt, warum ein Angebot passt
const ANGEBOTE = [
  {
    id: "walking-fussball", kategorie: "aktivitaet",
    titel: "Walking-Fußball für Ü60", anbieter: "SV Homburg 1910 e.V.", anbieterTyp: "verein",
    ort: "Sportplatz Homburg-Erbach", entfernung: "2,4 km",
    datum: "2027-04-15", zeit: "17:00", bis: "18:00",
    kosten: "Probetraining kostenlos", tags: ["Einmal ausprobieren", "Kostenlos"],
    passtZu: ["Fußball", "Bewegung"], weil: "Fußball, Bewegung an der frischen Luft",
    voraussetzungen: "Gut zu Fuß, kein Vorwissen nötig. Gehen statt rennen, bequeme Schuhe reichen.",
    bilder: [IMG + "walking-fussball.jpg", IMG + "vereinsheim-kaffee.jpg"], bildText: "Danach gibt es Kaffee im Vereinsheim",
    bewertung: 4.8, anzahlBewertungen: 12, plaetze: 6,
  },
  {
    id: "nordic-walking", kategorie: "aktivitaet",
    titel: "Nordic Walking im Wald", anbieter: "Lauftreff Homburg", anbieterTyp: "verein",
    ort: "Stadtwald Homburg", entfernung: "1,8 km",
    datum: "2027-04-24", zeit: "10:00", bis: "11:15", wiederholung: "jeden Samstag",
    kosten: "Kostenlos", tags: ["In der Gruppe", "Kostenlos"],
    passtZu: ["Wandern", "Bewegung"], weil: "gemütliche Runde im Grünen, Stöcke kann man vor Ort leihen",
    voraussetzungen: "Gut zu Fuß. Stöcke kannst du vor Ort ausleihen.",
    bilder: [IMG + "nordic-walking.jpg"], bildText: "Gemütliche Runde durch den Wald",
    bewertung: 4.6, anzahlBewertungen: 19, plaetze: 12,
  },
  {
    id: "repair-cafe", kategorie: "aktivitaet",
    titel: "Repair-Café: Toaster & Fahrräder", anbieter: "Repair-Café Homburg", anbieterTyp: "verein",
    ort: "Mehrgenerationenhaus Homburg", entfernung: "1,8 km",
    datum: "2027-04-17", zeit: "10:00", bis: "13:00",
    kosten: "Kostenlos, Spende willkommen", tags: ["Einmal ausprobieren", "Kostenlos"],
    passtZu: ["Handwerk"], weil: "gemeinsam werkeln und reparieren statt wegwerfen",
    voraussetzungen: "Keine. Werkzeug ist vor Ort.",
    bilder: [IMG + "repair-cafe.jpg"], bildText: "Gemeinsam reparieren statt wegwerfen",
    bewertung: 4.9, anzahlBewertungen: 21, plaetze: 10,
  },
  {
    id: "toepfern", kategorie: "aktivitaet",
    titel: "Töpfern im Nachbarschaftstreff", anbieter: "Nachbarschaftstreff Bischmisheim", anbieterTyp: "verein",
    ort: "Nachbarschaftstreff Bischmisheim", entfernung: "1,1 km",
    datum: "2027-04-20", zeit: "14:00", bis: "16:00",
    kosten: "12 € inkl. Material", tags: ["Kurs", "12 €"],
    passtZu: ["Kultur", "Handwerk", "Ruhiges"], weil: "eine kleine Tasse aus Ton gestalten, Einführung inklusive",
    voraussetzungen: "Keine. Material und Einführung sind dabei.",
    bilder: [IMG + "toepfern.jpg"], bildText: "Material und Einführung sind dabei",
    bewertung: 4.7, anzahlBewertungen: 8, plaetze: 8,
  },
  {
    id: "bingo-buergerhaus", kategorie: "aktivitaet",
    titel: "Bingo-Abend im Bürgerhaus", anbieter: "Bürgerhaus Bischmisheim", anbieterTyp: "verein",
    ort: "Bürgerhaus Bischmisheim", entfernung: "0,8 km",
    datum: "2027-04-22", zeit: "18:00", bis: "20:00",
    kosten: "Kostenlos, Fahrdienst inklusive", tags: ["Einmal ausprobieren", "Fahrdienst"],
    passtZu: ["Karten & Spiele", "Kaffee & Kuchen", "Ruhiges"], weil: "unter Leuten sein und lachen, der Fahrdienst holt ab",
    voraussetzungen: "Keine. Der Fahrdienst holt an der Haustür ab.",
    bilder: [IMG + "bingo-buergerhaus.jpg"], bildText: "Kaffee, Kuchen und viel Gelächter",
    bewertung: 4.9, anzahlBewertungen: 30, plaetze: 20,
  },
  {
    id: "fruehlingswanderung", kategorie: "aktivitaet",
    titel: "Frühlingswanderung im Bliesgau", anbieter: "Seniorentreff Bischmisheim", anbieterTyp: "verein",
    ort: "Kirche Bischmisheim, danach Einkehr", entfernung: "1,2 km",
    datum: "2027-04-17", zeit: "10:00", bis: "13:30",
    kosten: "Kostenlos", tags: ["Aktivität", "Kostenlos"],
    passtZu: ["Wandern", "Bewegung"], weil: "6 km, leicht, Pausen sind eingeplant",
    voraussetzungen: "Gut zu Fuß (6 km), feste Schuhe.",
    bilder: [IMG + "fruehlingswanderung.jpg"], bildText: "6 km, leicht, mit Einkehr",
    bewertung: 4.6, anzahlBewertungen: 8, plaetze: 15,
  },
  {
    id: "platzwart", kategorie: "job",
    titel: "Platzwart-Hilfe beim SV Homburg", anbieter: "SV Homburg 1910 e.V.", anbieterTyp: "verein",
    ort: "Sportplatz Homburg-Erbach", entfernung: "2,4 km",
    datum: null, zeitText: "2–4 Std. pro Woche, Zeit frei wählbar",
    kosten: "12 € pro Stunde (Minijob)", tags: ["Kleiner Job", "12 € pro Stunde"],
    passtZu: ["Garten", "Bewegung", "Fußball"], weil: "draußen sein und anpacken",
    voraussetzungen: "Körperlich fit, gern draußen.",
    bilder: [IMG + "platzwart.jpg"], bildText: "Linien ziehen, Rasen pflegen",
    bewertung: null, anzahlBewertungen: 0,
  },
  {
    id: "fruehstueck-cafe", kategorie: "job",
    titel: "Frühstückshilfe im Café", anbieter: "Café am Markt", anbieterTyp: "unternehmen",
    ort: "Café am Markt, Homburg", entfernung: "1,5 km",
    datum: null, zeitText: "2 × pro Woche, 7–10 Uhr",
    kosten: "15 € pro Stunde (Minijob)", tags: ["Kleiner Job", "15 € pro Stunde"],
    passtZu: ["Kochen", "Kaffee & Kuchen"], weil: "Eindecken, Servieren, Vorbereiten – Erfahrung willkommen",
    voraussetzungen: "3 Stunden stehen, freundlich zu Gästen.",
    bilder: [IMG + "fruehstueck-cafe.jpg"], bildText: "Morgens im Café mithelfen",
    bewertung: 4.5, anzahlBewertungen: 4,
  },
  {
    id: "gaertnerei", kategorie: "job",
    titel: "Aushilfe in der Gärtnerei", anbieter: "Gärtnerei Grünfink", anbieterTyp: "unternehmen",
    ort: "Gärtnerei Grünfink, Bischmisheim", entfernung: "2,0 km",
    datum: null, zeitText: "Saison März–Juni, flexibel",
    kosten: "13,90 € pro Stunde", tags: ["Kleiner Job", "13,90 € pro Stunde"],
    passtZu: ["Garten"], weil: "Pflanzen pflegen und Kundschaft beraten",
    voraussetzungen: "Freude an Pflanzen, leichtes Heben.",
    bilder: [IMG + "gaertnerei.jpg"], bildText: "Pflanzen gießen, pikieren, beraten",
    bewertung: null, anzahlBewertungen: 0,
  },
  {
    id: "baeckerei", kategorie: "job",
    titel: "Aushilfe im Verkauf (Minijob)", anbieter: "Bäckerei Müller, Homburg", anbieterTyp: "unternehmen",
    ort: "Bäckerei Müller, Homburg-Mitte", entfernung: "1,9 km",
    datum: null, zeitText: "2 × pro Woche vormittags (je 3 Std.)",
    kosten: "13,90 € pro Stunde", tags: ["Kleiner Job", "13,90 €/Std."],
    passtZu: ["Kochen", "Kaffee & Kuchen"], weil: "Kontakt mit Menschen, feste Vormittage",
    voraussetzungen: "3 Std. stehen, Kopfrechnen, ohne Erfahrung möglich.",
    bilder: [IMG + "baeckerei.jpg"], bildText: "Brot, Brezeln und ein Schwätzchen",
    bewertung: null, anzahlBewertungen: 0,
  },
  {
    id: "wanderpate", kategorie: "ehrenamt",
    titel: "Wanderpate für den Seniorentreff", anbieter: "Pfälzerwald-Verein Homburg", anbieterTyp: "verein",
    ort: "Treffpunkt Schlossberg Homburg", entfernung: "3 km",
    datum: "2027-05-01", zeit: "09:30", bis: "12:00", wiederholung: "jeden 1. Samstag",
    kosten: "Ehrenamt, Fahrtkosten werden erstattet", tags: ["Ehrenamt", "1× im Monat"],
    passtZu: ["Wandern", "Bewegung"], weil: "wandern und andere mitnehmen",
    voraussetzungen: "Gut zu Fuß, Freude an Gesellschaft.",
    bilder: [IMG + "wanderpate.jpg"], bildText: "Kleine Runden, große Aussicht",
    bewertung: 4.7, anzahlBewertungen: 9,
  },
  {
    id: "vorlesepate", kategorie: "ehrenamt",
    titel: "Vorlesepatenschaft", anbieter: "Stadtbibliothek Homburg", anbieterTyp: "verein",
    ort: "Stadtbibliothek Homburg", entfernung: "1,6 km",
    datum: "2027-04-15", zeit: "15:30", bis: "16:15", wiederholung: "wöchentlich",
    kosten: "Ehrenamt · 45 Minuten pro Woche", tags: ["Ehrenamt", "Wöchentlich"],
    passtZu: ["Lesen", "Ruhiges", "Kultur"], weil: "Kindern vorlesen, zum Kennenlernen erst zuschauen",
    voraussetzungen: "Gut hören und lesen. Erweitertes Führungszeugnis (AROUND hilft).",
    bilder: [IMG + "vorlesepate.jpg"], bildText: "Kleine Runde, große Ohren",
    bewertung: 4.9, anzahlBewertungen: 14,
  },
  {
    id: "gemeinschaftsgarten", kategorie: "ehrenamt",
    titel: "Hilfe im Gemeinschaftsgarten", anbieter: "Gemeinschaftsgarten Bischmisheim", anbieterTyp: "verein",
    ort: "Gemeinschaftsgarten Bischmisheim", entfernung: "0,9 km",
    datum: "2027-04-24", zeit: "10:00", bis: "12:00", wiederholung: "samstags",
    kosten: "Ehrenamt", tags: ["Ehrenamt", "Samstags"],
    passtZu: ["Garten", "Tiere"], weil: "Beete anlegen, ernten, gemeinsam Kaffee trinken",
    voraussetzungen: "Leichte Gartenarbeit, Bank zum Ausruhen vorhanden.",
    bilder: [IMG + "gemeinschaftsgarten.jpg"], bildText: "Gemeinsam gärtnern",
    bewertung: 4.8, anzahlBewertungen: 6,
  },
  {
    id: "basteln-generationen", kategorie: "kinder",
    titel: "Bastelnachmittag: Enkel & Großeltern", anbieter: "Gemeindehaus Bischmisheim", anbieterTyp: "verein",
    ort: "Gemeindehaus Bischmisheim", entfernung: "1,1 km",
    datum: "2027-04-17", zeit: "15:00", bis: "17:00",
    kosten: "Kostenlos", tags: ["Generationen", "Kostenlos"],
    passtZu: ["Spiel & Basteln"], weil: "gemeinsam mit Oma oder Opa basteln",
    voraussetzungen: "Für Kinder ab 6 Jahren mit Begleitung. Geprüfter Anbieter mit Führungszeugnis.",
    bilder: [IMG + "basteln-kinder.jpg"], bildText: "Basteln mit Oma und Opa",
    bewertung: 4.9, anzahlBewertungen: 11, plaetze: 12,
  },
];

// ---------- Auswahllisten für Profile ----------
const INTERESSEN = ["Wandern", "Garten", "Kochen", "Singen", "Karten & Spiele", "Radfahren", "Handwerk", "Lesen", "Tanzen", "Tiere", "Computer & Handy", "Kultur", "Fußball", "Kaffee & Kuchen"];
const BEZIEHUNGEN = ["Papa", "Mama", "Oma", "Opa", "Nachbar:in", "Freund:in", "Kind"];
const UMKREISE = ["2 km", "5 km", "10 km", "20 km"];

// ---------- Beispielkontakte (nur wenn man sie beim Start auswählt) ----------
const BEISPIEL_KONTAKTE = [
  {
    id: "rolf", vorname: "Rolf", nachname: "Becker", beziehung: "Papa", alter: 66,
    wohnort: "Homburg-Erbach", telefon: "0171 234 56 78", kanal: "whatsapp", foto: IMG + "rolf.jpg",
    unterwegs: ["Gut zu Fuß"], koerper: "Mittel", kopf: ["Geistig fit"], hinkommen: ["Hat ein Auto"],
    interessen: ["Fußball", "Wandern", "Handwerk", "Garten"], arten: ["aktivitaet", "job", "ehrenamt"],
    umkreis: "10 km", ueberraschung: "Ein bisschen", zustimmung: true,
  },
  {
    id: "inge", vorname: "Inge", nachname: "Wagner", beziehung: "Oma", alter: 86,
    wohnort: "Saarbrücken-Bischmisheim", telefon: "0681 98 76 54", kanal: "anruf", foto: IMG + "inge.jpg",
    unterwegs: ["Kurze Strecken"], koerper: "Gemütlich", kopf: ["Hört schlecht"], hinkommen: ["Braucht Fahrdienst"],
    interessen: ["Singen", "Kaffee & Kuchen", "Karten & Spiele"], arten: ["aktivitaet", "ehrenamt"],
    umkreis: "5 km", ueberraschung: "Alles zeigen", zustimmung: true,
  },
];

// ---------- Partner vor Ort (Seite 03) ----------
const PARTNER = [
  { name: "Quartierstreff Bischmisheim", text: "Offener Treff · Donnerstag, 15 Uhr · 1,1 km", info: "Hilfe zum Einstieg und offene Treffen." },
  { name: "Mehrgenerationenhaus Homburg", text: "Sprechstunde · Dienstag, 10 Uhr · 1,8 km", info: "Wir helfen beim Einrichten der App." },
];
