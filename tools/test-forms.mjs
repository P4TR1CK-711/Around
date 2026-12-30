// End-to-end checks of the forms: invalid input shows the right message, valid input goes on: node tools/test-forms.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PNG } from 'pngjs';
import { run } from './browser.mjs';

/** Creates an account as Mia and leaves the browser on the role screen. */
const account = async (p, h, start = true, to = '02-rolle-waehlen') => {
  if (start) await h.open('a2-konto-erstellen');
  await h.type('Vorname', 'Mia'); await h.type('E-Mail oder Handynummer', 'mia@web.de'); await h.type('Passwort', 'geheim123');
  await p.click('label[for="consent"]'); await h.next(); await h.at('a4-bestaetigen');
  await p.type('#code', '1234'); await h.next(); await h.at(to);
};

/** Angebot einstellen: von Schritt 1 über Bild und Themen zu Schritt 3. */
const toStep3 = async (h) => { await h.next(); await h.expectText('Schritt 2 von 3'); await h.next(); await h.expectText('Schritt 3 von 3'); };

const flows = {
  async accountErrors(p, h) {
    await h.open('a2-konto-erstellen'); await h.next();
    await h.expectErrors(['Bitte gib einen Namen ein', 'E-Mail-Adresse oder Handynummer', 'Passwort', 'Nutzungsbedingungen']);
    await h.type('Vorname', 'Lena2'); await h.expectError('keine Ziffern');
    await h.type('E-Mail oder Handynummer', '0171 23'); await h.expectError('zu kurz');
    await h.type('Passwort', '1234'); await h.expectError('noch 4 Zeichen');
  },
  /** Verklickt? Zurück behält die Eingaben, auch nach dem Neuladen geht es nur einen Schritt zurück. */
  async backKeepsInput(p, h) {
    await h.open('a1-start'); await h.clickText('button', 'Konto erstellen'); await h.at('a2-konto-erstellen');
    await h.type('Vorname', 'Mia'); await h.back(); await h.at('a1-start');
    await h.clickText('button', 'Konto erstellen'); await h.expectText('Mia');
    await account(p, h, false); await h.pick('Für Oma'); await h.next(); await h.at('a5-wen-unterstuetzt-du');
    await p.reload(); await h.at('a5-wen-unterstuetzt-du'); await h.back(); await h.at('02-rolle-waehlen');
  },
  async login(p, h) {
    await h.open('a3-anmelden'); await h.type('E-Mail oder Handynummer', 'wer@web.de'); await h.type('Passwort', 'x12345678'); await h.next();
    await h.at('a3-anmelden'); await h.expectText('noch kein Konto');
    await account(p, h); await h.goto('24-mein-konto-lena'); await h.expectText('Mia'); await h.clickText('button', 'Abmelden'); await h.clickText('button', 'Ja, abmelden'); await h.at('a1-start'); await p.evaluate(() => history.back()); await h.sleep(300); await h.at('a1-start');
    await h.goto('a3-anmelden'); await h.type('E-Mail oder Handynummer', 'MIA@web.de'); await h.type('Passwort', 'geheim123'); await h.next(); await h.at('03-person-waehlen');
  },
  /** Mama einladen, Zustimmung, swipen, vorschlagen: überall die richtigen Namen. */
  async inviteMama(p, h) {
    await account(p, h); await h.pick('Für Oma'); await h.next(); await h.next(); await h.at('a6-profil-anlegen');
    await h.next(); await h.expectErrors(['Namen', 'Ort', 'Telefonnummer']);
    await h.type('Vor- und Nachname', 'Maria Schmidt'); await h.clickText('[role=radio]', 'Mama'); await h.type('Wohnort', '66424 Homburg');
    await h.type('Handynummer', '06841 12345'); await h.next(); await h.expectError('Handynummer');
    await h.type('Handynummer', '0171 2345678'); await h.next(); await h.at('a7-einverstaendnis-einholen');
    await h.expectText('Hallo Mama'); await h.expectText('Mia'); await h.noText('Rolf', 'Lena', 'Papa');
    await p.click('[data-screen] input[type="checkbox"]'); await h.next(); await h.at('a7b-einladung-gesendet'); await h.expectText('Mama Maria'); await h.expectText('steht aus');
    await h.clickText('button', 'Was Maria sieht'); await h.at('a8-rolf-stimmt-zu'); await h.expectText('Mia möchte dir'); await h.expectText('MARIAS HANDY'); await h.noText('Rolf', 'Lena');
    await h.clickText('button', 'Ja, ich bin dabei'); await h.at('a7b-einladung-gesendet'); await h.expectText('ist dabei');
    await h.next(); await h.at('04a-was-kann-rolf'); await h.expectText('Maria'); await h.clickText('button', 'Gut zu Fuß'); await h.clickText('button', 'Bus & Bahn'); await h.next();
    await h.at('04-was-passt-zu-rolf'); await h.clickText('button', 'Tanzen'); await h.next(); await h.at('05-swipen');
    await h.expectText('Mama Maria'); await h.expectText('Mag Tanzen'); await h.noText('Rolf', 'Lena');
    const title = await h.card(); await h.label('Ja'); await h.at('07-vorschlag-senden'); await h.expectText('So erfährt Mama Maria davon'); await h.expectText(title); await h.noText('Rolf', 'Lena', 'Papa');
    await h.next(); await h.at('08-vorschlag-gesendet'); await h.noText('Rolf', 'Lena');
    for (const [to, btn] of [['09-rolf-nachricht-von-lena', 'Was Mama Maria sieht'], ['10-rolf-zusagen-oder-absagen', 'around.app']]) { await h.clickText('button,[role=link]', btn); await h.at(to); await h.expectText('Mia'); await h.noText('Rolf', 'Lena', 'Papa'); }
    await h.clickText('button', 'Lieber'); await h.at('10b-rolf-anderer-tag'); await h.noText('Rolf', 'Lena'); await h.next(); await h.at('11-rolf-du-bist-dabei'); await h.expectText('Maria');
    await h.clickText('button', 'Fertig'); await h.at('12-lena-rolf-hat-zugesagt'); await h.expectText('Maria'); await h.noText('Rolf', 'Lena');
    await h.goto('16-deine-naechsten-aktivitaeten'); await h.expectText(title); await h.goto('15-deine-kontakte'); await h.expectText('Mama Maria'); await h.noText('Papa Rolf', 'Oma Inge'); await h.clickText('button', 'Beispielpersonen zeigen'); await h.expectText('Oma Inge');
  },
  /** Für Oma Inge „Ja“: Es geht um Inge und genau dieses Angebot. */
  async inge(p, h) {
    await h.open('d1-deine-community'); await h.clickText('[role=button],[role=radio],button', 'Oma Inge'); await h.at('05-swipen'); await h.expectText('Oma Inge');
    await h.label('Nein'); await h.sleep(400); const title = await h.card(); await h.label('Ja'); await h.at('07-vorschlag-senden');
    await h.expectText('So erfährt Oma Inge davon'); await h.expectText(title); await h.noText('Rolf', 'Papa'); await h.next(); await h.at('d5-lena-ruft-oma-inge-an'); await h.expectText(title); await h.noText('Rolf');
    await h.clickText('button', 'Inge sagt Ja'); await h.goto('16-deine-naechsten-aktivitaeten'); await h.clickText('button', 'Zugesagt'); await h.expectText(title);
  },
  /** Alle Kategorien haben genug Karten; Nein, Rückgängig und Wischen mit der Maus. */
  async deck(p, h) {
    await h.open('05-swipen'); await h.clickText('button', 'Papa Rolf'); await h.sleep(150);
    const first = await h.card(); await h.label('Nein'); await h.sleep(400); if ((await h.card()) === first) throw new Error('card did not change');
    await h.label('Rückgängig'); await h.sleep(300); if ((await h.card()) !== first) throw new Error('undo failed');
    await h.drag(-170); await h.sleep(500); if ((await h.card()) === first) throw new Error('drag left did nothing'); await h.at('05-swipen');
    for (const tab of ['Jobs', 'Ehrenamt', 'Vereine', 'Aktivitäten']) {
      await h.clickText('[role=tab]', tab); await h.sleep(100); const seen = new Set();
      for (let i = 0; i < 40; i++) { const t = await h.card(); if (!t) break; seen.add(t); await h.label('Nein'); await h.sleep(320); }
      if (seen.size < 24) throw new Error(`${tab}: only ${seen.size} different cards`); await h.expectText('Das waren alle');
    }
    await h.clickText('button', 'von vorn'); await h.sleep(200); if (!(await h.card())) throw new Error('restart failed');
    await h.drag(170); await h.at('07-vorschlag-senden');
  },
  /** Lena schlägt vor, Rolf nimmt an und lehnt ab, Sabine nimmt Peters Vorschlag an, Peter sieht es; eigenes Konto bleibt erhalten. */
  async personas(p, h) {
    const as = async (n, at) => { await h.goto('p1-personas'); await h.clickText('[data-screen] button,[data-screen] [role=button],[data-screen] [role=radio]', n); await h.at(at); };
    await account(p, h); await as('Lena Schneider', '05-swipen'); await h.expectText('Papa Rolf'); await h.expectText('Mia');
    await h.goto('d1-deine-community'); await h.noText('Karl', 'Ayla', 'Ben,'); await h.clickText('[role=button],[role=radio],button', 'Papa Rolf'); await h.at('05-swipen');
    const t = await h.card(); await h.label('Ja'); await h.at('07-vorschlag-senden'); await h.next(); await h.at('08-vorschlag-gesendet');
    await as('Rolf Becker', 'r1-fuer-mich'); await h.expectText(t); await h.expectText('Wanderung im Bliesgau'); await h.noText('Vorschau');
    await h.clickText('button', 'Annehmen'); await h.expectText('Du bist dabei'); await h.clickText('button', 'Ablehnen'); await h.clickText('button', 'Keine Zeit'); await h.clickText('button', 'Absenden'); await h.expectText('Du hast abgelehnt');
    await as('Lena Schneider', '05-swipen'); await h.goto('16-deine-naechsten-aktivitaeten'); await h.clickText('button', 'Zugesagt'); await h.expectText('Papa Rolf ist dabei'); await h.clickText('button', 'Erledigt'); await h.expectText('Papa Rolf möchte lieber nicht'); await h.expectText('Keine Zeit');
    await as('Sabine Klein', '05-swipen'); await h.expectText('Peter hat dir etwas vorgeschlagen'); await h.goto('16-deine-naechsten-aktivitaeten'); await h.noText('Lena', 'Rolf', 'Inge'); await h.clickText('button', 'Annehmen'); await h.clickText('button', 'Zugesagt'); await h.expectText('Gymnastik zum Mitmachen');
    await as('Peter Schmitt', '13-verein-uebersicht'); await h.expectText('Hallo Peter'); await h.expectText('Sabine');
    await h.goto('p1-personas'); await h.clickText('button', 'Zurück zu meinem Konto'); await h.sleep(300); await h.goto('24-mein-konto-lena'); await h.expectText('Mia'); await h.goto('16-deine-naechsten-aktivitaeten'); await h.noText('Rolf', 'Sabine');
  },
  /** Eigenes Kind anlegen, Fehler prüfen, wischen, anmelden, zurücknehmen; danach Oma dazu, beides nebeneinander. */
  async kind(p, h) {
    await h.open('a1-start'); await h.clickText('button', 'Mein Kind'); await h.at('a2-konto-erstellen'); await account(p, h, false, 'a6-profil-anlegen'); await h.expectText('Mein Kind'); await h.noText('WhatsApp');
    await h.next(); await h.expectErrors(['Namen', '0 bis 17', 'Ort', 'Telefonnummer']); await h.type('Deine Telefonnummer', '0171 2345678'); await h.type('Alter', '19'); await h.next(); await h.expectError('0 bis 17');
    await h.type('Vorname', 'Emil'); await h.type('Alter', '9'); await h.type('Wohnort', '66424 Homburg'); await h.next(); await h.at('04-was-passt-zu-rolf'); await h.expectText('Was macht Emil Spaß'); await h.noText('Jobs', 'Ehrenamt', 'Überraschung');
    await h.next(); await h.expectError('mindestens ein Interesse'); await h.clickText('button', 'Forschen'); await h.next(); await h.at('05-swipen'); await h.expectText('Mag Forschen'); await h.noText('Jobs', 'Ehrenamt', 'Papa', 'Lena');
    const t = await h.card(); await h.label('Ja'); await h.sleep(400); await h.at('05-swipen'); await h.expectText('Emil ist angemeldet'); await h.clickText('button', 'Doch nicht'); await h.sleep(200); if ((await h.card()) !== t) throw new Error('undo of yes failed');
    let n = 0; for (const tab of ['Hobbys', 'Jung & Alt', 'Ausprobieren']) { await h.clickText('[role=tab]', tab); await h.sleep(150); for (let i = 0; i < 30; i++) { const c = await h.card(); if (!c) break; if (/Musikgarten|Seepferdchen/.test(c)) throw new Error('wrong age: ' + c); n++; await h.label('Nein'); await h.sleep(300); } await h.expectText('Vorschläge für Emil'); }
    if (n < 15) throw new Error(`only ${n} offers for a child of 9`);
    await h.label('Person hinzufügen'); await h.at('a5-wen-unterstuetzt-du'); await h.pick('Oma, Opa'); await h.next(); await h.at('a6-profil-anlegen'); await h.type('Vor- und Nachname', 'Rosa Kern'); await h.clickText('[role=radio]', 'Oma'); await h.type('Wohnort', 'Homburg'); await h.type('Handynummer', '0171 2345678'); await h.next(); await h.at('a7-einverstaendnis-einholen');
    await h.goto('05-swipen'); await h.expectText('Emil'); await h.expectText('Oma Rosa'); await h.goto('15-deine-kontakte'); await h.clickText('button', 'Emil'); await h.sleep(100); await h.expectText('Du entscheidest'); await h.goto('a1-start'); await h.goto('02-rolle-waehlen');
  },
  /** Verein stellt ein Kinderangebot ein: Alter geprüft, nur passende Kinder sehen es, Zusage zählt in der Übersicht. */
  async kinderangebot(p, h) {
    await h.open('p1-personas'); await h.clickText('[data-screen] button', 'Peter Schmitt'); await h.at('13-verein-uebersicht'); await h.goto('14-anbieter-aktivitaet-erstellen');
    await h.type('Titel', 'Kinderboule'); await h.type('Beschreibung', 'Wir spielen eine Stunde Boule auf dem Platz und trinken danach Saft.');
    await h.clickText('button,[role=radio]', 'Kinder'); await h.sleep(100); await h.expectText('Führungszeugnis'); await h.type('Alter von', '9'); await h.type('bis', '4'); await h.next(); if (!(await h.errors()).length) throw new Error('age range not checked');
    await h.type('Alter von', '5'); await h.type('bis', '8'); await toStep3(h); await h.setDate('Datum', new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10)); await h.setDate('Uhrzeit', '15:00'); await h.next(); await h.at('c4-vorschau-und-pruefung'); await h.next(); await h.at('c5-geschafft'); await h.clickText('button', 'Zur Übersicht'); await h.at('13-verein-uebersicht'); await h.expectText('Kinderboule');
    await h.goto('p1-personas'); await h.clickText('[data-screen] button', 'Lena Schneider'); await h.at('05-swipen'); if ((await h.card()) !== 'Kinderboule') throw new Error('offer not first for Mia: ' + (await h.card())); await h.label('Ja'); await h.sleep(400); await h.expectText('Mia ist angemeldet');
    await h.clickText('button', 'Oma Inge'); await h.sleep(200); if ((await h.card()) === 'Kinderboule') throw new Error('offer shown to grandma');
    await h.goto('24-mein-konto-lena'); await h.goto('p1-personas'); await h.clickText('[data-screen] button', 'Peter Schmitt'); await h.at('13-verein-uebersicht'); await h.expectText('Mia');
    // Der Verein schreibt den Eltern
    if (!(await p.$('[aria-label="Mia über AROUND anschreiben"]'))) await h.clickText('button', 'Zusage');
    await h.label('Mia über AROUND anschreiben'); await h.type('Nachricht an die Eltern von Mia', 'Wir treffen uns am Eingang.'); await h.clickText('button', 'Nachricht senden'); if (!(await p.evaluate(() => document.body.innerText.includes('Nachricht gesendet')))) throw new Error('no confirmation after message');
  },
  /** Lena meldet Mia an und lädt Oma Inge zum selben Angebot ein. */
  async familie(p, h) {
    await h.open('p1-personas'); await h.clickText('[data-screen] button', 'Lena Schneider'); await h.at('05-swipen'); await h.clickText('[role=tab]', 'Jung & Alt'); await h.sleep(200);
    const t = await h.card(); await h.label('Ja'); await h.sleep(400); await h.expectText('Mia ist angemeldet'); await h.clickText('button', 'Oma Inge dazu einladen'); await h.at('07-vorschlag-senden'); await h.expectText(t); await h.expectText('Mia geht hin'); await h.noText('Rolf');
    await h.next(); await h.at('d5-lena-ruft-oma-inge-an'); await h.expectText(t); await h.clickText('button', 'Inge sagt Ja'); await h.goto('16-deine-naechsten-aktivitaeten'); await h.clickText('button', 'Zugesagt'); await h.expectText('Mia ist angemeldet'); await h.expectText('Oma Inge ist dabei');
  },
  async senior(p, h) {
    await h.open('b2-handynummer'); await h.type('Handynummer', '0151 98'); await h.next(); await h.expectError('zu kurz');
    await h.type('Handynummer', '+49 (0)151 98765432'); await h.next(); await h.at('b2b-code-eingeben'); await p.type('#code', '12'); await h.next(); await h.expectError('noch 2 Ziffern');
    await p.type('#code', '34'); await h.next(); await h.at('b3-ueber-mich'); await h.type('Vorname', 'Karin'); await h.type('Wohnort', 'Saarbrücken'); await h.type('Geburtsjahr', '19'); await h.next(); await h.expectError('es fehlen noch 2');
    await h.type('Geburtsjahr', '1958'); await h.next(); await h.at('b4-was-traust-du-dir-zu'); await h.clickText('button', 'Kurze Strecken'); await h.next(); await h.at('b5-interessen'); await h.clickText('button', 'Garten'); await h.next(); await h.at('b6-vertrauensperson');
    await h.clickText('button', 'Später'); await h.at('05-swipen'); await h.expectText('Karin'); await h.noText('Rolf', 'Lena'); const t = await h.card(); await h.label('Ja'); await h.sleep(500); await h.goto('16-deine-naechsten-aktivitaeten'); await h.expectText(t);
  },
  /** Ja zurücknehmen, Interesse statt Zusage beim Job, Wunschtermin bleibt offen, bis der Anbieter bestätigt. */
  async zusagen(p, h) {
    const as = async (n) => { await h.goto('p1-personas'); await h.clickText('button', n); await h.sleep(400); };
    await h.open('p1-personas'); await as('Sabine Klein'); const t = await h.card(); await h.label('Ja'); await h.sleep(400); await h.expectText('Du bist dabei'); await h.clickText('button', 'Doch nicht'); await h.sleep(200);
    if ((await h.card()) !== t) throw new Error('undo of yes failed');
    await h.clickText('[role=tab]', 'Jobs'); await h.sleep(200); await h.label('Details ansehen'); await h.sleep(300); await h.expectText('Verdienst im Monat'); await h.expectText('unfallversichert'); await h.clickText('button', 'Interesse melden'); await h.sleep(300); await h.expectText('Interesse gemeldet');
    await as('Lena Schneider'); await h.clickText('button', 'Papa Rolf'); await h.sleep(200); await h.expectText('Gymnastik'); await h.label('Ja'); await h.sleep(400); await h.at('07-vorschlag-senden'); await h.next(); await h.sleep(300);
    await as('Rolf Becker'); await h.clickText('button', 'Gymnastik'); await h.sleep(300); await h.clickText('button', 'anderen Tag'); await h.at('10b-rolf-anderer-tag'); await h.next(); await h.at('11-rolf-du-bist-dabei'); await h.expectText('Wunschtermin ist angefragt');
    await as('Peter Schmitt'); await h.expectText('Wunschtermin: Rolf'); await h.clickText('button', 'Bestätigen'); await h.sleep(200);
    await as('Lena Schneider'); await h.goto('16-deine-naechsten-aktivitaeten'); await h.clickText('button', 'Zugesagt'); await h.expectText('Papa Rolf ist dabei');
  },
  /** Verein meldet sich an, erstellt ein Angebot, es erscheint beim Swipen. */
  async verein(p, h) {
    await account(p, h); await h.pick('Ich biete etwas an'); await h.next(); await h.at('c1-wer-bietet-an'); await h.pick('Verein'); await h.next(); await h.at('c1b-anbieter-profil');
    await h.next(); if ((await h.errors()).length < 4) throw new Error('missing errors in club form');
    await h.type('Vereinsname', 'TV Testheim'); await h.type('Vereinsregister-Nr.', 'abc'); if (!(await h.errors()).length) throw new Error('register not checked');
    await h.type('Vereinsregister-Nr.', 'VR 4711'); await h.type('Ansprechperson', 'Jo Kern'); await h.type('E-Mail', 'jo@tv.de'); await h.type('Telefon', '06841 12345'); await h.type('Ort', 'Homburg'); await h.next();
    await h.at('e1-preise-fuer-anbieter'); await h.next(); await h.at('e2-anbieter-verifizieren'); await h.expectText('4711'); await h.next(); await h.at('13-verein-uebersicht'); await h.expectText('TV Testheim'); await h.noText('Peter', 'SV Homburg');
    await h.next(); await h.at('14-anbieter-aktivitaet-erstellen'); await h.type('Titel', 'Testturnen'); await h.type('Beschreibung', 'Gemeinsam turnen wir eine Stunde und trinken Tee.');
    await toStep3(h); await h.setDate('Datum', '2020-01-01'); await h.setDate('Uhrzeit', '18:30'); await h.next(); await h.expectError('Vergangenheit');
    await h.setDate('Datum', new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10)); await h.next(); await h.at('c4-vorschau-und-pruefung'); await h.expectText('Testturnen');
    await h.next(); await h.at('c5-geschafft'); await h.clickText('button', 'Zur Übersicht'); await h.at('13-verein-uebersicht'); await h.expectText('Testturnen'); await h.clickText('button', 'Prüfung abschließen');
    await h.goto('05-swipen'); await h.clickText('button', 'Beispielpersonen'); await h.sleep(200); await h.clickText('button', 'Papa Rolf'); await h.sleep(200); if ((await h.card()) !== 'Testturnen') throw new Error('own offer not first in deck'); await h.label('Details ansehen'); await h.at('angebot-neu'); await h.expectText('TV Testheim');
  },
  /** „Oma Inge“ als Name eingetippt; danach neues Konto auf demselben Gerät: nichts bleibt vom alten übrig. */
  async secondAccount(p, h) {
    await account(p, h); await h.goto('a5-wen-unterstuetzt-du'); await h.next(); await h.type('Vor- und Nachname', 'Oma Inge Test'); await h.clickText('[role=radio]', 'Oma'); await h.type('Wohnort', 'Homburg'); await h.type('Handynummer', '0171 2345678'); await h.next();
    await h.at('a7-einverstaendnis-einholen'); await h.expectText('An Oma Inge'); await h.noText('Oma Oma');
    await h.goto('c1-wer-bietet-an'); await h.pick('Privatperson'); await h.next(); await h.type('Vor- und Nachname', 'Mia Muster'); await h.type('Telefon', '0171 2345678'); await h.type('Ort', 'Homburg'); await h.next(); await h.at('13-verein-uebersicht');
    await h.goto('24-mein-konto-lena'); await h.clickText('button', 'Abmelden'); await h.clickText('button', 'Ja, abmelden'); await h.at('a1-start'); await h.goto('a2-konto-erstellen');
    await h.type('Vorname', 'Jo'); await h.type('E-Mail oder Handynummer', 'jo@web.de'); await h.type('Passwort', 'geheim123'); await p.click('label[for="consent"]'); await h.next(); await h.at('a4-bestaetigen'); await p.type('#code', '1234'); await h.next(); await h.at('02-rolle-waehlen');
    await h.goto('15-deine-kontakte'); await h.noText('Inge'); await h.goto('13-verein-uebersicht'); await h.noText('Mia'); await h.goto('16-deine-naechsten-aktivitaeten'); await h.noText('Inge', 'Rolf');
  },
  /** Zwei Angebote, eines bearbeiten (Uhrzeit), eines löschen; dann als Firma: keine Angebote der Privatperson. */
  async providerKinds(p, h) {
    const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
    await account(p, h); await h.goto('c1-wer-bietet-an'); await h.pick('Privatperson'); await h.next(); await h.type('Vor- und Nachname', 'Jo Kern'); await h.type('Telefon', '0171 2345678'); await h.type('Ort', 'Homburg'); await h.next(); await h.at('13-verein-uebersicht');
    for (const t of ['Spieleabend', 'Gartenhilfe']) { await h.goto('c2-privatperson-bingo-abend'); await h.type('Titel', t); await h.type('Worum geht es', 'Wir treffen uns und machen etwas Schönes.'); await toStep3(h); await h.setDate('Datum', day(9)); await h.setDate('Uhrzeit', '10:00'); await h.next(); await h.at('c4-vorschau-und-pruefung'); await h.next(); await h.at('c5-geschafft'); await h.clickText('button', 'Zur Übersicht'); await h.at('13-verein-uebersicht'); await h.expectText(t); }
    await h.clickText('button', 'Angebot erstellen'); await h.at('13-verein-uebersicht'); await h.expectText('höchstens 2 Angebote');
    await h.label('Gartenhilfe bearbeiten'); await h.at('c2-privatperson-bingo-abend'); await toStep3(h); await h.setDate('Uhrzeit', '11:00'); await h.next(); await h.at('c4-vorschau-und-pruefung'); await h.expectText('11:00'); await h.next(); await h.at('13-verein-uebersicht'); await h.expectText('11:00');
    await h.label('Spieleabend löschen'); await h.clickText('button', 'Ja, löschen'); await h.sleep(100); await h.noText('Spieleabend', 'Wirklich');
    await h.goto('c1-wer-bietet-an'); await h.pick('Unternehmen'); await h.next(); await h.at('c1b-anbieter-profil'); await h.type('Firmenname', 'Blumen Schmitt'); await h.type('Ansprechperson', 'Jo Kern'); await h.type('Telefon', '06841 12345'); await h.type('Ort', 'Homburg'); await h.next(); await h.at('e1-preise-fuer-anbieter');
    await h.goto('13-verein-uebersicht'); await h.expectText('Blumen Schmitt'); await h.noText('Gartenhilfe');
  },
  /** Privatperson sucht Hilfe im Garten: Formular prüft, Vorschau, Erfolg, erscheint bei Rolf unter Jobs. */
  async angebotJob(p, h) {
    await account(p, h); await h.goto('c1-wer-bietet-an'); await h.pick('Privatperson'); await h.next(); await h.type('Vor- und Nachname', 'Jo Kern'); await h.type('Telefon', '0171 2345678'); await h.type('Ort', 'Homburg'); await h.next(); await h.at('13-verein-uebersicht');
    await h.clickText('button', 'Angebot erstellen'); await h.at('c2-privatperson-bingo-abend'); await h.clickText('[role=radio]', 'Kleiner Job');
    await h.next(); await h.expectErrors(['die Stelle']); await h.type('Titel', 'Etwas Neues'); await h.type('Worum geht es', 'Das erzähle ich dir gern am Telefon.'); await h.next(); await h.next(); await h.expectErrors(['Thema']); await h.label('Zurück'); await h.expectText('Schritt 1 von 3');
    await h.type('Titel', 'Gartenhilfe gesucht'); await h.type('Worum geht es', 'Rasen mähen und Hecke schneiden, ungefähr einmal die Woche.'); await h.clickText('[role=radio]', '16 Jahre'); await h.expectText('Jugendliche'); await h.clickText('[role=radio]', '18 Jahre');
    await toStep3(h); await h.next(); await h.expectErrors(['Stunden pro Woche', 'Stundenlohn']); await h.type('Umfang', '3'); await h.type('Lohn', '10'); await h.next(); await h.expectError('Mindestlohn'); await h.type('Lohn', '15');
    await h.next(); await h.at('c4-vorschau-und-pruefung'); await h.expectText('15 € pro Stunde'); await h.expectText('Themen: Garten'); await h.expectText('Ab 18 Jahren');
    await h.next(); await h.at('c5-geschafft'); await h.expectText('wird geprüft'); await h.clickText('button', 'Zur Übersicht'); await h.at('13-verein-uebersicht'); await h.clickText('button', 'Prüfung abschließen');
    await h.goto('05-swipen'); await h.clickText('button', 'Beispielpersonen'); await h.sleep(200); await h.clickText('button', 'Papa Rolf'); await h.sleep(200); await h.clickText('[role=tab]', 'Jobs'); await h.sleep(200);
    if ((await h.card()) !== 'Gartenhilfe gesucht') throw new Error('job not first for Rolf: ' + (await h.card()));
  },
  /** Verein: wöchentlicher, bezahlter Kurs mit eigenen Themen; Karte, Kopieren und Pausieren. */
  async angebotRegelmaessig(p, h) {
    const day = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    await h.open('p1-personas'); await h.clickText('[data-screen] button', 'Peter Schmitt'); await h.at('13-verein-uebersicht'); await h.goto('14-anbieter-aktivitaet-erstellen');
    await h.type('Titel', 'Testkurs Aquarell'); await h.type('Beschreibung', 'Wir malen zusammen mit Wasserfarben, alles Material ist da.');
    await h.next();
    // Eigene Themen statt des Vorschlags
    for (const t of ['Lesen', 'Kultur', 'Basteln', 'Werkeln']) await p.evaluate((t) => [...document.querySelectorAll('#themen button')].find((b) => b.textContent === t && b.getAttribute('aria-checked') !== 'true')?.click(), t);
    await h.sleep(100); if ((await p.$$('#themen [aria-checked="true"]')).length > 3) throw new Error('more than 3 topics');
    await h.next(); await h.clickText('[role=radio]', 'Jede Woche'); await h.expectText('Erster Termin'); await h.setDate('Erster Termin', day); await h.setDate('Uhrzeit', '18:00'); await h.setDate('Bis', '17:00'); await h.next(); await h.expectError('nach dem Beginn'); await h.setDate('Bis', '19:30');
    await h.clickText('[role=radio]', 'Kostet etwas'); await h.expectText('Provision'); await h.type('Preis pro Person', '0'); await h.next(); await h.expectError('über 0'); await h.type('Preis pro Person', '900'); await h.expectError('500'); await h.type('Preis pro Person', '4,50');
    await h.next(); await h.at('c4-vorschau-und-pruefung'); await h.expectText('Jeden '); await h.expectText('18:00 bis 19:30'); await h.expectText('4,50 €'); await h.expectText('Kultur');
    await h.next(); await h.at('c5-geschafft'); await h.expectText('ist online'); await h.clickText('button', 'Zur Übersicht'); await h.at('13-verein-uebersicht'); await h.expectText('Jeden '); await h.expectText('4,50 €');
    await h.label('Testkurs Aquarell pausieren'); await h.expectText('Pausiert');
    await h.goto('p1-personas'); await h.clickText('[data-screen] button', 'Lena Schneider'); await h.at('05-swipen'); await h.clickText('button', 'Papa Rolf'); await h.sleep(200); if ((await h.card()) === 'Testkurs Aquarell') throw new Error('paused offer shown');
    await h.goto('p1-personas'); await h.clickText('[data-screen] button', 'Peter Schmitt'); await h.sleep(700); await h.goto('13-verein-uebersicht'); await h.label('Testkurs Aquarell fortsetzen'); await h.noText('Pausiert');
    await h.label('Testkurs Aquarell kopieren'); await h.at('14-anbieter-aktivitaet-erstellen'); await h.expectText('Testkurs Aquarell'); await toStep3(h);
    if ((await (await h.input('Erster Termin')).evaluate((e) => e.value)) !== '') throw new Error('copy kept the date');
    await h.setDate('Erster Termin', day); await h.next(); await h.at('c4-vorschau-und-pruefung'); await h.next(); await h.at('c5-geschafft'); await h.clickText('button', 'Zur Übersicht'); await h.at('13-verein-uebersicht');
    if ((await p.$$('[aria-label="Testkurs Aquarell kopieren"]')).length !== 2) throw new Error('copy not published as second offer');
  },
  /** Preise laut Präsentation; 2 Angebote kostenlos, das dritte erst mit Privat Plus, zurück nur mit höchstens 2. */
  async privatPlus(p, h) {
    const day = new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10);
    const plan = () => p.evaluate(() => JSON.parse(localStorage.getItem('around-prototyp-v8')).provider.plan);
    const signUp = async () => { await h.type('Vor- und Nachname', 'Jo Kern'); await h.type('Telefon', '0171 2345678'); await h.type('Ort', 'Homburg'); await h.next(); await h.at('13-verein-uebersicht'); };
    const create = async (t) => { await h.goto('c2-privatperson-bingo-abend'); await h.type('Titel', t); await h.type('Worum geht es', 'Wir treffen uns und machen etwas Schönes.'); await toStep3(h); await h.setDate('Datum', day); await h.setDate('Uhrzeit', '10:00'); await h.next(); await h.at('c4-vorschau-und-pruefung'); await h.next(); await h.at('c5-geschafft'); };
    const overview = async () => { await h.clickText('button', 'Zur Übersicht'); await h.at('13-verein-uebersicht'); };
    await account(p, h); await h.goto('c1-wer-bietet-an'); await h.expectText('5,99 €'); await h.expectText('100 €'); await h.noText('60 €'); await h.pick('Privatperson'); await h.next(); await signUp();
    await h.goto('e1-preise-fuer-anbieter'); for (const x of ['0 €', '5,99 €', '100 €', '25 €', '1.200 €']) await h.expectText(x); await h.noText('60 €');
    await create('Spieleabend'); await overview(); await create('Gartenhilfe'); await h.expectText('Privat Plus ansehen'); await overview();
    await h.clickText('button', 'Angebot erstellen'); await h.at('13-verein-uebersicht'); await h.expectText('höchstens 2 Angebote'); await h.expectText('Privat Plus ansehen');
    await h.label('Spieleabend kopieren'); await h.at('c2-privatperson-bingo-abend'); await h.expectText('Du hast schon 2 Angebote');
    await h.clickText('button', 'Privat Plus ansehen'); await h.at('e1-preise-fuer-anbieter'); await h.expectText('Privat Plus buchen'); await h.next(); await h.at('13-verein-uebersicht');
    if ((await plan()) !== 'Privat Plus') throw new Error('plan not booked');
    await create('Lesekreis'); await overview(); await h.expectText('Lesekreis');
    await h.goto('e1-preise-fuer-anbieter'); await h.expectText('Zurück zur Übersicht'); await h.pick('Privatperson'); await h.expectText('Zu kostenlos wechseln'); await h.next(); await h.at('e1-preise-fuer-anbieter'); await h.expectError('bis nur noch 2 übrig sind');
    if ((await plan()) !== 'Privat Plus') throw new Error('switched to free with 3 offers');
    await h.goto('13-verein-uebersicht'); await h.label('Lesekreis löschen'); await h.clickText('button', 'Ja, löschen'); await h.sleep(100);
    await h.goto('e1-preise-fuer-anbieter'); await h.pick('Privatperson'); await h.next(); await h.at('13-verein-uebersicht');
    if ((await plan()) !== 'Privatperson') throw new Error('switch to free not saved');
    // Ohne Anmeldung gewählt: der Plan übersteht die Anmeldung.
    await h.open('e1-preise-fuer-anbieter'); await h.pick('Privat Plus'); await h.expectText('Als Privatperson anmelden'); await h.next(); await h.at('c1b-anbieter-profil'); await h.expectText('buchst du Privat Plus'); await p.reload(); await h.at('c1b-anbieter-profil'); await signUp();
    if ((await plan()) !== 'Privat Plus') throw new Error('plan lost during sign-up');
  },
  async firma(p, h) {
    await h.open('c3-unternehmen-minijob'); await h.type('Stelle', 'Aushilfe Kasse'); await h.type('Worum geht es', 'Du sitzt an der Kasse und hilfst beim Einpacken.'); await toStep3(h); await h.type('Arbeitsort', 'Homburg'); await h.type('Umfang', '20'); await h.type('Lohn', '10'); await h.next(); await h.expectError('Mindestlohn');
    await h.type('Lohn', '15,50'); await h.expectText('über der Minijob-Grenze'); await h.type('Umfang', '6'); await h.next(); await h.at('c4-vorschau-und-pruefung'); await h.expectText('Aushilfe Kasse');
  },
  /** Rückmeldungen aus den Rollentests: kein doppeltes Kind, Hinweis bei gleicher Uhrzeit, Babys, „Weiter als“, Nummer bei Oma leer. */
  async rollentests(p, h) {
    const value = async (label) => (await h.input(label)).evaluate((e) => e.value);
    await h.open('a1-start'); await h.clickText('button', 'Mein Kind'); await h.at('a2-konto-erstellen'); await account(p, h, false, 'a6-profil-anlegen');
    await h.type('Vorname', 'Ben'); await h.type('Alter', '15'); await h.type('Wohnort', 'Homburg'); await h.type('Deine Telefonnummer', '0171 2345678'); await h.next(); await h.at('04-was-passt-zu-rolf');
    await h.clickText('button', 'Sport'); await h.next(); await h.at('05-swipen'); await p.reload(); await h.at('05-swipen');
    await p.evaluate(() => history.back()); await h.at('04-was-passt-zu-rolf'); await h.back(); await h.at('a6-profil-anlegen');
    if ((await value('Vorname')) !== 'Ben') throw new Error('form empty after going back');
    await h.next(); await h.at('04-was-passt-zu-rolf'); await h.next(); await h.at('05-swipen');
    const kids = await p.evaluate(() => JSON.parse(localStorage.getItem('around-prototyp-v8')).people.filter((x) => x.name === 'Ben').length); if (kids !== 1) throw new Error(`Ben exists ${kids} times`);
    // Parkour und Videos: beide mittwochs 17 Uhr
    for (const id of ['k28', 'k49']) { await h.goto('angebot-' + id); await h.clickText('button', 'anmelden'); await h.sleep(300); }
    await h.goto('16-deine-naechsten-aktivitaeten'); await h.clickText('[role=tab]', 'Zugesagt'); await h.expectText('zur gleichen Zeit wie');
    await h.goto('15-deine-kontakte'); await h.expectText('Nächste Aktivität: Jeden Mittwoch');
    await h.goto('a1-start'); await h.clickText('button', 'Weiter als Mia'); await h.at('05-swipen');
    await h.goto('a5-wen-unterstuetzt-du'); await h.clickText('[role=radio]', 'Kind'); await h.next(); await h.at('a6-profil-anlegen');
    await h.type('Vorname', 'Lea'); await h.type('Alter', '1'); await h.type('Wohnort', 'Homburg'); await h.next(); await h.at('04-was-passt-zu-rolf'); await h.expectText('Lea'); await h.expectText('Singen & Musik'); await h.noText('Fußball', 'Kochen', 'Ben');
    await h.goto('a5-wen-unterstuetzt-du'); await h.clickText('[role=radio]', 'Oma'); await h.next(); await h.at('a6-profil-anlegen');
    if ((await value('Handynummer')) !== '') throw new Error('phone of parent used for grandma');
  },
  /** Suchen, filtern, öffnen, zurück: alles bleibt. Merken steht danach unter Termine. */
  async suchen(p, h) {
    await h.open('p1-personas'); await h.clickText('[data-screen] button', 'Lena Schneider'); await h.at('05-swipen'); await h.clickText('button', 'Suchen'); await h.at('05s-suchen');
    await h.type('Wonach suchst du?', 'fussball'); await h.sleep(100); await h.clickText('button', 'Kostenlos'); await h.sleep(100); await h.expectText('Angebot');
    const title = await p.evaluate(() => document.querySelector('[data-screen] button[class*=treffer] [class*=name]')?.textContent ?? ''); if (!title) throw new Error('no search result');
    await h.clickText('[data-screen] button[class*=treffer]', title); await h.sleep(200); await h.clickText('button', 'Merken'); await h.expectText('Gemerkt'); await h.back(); await h.at('05s-suchen');
    if ((await p.$eval('#suche', (e) => e.value)) !== 'fussball') throw new Error('search text lost'); if (!(await p.$('[data-screen] button[aria-pressed="true"][class*=chip]'))) throw new Error('filter lost'); await h.expectText(title);
    await h.type('Wonach suchst du?', 'xyzxyz'); await h.sleep(100); await h.expectText('0 Angebote'); await h.clickText('button', 'Filter zurücksetzen'); await h.sleep(100); await h.noText('0 Angebote');
    await h.goto('16-deine-naechsten-aktivitaeten'); await h.expectText('Gemerkt'); await h.expectText(title); await h.label(`${title} nicht mehr merken`); await h.noText('Gemerkt');
  },
  /** Kind mit 15 findet einen Job und meldet Interesse; mit 6 gibt es den Reiter nicht. */
  async teenJob(p, h) {
    const child = async (age) => {
      await h.open('a1-start'); await h.clickText('button', 'Mein Kind'); await h.at('a2-konto-erstellen'); await account(p, h, false, 'a6-profil-anlegen');
      await h.type('Vorname', 'Ben'); await h.type('Alter', age); await h.type('Wohnort', '66424 Homburg'); await h.type('Deine Telefonnummer', '0171 2345678'); await h.next(); await h.at('04-was-passt-zu-rolf'); await h.clickText('button', 'Tiere'); await h.next(); await h.at('05-swipen');
    };
    await child('6'); await h.noText('Jobs');
    await child('15'); await h.clickText('[role=tab]', 'Jobs'); await h.sleep(200); const title = await h.card(); await h.label('Details ansehen'); await h.sleep(200);
    await h.expectText('Mit Einverständnis der Eltern'); await h.expectText('pro Stunde'); await h.noText('anmelden', 'Oma dazu'); await h.clickText('button', 'Interesse melden'); await h.at('16-deine-naechsten-aktivitaeten');
    await h.expectText(title); await h.expectText('Interesse für Ben gemeldet');
  },
  /** Foto über die Dateiauswahl: zuschneiden (ziehen, Tasten, vergrößern, drehen), übernehmen, in Konto sehen, entfernen. */
  async profilfoto(p, h) {
    const file = path.join(os.tmpdir(), 'around-testfoto.png'), png = new PNG({ width: 900, height: 600 });
    for (let i = 0; i < png.data.length; i += 4) { const x = (i / 4) % 900; png.data.set([x % 256, x > 450 ? 200 : 40, 120, 255], i); }
    fs.writeFileSync(file, PNG.sync.write(png));
    const choose = async (name, button) => { const [fc] = await Promise.all([p.waitForFileChooser(), h.clickText('[data-screen] button', button)]); await fc.accept([name]); };
    const shot = () => p.$eval('dialog canvas', (c) => c.toDataURL());
    const photo = () => p.evaluate(() => JSON.parse(localStorage.getItem('around-prototyp-v8')).user.photo);
    await account(p, h); await h.goto('24-mein-konto-lena');
    const bad = path.join(os.tmpdir(), 'around-testfoto.heic'); fs.writeFileSync(bad, 'kein Bild');
    await choose(bad, 'Foto hinzufügen'); await h.sleep(300); if (!(await p.evaluate(() => document.body.innerText.includes('JPG oder PNG speichern')))) throw new Error('no message for broken image');
    await choose(file, 'Foto hinzufügen'); await p.waitForSelector('dialog[open] canvas'); await p.keyboard.press('Escape'); await h.sleep(100); if (await p.$('dialog')) throw new Error('Escape does not close'); if (await photo()) throw new Error('photo saved despite cancel');
    await choose(file, 'Foto hinzufügen'); await p.waitForSelector('dialog[open] canvas');
    let last = await shot(); const changed = async (what) => { await h.sleep(60); const now = await shot(); if (now === last) throw new Error(what + ' changes nothing'); last = now; };
    await h.clickText('dialog button', 'Größer'); await changed('zoom');
    const b = await (await p.$('dialog canvas')).boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2 - 40, b.y + b.height / 2, { steps: 4 }); await p.mouse.up(); await changed('drag');
    await p.focus('dialog canvas'); await p.keyboard.press('ArrowLeft'); await changed('arrow key');
    await h.clickText('dialog button', 'drehen'); await changed('rotate');
    await h.clickText('dialog button', 'Übernehmen'); await h.sleep(150);
    const url = await photo(); if (!url.startsWith('data:image/jpeg')) throw new Error('no jpeg saved');
    const size = await p.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); return [i.width, i.height]; }, url); if (size[0] !== size[1] || size[0] > 600) throw new Error('wrong size ' + size);
    if (!(await p.$eval('[data-screen] button[aria-label^="Profilbild"]', (e) => e.style.backgroundImage.includes('data:image/jpeg')))) throw new Error('photo not shown in Konto');
    await h.clickText('[data-screen] button', 'Foto entfernen'); await h.sleep(100); if (await photo()) throw new Error('photo not removed'); await h.expectText('Foto hinzufügen'); await h.noText('Foto entfernen');
  },
  /** Siegel: auf geprüften Angeboten und beim geprüften Verein sichtbar. */
  async siegel(p, h) {
    await h.open('angebot-a01'); await h.expectText('Geprüfter Anbieter');
    await h.goto('p1-personas'); await h.clickText('button', 'Peter Schmitt'); await h.sleep(300); await h.goto('13-verein-uebersicht'); await h.expectText('Geprüfter Anbieter');
  },
  /** Sterne: Rolfs Bewertung zählt beim Angebot mit; der Filter „Gut bewertet“ greift. */
  async bewertung(p, h) {
    await h.open('16-deine-naechsten-aktivitaeten');
    const zahl = () => p.evaluate(() => +/aus (\d+) Bewertung/.exec(document.querySelector('[data-screen]').innerText)[1]);
    await h.clickText('button', 'Zugesagt'); await h.sleep(200); await h.clickText('button', 'Termin ist vorbei'); await h.at('17-rolf-wie-war-s');
    const id = await p.evaluate(() => { const s = Object.values(localStorage).map((v) => { try { return JSON.parse(v); } catch { return null; } }).find((x) => x?.proposals); return s.proposals.find((x) => x.id === s.proposalId).offerId; });
    await h.goto('angebot-' + id); const vorher = await zahl(); await h.goto('17-rolf-wie-war-s');
    await h.clickText('[role=radio]', 'Super'); await h.label('4 von 5 Sternen'); await h.clickText('button', 'Antwort senden'); await h.at('18-lena-rueckblick'); await h.expectText('4 von 5 Sternen');
    await h.goto('angebot-' + id); await h.expectText('4 Sterne vergeben'); if ((await zahl()) !== vorher + 1) throw new Error('rating not counted');
  },
  /** Schon bei AROUND: Rolf und Inge übernehmen, ohne ein Profil anzulegen. */
  async kontaktUebernehmen(p, h) {
    const namen = () => p.evaluate(() => Object.values(localStorage).map((v) => { try { return JSON.parse(v).people; } catch { return null; } }).find(Array.isArray).map((x) => x.name + ':' + x.relation + ':' + x.status).join());
    const ist = async (soll) => { const n = await namen(); if (n !== soll) throw new Error(`people: ${n}, expected ${soll}`); };
    await account(p, h); await h.pick('Für Oma'); await h.next(); await h.at('a5-wen-unterstuetzt-du'); await h.expectText('Schon bei AROUND');
    await h.label('Rolf Becker, 66'); await h.expectText('Wer ist Rolf für dich?'); await h.clickText('[role=radio]', 'Opa'); await h.next(); await h.at('a7-einverstaendnis-einholen');
    await h.expectText('Hallo Opa! Ich habe dich bei AROUND gefunden'); await ist('Rolf Becker:Opa:entwurf');
    await h.back(); await h.at('a5-wen-unterstuetzt-du'); await h.expectText('Weiter mit Rolf'); await h.clickText('[role=radio]', 'Nachbar'); await h.next(); await h.at('a7-einverstaendnis-einholen'); await h.expectText('Hallo Rolf'); await ist('Rolf Becker:Nachbar:in:entwurf');
    await h.back(); await h.at('a5-wen-unterstuetzt-du'); await h.label('Sabine Klein, 60'); await h.next(); await h.at('a7-einverstaendnis-einholen'); await ist('Sabine Klein:Freund:in:entwurf');
    await h.back(); await h.at('a5-wen-unterstuetzt-du'); await h.clickText('[role=radio]', 'jemand anderes'); await h.next(); await h.at('a6-profil-anlegen'); await h.noText('Sabine'); await ist('');
    await h.goto('a5-wen-unterstuetzt-du'); await h.label('Rolf Becker, 66'); await h.next(); await h.next(); await h.at('a7b-einladung-gesendet'); await h.expectText('steht aus');
    await h.clickText('button', 'Was Rolf sieht'); await h.at('a8-rolf-stimmt-zu'); await h.clickText('button', 'Ja, ich bin dabei'); await h.at('a7b-einladung-gesendet'); await h.next(); await h.at('05-swipen'); await h.expectText('Passt zu Rolf');
    await h.goto('a5-wen-unterstuetzt-du'); await h.noText('Rolf'); await h.label('Inge Müller, 86'); await h.next(); await h.at('a7-einverstaendnis-einholen'); await h.next(); await h.at('a7-einverstaendnis-einholen'); await h.expectText('bestätige das Einverständnis');
    await p.click('[data-screen] input[type="checkbox"]'); await h.next(); await h.at('a7b-einladung-gesendet'); await h.next(); await h.at('05-swipen'); await ist('Inge Müller:Oma:dabei,Rolf Becker:Papa:dabei');
    await h.goto('15-deine-kontakte'); await h.expectText('Oma Inge'); await h.clickText('button', 'Beispielpersonen zeigen'); await h.sleep(200); if ((await namen()).split('Rolf Becker').length !== 2) throw new Error('Rolf twice');
  },
  /** Mein Kind: Hat das andere Elternteil es schon angelegt, reicht ein Tipp. */
  async kindUebernehmen(p, h) {
    await h.open('a1-start'); await h.clickText('button', 'Mein Kind'); await h.at('a2-konto-erstellen'); await account(p, h, false, 'a6-profil-anlegen');
    await h.expectText('Mia, 6 ist schon bei AROUND'); await h.clickText('button', 'Übernehmen'); await h.at('05-swipen'); await h.expectText('Passt zu Mia');
    await h.goto('a5-wen-unterstuetzt-du'); await h.noText('Mia'); await h.clickText('[role=radio]', 'Mein Kind'); await h.next(); await h.at('a6-profil-anlegen'); await h.noText('Übernehmen');
    await h.open('p1-personas'); await h.clickText('[data-screen] button', 'Lena Schneider'); await h.at('05-swipen'); await h.goto('a5-wen-unterstuetzt-du'); await h.expectText('Peter'); await h.noText('Rolf', 'Inge');
  },
  /** Persönliche Daten: Beispielperson und eigenes Konto ändern ohne Passwort, gespeichert wird zurück ins Konto. */
  async datenAendern(p, h) {
    const open = async () => { await h.clickText('button', 'Persönliche Daten'); await h.at('a2b-deine-daten'); await h.noText('Passwort', 'Konto erstellen'); };
    await h.open('p1-personas'); await h.clickText('[data-screen] button', 'Lena Schneider'); await h.at('05-swipen'); await h.goto('24-mein-konto-lena'); await open();
    await h.expectText('Lena Schneider'); await h.expectText('lena.schneider@mail.de');
    await h.type('Dein Name', 'Lena Meier'); await h.type('Handynummer', '0171 2345678'); await h.type('Wohnort', 'Homburg'); await h.next(); await h.at('24-mein-konto-lena'); await h.expectText('Lena Meier');
    await open(); await h.expectText('0171 2345678'); await h.expectText('Homburg'); await h.back();
    await h.open('a1-start'); await account(p, h); await h.goto('24-mein-konto-lena'); await open(); await h.expectText('mia@web.de');
    await h.type('E-Mail oder Handynummer', 'mia@'); await h.next(); await h.at('a2b-deine-daten'); await h.expectError('Nach dem @');
    await h.type('E-Mail oder Handynummer', 'neu@web.de'); await h.type('Wohnort', 'Saarbrücken'); await h.next(); await h.at('24-mein-konto-lena'); await h.expectText('neu@web.de');
  },
};

const want = process.argv.slice(2);
const res = await run(Object.keys(flows).filter((f) => !want.length || want.includes(f)), async (page, url, name) => {
  const h = {
    async open(slug) { await page.goto(url + '#/a1-start'); await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); }); await page.goto(url + '#/' + slug); await page.reload(); await h.at(slug); },
    async goto(slug) { await page.evaluate((s) => { location.hash = '/' + s; }, slug); await h.at(slug); },
    async at(slug) { let now; for (let i = 0; i < 25; i++) { await new Promise((r) => setTimeout(r, 60)); now = await page.evaluate(() => document.querySelector('[data-screen]')?.dataset.screen); if (now === slug) break; } if (now !== slug) throw new Error(`expected screen ${slug}, at ${now} (${await page.evaluate(() => location.hash + ' ' + document.querySelector('[data-screen]')?.innerText.slice(0, 160).replace(/\n/g, ' | '))})`); },
    async input(label) {
      const id = await page.evaluate((l) => [...document.querySelectorAll('label')].find((x) => x.textContent.trim().startsWith(l))?.htmlFor, label);
      if (!id) throw new Error(`no field "${label}"`);
      return page.$(`[id="${id}"]`);
    },
    async type(label, value) { const el = await h.input(label); await el.click({ clickCount: 3 }); await page.keyboard.press('Backspace'); await el.evaluate((e) => { e.select?.(); }); await page.keyboard.press('Delete'); if (value) await el.type(value); await el.evaluate((e) => e.blur()); },
    async setDate(label, value) { const el = await h.input(label); await el.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.blur(); }, value); },
    async next() { await page.evaluate(() => { const b = [...document.querySelectorAll('[data-screen] button')].filter((x) => x.className.includes('primary') || x.className.includes('lila')); (document.querySelector('[data-screen] button[class*=primary],[data-screen] button[class*=lila]:not([role])') ?? b[0]).click(); }); await new Promise((r) => setTimeout(r, 80)); },
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    async back() { await page.evaluate(() => (document.querySelector('[aria-label^="Zurück"]') ?? document.querySelector('[data-to]')).click()); await h.sleep(150); },
    async pick(t) { await h.clickText('[role=radio]', t); },
    async label(l) { const ok = await page.evaluate((x) => { const b = document.querySelector(`[data-screen] button[aria-label="${x}"]`); b?.click(); return !!b; }, l); if (!ok) throw new Error(`no button ${l}`); await h.sleep(60); },
    /** Title of the top swipe card, '' when the deck is empty. */
    async card() { return page.evaluate(() => document.querySelector('[aria-label*="Pfeil rechts"]')?.getAttribute('aria-label').split('. Enter')[0] ?? ''); },
    async drag(dx) { const b = await (await page.$('[aria-label*="Pfeil rechts"]')).boundingBox(); const x = b.x + b.width / 2, y = b.y + 120; await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(x + (dx * i) / 8, y); await h.sleep(12); } await page.mouse.up(); await h.sleep(500); },
    async noText(...names) { const t = await page.$eval('[data-screen]', (e) => e.innerText.replace(/\u00a0/g, ' ') + ' ' + [...e.querySelectorAll('input,textarea')].map((i) => i.value).join(' ')); for (const n of names) if (new RegExp(`\\b${n}`, 'i').test(t)) throw new Error(`"${n}" must not appear on ${await page.$eval('[data-screen]', (e) => e.dataset.screen)}`); },
    async errors() { return page.$$eval('[role="alert"]', (e) => e.map((x) => x.textContent)); },
    async expectError(part) { const e = await h.errors(); if (!e.some((x) => x.includes(part))) throw new Error(`no error "${part}" (have: ${e.join(' | ') || 'none'})`); },
    async expectErrors(parts) { for (const x of parts) await h.expectError(x); },
    async expectText(t) { const ok = await page.$eval('[data-screen]', (e, t) => e.innerText.replace(/\u00a0/g, ' ').toLowerCase().includes(t.toLowerCase()) || [...e.querySelectorAll('input,textarea')].some((i) => i.value.includes(t)), t); if (!ok) throw new Error(`text "${t}" not on screen`); },
    async clickText(sel, text) { const ok = await page.evaluate((s, t) => { const el = [...document.querySelectorAll(s)].find((x) => x.textContent.includes(t)); el?.click(); return !!el; }, sel, text); if (!ok) throw new Error(`no ${sel} with "${text}"`); await new Promise((r) => setTimeout(r, 40)); },
  };
  const errs = []; page.removeAllListeners('pageerror'); page.on('pageerror', (e) => errs.push(e.message));
  await page.setViewport({ width: 600, height: 1000 });
  try { await flows[name](page, h); } catch (e) { return { name, error: e.message }; }
  return { name, error: errs[0] && 'JS error: ' + errs[0] };
});
let fail = 0;
for (const r of res) { console.log(`${r.error ? 'FAIL' : 'ok  '} ${r.name}${r.error ? ': ' + r.error : ''}`); if (r.error) fail++; }
process.exit(fail ? 1 : 0);
